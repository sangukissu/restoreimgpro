"""
Turns a raw recording from record.mjs into the finished proof videos.

    python scripts/record-demos/edit.py restore family-portrait add-person remove-person animate

For each tool it reads raw/<tool>/timeline.json and frames/, then:
  * trims to the moment the page is ready and the end of the result showcase
  * plays setup and result at real speed and speeds up only the wait, with an honest label on screen
    ("Real generation · wait sped up 8× · real time 1m 12s")
  * moves a smooth virtual camera: closer on what is being clicked, wide during the wait, in on the result
  * adds soft click sounds and a chime when the result arrives (synthesised here, no third-party audio)
and writes public/videos/proof/<tool>.mp4 (with sound; the site's player starts it muted) and <tool>.jpg (poster).
"""
import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "public" / "videos" / "proof"
BUILD = HERE / "build"
FPS = 30
W, H = 1280, 800  # output size, the same as the capture (screencast frames come at CSS pixels)
SR = 48000
WAIT_TARGET = 6.0  # seconds the sped-up wait should last on screen
MIN_SPEED = 4.0
CHECK_TARGET = 2.6  # seconds a sped-up photo check (family portrait) should last on screen
CHECK_REAL_MAX = 4.0  # a check this short plays at real speed
RESULT_HOLD = 5.0  # seconds on a finished picture (no slider) once it has loaded

TITLES = {
    "restore": ("Restore a photo", "1 credit"),
    "family-portrait": ("Family portrait", "2 credits"),
    "add-person": ("Add a person", "2 credits"),
    "remove-person": ("Remove a person", "2 credits"),
    "animate": ("Animate a photo", "10 credits"),
}

FONT_DIR = Path("C:/Windows/Fonts")


def font(size, bold=False):
    for name in (["seguisb.ttf", "segoeuib.ttf"] if bold else ["segoeui.ttf"]):
        p = FONT_DIR / name
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def fmt_secs(s):
    s = int(round(s))
    return f"{s // 60}m {s % 60:02d}s" if s >= 60 else f"{s}s"


# ---------- timeline ----------

def seam_phases(tool, tl):
    """From raw/<tool>/seam.json (seam.py): when the seam starts moving right, reaches the right, starts and ends its sweep left."""
    p = HERE / "raw" / tool / "seam.json"
    if not p.exists():
        return None
    tr = json.loads(p.read_text())
    t_right = next(q["t"] for q in tr if q["frac"] >= 0.83)
    t_move = max(q["t"] for q in tr if q["t"] < t_right and q["frac"] <= 0.52)
    after = [q for q in tr if q["t"] > t_right]
    t_drop = next(q["t"] for q in after if q["frac"] < 0.8)
    t_lstart = max(q["t"] for q in after if q["t"] < t_drop and q["frac"] >= 0.83)
    i = next(k for k, q in enumerate(after) if q["frac"] <= 0.2)
    while i + 1 < len(after) and after[i + 1]["frac"] <= after[i]["frac"] + 0.005 and after[i + 1]["frac"] < 0.2:
        i += 1
    return t_move, t_right, t_lstart, after[i]["t"]


def first_loaded(tool, tl, after):
    """First raw frame time after `after` where the result box shows the whole photo, not the loading plate.

    Pictures draw in from the top, so it's the bottom strip that says the photo has finished loading.
    """
    ev = tl["events"]
    box = next((e["box"] for e in ev if e["type"] == "focus" and e["t"] >= after), None)
    if not box:
        return after
    bottom = box["y"] + box["height"] - 10
    crop = (box["x"] + 10, bottom - box["height"] * 0.25, box["x"] + box["width"] - 10, bottom)
    for f in tl["frames"]:
        if f["t"] < after:
            continue
        g = np.asarray(Image.open(HERE / "raw" / tool / "frames" / f["file"]).convert("L").crop(crop), dtype=np.float32)
        # the loading plate is flat (std near 0); a photo's bottom strip, even plain sand or sky, is not
        if g.std() > 12:
            return f["t"]
    return after


def build_timemap(tl, tool=None):
    """Return (out_duration, f(out_t) -> src_t, f(src_t) -> out_t, speed, wait, fast spans, check).

    The generation wait is compressed, and so is a long photo check (family portrait); each says so on screen.
    fast spans are (out_a, out_b, kind, speed); check is (real seconds, speed) or None.
    """
    ev = tl["events"]
    first = lambda k: next((e["t"] for e in ev if e["type"] == k), None)
    t0 = first("start") - 0.2
    t_end = first("end")
    ws, we = first("wait_start"), first("wait_end")
    cs, ce = first("check_start"), first("check_end")
    segs = []  # (src_a, src_b, speed, kind)
    cursor = t0
    speed, wait, check = 1.0, None, None

    def sped(a, b, target, kind, floor):
        nonlocal cursor
        s = max(floor, (b - a) / target)
        segs.append((cursor, a, 1.0, None))
        segs.append((a, b, s, kind))
        cursor = b
        return s

    if cs and ce and ce - cs > CHECK_REAL_MAX:
        # the click and the first moment of the scan, and the all-good moment, stay at real speed
        check = (ce - cs, sped(cs + 0.9, ce - 0.4, CHECK_TARGET, "check", 2.0))
    if ws and we and we - ws > 6:
        a, b = ws + 1.6, we - 0.8  # keep the click and the first moment of the animation at real speed
        wait = we - ws
        speed = sped(a, b, WAIT_TARGET, "wait", MIN_SPEED)
        phases = seam_phases(tool, tl) if tool else None
        if phases:
            # Result: a beat on the finished photo, a quick snap right, one sweep left, a short hold, end.
            t_move, t_right, t_lstart, t_lend = phases
            loaded = min(first_loaded(tool, tl, we), t_move - 1.2)
            hold = min(t_move, loaded + 1.3)
            segs += [
                (b, loaded, max(1.0, (loaded - b) / 0.35), None),
                (loaded, hold, 1.0, None),
                (hold, t_move, max(1.0, (t_move - hold) / 0.3), None),
                (t_move, t_right, max(1.0, (t_right - t_move) / 0.6), None),
                (t_right, t_lstart, max(1.0, (t_lstart - t_right) / 0.25), None),
                (t_lstart, t_lend, max(1.0, (t_lend - t_lstart) / 1.9), None),
                (t_lend, t_lend + 0.001, 0.001 / 1.1, None),  # hold the swept-left frame (no drift back)
            ]
            t_end = t_lend + 0.001
        else:
            # Result without a slider: skip the blank plate while the picture loads, then a few seconds on it.
            loaded = first_loaded(tool, tl, we) if tool else we
            if loaded > b + 0.4:
                segs.append((b, loaded, max(1.0, (loaded - b) / 0.35), None))
                b = loaded
            t_end = min(t_end, max(b + 0.5, loaded + RESULT_HOLD))
            segs.append((b, t_end, 1.0, None))
    else:
        segs.append((cursor, t_end, 1.0, None))
    bounds = []
    acc = 0.0
    for a, b, s, k in segs:
        d = (b - a) / s
        bounds.append((acc, acc + d, a, s, k))
        acc += d

    def src(t):
        for oa, ob, sa, s, _ in bounds:
            if t <= ob:
                return sa + (t - oa) * s
        oa, ob, sa, s, _ = bounds[-1]
        return sa + (ob - oa) * s

    def out(ts):  # inverse, for placing events
        for oa, ob, sa, s, _ in bounds:
            if ts <= sa + (ob - oa) * s:
                return oa + max(0.0, ts - sa) / s
        return acc

    fast = [(oa, ob, k, s) for oa, ob, sa, s, k in bounds if k]
    return acc, src, out, speed, wait, fast, check


def camera_path(tl, n, out_of, src_of, fast):
    """Per-frame (cx, cy, zoom) in source CSS pixels, smoothed forwards and backwards."""
    vw, vh = tl["view"]["width"], tl["view"]["height"]
    ev = tl["events"]
    clicks = [(out_of(e["t"]), e["x"], e["y"]) for e in ev if e["type"] in ("click",)]
    focus = [(out_of(e["t"]), e["box"]) for e in ev if e["type"] == "focus"]
    ws = next((out_of(e["t"]) for e in ev if e["type"] == "wait_start"), None)
    we = next((out_of(e["t"]) for e in ev if e["type"] == "wait_end"), None)
    paint = next((out_of(e["t"]) for e in ev if e["type"] == "paint"), None)
    check = next(((out_of(e["t"]), e["box"]) for e in ev if e["type"] == "check_start" and "box" in e), None)
    check_end = next((out_of(e["t"]) for e in ev if e["type"] == "check_end"), None)

    tx = np.full(n, vw / 2)
    ty = np.full(n, vh / 2)
    tz = np.ones(n)
    for i in range(n):
        t = i / FPS
        # setup: look at the next thing being clicked, gently
        if clicks and t > clicks[0][0] - 1.2 and (ws is None or t < ws + 0.8):
            nxt = next((c for c in clicks if c[0] >= t - 0.4), clicks[-1])
            tx[i], ty[i], tz[i] = nxt[1], nxt[2], 1.16
        # painting a mask: frame the canvas
        if paint is not None and focus and paint - 0.8 <= t and (ws is None or t < ws - 0.6):
            b = focus[0][1]
            if not (clicks and any(abs(c[0] - t) < 0.9 for c in clicks if c[0] > paint + 2)):
                tx[i], ty[i] = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
                tz[i] = min(1.3, 0.94 * min(vw / b["width"], vh / b["height"]))
        # the photo check: on the cards being scanned, until the all-good moment has been seen
        if check and check_end is not None and check[0] - 0.2 <= t <= check_end + 0.9:
            b = check[1]
            tx[i], ty[i] = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
            tz[i] = max(1.0, min(1.2, 0.92 * min(vw / b["width"], vh / b["height"])))
        # waiting: wide, a touch closer on the canvas
        if ws is not None and ws + 0.8 <= t and (we is None or t < we + 0.4):
            tx[i], ty[i], tz[i] = vw * 0.47, vh * 0.52, 1.0
        # result: in on the result
        rf = [f for f in focus if we is not None and f[0] >= we - 0.5]
        if rf and t >= rf[0][0] - 0.3:
            b = dict(rf[0][1])
            # keep the box inside the viewport (a tall video can start above the fold)
            top, bottom = max(0, b["y"]), min(vh, b["y"] + b["height"])
            b["y"], b["height"] = top, bottom - top
            tx[i], ty[i] = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
            tz[i] = max(1.0, min(1.3, 0.95 * min(vw / b["width"], vh / b["height"])))

    def smooth(a, tau=0.55):
        k = 1 - math.exp(-1 / (FPS * tau))
        f = a.copy()
        for i in range(1, n):
            f[i] = f[i - 1] + (a[i] - f[i - 1]) * k
        for i in range(n - 2, -1, -1):
            f[i] = f[i + 1] + (f[i] - f[i + 1]) * k
        return f

    return smooth(tx), smooth(ty), smooth(tz, 0.7)


# ---------- drawing ----------

def pill(img, text, xy, size=26, anchor="lb"):
    d = ImageDraw.Draw(img, "RGBA")
    f = font(size, bold=True)
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    pw, ph = r - l + 40, b - t + 24
    x, y = xy
    if anchor == "lb":
        y -= ph
    elif anchor == "cb":
        x -= pw // 2
        y -= ph
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x, y + 4, x + pw, y + ph + 4), radius=ph // 2, fill=(0, 0, 0, 70))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle((x, y, x + pw, y + ph), radius=ph // 2, fill=(24, 20, 18, 222))
    d.text((x + 20 - l, y + 12 - t), text, font=f, fill=(255, 255, 255, 255))


def title_card(img, title, cost, alpha):
    if alpha <= 0:
        return
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f1, f2 = font(38, bold=True), font(24)
    x, y = 48, H - 150
    d.rounded_rectangle((x - 22, y - 18, x + 520, y + 96), radius=22, fill=(24, 20, 18, int(215 * alpha)))
    d.text((x, y), title, font=f1, fill=(255, 255, 255, int(255 * alpha)))
    d.text((x, y + 52), f"Real result on BringBack · {cost}", font=f2, fill=(235, 190, 160, int(255 * alpha)))
    img.alpha_composite(layer)


# ---------- audio ----------

def click_sound():
    n = int(SR * 0.05)
    t = np.arange(n) / SR
    noise = np.random.default_rng(1).standard_normal(n)
    body = np.sin(2 * math.pi * 1900 * t) * np.exp(-t * 160) * 0.45 + noise * np.exp(-t * 420) * 0.25
    thump = np.sin(2 * math.pi * 140 * t) * np.exp(-t * 90) * 0.5
    return (body + thump) * 0.32


def chime():
    n = int(SR * 1.6)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f, delay, amp in ((659.25, 0.0, 0.5), (987.77, 0.11, 0.42), (1318.5, 0.22, 0.22)):
        tt = np.clip(t - delay, 0, None)
        env = np.where(t >= delay, (1 - np.exp(-tt * 300)) * np.exp(-tt * 3.2), 0)
        out += amp * env * (np.sin(2 * math.pi * f * tt) + 0.18 * np.sin(2 * math.pi * 2 * f * tt))
    return out * 0.22


def whoosh(dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = np.random.default_rng(2).standard_normal(n)
    # crude band-pass: smoothed noise minus more-smoothed noise
    k1 = np.ones(8) / 8
    k2 = np.ones(60) / 60
    band = np.convolve(noise, k1, "same") - np.convolve(noise, k2, "same")
    env = np.sin(np.pi * t / dur) ** 2
    return band * env * 0.12


def build_audio(dur, tl, out_of, fast):
    buf = np.zeros(int(SR * (dur + 2)))

    def put(sig, at):
        i = int(at * SR)
        j = min(len(buf), i + len(sig))
        if 0 <= i < len(buf):
            buf[i:j] += sig[: j - i]

    c = click_sound()
    for e in tl["events"]:
        if e["type"] == "click":
            put(c, out_of(e["t"]))
        if e["type"] == "wait_end":
            put(chime(), out_of(e["t"]) + 0.15)
    for a, b, kind, _ in fast:
        if kind == "wait":
            put(whoosh(0.7), a - 0.2)
    buf = buf[: int(SR * dur)]
    peak = np.max(np.abs(buf)) or 1
    buf = buf / max(peak, 1) * 0.9
    return (buf * 32767).astype(np.int16)


# ---------- render ----------

def render(tool):
    raw = HERE / "raw" / tool
    tl = json.loads((raw / "timeline.json").read_text())
    if tl.get("dry"):
        print(f"{tool}: dry-run capture, rendering anyway for review")
    frames = tl["frames"]
    ft = np.array([f["t"] for f in frames])
    dur, src_of, out_of, speed, wait, fast, check = build_timemap(tl, tool)
    n = int(dur * FPS)
    cx, cy, cz = camera_path(tl, n, out_of, src_of, fast)
    vw, vh = tl["view"]["width"], tl["view"]["height"]
    title, cost = TITLES[tool]
    labels = {
        "wait": f"Real generation  ·  wait sped up {speed:.0f}×  ·  real time {fmt_secs(wait)}" if wait else None,
        "check": f"Photo check  ·  sped up {check[1]:.0f}×  ·  real time {fmt_secs(check[0])}" if check else None,
    }

    BUILD.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    master = BUILD / f"{tool}-master.mp4"
    wav = BUILD / f"{tool}.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(build_audio(dur, tl, out_of, fast).tobytes())

    proc = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", str(wav), "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", str(master)],
        stdin=subprocess.PIPE,
    )
    cache = {}
    poster_at = None
    we = next((out_of(e["t"]) for e in tl["events"] if e["type"] == "wait_end"), None)
    if we:
        ph = seam_phases(tool, tl)
        poster_at = out_of(ph[0] - 0.15) if ph else dur - 0.9  # seam resting mid-photo, or the animation at its end
    poster = None
    for i in range(n):
        t = i / FPS
        st = src_of(t)
        k = max(0, int(np.searchsorted(ft, st, side="right")) - 1)
        if k not in cache:
            cache.clear()
            cache[k] = Image.open(raw / "frames" / frames[k]["file"]).convert("RGB")
        src = cache[k]
        sx = src.width / vw
        z = max(1.0, cz[i])
        cw, ch = vw / z, vh / z
        x0 = min(max(cx[i] - cw / 2, 0), vw - cw)
        y0 = min(max(cy[i] - ch / 2, 0), vh - ch)
        img = src.resize((W, H), Image.LANCZOS, box=(x0 * sx, y0 * sx, (x0 + cw) * sx, (y0 + ch) * sx)).convert("RGBA")
        # opening title, fades out after ~2.4s
        title_card(img, title, cost, max(0.0, min(1.0, (2.6 - t) / 0.4)) if t < 2.6 else 0)
        for a, b, kind, _ in fast:
            if labels.get(kind) and a - 0.1 <= t <= b + 0.1:
                pill(img, labels[kind], (W // 2, H - 36), size=25, anchor="cb")
        frame = img.convert("RGB")
        if poster_at is not None and poster is None and t >= poster_at:
            poster = frame.copy()
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    proc.wait()
    if poster is None:
        poster = frame
    poster.save(OUT / f"{tool}.jpg", quality=86)

    # deliverables from the master
    common = ["-vf", "scale=1280:-2", "-movflags", "+faststart"]
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(master), *common, "-c:v", "libx264", "-preset", "slow", "-crf", "27",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", str(OUT / f"{tool}.mp4")], check=True)
    sizes = {p.name: f"{p.stat().st_size / 1e6:.2f} MB" for p in OUT.glob(f"{tool}*")}
    print(f"{tool}: {dur:.1f}s, wait {fmt_secs(wait) if wait else '-'} at {speed:.1f}×  {sizes}")
    # What lib/proof-videos.ts needs for this video.
    summary = {
        "duration": round(dur, 1),
        "speed": round(speed),
        "realWait": round(wait) if wait else None,
        "fast": next(([round(a, 2), round(b, 2)] for a, b, k, _ in fast if k == "wait"), None),
        "check": next(({"fast": [round(a, 2), round(b, 2)], "speed": round(s), "realWait": round(check[0])} for a, b, k, s in fast if k == "check"), None),
        "chapters": [{"at": round(out_of(e["t"]), 1), "label": e["label"]} for e in tl["events"] if e["type"] == "chapter"],
    }
    print("PROOF " + json.dumps(summary))


if __name__ == "__main__":
    for tool in sys.argv[1:]:
        render(tool)

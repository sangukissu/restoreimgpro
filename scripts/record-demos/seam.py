"""Finds the before/after handle's x position in each raw frame after the result appears (template match along one row)."""
import json, sys
import numpy as np
from PIL import Image

def gray(path, box):
    return np.asarray(Image.open(path).convert("L").crop(box), dtype=np.float32)

def track(tool):
    tl = json.load(open(f"raw/{tool}/timeline.json"))
    ev = tl["events"]
    we = next(e["t"] for e in ev if e["type"] == "wait_end")
    focus = [e for e in ev if e["type"] == "focus" and e["t"] >= we][0]
    b = focus["box"]
    frames = [f for f in tl["frames"] if f["t"] >= focus["t"]]
    cy = int(b["y"] + b["height"] / 2)
    x0, x1 = int(b["x"]) - 24, int(b["x"] + b["width"]) + 24
    band = (x0, cy - 20, x1, cy + 20)
    # template: the handle at the seam's resting spot (centre) in the first focus frame
    first = gray(f"raw/{tool}/frames/{frames[0]['file']}", band)
    cx = int(b["x"] + b["width"] / 2) - x0
    tpl = first[:, cx - 20: cx + 20]
    out = []
    for f in frames:
        g = gray(f"raw/{tool}/frames/{f['file']}", band)
        win = np.lib.stride_tricks.sliding_window_view(g, tpl.shape)[0]
        ssd = ((win - tpl) ** 2).mean(axis=(1, 2))
        k = int(ssd.argmin())
        out.append({"t": f["t"], "frac": round((k + 20 + x0 - b["x"]) / b["width"], 3), "err": round(float(ssd[k]), 1)})
    json.dump(out, open(f"raw/{tool}/seam.json", "w"))
    return out

if __name__ == "__main__":
    for tool in sys.argv[1:]:
        tr = track(tool)
        t0 = tr[0]["t"]
        print(tool, " ".join(f"{p['t']-t0:.1f}:{p['frac']:.2f}" for p in tr[::12]))

// Records real runs of the dashboard tools for the "see it work" proof videos.
//
//   node scripts/record-demos/record.mjs restore family-portrait add-person remove-person animate
//   node scripts/record-demos/record.mjs --dry restore      (drives the flow but stops before spending credits)
//
// Needs .auth/state.json from login.mjs. For each tool it writes raw/<tool>/frames/*.jpg (a CDP screencast,
// sharper than Playwright's recordVideo) and raw/<tool>/timeline.json (frame times plus clicks, the wait
// and the areas worth zooming into), which edit.py turns into the finished videos.
import { chromium } from "playwright"
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const STATE = join(here, ".auth", "state.json")
const INPUTS = join(here, "inputs")
const BASE = process.env.DEMO_BASE_URL || "https://bringback.pro"
const VIEW = { width: 1280, height: 800 }
const SCALE = 1.5 // frames come out at 1920×1200, so post-production zooms stay sharp
const WAIT_LIMIT = 6 * 60 * 1000

const argv = process.argv.slice(2)
const DRY = argv.includes("--dry")
const tools = argv.filter((a) => !a.startsWith("--"))
if (!existsSync(STATE)) {
  console.error("No saved session. Run: node scripts/record-demos/login.mjs")
  process.exit(1)
}
if (!tools.length) {
  console.error("Name the tools to record: restore family-portrait add-person remove-person animate")
  process.exit(1)
}

const input = (name) => join(INPUTS, name)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* A visible cursor with a soft press ring, since headless screen captures have no pointer. */
function cursorOverlay() {
  const install = () => {
    if (document.getElementById("__demo_cursor")) return
    const c = document.createElement("div")
    c.id = "__demo_cursor"
    c.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M5 2.5 19.5 13l-6.6 1.2-3.7 6.3z" fill="#1c1917" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>'
    Object.assign(c.style, {
      position: "fixed",
      left: "0",
      top: "0",
      zIndex: "2147483647",
      pointerEvents: "none",
      transform: "translate(640px,400px)",
      filter: "drop-shadow(0 2px 3px rgb(0 0 0 / .3))",
      transition: "scale .12s ease",
      transformOrigin: "4px 3px",
    })
    document.documentElement.appendChild(c)
    let x = 640
    let y = 400
    addEventListener("mousemove", (e) => {
      x = e.clientX
      y = e.clientY
      c.style.transform = `translate(${x - 4}px,${y - 3}px)`
    }, true)
    addEventListener("mousedown", () => {
      c.style.scale = "0.86"
      const r = document.createElement("div")
      Object.assign(r.style, {
        position: "fixed",
        left: `${x - 22}px`,
        top: `${y - 22}px`,
        width: "44px",
        height: "44px",
        borderRadius: "50%",
        background: "rgb(234 120 60 / .28)",
        border: "2px solid rgb(234 120 60 / .55)",
        zIndex: "2147483646",
        pointerEvents: "none",
        transition: "transform .45s ease-out, opacity .45s ease-out",
        transform: "scale(.4)",
      })
      document.documentElement.appendChild(r)
      requestAnimationFrame(() => {
        r.style.transform = "scale(1.25)"
        r.style.opacity = "0"
      })
      setTimeout(() => r.remove(), 600)
    }, true)
    addEventListener("mouseup", () => (c.style.scale = "1"), true)
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install)
  else install()
}

/* The owner's own notifications (a message card, the unread badge) aren't part of the tool: keep them out of the
   videos. Only the recording's page is styled; nothing on the account changes. */
function hideAccountChrome() {
  const css = 'section[aria-label="New notification"]{display:none!important}button[aria-label^="Notifications,"]>span{display:none!important}'
  const add = () => {
    if (document.getElementById("__demo_style")) return
    const style = document.createElement("style")
    style.id = "__demo_style"
    style.textContent = css
    ;(document.head || document.documentElement).appendChild(style)
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add)
  else add()
}

async function recordTool(browser, tool, flow) {
  const out = join(here, "raw", tool)
  rmSync(out, { recursive: true, force: true })
  mkdirSync(join(out, "frames"), { recursive: true })

  const context = await browser.newContext({ storageState: STATE, viewport: VIEW, deviceScaleFactor: SCALE })
  await context.addInitScript(cursorOverlay)
  await context.addInitScript(hideAccountChrome)
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)

  const frames = []
  const events = []
  const now = () => Date.now() / 1000
  const mark = (type, extra = {}) => {
    events.push({ type, t: now(), ...extra })
    console.log(`  [${tool}] ${type}`)
  }

  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const file = `${String(frames.length).padStart(6, "0")}.jpg`
    writeFileSync(join(out, "frames", file), Buffer.from(data, "base64"))
    frames.push({ file, t: metadata.timestamp })
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {})
  })

  let pos = { x: VIEW.width / 2, y: VIEW.height / 2 }
  /** Glide like a hand: eased, on a slight curve, quicker for short hops. */
  async function moveTo(x, y) {
    const dx = x - pos.x
    const dy = y - pos.y
    const dist = Math.hypot(dx, dy)
    if (dist < 2) return
    const ms = Math.min(950, 320 + dist * 0.9)
    const steps = Math.max(8, Math.round(ms / 16))
    const bend = Math.min(60, dist * 0.12) * (Math.random() > 0.5 ? 1 : -1)
    for (let i = 1; i <= steps; i++) {
      const p = i / steps
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      const arc = Math.sin(Math.PI * e) * bend
      await page.mouse.move(pos.x + dx * e - (dy / dist) * arc, pos.y + dy * e + (dx / dist) * arc)
      await sleep(16)
    }
    pos = { x, y }
  }
  async function boxOf(locator) {
    await locator.scrollIntoViewIfNeeded()
    const b = await locator.boundingBox()
    if (!b) throw new Error(`No box for ${locator}`)
    return b
  }
  async function hover(locator, fx = 0.5, fy = 0.5) {
    const b = await boxOf(locator)
    await moveTo(b.x + b.width * fx, b.y + b.height * fy)
    return b
  }
  async function click(locator, { fx = 0.5, fy = 0.5, pause = 180, sound = true } = {}) {
    await locator.waitFor({ state: "visible" })
    await hover(locator, fx, fy)
    await sleep(pause)
    if (sound) mark("click", { x: pos.x, y: pos.y })
    await page.mouse.down()
    await sleep(85)
    await page.mouse.up()
  }
  async function upload(locator, files) {
    const chooser = page.waitForEvent("filechooser", { timeout: 15000 })
    chooser.catch(() => {})
    await click(locator)
    await (await chooser).setFiles(files.map(input))
    mark("upload")
  }
  /** Step past the crop dialog the way most people do: leave the photo as it is. */
  async function skipCrops(max = 1, { before = 900, after = 500 } = {}) {
    for (let i = 0; i < max; i++) {
      const btn = page.getByRole("button", { name: /Don.t crop|Skip this one/ })
      try {
        await btn.waitFor({ state: "visible", timeout: 4000 })
      } catch {
        return
      }
      await sleep(before)
      await click(btn)
      await sleep(after)
    }
  }
  async function type(text) {
    for (const ch of text) {
      await page.keyboard.type(ch)
      await sleep(45 + Math.random() * 60)
    }
  }
  /** Spend the credits, then wait for the real result. */
  async function create(locator, done) {
    if (DRY) {
      await hover(locator)
      mark("dry_stop")
      return false
    }
    await click(locator)
    mark("wait_start")
    await done.waitFor({ state: "visible", timeout: WAIT_LIMIT })
    mark("wait_end")
    return true
  }
  /** Sweep the before/after seam across the photo, the way you'd check a face. */
  async function sweepCompare() {
    const slider = page.getByRole("slider", { name: /Compare/ })
    await slider.waitFor({ state: "visible", timeout: 30000 })
    await sleep(1800) // let the intro wipe and the image settle
    const area = slider.locator("xpath=ancestor::div[contains(@class,'cursor-ew-resize')][1]")
    const b = await boxOf(area)
    mark("focus", { box: b })
    // The seam only moves while held, so grab the handle and drag it like a person would.
    const h = await slider.boundingBox()
    const y = h.y + h.height / 2
    await moveTo(h.x + h.width / 2, y)
    await sleep(400)
    await page.mouse.down()
    await sleep(120)
    // One quick snap right, then a single full sweep left. Timed by the clock, not by step count,
    // because each mouse move takes longer than a frame and would stretch the sweep.
    for (const [fx, ms, rest] of [[0.95, 450, 250], [0.04, 1700, 0]]) {
      const from = pos.x
      const to = b.x + b.width * fx
      const t0 = Date.now()
      for (;;) {
        const p = Math.min(1, (Date.now() - t0) / ms)
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
        await page.mouse.move(from + (to - from) * e, y)
        if (p >= 1) break
        await sleep(8)
      }
      pos = { x: to, y }
      await sleep(rest)
    }
    await page.mouse.up()
    await sleep(1000)
  }

  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: VIEW.width * SCALE, maxHeight: VIEW.height * SCALE })
  await page.goto(`${BASE}/dashboard/${tool}`, { waitUntil: "load" })
  await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {}) // the dashboard keeps a live connection open
  if (!page.url().includes("/dashboard")) throw new Error("Signed out. Run login.mjs again.")
  await page.mouse.move(pos.x, pos.y)
  await sleep(1800)
  mark("start")

  try {
    await flow({ page, click, hover, upload, skipCrops, type, create, sweepCompare, moveTo, boxOf, mark, sleep })
  } finally {
    mark("end")
    await sleep(700)
    await cdp.send("Page.stopScreencast").catch(() => {})
    writeFileSync(join(out, "timeline.json"), JSON.stringify({ tool, dry: DRY, view: VIEW, scale: SCALE, frames, events }, null, 1))
    await context.close()
    console.log(`  [${tool}] ${frames.length} frames → ${out}`)
  }
}

const FLOWS = {
  async restore({ page, click, hover, upload, skipCrops, create, sweepCompare, sleep }) {
    await upload(page.getByText("Drop old photos here"), ["couple-before.webp"])
    await skipCrops()
    await sleep(900)
    await hover(page.getByText("Add natural colour"))
    await sleep(500)
    await click(page.getByRole("radio", { name: /Add natural colour/ }).or(page.getByText("Add natural colour")).first())
    await sleep(700)
    if (await create(page.getByRole("button", { name: /^Restore (\d+ )?photos?$/ }), page.getByText("Your photo is ready"))) await sweepCompare()
  },

  async "family-portrait"({ page, click, upload, skipCrops, create, boxOf, hover, mark, sleep }) {
    // People first: tap who's in it, add one photo each (each photo is just them, so no crop).
    mark("chapter", { label: "Add a photo of each person" })
    const people = [
      ["Dad", "separate-family-portrait-father.jpg"],
      ["Mom", "separate-family-portrait-mother.jpg"],
      ["Son", "separate-family-portrait-son.jpg"],
    ]
    for (const [role, file] of people) {
      await click(page.getByRole("button", { name: role, exact: true }))
      await sleep(250)
      // The card's own button (the side panel's Next button can carry the same words).
      await upload(page.getByRole("region", { name: "Canvas" }).getByRole("button", { name: `Add ${role}'s photo` }), [file])
      // Brisk, like someone who knows the photo is already just them.
      await skipCrops(1, { before: 450, after: 150 })
      await sleep(150)
    }
    await sleep(500)

    // The photo check: scanning over the cards, then the all-good moment, then on to the settings by itself.
    mark("chapter", { label: "Check the photos" })
    await click(page.getByRole("button", { name: "Next: check the photos" }))
    mark("check_start", { box: await boxOf(page.locator("ul").filter({ has: page.getByRole("button", { name: /Change Dad's photo/ }) }).first()) })
    const allGood = page.getByText("All photos look good")
    const carryOn = page.getByRole("button", { name: "Next: choose a setting" })
    await allGood.or(carryOn).first().waitFor({ state: "visible", timeout: 60000 })
    mark("check_end")
    if (await carryOn.isVisible().catch(() => false)) {
      mark("check_notes")
      await sleep(1200)
      await click(carryOn)
    }

    const outdoor = page.getByRole("tab", { name: "Outdoor" })
    await outdoor.waitFor({ state: "visible", timeout: 15000 })
    await sleep(700)
    mark("chapter", { label: "Choose a setting" })
    await click(outdoor)
    await sleep(800)
    await click(page.getByRole("radio", { name: /Golden Beach Sunset/ }))
    await sleep(800)
    await click(page.getByRole("radio", { name: /^Wide/ }))
    await sleep(700)

    mark("chapter", { label: "Creating the portrait" })
    const done = page.getByText("Your portrait is ready")
    if (await create(page.getByRole("button", { name: "Create portrait" }), done)) {
      mark("chapter", { label: "The result" })
      const img = page.getByAltText("Your family portrait")
      await img.waitFor({ state: "visible" })
      await sleep(1500)
      const b = await boxOf(img)
      mark("focus", { box: b })
      await hover(img, 0.3, 0.4)
      await sleep(1600)
      await hover(img, 0.7, 0.45)
      await sleep(2200)
    }
  },

  async "add-person"({ page, click, upload, skipCrops, type, create, sweepCompare, sleep }) {
    await upload(page.getByRole("button", { name: /Add the family photo/ }), ["boho-meadow.webp"])
    await skipCrops()
    await sleep(900)
    await upload(page.getByRole("button", { name: /Add their photo/ }), ["grandmother.webp"])
    await skipCrops()
    await sleep(900)
    const spots = page.getByRole("radiogroup", { name: "Where should they stand?" }).getByRole("radio")
    await click(spots.last())
    await sleep(600)
    await click(page.getByPlaceholder("e.g. beside Grandma, behind the couple"))
    await type("beside Grandpa")
    await sleep(600)
    if (await create(page.getByRole("button", { name: "Add person", exact: true }), page.getByText("They're in the photo"))) await sweepCompare()
  },

  async "remove-person"({ page, click, upload, create, sweepCompare, boxOf, moveTo, mark, sleep }) {
    await upload(page.getByText("Drop the photo here"), ["three-generation-reunion-parents.jpg"])
    await sleep(1500)
    // Paint over the man walking past on the left, top to bottom in a few passes.
    const canvas = page.getByLabel("Canvas").locator("canvas").last()
    const b = await boxOf(canvas)
    mark("focus", { box: b })
    const P = (fx, fy) => [b.x + b.width * fx, b.y + b.height * fy]
    await moveTo(...P(0.03, 0.2))
    await sleep(300)
    mark("paint")
    await page.mouse.down()
    const passes = [[0.03, 0.2, 0.03, 0.54], [0.08, 0.54, 0.08, 0.2], [0.13, 0.22, 0.13, 0.5], [0.155, 0.36, 0.155, 0.48]]
    for (const [x1, y1, x2, y2] of passes) {
      const [ax, ay] = P(x1, y1)
      const [bx, by] = P(x2, y2)
      const steps = 34
      for (let i = 0; i <= steps; i++) {
        await page.mouse.move(ax + ((bx - ax) * i) / steps, ay + ((by - ay) * i) / steps)
        await sleep(16)
      }
    }
    await page.mouse.up()
    await moveTo(...P(0.3, 0.6))
    await sleep(900)
    if (await create(page.getByRole("button", { name: "Remove marked area" }), page.getByRole("slider", { name: /Compare/ }))) await sweepCompare()
  },

  async animate({ page, click, upload, create, boxOf, hover, mark, sleep }) {
    await upload(page.getByText("Drop a photo to animate"), ["old-portrait.webp"])
    await sleep(1400)
    await click(page.getByRole("radio", { name: /Gentle Smile/ }))
    await sleep(800)
    if (await create(page.getByRole("button", { name: "Animate photo" }), page.getByText("Your video is ready"))) {
      const video = page.locator("video").first()
      await video.waitFor({ state: "visible" })
      const b = await boxOf(video)
      mark("focus", { box: b })
      await hover(video, 0.85, 0.85)
      await page.evaluate(() => {
        const v = document.querySelector("video")
        if (v) {
          v.muted = true
          v.currentTime = 0
          void v.play()
        }
      })
      mark("video_play")
      await sleep(7500)
    }
  },
}

const browser = await chromium.launch({ headless: true })
for (const tool of tools) {
  if (!FLOWS[tool]) {
    console.error(`Unknown tool: ${tool}`)
    continue
  }
  console.log(`Recording ${tool}${DRY ? " (dry run, no credits)" : ""}`)
  try {
    await recordTool(browser, tool, FLOWS[tool])
  } catch (err) {
    console.error(`  [${tool}] failed: ${err.message}`)
  }
}
await browser.close()

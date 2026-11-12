// One-time sign-in for the demo recorder.
// Opens a normal browser window at bringback.pro/login. The owner signs in by hand (Google or email link);
// once the dashboard loads, the session is saved to .auth/state.json (git-ignored) for record.mjs to reuse.
//
//   node scripts/record-demos/login.mjs
import { chromium } from "playwright"
import { mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const STATE = join(here, ".auth", "state.json")
const BASE = process.env.DEMO_BASE_URL || "https://bringback.pro"

mkdirSync(dirname(STATE), { recursive: true })
// Real Chrome without the automation flag, so Google sign-in doesn't refuse the window.
// An email sign-in link must be pasted into this window's address bar (it won't work from another browser).
const browser = await chromium.launch({
  headless: false,
  channel: "chrome",
  ignoreDefaultArgs: ["--enable-automation"],
  args: ["--disable-blink-features=AutomationControlled"],
})
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
const page = await context.newPage()
await page.goto(`${BASE}/login?next=/dashboard/restore`)
console.log("Sign in in the window that just opened. Waiting up to 10 minutes for the dashboard…")
// Wait for the dashboard itself (the login URL carries "/dashboard" in ?next=) and the Supabase session cookie.
const deadline = Date.now() + 15 * 60 * 1000
for (;;) {
  const onDashboard = page.url().startsWith(`${BASE}/dashboard`)
  const cookies = await context.cookies()
  const signedIn = cookies.some((c) => /^sb-.*-auth-token(\.\d+)?$/.test(c.name))
  if (onDashboard && signedIn) break
  if (Date.now() > deadline) throw new Error("Timed out waiting for sign-in")
  await new Promise((r) => setTimeout(r, 1000))
}
await page.waitForTimeout(3000)
await context.storageState({ path: STATE })
console.log(`Saved the session to ${STATE}`)
await browser.close()

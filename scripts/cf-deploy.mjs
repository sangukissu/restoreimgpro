// Build + deploy to Cloudflare Workers.   npm run cf:deploy
//
// Why not `opennextjs-cloudflare deploy`: on this Windows machine the local
// workerd runtime crashes (access violation), and that command starts it to
// pre-fill the R2 page cache. We skip that step (pages fill the cache on first
// visit) and call `wrangler deploy` directly with OPEN_NEXT_DEPLOY set so
// wrangler doesn't hand back to OpenNext.
import { execSync } from "node:child_process"

const env = {
  ...process.env,
  // NEXT_PUBLIC_* values are baked in at build time; never ship localhost.
  NEXT_PUBLIC_SITE_URL: "https://bringback.pro",
  NEXT_PUBLIC_APP_URL: "https://bringback.pro",
}

const run = (cmd, extra = {}) => execSync(cmd, { stdio: "inherit", env: { ...env, ...extra } })

run("node scripts/patch-opennext-cookie.mjs")
run("npx opennextjs-cloudflare build")
run("npx wrangler deploy", { OPEN_NEXT_DEPLOY: "true" })

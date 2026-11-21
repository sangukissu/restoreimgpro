// @opennextjs/aws 4.2.0 does `import cookieParser from "cookie"`, but cookie@1.x
// is CommonJS with __esModule set and no default export, so the bundled
// `cookie.default.parse` is undefined. Every request that carries a Cookie
// header then crashes the Worker with Error 1101. Switch to a namespace import.
// Runs on postinstall and before each Cloudflare build; safe to run repeatedly.
import { readFileSync, writeFileSync, existsSync } from "node:fs"

const files = [
  "node_modules/@opennextjs/aws/dist/overrides/converters/edge.js",
  "node_modules/@opennextjs/aws/dist/overrides/converters/node.js",
]

for (const file of files) {
  if (!existsSync(file)) continue
  const src = readFileSync(file, "utf8")
  const fixed = src.replace('import cookieParser from "cookie";', 'import * as cookieParser from "cookie";')
  if (fixed !== src) {
    writeFileSync(file, fixed)
    console.log("patched", file)
  }
}

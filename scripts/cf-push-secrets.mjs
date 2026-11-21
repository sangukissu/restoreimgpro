// Uploads runtime secrets from an env file to the "bringback" Cloudflare Worker.
//   node scripts/cf-push-secrets.mjs            (reads .env.local)
//   node scripts/cf-push-secrets.mjs .env.prod  (reads another file)
// Values never get printed; only key names are listed.
import { readFileSync, writeFileSync, unlinkSync } from "node:fs"
import { execSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join } from "node:path"

const file = process.argv[2] || ".env.local"
// Set as plain vars in wrangler.jsonc, or no longer used.
const SKIP = new Set(["NEXT_PUBLIC_SITE_URL", "BLOB_READ_WRITE_TOKEN"])

const secrets = {}
for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
  const line = raw.trim()
  if (!line || line.startsWith("#")) continue
  const eq = line.indexOf("=")
  if (eq < 1) continue
  const key = line.slice(0, eq).trim()
  let value = line.slice(eq + 1).trim()
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1)
  }
  if (SKIP.has(key) || value === "") continue
  secrets[key] = value
}

if (/localhost|127\.0\.0\.1/.test(secrets.NEXT_PUBLIC_APP_URL || "")) {
  secrets.NEXT_PUBLIC_APP_URL = "https://bringback.pro"
  console.log("NEXT_PUBLIC_APP_URL pointed at localhost; uploading https://bringback.pro instead")
}

console.log(`Uploading ${Object.keys(secrets).length} secrets from ${file}:`)
console.log("  " + Object.keys(secrets).join(", "))
if (secrets.DODO_ENV) console.log(`DODO_ENV is "${secrets.DODO_ENV}" -- must be your live mode value for real payments`)

const tmp = join(tmpdir(), `cf-secrets-${Date.now()}.json`)
writeFileSync(tmp, JSON.stringify(secrets), { mode: 0o600 })
try {
  execSync(`npx wrangler secret bulk "${tmp}" --name bringback`, { stdio: "inherit" })
} finally {
  unlinkSync(tmp)
}

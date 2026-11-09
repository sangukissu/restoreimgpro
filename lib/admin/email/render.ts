export type EmailVariables = {
  name: string
  email: string
  credits: number | string
  app_url: string
}

export function fillPlaceholders(text: string, vars: EmailVariables) {
  return text.replace(/\{\{\s*(name|email|credits|app_url)\s*\}\}/g, (_, key: keyof EmailVariables) => {
    if (key === "credits") {
      const n = Number(vars.credits)
      return `${vars.credits} credit${n === 1 ? "" : "s"}`
    }
    return String(vars[key] ?? "")
  })
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

const INK = "#262422"
const MUTED = "#827b75"
const COGNAC = "#cd6928"

function inline(line: string) {
  return escapeHtml(line)
    .replace(/\*\*(.+?)\*\*/g, "<strong style=\"font-weight:500;\">$1</strong>")
    .replace(/(https?:\/\/[^\s<]+[^\s<.,!?;:)])/g, `<a href="$1" style="color:${COGNAC};text-decoration:underline;">$1</a>`)
}

/** A personal letter from the founder: the brand's ink and cognac, no marketing chrome. */
export function renderEmailHtml(body: string) {
  const paragraphs = body
    .trim()
    .split(/\n\s*\n/)
    .map((p) => `<p style="margin:0 0 18px;">${p.split("\n").map(inline).join("<br>")}</p>`)
    .join("\n")
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="font-family:'Open Runde',ui-rounded,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 22px;color:${INK};font-size:16px;line-height:1.6;">
<div style="font-size:17px;font-weight:500;letter-spacing:-0.02em;margin:0 0 26px;">BringBack</div>
${paragraphs}
<div style="margin-top:30px;font-size:13px;color:${MUTED};">Bringing family photos back to life · <a href="https://bringback.pro" style="color:${MUTED};">bringback.pro</a></div>
</div></body></html>`
}

/** First name for greetings; "there" when no real name is known. */
export function greetingName(name: string | null | undefined, _email?: string) {
  const trimmed = (name ?? "").trim()
  if (!trimmed || trimmed.includes("@")) return "there"
  const first = trimmed.split(/\s+/)[0]
  return first.length > 24 ? first.slice(0, 24) : first
}

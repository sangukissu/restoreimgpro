/**
 * Starting points for emails from the admin. Everything is editable before sending.
 * Bodies are plain text: blank lines split paragraphs, URLs become links, **text** is bold.
 *
 * Filled when the email is sent: {{name}}, {{email}}, {{credits}}, {{app_url}}.
 * Filled when the template is opened, from the job at hand: {{tool}}, {{credits_added}}.
 */
export type AdminEmailTemplate = {
  key: string
  label: string
  subject: string
  body: string
}

const SIGN_OFF = "Warmly,\nHarvansh\nBringBack"

const letter = (...paragraphs: string[]) => ["Hi {{name}},", ...paragraphs, SIGN_OFF].join("\n\n")

export const ADMIN_EMAIL_TEMPLATES: AdminEmailTemplate[] = [
  { key: "blank", label: "Blank", subject: "", body: letter("") },
  {
    key: "result_went_wrong",
    label: "Result went wrong",
    subject: "I'm sorry about your photo",
    body: letter(
      "Your {{tool}} result wasn't good enough, and I'm sorry. These photos matter, and you deserved better.",
      "I've put {{credits_added}} back on your account, so you can try again at no cost. You now have {{credits}} ready.",
      "Pick up here whenever you like: {{app_url}}/dashboard",
      "If it still doesn't look right, just reply and I'll look at it myself."
    ),
  },
  {
    key: "generation_failed",
    label: "Job failed",
    subject: "Your photo didn't finish",
    body: letter(
      "Your {{tool}} didn't finish, and I'm sorry about that. The problem was on our side, not yours.",
      "Your account has {{credits}} ready, so you can try again here: {{app_url}}/dashboard",
      "If it happens again, just reply and I'll sort it out myself."
    ),
  },
  {
    key: "credits_added",
    label: "Credits added",
    subject: "A little something on your account",
    body: letter(
      "I've added {{credits_added}} to your BringBack account. You now have {{credits}} ready to use.",
      "Whenever you're ready: {{app_url}}/dashboard"
    ),
  },
  {
    key: "help_reply",
    label: "Reply to a message",
    subject: "About your message",
    body: letter("Thank you for writing in.", "", "If there's anything else, just reply. I read every message myself."),
  },
  {
    key: "welcome",
    label: "Welcome",
    subject: "Welcome to BringBack",
    body: letter(
      "Thank you for trusting us with your family's photos. I'm Harvansh, and I built BringBack.",
      "Whose photo are you hoping to bring back? Just reply and tell me. I read every message myself.",
      "You can start here: {{app_url}}/dashboard"
    ),
  },
  {
    key: "abandoned_checkout",
    label: "Stopped at checkout",
    subject: "Did something get in the way?",
    body: letter(
      "I saw you got as far as checkout and stopped. No pressure at all.",
      "If something went wrong, or you weren't sure how your photo would turn out, just reply and I'll help.",
      "Your pack is here whenever you're ready: {{app_url}}/pricing"
    ),
  },
  {
    key: "payment_failed",
    label: "Payment failed",
    subject: "Your payment didn't go through",
    body: letter(
      "Your payment didn't go through, and you haven't been charged for it. Sometimes a bank simply declines a new website.",
      "You can try again here: {{app_url}}/pricing",
      "If it keeps failing, just reply and I'll help you get it sorted."
    ),
  },
  {
    key: "purchase_thanks",
    label: "Thank you",
    subject: "Thank you for choosing BringBack",
    body: letter(
      "Thank you for your purchase. It means a great deal to me.",
      "One tip for the best results: photograph the print flat, in good light, with no glare.",
      "If any result isn't right, just reply and I'll make it right. Your photos are here: {{app_url}}/dashboard"
    ),
  },
  {
    key: "paid_no_generation",
    label: "Paid, hasn't started",
    subject: "Your credits are ready",
    body: letter(
      "You have {{credits}} ready, but you haven't made a photo yet. Did you get stuck on anything?",
      "Just reply and I'll walk you through it. Or start here: {{app_url}}/dashboard/restore"
    ),
  },
  {
    key: "feedback",
    label: "Ask how it went",
    subject: "How did your photo turn out?",
    body: letter("What's the one thing that didn't work the way you hoped?", "Just reply. I read every answer myself, and it decides what I fix next."),
  },
]

export function findTemplate(key: string | null | undefined) {
  return ADMIN_EMAIL_TEMPLATES.find((t) => t.key === key) ?? ADMIN_EMAIL_TEMPLATES[0]
}

export type TemplateContext = { tool?: string; credits_added?: string }

/** Fills what's known about the job at hand, leaving send-time placeholders for the server. */
export function fillTemplateContext(text: string, context: TemplateContext) {
  return text
    .replace(/\{\{\s*tool\s*\}\}/g, context.tool || "photo")
    .replace(/\{\{\s*credits_added\s*\}\}/g, context.credits_added || "some credits")
}

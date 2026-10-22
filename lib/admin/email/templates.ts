/**
 * Starting points for one-to-one founder emails from the admin panel.
 * Bodies are plain text: blank lines split paragraphs, URLs become links,
 * **text** is bold. Placeholders: {{name}}, {{email}}, {{credits}}, {{app_url}}.
 */
export type AdminEmailTemplate = {
  key: string
  label: string
  subject: string
  body: string
}

const SIGN_OFF = "Harvansh\nFounder, BringBack"

export const ADMIN_EMAIL_TEMPLATES: AdminEmailTemplate[] = [
  {
    key: "blank",
    label: "Blank",
    subject: "",
    body: `Hey {{name}},\n\n\n\n${SIGN_OFF}`,
  },
  {
    key: "welcome",
    label: "Welcome / just signed up",
    subject: "quick hello from BringBack",
    body: [
      "Hey {{name}},",
      "I'm Harvansh, the founder of BringBack. I saw you just signed up and wanted to say thanks personally.",
      "Whose photo are you hoping to bring back? If you're not sure how it'll turn out, or anything feels unclear, just reply to this email. I read every reply myself.",
      "You can start here: {{app_url}}/dashboard",
      SIGN_OFF,
    ].join("\n\n"),
  },
  {
    key: "tried_free",
    label: "Tried free, never paid",
    subject: "how did your first restoration turn out?",
    body: [
      "Hey {{name}},",
      "You tried BringBack on a photo a little while ago. I'd love to know honestly: did the result look right to you?",
      "If it did and you have more photos to restore, credits are here: {{app_url}}/pricing",
      "If it didn't, reply and tell me what looked off. I'll take a look at it myself.",
      SIGN_OFF,
    ].join("\n\n"),
  },
  {
    key: "abandoned_checkout",
    label: "Abandoned checkout",
    subject: "anything stop you at checkout?",
    body: [
      "Hey {{name}},",
      "I noticed you got as far as checkout but didn't finish. Totally fine, but I'd love to know why. Was it the price, a question about the results, or something not working?",
      "If something broke, reply and I'll sort it out personally. If you had a question, ask away.",
      "Here's the link if you want to pick up where you left off: {{app_url}}/pricing",
      SIGN_OFF,
    ].join("\n\n"),
  },
  {
    key: "purchase_thanks",
    label: "Thanks for purchasing",
    subject: "thank you for trusting BringBack",
    body: [
      "Hey {{name}},",
      "Thank you for buying credits. As a solo founder this genuinely means a lot.",
      "A tip for the best results: scan or photograph the original flat, in good light, without glare, and upload the highest resolution you have.",
      "If any result isn't right, reply here and I'll make it right.",
      "Your dashboard: {{app_url}}/dashboard",
      SIGN_OFF,
    ].join("\n\n"),
  },
  {
    key: "paid_no_generation",
    label: "Paid but hasn't started",
    subject: "your credits are waiting",
    body: [
      "Hey {{name}},",
      "You have {{credits}} credits ready, but you haven't restored a photo yet. Did you get stuck on the upload or anything else?",
      "Reply and tell me where you got stuck, and I'll help you through it.",
      "Start here: {{app_url}}/dashboard/restore",
      SIGN_OFF,
    ].join("\n\n"),
  },
  {
    key: "feedback",
    label: "Ask for feedback",
    subject: "how did your photos turn out?",
    body: [
      "Hey {{name}},",
      "I'd love to hear honestly how your photos turned out. Which results would you actually keep or share, and which ones missed?",
      "Your feedback directly shapes what I fix next. Just hit reply.",
      SIGN_OFF,
    ].join("\n\n"),
  },
  {
    key: "generation_failed",
    label: "Job failed – apology",
    subject: "sorry about your photo",
    body: [
      "Hey {{name}},",
      "Your last photo ran into a problem on our side, and I'm sorry about that. Failed jobs don't use up your credits.",
      "I'm looking into what went wrong. Reply to this email and I'll personally make sure your next one goes through.",
      SIGN_OFF,
    ].join("\n\n"),
  },
]

export function findTemplate(key: string | null | undefined) {
  return ADMIN_EMAIL_TEMPLATES.find((t) => t.key === key) ?? ADMIN_EMAIL_TEMPLATES[0]
}

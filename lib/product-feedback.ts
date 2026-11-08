/** Shared between the result control, the Help panel, the API and the admin view. */

export const FEEDBACK_TOOLS = ["restore", "family_portrait", "add_person", "remove_person", "animate", "hug"] as const
export type FeedbackTool = (typeof FEEDBACK_TOOLS)[number]

export type FeedbackOption = { value: string; label: string }

export const OTHER_REASON = "other"
export const MAX_FEEDBACK_NOTE_LENGTH = 300
export const MAX_HELP_MESSAGE_LENGTH = 1000
export const REVIEW_COPY_DAYS = 14

const FACE_CHANGED = { value: "face_changed", label: "A face changed" }
const FACE_MELTED = { value: "face_melted", label: "A face looks melted" }
const LOOKS_FAKE = { value: "looks_fake", label: "Looks fake" }
const SOMETHING_ELSE = { value: OTHER_REASON, label: "Something else" }

export const FEEDBACK_REASONS: Record<FeedbackTool, FeedbackOption[]> = {
  restore: [
    FACE_CHANGED,
    { value: "damage_left", label: "Damage is still there" },
    LOOKS_FAKE,
    { value: "colours_wrong", label: "Colours are wrong" },
    SOMETHING_ELSE,
  ],
  family_portrait: [
    FACE_CHANGED,
    FACE_MELTED,
    { value: "someone_missing", label: "Someone is missing" },
    LOOKS_FAKE,
    SOMETHING_ELSE,
  ],
  add_person: [
    FACE_CHANGED,
    FACE_MELTED,
    { value: "doesnt_fit", label: "They don't fit the photo" },
    LOOKS_FAKE,
    SOMETHING_ELSE,
  ],
  remove_person: [
    { value: "traces_left", label: "I can still see traces" },
    { value: "wrong_removed", label: "The wrong thing went" },
    { value: "background_wrong", label: "Background looks wrong" },
    FACE_CHANGED,
    SOMETHING_ELSE,
  ],
  animate: [
    FACE_CHANGED,
    { value: "movement_odd", label: "Movement looks odd" },
    LOOKS_FAKE,
    SOMETHING_ELSE,
  ],
  hug: [
    FACE_CHANGED,
    { value: "someone_missing", label: "Someone looks wrong" },
    { value: "movement_odd", label: "Movement looks odd" },
    LOOKS_FAKE,
    SOMETHING_ELSE,
  ],
}

export const HELP_TOPICS: FeedbackOption[] = [
  { value: "not_working", label: "Something isn't working" },
  { value: "result_wrong", label: "A result looks wrong" },
  { value: "billing", label: "Billing or a refund" },
  { value: "idea", label: "An idea" },
]

export const FEEDBACK_TOOL_LABELS: Record<FeedbackTool, string> = {
  restore: "Restore",
  family_portrait: "Family portrait",
  add_person: "Add person",
  remove_person: "Remove person",
  animate: "Animate",
  hug: "Nostalgic hug",
}

export function isFeedbackTool(value: unknown): value is FeedbackTool {
  return FEEDBACK_TOOLS.includes(value as FeedbackTool)
}

export function feedbackOptionLabel(options: FeedbackOption[], value: string | null | undefined) {
  return options.find((option) => option.value === value)?.label ?? value ?? ""
}

/** One line of plain text: control characters and line breaks removed, then trimmed to length. */
export function cleanFeedbackText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return ""
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, maxLength)
}

import { PHOTO_ACCEPT } from "./heic"

/**
 * Lets the first screen work before the card studio's code has arrived. Photos and cards chosen
 * early wait here, and the studio picks them up as soon as it's running.
 */
type Listener = () => void

let photos: File[] = []
let design: string | null = null
let input: HTMLInputElement | null = null
const listeners = new Set<Listener>()

const notify = () => listeners.forEach((listener) => listener())

/** The file input lives on the page itself, so it survives the screen swapping while the picker is open. */
export function pickCardPhotos() {
  if (!input) {
    const element = document.createElement("input")
    element.type = "file"
    element.accept = PHOTO_ACCEPT
    element.multiple = true
    element.setAttribute("aria-hidden", "true")
    element.tabIndex = -1
    element.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0"
    element.addEventListener("change", () => {
      const chosen = Array.from(element.files ?? [])
      element.value = ""
      if (!chosen.length) return
      photos = chosen
      notify()
    })
    document.body.appendChild(element)
    input = element
  }
  input.click()
}

export function queueCardDesign(id: string) {
  design = id
  notify()
}

export function takeCardQueue() {
  const taken = { photos, design }
  photos = []
  design = null
  return taken
}

export function subscribeCardQueue(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

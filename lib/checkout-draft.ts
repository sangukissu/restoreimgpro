/**
 * Keeps a tool's unsent photos and settings across the redirect to hosted checkout.
 *
 * The tools hold their work in React state, which a full-page redirect destroys. Just before
 * leaving for checkout the open tool's work is written to IndexedDB, then read back once when the
 * buyer returns. Drafts stay on this device, belong to one account and expire after two hours.
 */

export type CheckoutDraftTool = "family-portrait" | "add-person" | "remove-person" | "santa-camera"

export type CheckoutDraftSnapshot = {
  files: File[]
  settings: Record<string, unknown>
}

type StoredDraft = CheckoutDraftSnapshot & {
  id: string
  tool: CheckoutDraftTool
  userId: string
  expiresAt: number
}

type DraftSource = {
  tool: CheckoutDraftTool
  userId: string
  capture: () => CheckoutDraftSnapshot | null | Promise<CheckoutDraftSnapshot | null>
}

const DB_NAME = "bringback-checkout-drafts"
const STORE_NAME = "drafts"
const DRAFT_TTL_MS = 2 * 60 * 60 * 1000
const MAX_DRAFT_BYTES = 100 * 1024 * 1024
const SAVE_TIMEOUT_MS = 4000

function openDraftDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await openDraftDb()
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode)
      const request = run(transaction.objectStore(STORE_NAME))
      transaction.oncomplete = () => resolve(request ? request.result : undefined)
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

const draftId = (tool: CheckoutDraftTool, userId: string) => `${userId}:${tool}`

let activeSource: DraftSource | null = null

/** The open tool registers here so the payment modal, which lives in the layout, can reach it. */
export function registerCheckoutDraftSource(source: DraftSource) {
  activeSource = source
  return () => {
    if (activeSource === source) activeSource = null
  }
}

async function saveDraft(source: DraftSource) {
  const snapshot = await source.capture()
  if (!snapshot || snapshot.files.length === 0) return

  const totalBytes = snapshot.files.reduce((sum, file) => sum + file.size, 0)
  if (totalBytes > MAX_DRAFT_BYTES) return

  const draft: StoredDraft = {
    ...snapshot,
    id: draftId(source.tool, source.userId),
    tool: source.tool,
    userId: source.userId,
    expiresAt: Date.now() + DRAFT_TTL_MS,
  }
  await withStore("readwrite", (store) => store.put(draft))
}

/** Best effort and time-boxed: a storage problem must never stop someone from paying. */
export async function saveActiveCheckoutDraft() {
  const source = activeSource
  if (!source || typeof indexedDB === "undefined") return
  try {
    await Promise.race([
      saveDraft(source),
      new Promise((resolve) => setTimeout(resolve, SAVE_TIMEOUT_MS)),
    ])
  } catch {
    // The buyer only loses the convenience of having their work restored.
  }
}

/** Reads a draft and removes it, so it can only ever be restored once. */
export async function takeCheckoutDraft(
  tool: CheckoutDraftTool,
  userId: string,
): Promise<CheckoutDraftSnapshot | null> {
  if (typeof indexedDB === "undefined") return null
  try {
    const id = draftId(tool, userId)
    const draft = await withStore<StoredDraft | undefined>("readonly", (store) => store.get(id))
    if (!draft) return null
    await withStore("readwrite", (store) => store.delete(id))
    if (draft.userId !== userId || draft.expiresAt <= Date.now()) return null
    return { files: draft.files, settings: draft.settings }
  } catch {
    return null
  }
}

/** Removes expired drafts and every draft belonging to anyone other than `keepUserId`. */
export async function purgeCheckoutDrafts(keepUserId?: string) {
  if (typeof indexedDB === "undefined") return
  try {
    await withStore("readwrite", (store) => {
      const cursorRequest = store.openCursor()
      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result
        if (!cursor) return
        const draft = cursor.value as StoredDraft
        if (draft.userId !== keepUserId || draft.expiresAt <= Date.now()) cursor.delete()
        cursor.continue()
      }
    })
  } catch {
    // Expiry is still enforced when a draft is read.
  }
}

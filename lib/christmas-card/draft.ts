/** Keeps the card someone is making on their own device, so a refresh never costs them their work. */
const DB = "bringback-card-maker"
const STORE = "draft"
const KEY = "current"

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await open()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode)
      const request = action(transaction.objectStore(STORE))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onerror = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

export function saveCardDraft(value: unknown) {
  return run("readwrite", (store) => store.put(value, KEY)).catch(() => undefined)
}

export function loadCardDraft<T>() {
  return run<T | undefined>("readonly", (store) => store.get(KEY)).catch(() => undefined)
}

export function clearCardDraft() {
  return run("readwrite", (store) => store.delete(KEY)).catch(() => undefined)
}

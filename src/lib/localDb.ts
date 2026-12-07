import type { Mood, Muse, MusePhoto, MuseWithPhotos, Side } from './types'
import { uid } from './utils'

export interface MuseRecordInput {
  name: string
  side: Side
  category: string
  known_for: string
  comment: string
  mood: Mood
  country: string
  birth_date: string
  image_path: string | null
}

const DB_NAME = 'muses-carnet-db'
const DB_VERSION = 1
const STORE_MUSES = 'muses'
const STORE_PHOTOS = 'muse_photos'
const STORE_IMAGES = 'images'

let dbPromise: Promise<IDBDatabase> | null = null
const urlCache = new Map<string, string>()

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${uid()}-${uid()}`
}

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_MUSES)) {
        const muses = db.createObjectStore(STORE_MUSES, { keyPath: 'id' })
        muses.createIndex('side', 'side', { unique: false })
      }
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        const photos = db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' })
        photos.createIndex('muse_id', 'muse_id', { unique: false })
      }
      if (!db.objectStoreNames.contains(STORE_IMAGES)) {
        db.createObjectStore(STORE_IMAGES, { keyPath: 'path' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => {
      dbPromise = null
      reject(req.error ?? new Error("Impossible d'ouvrir la base locale."))
    }
  })
  return dbPromise
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Erreur IndexedDB'))
  })
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Transaction IndexedDB échouée'))
    tx.onabort = () => reject(tx.error ?? new Error('Transaction IndexedDB annulée'))
  })
}

export async function putImageBlob(path: string, blob: Blob): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(STORE_IMAGES, 'readwrite')
  tx.objectStore(STORE_IMAGES).put({ path, blob, created_at: new Date().toISOString() })
  await txDone(tx)

  // Refresh in-memory object URL if any
  const existing = urlCache.get(path)
  if (existing) URL.revokeObjectURL(existing)
  urlCache.set(path, URL.createObjectURL(blob))
}

export async function getImageUrl(path: string): Promise<string | null> {
  if (!path) return null
  if (/^(https?:|blob:|data:)/.test(path)) return path
  const cached = urlCache.get(path)
  if (cached) return cached

  const db = await openDb()
  const tx = db.transaction(STORE_IMAGES, 'readonly')
  const record = await reqToPromise<{ path: string; blob: Blob } | undefined>(
    tx.objectStore(STORE_IMAGES).get(path)
  )
  if (!record?.blob) return null

  const objectUrl = URL.createObjectURL(record.blob)
  urlCache.set(path, objectUrl)
  return objectUrl
}

export async function deleteImageBlobs(paths: string[]): Promise<void> {
  const filtered = paths.filter(Boolean)
  if (filtered.length === 0) return

  const db = await openDb()
  const tx = db.transaction(STORE_IMAGES, 'readwrite')
  const store = tx.objectStore(STORE_IMAGES)
  for (const path of filtered) {
    store.delete(path)
    const cached = urlCache.get(path)
    if (cached) {
      URL.revokeObjectURL(cached)
      urlCache.delete(path)
    }
  }
  await txDone(tx)
}

export async function listLocalMuses(side?: Side): Promise<MuseWithPhotos[]> {
  const db = await openDb()
  const tx = db.transaction([STORE_MUSES, STORE_PHOTOS], 'readonly')
  const museStore = tx.objectStore(STORE_MUSES)
  const photoStore = tx.objectStore(STORE_PHOTOS)

  const [rawMuses, rawPhotos] = await Promise.all([
    side
      ? reqToPromise<Muse[]>(museStore.index('side').getAll(side))
      : reqToPromise<Muse[]>(museStore.getAll()),
    reqToPromise<MusePhoto[]>(photoStore.getAll()),
  ])

  const byMuse = new Map<string, MusePhoto[]>()
  for (const p of rawPhotos) {
    const arr = byMuse.get(p.muse_id) || []
    arr.push(p)
    byMuse.set(p.muse_id, arr)
  }
  for (const arr of byMuse.values()) {
    arr.sort((a, b) => a.created_at.localeCompare(b.created_at))
  }

  return rawMuses
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((m) => ({ ...m, extra_photos: byMuse.get(m.id) || [] }))
}

export async function createLocalMuse(userId: string, input: MuseRecordInput): Promise<Muse> {
  const db = await openDb()
  const muse: Muse = {
    id: generateId(),
    user_id: userId,
    name: input.name.trim(),
    side: input.side,
    category: input.category.trim() || null,
    known_for: input.known_for.trim() || null,
    comment: input.comment.trim() || null,
    mood: input.mood,
    country: input.country || null,
    birth_date: input.birth_date || null,
    image_path: input.image_path,
    created_at: new Date().toISOString(),
  }
  const tx = db.transaction(STORE_MUSES, 'readwrite')
  tx.objectStore(STORE_MUSES).put(muse)
  await txDone(tx)
  return muse
}

export async function updateLocalMuse(id: string, input: MuseRecordInput): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(STORE_MUSES, 'readwrite')
  const store = tx.objectStore(STORE_MUSES)
  const existing = await reqToPromise<Muse | undefined>(store.get(id))
  if (!existing) throw new Error('Fiche introuvable.')

  const updated: Muse = {
    ...existing,
    name: input.name.trim(),
    side: input.side,
    category: input.category.trim() || null,
    known_for: input.known_for.trim() || null,
    comment: input.comment.trim() || null,
    mood: input.mood,
    country: input.country || null,
    birth_date: input.birth_date || null,
    image_path: input.image_path,
  }
  store.put(updated)
  await txDone(tx)
}

export async function deleteLocalMuse(muse: MuseWithPhotos): Promise<void> {
  const paths: string[] = []
  if (muse.image_path) paths.push(muse.image_path)
  for (const p of muse.extra_photos) paths.push(p.image_path)

  const db = await openDb()
  const tx = db.transaction([STORE_MUSES, STORE_PHOTOS], 'readwrite')
  const photoStore = tx.objectStore(STORE_PHOTOS)
  const existingPhotos = await reqToPromise<MusePhoto[]>(photoStore.index('muse_id').getAll(muse.id))
  for (const p of existingPhotos) {
    photoStore.delete(p.id)
  }
  tx.objectStore(STORE_MUSES).delete(muse.id)
  await txDone(tx)

  if (paths.length > 0) {
    await deleteImageBlobs(paths)
  }
}

export async function addLocalExtraPhotos(
  userId: string,
  museId: string,
  paths: string[]
): Promise<void> {
  if (paths.length === 0) return
  const db = await openDb()
  const tx = db.transaction(STORE_PHOTOS, 'readwrite')
  const store = tx.objectStore(STORE_PHOTOS)
  const now = Date.now()
  paths.forEach((p, idx) => {
    const row: MusePhoto = {
      id: generateId(),
      muse_id: museId,
      user_id: userId,
      image_path: p,
      created_at: new Date(now + idx).toISOString(),
    }
    store.put(row)
  })
  await txDone(tx)
}

export async function removeLocalExtraPhoto(photo: Pick<MusePhoto, 'id' | 'image_path'>): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(STORE_PHOTOS, 'readwrite')
  tx.objectStore(STORE_PHOTOS).delete(photo.id)
  await txDone(tx)
  await deleteImageBlobs([photo.image_path])
}

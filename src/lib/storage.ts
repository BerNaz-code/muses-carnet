import { deleteImageBlobs, putImageBlob } from './localDb'
import { uid } from './utils'

function extFromName(name: string): string {
  const parts = name.split('.')
  const ext = parts.length > 1 ? parts.pop()!.toLowerCase() : ''
  if (/^[a-z0-9]{2,5}$/.test(ext)) return ext
  return 'jpg'
}

/** Store an image locally in IndexedDB under the user's folder key. Returns the storage path. */
export async function uploadMuseImage(file: File, userId: string): Promise<string> {
  const ext = extFromName(file.name)
  const path = `${userId}/${Date.now()}-${uid()}.${ext}`
  await putImageBlob(path, file)
  return path
}

export async function deleteStoragePaths(paths: string[]): Promise<void> {
  await deleteImageBlobs(paths)
}

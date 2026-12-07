import { useEffect, useState } from 'react'
import { getImageUrl } from '../lib/localDb'

/**
 * Resolve local object URLs for a list of storage paths.
 * Returns a map path -> objectUrl.
 */
export function useSignedUrls(paths: Array<string | null | undefined>) {
  const [map, setMap] = useState<Record<string, string>>({})

  const key = paths.filter(Boolean).sort().join('|')

  useEffect(() => {
    const unique = Array.from(new Set(paths.filter((p): p is string => !!p)))
    const missing = unique.filter((p) => !map[p])
    if (missing.length === 0) return

    let cancelled = false
    ;(async () => {
      const entries = await Promise.all(
        missing.map(async (path) => [path, await getImageUrl(path)] as const)
      )
      if (cancelled) return
      setMap((prev) => {
        const next = { ...prev }
        let changed = false
        for (const [path, url] of entries) {
          if (url && next[path] !== url) {
            next[path] = url
            changed = true
          }
        }
        return changed ? next : prev
      })
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return map
}

/** Resolve a single local URL. */
export function useSignedUrl(path: string | null | undefined) {
  const map = useSignedUrls(path ? [path] : [])
  return path ? map[path] ?? null : null
}

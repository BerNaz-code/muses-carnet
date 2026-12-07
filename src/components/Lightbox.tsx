import { useEffect, useMemo, useState, useCallback } from 'react'
import type { MuseWithPhotos } from '../lib/types'
import { useSignedUrls } from '../hooks/useSignedUrls'
import { countryFlag, computeAge } from '../lib/utils'
import { IconClose, IconChevronLeft, IconChevronRight } from './Icons'

interface Props {
  muse: MuseWithPhotos
  initialIndex?: number // 0 = main image, 1..n = extra photos
  onClose: () => void
}

export function Lightbox({ muse, initialIndex = 0, onClose }: Props) {
  const paths = useMemo(() => {
    const arr: string[] = []
    if (muse.image_path) arr.push(muse.image_path)
    for (const p of muse.extra_photos) arr.push(p.image_path)
    return arr
  }, [muse])

  const urlMap = useSignedUrls(paths)
  const [index, setIndex] = useState(() => Math.min(Math.max(0, initialIndex), Math.max(0, paths.length - 1)))

  const count = paths.length
  const safeIndex = count === 0 ? 0 : ((index % count) + count) % count
  const currentPath = paths[safeIndex]
  const currentUrl = currentPath ? urlMap[currentPath] : null

  const goPrev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count])
  const goNext = useCallback(() => setIndex((i) => (i + 1) % count), [count])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, goPrev, goNext])

  // Touch swipe
  useEffect(() => {
    let startX = 0
    let startY = 0
    let tracking = false
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
      tracking = true
    }
    const onEnd = (e: TouchEvent) => {
      if (!tracking) return
      tracking = false
      const t = e.changedTouches[0]
      const dx = t.clientX - startX
      const dy = t.clientY - startY
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) goNext()
        else goPrev()
      }
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [goNext, goPrev])

  const age = computeAge(muse.birth_date)
  const flag = countryFlag(muse.country)

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white" role="dialog" aria-modal="true">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {flag && <span className="text-lg leading-none">{flag}</span>}
            <h2 className="font-serif truncate text-2xl leading-tight sm:text-3xl">{muse.name}</h2>
          </div>
          <p className="mt-0.5 truncate text-xs text-white/60">
            {[muse.category, age !== null ? `${age} ans` : null, muse.known_for]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/60">
            {count === 0 ? 0 : safeIndex + 1} / {count}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Fermer"
          >
            <IconClose size={20} />
          </button>
        </div>
      </div>

      {/* Main image area */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-2 sm:px-16">
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20 sm:left-4"
              aria-label="Photo précédente"
            >
              <IconChevronLeft size={24} />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20 sm:right-4"
              aria-label="Photo suivante"
            >
              <IconChevronRight size={24} />
            </button>
          </>
        )}

        <div className="flex h-full w-full items-center justify-center">
          {currentUrl ? (
            <img
              src={currentUrl}
              alt={muse.name}
              className="max-h-full max-w-full select-none rounded-sm object-contain"
              draggable={false}
            />
          ) : (
            <div className="flex h-64 w-48 items-center justify-center rounded-xl bg-white/5 text-white/40">
              {count === 0 ? 'Aucune photo' : 'Chargement…'}
            </div>
          )}
        </div>
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="border-t border-white/10 px-4 py-3">
          <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto pb-1">
            {paths.map((p, i) => {
              const url = urlMap[p]
              const active = i === safeIndex
              return (
                <button
                  key={p + i}
                  type="button"
                  onClick={() => setIndex(i)}
                  className="relative h-16 w-12 flex-shrink-0 overflow-hidden rounded-md border-2 transition sm:h-20 sm:w-14"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'transparent',
                    opacity: active ? 1 : 0.55,
                  }}
                  aria-label={`Photo ${i + 1}`}
                  aria-current={active ? 'true' : undefined}
                >
                  {url ? (
                    <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="h-full w-full bg-white/10" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

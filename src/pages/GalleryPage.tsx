import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAllMuses } from '../hooks/useMuses'
import { useSide } from '../contexts/SideContext'
import { useSignedUrls } from '../hooks/useSignedUrls'
import type { MuseWithPhotos, Side } from '../lib/types'
import { Lightbox } from '../components/Lightbox'
import { MuseMascot } from '../components/MuseMascot'
import { ErrorState } from '../components/ErrorState'
import { IconPlus } from '../components/Icons'
import { cn } from '../lib/utils'
import { haptic } from '../lib/haptics'

interface GalleryItem {
  key: string
  muse: MuseWithPhotos
  path: string
  extraCount: number
  initialIndex: number
}

function GalleryTile({
  item,
  url,
  onOpen,
}: {
  item: GalleryItem
  url: string | null
  onOpen: () => void
}) {
  const [loaded, setLoaded] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        haptic('light')
        onOpen()
      }}
      className="masonry-item group relative block w-full overflow-hidden rounded-[4px] focus:outline-none focus-visible:ring-2"
      style={{
        background: 'rgba(255,255,255,0.04)',
        // @ts-expect-error CSS var for ring color
        '--tw-ring-color': 'var(--accent)',
      }}
      aria-label={`Ouvrir ${item.muse.name}`}
    >
      {url ? (
        <img
          src={url}
          alt={item.muse.name}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className={cn(
            'block h-auto w-full transition duration-500 group-hover:scale-[1.02] group-hover:brightness-95',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      ) : (
        <div className="aspect-[3/4] w-full animate-pulse" style={{ background: 'rgba(255,255,255,0.06)' }} />
      )}
      <div className="pointer-events-none absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/10" />

      {item.extraCount > 0 && item.initialIndex === 0 && (
        <span
          className="absolute right-1.5 top-1.5 inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-white shadow"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          title={`${item.extraCount} photo(s) en plus`}
        >
          +{item.extraCount}
        </span>
      )}

      <span
        className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full opacity-70"
        style={{ background: item.muse.side === 'femme' ? '#e8b4c0' : '#9bb8d6' }}
      />
    </button>
  )
}

export function GalleryPage() {
  const { muses, loading, error, refetch } = useAllMuses()
  const { setSide } = useSide()
  const [filterSide, setFilterSide] = useState<'all' | Side>('all')
  const [lightbox, setLightbox] = useState<{ muse: MuseWithPhotos; index: number } | null>(null)

  const items = useMemo<GalleryItem[]>(() => {
    const list = filterSide === 'all' ? muses : muses.filter((m) => m.side === filterSide)
    const out: GalleryItem[] = []
    for (const m of list) {
      const extraCount = m.extra_photos.length
      if (m.image_path) {
        out.push({
          key: `${m.id}:main`,
          muse: m,
          path: m.image_path,
          extraCount,
          initialIndex: 0,
        })
      }
      m.extra_photos.forEach((p, idx) => {
        out.push({
          key: `${m.id}:extra:${p.id}`,
          muse: m,
          path: p.image_path,
          extraCount,
          initialIndex: (m.image_path ? 1 : 0) + idx,
        })
      })
    }
    return out
  }, [muses, filterSide])

  const paths = useMemo(() => items.map((i) => i.path), [items])
  const urlMap = useSignedUrls(paths)

  const counts = useMemo(() => {
    const femme = muses.filter((m) => m.side === 'femme').length
    const homme = muses.filter((m) => m.side === 'homme').length
    return { all: muses.length, femme, homme }
  }, [muses])

  const setFilter = (v: 'all' | Side) => {
    haptic('light')
    setFilterSide(v)
    if (v !== 'all') setSide(v)
  }

  return (
    <div className="mx-auto max-w-[1600px] px-2 pb-32 pt-5 sm:px-4 sm:pt-7">
      <div className="mb-5 flex flex-col gap-3 px-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: 'var(--muted)' }}>
            Mur visuel
          </p>
          <h1 className="font-serif mt-1 text-4xl leading-none tracking-tight sm:text-5xl" style={{ color: 'var(--fg)' }}>
            Galerie
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            Toutes tes images, sans bruit. Clique pour voir la fiche.
          </p>
        </div>
        <div className="flex items-center gap-1 self-start rounded-full border p-1" style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.03)' }}>
          {([
            { value: 'all', label: 'Tout', count: counts.all },
            { value: 'femme', label: 'Femmes', count: counts.femme },
            { value: 'homme', label: 'Hommes', count: counts.homme },
          ] as const).map((opt) => {
            const active = filterSide === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value)}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-[0.96]"
                style={{
                  background: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--fg)' : 'var(--muted)',
                }}
              >
                {opt.label} <span className="opacity-60">{opt.count}</span>
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <div className="masonry px-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="masonry-item animate-pulse rounded-[4px]"
              style={{ height: `${180 + (i % 4) * 60}px`, background: 'rgba(255,255,255,0.05)' }}
            />
          ))}
        </div>
      ) : error ? (
        <div className="mx-2">
          <ErrorState
            title="Impossible de charger la galerie"
            detail={error}
            onRetry={refetch}
          />
        </div>
      ) : items.length === 0 ? (
        <div
          className="fade-up mx-2 flex flex-col items-center justify-center rounded-3xl border px-6 py-16 text-center"
          style={{ borderColor: 'var(--border)', background: 'color-mix(in srgb, var(--bg-elev) 55%, transparent)' }}
        >
          <MuseMascot variant="empty" />
          <p className="font-serif text-3xl" style={{ color: 'var(--fg)' }}>Ta galerie est encore vide</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Ajoute des photos à tes fiches depuis le carnet, elles apparaîtront ici automatiquement.
          </p>
          <Link to="/" className="btn-primary mt-6">
            <IconPlus size={17} />
            <span>Ouvrir le carnet</span>
          </Link>
        </div>
      ) : (
        <div className="masonry px-1">
          {items.map((item) => (
            <GalleryTile
              key={item.key}
              item={item}
              url={urlMap[item.path] || null}
              onOpen={() => setLightbox({ muse: item.muse, index: item.initialIndex })}
            />
          ))}
        </div>
      )}

      <p className="mt-6 px-2 text-center text-[11px]" style={{ color: 'var(--muted)' }}>
        {items.length} image{items.length > 1 ? 's' : ''} · affichage privé
      </p>

      {lightbox && (
        <Lightbox
          muse={lightbox.muse}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  )
}

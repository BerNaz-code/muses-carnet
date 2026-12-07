import type { MuseWithPhotos } from '../lib/types'
import { MOOD_META } from '../lib/types'
import { computeAge, countryFlag, cn } from '../lib/utils'
import { useSignedUrl } from '../hooks/useSignedUrls'
import { IconEdit, IconTrash } from './Icons'

interface Props {
  muse: MuseWithPhotos
  onEdit: (m: MuseWithPhotos) => void
  onDelete: (m: MuseWithPhotos) => void
}

export function MuseCard({ muse, onEdit, onDelete }: Props) {
  const imageUrl = useSignedUrl(muse.image_path)
  const age = computeAge(muse.birth_date)
  const flag = countryFlag(muse.country)
  const mood = MOOD_META[muse.mood]

  return (
    <article
      className="group relative overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-0.5"
      style={{
        background: 'color-mix(in srgb, var(--bg-elev) 88%, transparent)',
        borderColor: 'var(--border)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.18)',
      }}
    >
      <div className="relative aspect-[3/4] overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)' }}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={muse.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-serif text-5xl" style={{ color: 'var(--border)' }}>
              {muse.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {/* top gradient */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent" />
        {/* bottom gradient */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* mood badge */}
        <div className="absolute left-2.5 top-2.5">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium backdrop-blur-sm"
            style={{ background: 'rgba(0,0,0,0.35)', color: '#fff' }}
            title={mood.label}
          >
            <span className="text-sm leading-none">{mood.emoji}</span>
            <span className="hidden sm:inline">{mood.label}</span>
          </span>
        </div>

        {/* extra photos count */}
        {muse.extra_photos.length > 0 && (
          <div className="absolute right-2.5 top-2.5">
            <span
              className="inline-flex items-center rounded-full px-2 py-1 text-[10px] font-medium backdrop-blur-sm"
              style={{ background: 'rgba(0,0,0,0.35)', color: '#fff' }}
              title={`${muse.extra_photos.length} photo(s) additionnelle(s)`}
            >
              +{muse.extra_photos.length}
            </span>
          </div>
        )}

        {/* hover actions */}
        <div className="absolute right-2.5 bottom-2.5 flex translate-y-1 gap-1.5 opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(muse)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition hover:scale-105"
            style={{ background: 'rgba(0,0,0,0.45)', color: '#fff' }}
            aria-label={`Modifier ${muse.name}`}
            title="Modifier"
          >
            <IconEdit size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(muse)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition hover:scale-105"
            style={{ background: 'rgba(0,0,0,0.45)', color: '#f2b6b6' }}
            aria-label={`Supprimer ${muse.name}`}
            title="Supprimer"
          >
            <IconTrash size={15} />
          </button>
        </div>

        {/* name overlay on image bottom */}
        <div className="absolute inset-x-0 bottom-0 p-3 pt-10">
          <h3 className="font-serif text-[22px] leading-tight text-white drop-shadow-sm">
            {muse.name}
          </h3>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-white/85">
            {flag && <span className="text-sm leading-none">{flag}</span>}
            {age !== null && <span>{age} ans</span>}
            {muse.category && (
              <>
                {(flag || age !== null) && <span className="text-white/40">·</span>}
                <span className="truncate">{muse.category}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* footer info */}
      {(muse.known_for || muse.comment) && (
        <div className="px-3 py-2.5">
          {muse.known_for && (
            <p className="truncate text-[11px]" style={{ color: 'var(--muted)' }}>
              {muse.known_for}
            </p>
          )}
          {muse.comment && (
            <p
              className={cn('mt-1 text-[12px] leading-relaxed', !muse.known_for ? '' : 'line-clamp-2')}
              style={{ color: 'color-mix(in srgb, var(--fg) 82%, transparent)' }}
            >
              {muse.comment}
            </p>
          )}
        </div>
      )}
    </article>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useSide } from '../contexts/SideContext'
import { useMuses, type MuseInput } from '../hooks/useMuses'
import type { MuseWithPhotos, Mood } from '../lib/types'
import { MuseCard } from '../components/MuseCard'
import { MuseEditor } from '../components/MuseEditor'
import { MuseMascot } from '../components/MuseMascot'
import { ErrorState } from '../components/ErrorState'
import { Toast, type ToastData } from '../components/Toast'
import { IconPlus, IconSearch, IconFilter } from '../components/Icons'
import { normalize, moodRank, countryName } from '../lib/utils'
import { uploadMuseImage } from '../lib/storage'
import { haptic } from '../lib/haptics'

type SortKey = 'recent' | 'alpha' | 'mood'

const MOOD_FILTERS: Array<{ value: '' | Mood; label: string }> = [
  { value: '', label: 'Toutes' },
  { value: 'wife', label: '💍 Wife' },
  { value: 'like', label: '😍 Like' },
  { value: 'meh', label: '😐 Meh' },
]

const UNDO_DELAY_MS = 5000

export function HomePage() {
  const { user } = useAuth()
  const { side } = useSide()
  const { muses, loading, error, refetch, createMuse, updateMuse, deleteMuse, addExtraPhotos, removeExtraPhoto } =
    useMuses(side)

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [countryFilter, setCountryFilter] = useState('')
  const [moodFilter, setMoodFilter] = useState<'' | Mood>('')
  const [sort, setSort] = useState<SortKey>('recent')
  const [showFilters, setShowFilters] = useState(false)

  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<MuseWithPhotos | null>(null)
  const [pendingDeleteIds, setPendingDeleteIds] = useState<Set<string>>(() => new Set())
  const [toast, setToast] = useState<ToastData | null>(null)

  const toastTimerRef = useRef<number | null>(null)
  const deleteTimersRef = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      deleteTimersRef.current.forEach((timer) => window.clearTimeout(timer))
      deleteTimersRef.current.clear()
    }
  }, [])

  const showToast = (next: Omit<ToastData, 'id'>) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    const durationMs = next.durationMs ?? 2800
    setToast({ ...next, id: Date.now(), durationMs })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
    }, durationMs)
  }

  const visibleMuses = useMemo(
    () => muses.filter((m) => !pendingDeleteIds.has(m.id)),
    [muses, pendingDeleteIds]
  )

  const editing = useMemo(
    () => (editingId ? visibleMuses.find((m) => m.id === editingId) ?? null : null),
    [visibleMuses, editingId]
  )

  const categories = useMemo(() => {
    const set = new Set<string>()
    visibleMuses.forEach((m) => {
      if (m.category?.trim()) set.add(m.category.trim())
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'))
  }, [visibleMuses])

  const countries = useMemo(() => {
    const set = new Set<string>()
    visibleMuses.forEach((m) => {
      if (m.country) set.add(m.country)
    })
    return Array.from(set)
      .map((code) => ({ code, name: countryName(code) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  }, [visibleMuses])

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    let list = visibleMuses.filter((m) => {
      if (categoryFilter && (m.category || '') !== categoryFilter) return false
      if (countryFilter && (m.country || '') !== countryFilter) return false
      if (moodFilter && m.mood !== moodFilter) return false
      if (q) {
        const hay = normalize(
          [m.name, m.category || '', m.known_for || '', m.comment || '', countryName(m.country)].join(' ')
        )
        if (!hay.includes(q)) return false
      }
      return true
    })

    list = [...list].sort((a, b) => {
      if (sort === 'alpha') return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
      if (sort === 'mood') {
        const d = moodRank(b.mood) - moodRank(a.mood)
        if (d !== 0) return d
        return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
    return list
  }, [visibleMuses, query, categoryFilter, countryFilter, moodFilter, sort])

  const activeFilterCount = [categoryFilter, countryFilter, moodFilter].filter(Boolean).length
  const hasSearchOrFilters = activeFilterCount > 0 || query.trim().length > 0

  const resetAllFilters = () => {
    haptic('light')
    setQuery('')
    setCategoryFilter('')
    setCountryFilter('')
    setMoodFilter('')
  }

  const openCreate = () => {
    haptic('light')
    setEditingId(null)
    setEditorOpen(true)
  }
  const openEdit = (m: MuseWithPhotos) => {
    haptic('light')
    setEditingId(m.id)
    setEditorOpen(true)
  }

  const handleSave = async (input: MuseInput, pendingExtraFiles: File[]) => {
    if (editing) {
      await updateMuse(editing.id, input)
      haptic('success')
      showToast({ message: `« ${input.name} » mise à jour.` })
    } else {
      const created = await createMuse(input)
      if (pendingExtraFiles.length > 0 && user) {
        const paths: string[] = []
        for (const file of pendingExtraFiles) {
          const path = await uploadMuseImage(file, user.id)
          paths.push(path)
        }
        await addExtraPhotos(created.id, paths)
      }
      haptic('success')
      showToast({ message: `« ${input.name} » ajoutée au carnet.` })
    }
  }

  const handleAddExtraPhotos = async (museId: string, files: File[]) => {
    if (!user) return
    const paths: string[] = []
    for (const file of files) {
      const path = await uploadMuseImage(file, user.id)
      paths.push(path)
    }
    await addExtraPhotos(museId, paths)
    haptic('success')
  }

  const handleRemoveExtraPhoto = async (photo: { id: string; image_path: string }) => {
    await removeExtraPhoto(photo as any)
    haptic('light')
  }

  const handleDelete = () => {
    if (!confirmDelete) return
    const target = confirmDelete
    setConfirmDelete(null)
    haptic('warning')

    setPendingDeleteIds((prev) => {
      const next = new Set(prev)
      next.add(target.id)
      return next
    })

    const timerId = window.setTimeout(async () => {
      deleteTimersRef.current.delete(target.id)
      try {
        await deleteMuse(target)
      } finally {
        setPendingDeleteIds((prev) => {
          const next = new Set(prev)
          next.delete(target.id)
          return next
        })
      }
    }, UNDO_DELAY_MS)

    deleteTimersRef.current.set(target.id, timerId)

    showToast({
      message: `« ${target.name} » supprimée.`,
      durationMs: UNDO_DELAY_MS,
      actionLabel: 'Annuler',
      onAction: () => {
        const activeTimer = deleteTimersRef.current.get(target.id)
        if (activeTimer) {
          window.clearTimeout(activeTimer)
          deleteTimersRef.current.delete(target.id)
        }
        setPendingDeleteIds((prev) => {
          const next = new Set(prev)
          next.delete(target.id)
          return next
        })
        haptic('light')
        showToast({ message: `« ${target.name} » restaurée.`, durationMs: 2000 })
      },
    })
  }

  const sideLabel = side === 'femme' ? 'Femmes' : 'Hommes'
  const sideSubtitle =
    side === 'femme' ? 'Les femmes qui marquent ton imaginaire.' : 'Les hommes qui retiennent ton attention.'

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 sm:pt-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: 'var(--muted)' }}>
            Univers {sideLabel.toLowerCase()}
          </p>
          <h1 className="font-serif mt-1 text-4xl leading-none tracking-tight sm:text-5xl" style={{ color: 'var(--fg)' }}>
            {sideLabel}
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            {sideSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="chip">
            {hasSearchOrFilters
              ? `${filtered.length} sur ${visibleMuses.length} ${visibleMuses.length > 1 ? 'fiches' : 'fiche'}`
              : `${visibleMuses.length} ${visibleMuses.length > 1 ? 'fiches' : 'fiche'}`}
          </span>
          <button type="button" onClick={openCreate} className="btn-primary">
            <IconPlus size={17} />
            <span>Ajouter</span>
          </button>
        </div>
      </div>

      {/* Search + filters */}
      <div
        className="mb-6 rounded-2xl border p-3 sm:p-4"
        style={{
          background: 'color-mix(in srgb, var(--bg-elev) 72%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }}>
              <IconSearch size={17} />
            </span>
            <input
              type="search"
              className="input-field !pl-10"
              placeholder="Rechercher un nom, une catégorie, une note…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                haptic('light')
                setShowFilters((v) => !v)
              }}
              className="btn-ghost !px-3"
              aria-expanded={showFilters}
              aria-controls="filters-panel"
            >
              <IconFilter size={16} />
              <span>Filtres</span>
              {activeFilterCount > 0 && (
                <span
                  className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-semibold"
                  style={{ background: 'var(--accent)', color: '#1a1215' }}
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
            <div className="relative">
              <select
                className="input-field !w-auto appearance-none pr-8"
                value={sort}
                onChange={(e) => {
                  haptic('light')
                  setSort(e.target.value as SortKey)
                }}
                aria-label="Trier par"
              >
                <option value="recent">Récents</option>
                <option value="alpha">A → Z</option>
                <option value="mood">Top réactions</option>
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: 'var(--muted)' }}>▾</span>
            </div>
          </div>
        </div>

        {showFilters && (
          <div id="filters-panel" className="slide-up mt-3 grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-3" style={{ borderColor: 'var(--border)' }}>
            <div>
              <label className="label">Catégorie</label>
              <select className="input-field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="">Toutes</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Nationalité</label>
              <select className="input-field" value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}>
                <option value="">Toutes</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Humeur</label>
              <select className="input-field" value={moodFilter} onChange={(e) => setMoodFilter(e.target.value as '' | Mood)}>
                {MOOD_FILTERS.map((m) => (
                  <option key={m.value || 'all'} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            {activeFilterCount > 0 && (
              <div className="sm:col-span-3">
                <button
                  type="button"
                  className="text-xs underline underline-offset-2"
                  style={{ color: 'var(--muted)' }}
                  onClick={() => {
                    haptic('light')
                    setCategoryFilter('')
                    setCountryFilter('')
                    setMoodFilter('')
                  }}
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] animate-pulse rounded-2xl border"
              style={{ background: 'rgba(255,255,255,0.04)', borderColor: 'var(--border)' }}
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Impossible de charger les fiches"
          detail={error}
          onRetry={refetch}
        />
      ) : filtered.length === 0 ? (
        <div
          className="fade-up flex flex-col items-center justify-center rounded-3xl border px-6 py-16 text-center"
          style={{ borderColor: 'var(--border)', background: 'color-mix(in srgb, var(--bg-elev) 55%, transparent)' }}
        >
          <MuseMascot variant={visibleMuses.length === 0 ? 'empty' : 'search'} />
          <h2 className="font-serif text-3xl" style={{ color: 'var(--fg)' }}>
            {visibleMuses.length === 0 ? 'Ton carnet attend sa première muse' : 'Aucune fiche ne correspond'}
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            {visibleMuses.length === 0
              ? `Ajoute ta première fiche ${side === 'femme' ? 'féminine' : 'masculine'} pour donner vie à cet univers.`
              : 'Essaie un autre mot-clé ou réinitialise tes filtres pour tout revoir.'}
          </p>
          {visibleMuses.length === 0 ? (
            <button type="button" onClick={openCreate} className="btn-primary mt-6">
              <IconPlus size={17} />
              <span>Créer une fiche</span>
            </button>
          ) : (
            <button type="button" onClick={resetAllFilters} className="btn-ghost mt-6">
              Réinitialiser la recherche
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((m, i) => (
            <div key={m.id} className="fade-up" style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}>
              <MuseCard muse={m} onEdit={openEdit} onDelete={(x) => setConfirmDelete(x)} />
            </div>
          ))}
        </div>
      )}

      {/* Floating toast with Undo support */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Editor */}
      {editorOpen && user && (
        <MuseEditor
          side={side}
          muse={editing}
          userId={user.id}
          onClose={() => {
            setEditorOpen(false)
            setEditingId(null)
          }}
          onSave={handleSave}
          onAddExtraPhotos={handleAddExtraPhotos}
          onRemoveExtraPhoto={handleRemoveExtraPhoto}
        />
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-5" role="dialog" aria-modal="true">
          <div className="fade-in absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setConfirmDelete(null)} />
          <div
            className="slide-up relative z-10 w-full max-w-sm rounded-2xl border p-6 shadow-soft"
            style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)' }}
          >
            <h3 className="font-serif text-2xl" style={{ color: 'var(--fg)' }}>Supprimer la fiche</h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Supprimer <span style={{ color: 'var(--fg)' }}>{confirmDelete.name}</span> ? Tu auras 5 secondes pour annuler avant la suppression définitive.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(null)}>
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-white transition active:scale-[0.96]"
                style={{ background: '#a14b5c' }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

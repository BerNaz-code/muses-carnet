import { useEffect, useMemo, useRef, useState } from 'react'
import type { Mood, MuseWithPhotos, Side } from '../lib/types'
import { MOOD_META } from '../lib/types'
import { COUNTRIES } from '../lib/countries'
import { cn, countryFlag } from '../lib/utils'
import { uploadMuseImage } from '../lib/storage'
import { useSignedUrl, useSignedUrls } from '../hooks/useSignedUrls'
import { IconClose, IconCamera, IconTrash, IconPlus } from './Icons'
import type { MuseInput } from '../hooks/useMuses'

interface Props {
  side: Side
  muse: MuseWithPhotos | null // null = create
  userId: string
  onClose: () => void
  onSave: (input: MuseInput, pendingExtraFiles: File[]) => Promise<void>
  onAddExtraPhotos: (museId: string, files: File[]) => Promise<void>
  onRemoveExtraPhoto: (photo: { id: string; image_path: string }) => Promise<void>
}

const MOODS: Mood[] = ['wife', 'like', 'meh']

export function MuseEditor({
  side,
  muse,
  userId,
  onClose,
  onSave,
  onAddExtraPhotos,
  onRemoveExtraPhoto,
}: Props) {
  const [name, setName] = useState(muse?.name ?? '')
  const [category, setCategory] = useState(muse?.category ?? '')
  const [knownFor, setKnownFor] = useState(muse?.known_for ?? '')
  const [comment, setComment] = useState(muse?.comment ?? '')
  const [mood, setMood] = useState<Mood>(muse?.mood ?? 'like')
  const [country, setCountry] = useState(muse?.country ?? '')
  const [birthDate, setBirthDate] = useState(muse?.birth_date ?? '')
  const [imagePath, setImagePath] = useState<string | null>(muse?.image_path ?? null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploadingMain, setUploadingMain] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Extra photos for existing muse
  const existingExtras = muse?.extra_photos ?? []
  const extraPaths = useMemo(() => existingExtras.map((p) => p.image_path), [existingExtras])
  const extraUrlMap = useSignedUrls(extraPaths)

  // Pending extra photos for new muse (or staged)
  const [pendingExtraFiles, setPendingExtraFiles] = useState<File[]>([])
  const [pendingExtraPreviews, setPendingExtraPreviews] = useState<string[]>([])
  const [uploadingExtras, setUploadingExtras] = useState(false)

  const mainInputRef = useRef<HTMLInputElement>(null)
  const extraInputRef = useRef<HTMLInputElement>(null)

  const existingMainUrl = useSignedUrl(!imagePreview ? imagePath : null)

  useEffect(() => {
    // lock body scroll
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
      pendingExtraPreviews.forEach((u) => URL.revokeObjectURL(u))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleMainFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    setUploadingMain(true)
    try {
      // local preview immediately
      const local = URL.createObjectURL(file)
      setImagePreview((prev) => {
        if (prev) URL.revokeObjectURL(prev)
        return local
      })
      const path = await uploadMuseImage(file, userId)
      setImagePath(path)
    } catch (e: any) {
      setError(e?.message || "Échec de l'upload de l'image.")
    } finally {
      setUploadingMain(false)
    }
  }

  const handleExtraFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setError(null)
    const list = Array.from(files)
    if (muse) {
      // existing muse: upload and attach immediately
      setUploadingExtras(true)
      try {
        await onAddExtraPhotos(muse.id, list)
      } catch (e: any) {
        setError(e?.message || "Échec de l'ajout des photos.")
      } finally {
        setUploadingExtras(false)
        if (extraInputRef.current) extraInputRef.current.value = ''
      }
    } else {
      // new muse: stage locally
      const previews = list.map((f) => URL.createObjectURL(f))
      setPendingExtraFiles((prev) => [...prev, ...list])
      setPendingExtraPreviews((prev) => [...prev, ...previews])
      if (extraInputRef.current) extraInputRef.current.value = ''
    }
  }

  const removePendingExtra = (index: number) => {
    setPendingExtraFiles((prev) => prev.filter((_, i) => i !== index))
    setPendingExtraPreviews((prev) => {
      const url = prev[index]
      if (url) URL.revokeObjectURL(url)
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Le nom est obligatoire.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const input: MuseInput = {
        name: name.trim(),
        side: muse?.side ?? side,
        category,
        known_for: knownFor,
        comment,
        mood,
        country,
        birth_date: birthDate,
        image_path: imagePath,
      }
      await onSave(input, pendingExtraFiles)
      onClose()
    } catch (e: any) {
      setError(e?.message || "Échec de l'enregistrement.")
    } finally {
      setSaving(false)
    }
  }

  const mainPreviewSrc = imagePreview || existingMainUrl || null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={muse ? 'Modifier la fiche' : 'Nouvelle fiche'}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className="slide-up relative z-10 flex max-h-[96dvh] w-full flex-col overflow-hidden rounded-t-3xl border sm:max-w-2xl sm:rounded-3xl"
        style={{
          background: 'var(--bg-elev)',
          borderColor: 'var(--border)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-4 border-b px-5 py-4"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em]" style={{ color: 'var(--muted)' }}>
              {muse ? 'Modifier' : 'Nouvelle fiche'}
            </p>
            <h2 className="font-serif text-2xl leading-tight" style={{ color: 'var(--fg)' }}>
              {muse ? muse.name : side === 'femme' ? 'Ajouter une muse' : 'Ajouter une figure'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10"
            style={{ color: 'var(--muted)' }}
            aria-label="Fermer"
          >
            <IconClose size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 pb-28">
            {error && (
              <div
                className="rounded-xl border px-4 py-3 text-sm"
                style={{
                  borderColor: 'rgba(240,120,120,0.35)',
                  background: 'rgba(240,120,120,0.08)',
                  color: '#f2b6b6',
                }}
              >
                {error}
              </div>
            )}

            {/* Main photo */}
            <div>
              <span className="label">Photo principale</span>
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => mainInputRef.current?.click()}
                  className="group relative aspect-[3/4] w-28 flex-shrink-0 overflow-hidden rounded-xl border transition hover:brightness-110"
                  style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.04)' }}
                >
                  {mainPreviewSrc ? (
                    <img src={mainPreviewSrc} alt="Aperçu" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2" style={{ color: 'var(--muted)' }}>
                      <IconCamera size={22} />
                      <span className="text-[10px] uppercase tracking-wider">Ajouter</span>
                    </div>
                  )}
                  {uploadingMain && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs text-white">
                      Upload…
                    </div>
                  )}
                </button>
                <div className="pt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  <p>Portrait ou photo principale.</p>
                  <p className="mt-1">JPG, PNG ou WebP. Stockée dans ton espace privé.</p>
                  {imagePath && !uploadingMain && (
                    <p className="mt-2" style={{ color: 'var(--accent)' }}>Image prête.</p>
                  )}
                </div>
                <input
                  ref={mainInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleMainFile(e.target.files?.[0])}
                />
              </div>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="muse-name" className="label">
                Nom <span style={{ color: 'var(--accent)' }}>*</span>
              </label>
              <input
                id="muse-name"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Léa Seydoux"
                required
                autoFocus
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Category */}
              <div>
                <label htmlFor="muse-category" className="label">Catégorie</label>
                <input
                  id="muse-category"
                  className="input-field"
                  list="category-suggestions"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Actrice, chanteuse…"
                />
                <datalist id="category-suggestions">
                  {['Actrice', 'Acteur', 'Chanteuse', 'Chanteur', 'Mannequin', 'Sportive', 'Sportif', 'Influenceuse', 'Influenceur', 'Personnalité'].map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              {/* Country */}
              <div>
                <label htmlFor="muse-country" className="label">Nationalité</label>
                <div className="relative">
                  <select
                    id="muse-country"
                    className="input-field appearance-none pr-10"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="">— Choisir —</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {countryFlag(c.code)} {c.name}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: 'var(--muted)' }}>▾</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Birth date */}
              <div>
                <label htmlFor="muse-birth" className="label">Date de naissance</label>
                <input
                  id="muse-birth"
                  type="date"
                  className="input-field"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
                <p className="mt-1.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                  L'âge est calculé automatiquement.
                </p>
              </div>

              {/* Mood */}
              <div>
                <span className="label">Réaction</span>
                <div className="flex gap-2">
                  {MOODS.map((m) => {
                    const meta = MOOD_META[m]
                    const active = mood === m
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMood(m)}
                        className={cn(
                          'flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-sm transition'
                        )}
                        style={{
                          borderColor: active ? 'var(--accent)' : 'var(--border)',
                          background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.03)',
                          color: active ? 'var(--fg)' : 'var(--muted)',
                        }}
                        aria-pressed={active}
                      >
                        <span className="text-base leading-none">{meta.emoji}</span>
                        <span className="text-xs">{meta.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Known for */}
            <div>
              <label htmlFor="muse-known" className="label">Connu(e) pour / rôle marquant</label>
              <input
                id="muse-known"
                className="input-field"
                value={knownFor}
                onChange={(e) => setKnownFor(e.target.value)}
                placeholder="Ex: La Vie d'Adèle, Spectre…"
              />
            </div>

            {/* Comment */}
            <div>
              <label htmlFor="muse-comment" className="label">Commentaire perso</label>
              <textarea
                id="muse-comment"
                className="input-field min-h-[90px] resize-y"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Une note, une vibe, un souvenir…"
              />
            </div>

            {/* Extra photos */}
            <div className="border-t pt-5" style={{ borderColor: 'var(--border)' }}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <span className="label mb-0">Photos additionnelles</span>
                  <p className="mt-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                    Pour la fiche et la galerie.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => extraInputRef.current?.click()}
                  className="btn-ghost !px-3 !py-2 text-xs"
                  disabled={uploadingExtras}
                >
                  <IconPlus size={15} />
                  <span>{uploadingExtras ? 'Ajout…' : 'Voir plus'}</span>
                </button>
                <input
                  ref={extraInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleExtraFiles(e.target.files)}
                />
              </div>

              {/* Existing extra photos (edit mode) */}
              {muse && existingExtras.length > 0 && (
                <div className="mb-3">
                  <p className="mb-2 text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
                    Photos enregistrées
                  </p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {existingExtras.map((photo) => {
                      const url = extraUrlMap[photo.image_path]
                      return (
                        <div
                          key={photo.id}
                          className="group relative aspect-[3/4] overflow-hidden rounded-lg border"
                          style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.04)' }}
                        >
                          {url ? (
                            <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="h-full w-full animate-pulse" style={{ background: 'rgba(255,255,255,0.05)' }} />
                          )}
                          <button
                            type="button"
                            onClick={() => onRemoveExtraPhoto(photo)}
                            className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-90 transition hover:bg-black/80"
                            aria-label="Supprimer cette photo"
                            title="Supprimer"
                          >
                            <IconTrash size={12} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Pending extra photos (create mode) */}
              {pendingExtraPreviews.length > 0 && (
                <div>
                  <p className="mb-2 text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
                    Nouvelles photos (ajoutées à l'enregistrement)
                  </p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {pendingExtraPreviews.map((src, i) => (
                      <div
                        key={src}
                        className="group relative aspect-[3/4] overflow-hidden rounded-lg border"
                        style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.04)' }}
                      >
                        <img src={src} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePendingExtra(i)}
                          className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-90 transition hover:bg-black/80"
                          aria-label="Retirer cette photo"
                          title="Retirer"
                        >
                          <IconClose size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {muse && existingExtras.length === 0 && pendingExtraPreviews.length === 0 && (
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Aucune photo additionnelle pour l'instant.
                </p>
              )}
              {!muse && pendingExtraPreviews.length === 0 && (
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Tu peux en ajouter maintenant, elles seront liées à la fiche après l'enregistrement.
                </p>
              )}
            </div>
          </div>

          {/* Sticky footer */}
          <div
            className="absolute inset-x-0 bottom-0 border-t px-5 py-4 backdrop-blur-md"
            style={{
              borderColor: 'var(--border)',
              background: 'color-mix(in srgb, var(--bg-elev) 88%, transparent)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={onClose} className="btn-ghost">
                Annuler
              </button>
              <button type="submit" className="btn-primary min-w-[140px]" disabled={saving || uploadingMain}>
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

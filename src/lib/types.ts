export type Side = 'femme' | 'homme'
export type Mood = 'wife' | 'like' | 'meh'

export interface Muse {
  id: string
  user_id: string
  name: string
  side: Side
  category: string | null
  known_for: string | null
  comment: string | null
  mood: Mood
  country: string | null // ISO 3166-1 alpha-2, e.g. "FR"
  birth_date: string | null // YYYY-MM-DD
  image_path: string | null
  created_at: string
}

export interface MusePhoto {
  id: string
  muse_id: string
  user_id: string
  image_path: string
  created_at: string
}

export interface MuseWithPhotos extends Muse {
  extra_photos: MusePhoto[]
}

export const MOOD_META: Record<Mood, { label: string; emoji: string; rank: number }> = {
  wife: { label: 'Wife', emoji: '💍', rank: 3 },
  like: { label: 'Like', emoji: '😍', rank: 2 },
  meh: { label: 'Meh', emoji: '😐', rank: 1 },
}

export const CATEGORIES_SUGGESTIONS = [
  'Actrice',
  'Acteur',
  'Chanteuse',
  'Chanteur',
  'Mannequin',
  'Sportive',
  'Sportif',
  'Influenceuse',
  'Influenceur',
  'Créatrice',
  'Créateur',
  'Personnalité',
]

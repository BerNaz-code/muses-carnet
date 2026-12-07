import type { Mood } from './types'
import { MOOD_META } from './types'

/** Compute age from a YYYY-MM-DD birth date string. */
export function computeAge(birthDate: string | null | undefined): number | null {
  if (!birthDate) return null
  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age >= 0 && age < 130 ? age : null
}

/** Format a YYYY-MM-DD date for display (fr-FR). */
export function formatDate(date: string | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Convert an ISO 3166-1 alpha-2 country code to a flag emoji. */
export function countryFlag(code: string | null | undefined): string {
  if (!code) return ''
  const cc = code.trim().toUpperCase()
  if (!/^[A-Z]{2}$/.test(cc)) return ''
  const offset = 0x1f1e6 - 65
  return String.fromCodePoint(cc.charCodeAt(0) + offset, cc.charCodeAt(1) + offset)
}

/** Return a display name for a country code using Intl.DisplayNames (fr). */
const regionNames =
  typeof Intl !== 'undefined' && typeof (Intl as any).DisplayNames === 'function'
    ? new (Intl as any).DisplayNames(['fr'], { type: 'region' })
    : null

export function countryName(code: string | null | undefined): string {
  if (!code) return ''
  try {
    return regionNames?.of(code.toUpperCase()) || code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

/** Sort rank for mood (higher = better). */
export function moodRank(mood: Mood): number {
  return MOOD_META[mood]?.rank ?? 0
}

/** Normalize string for search (lowercase, strip accents). */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

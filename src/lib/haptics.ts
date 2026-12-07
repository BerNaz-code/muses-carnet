export type HapticKind = 'light' | 'medium' | 'success' | 'warning'

const PATTERNS: Record<HapticKind, number | number[]> = {
  light: 10,
  medium: 22,
  success: [14, 40, 24],
  warning: [28, 30, 28],
}

export function haptic(kind: HapticKind = 'light'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(PATTERNS[kind])
  } catch {
    // Ignore on browsers that restrict vibration
  }
}

import { IconCheck, IconClose, IconUndo } from './Icons'

export interface ToastData {
  id: number
  message: string
  tone?: 'success' | 'neutral'
  durationMs?: number
  actionLabel?: string
  onAction?: () => void
}

export function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastData | null
  onDismiss: () => void
}) {
  if (!toast) return null
  const duration = toast.durationMs ?? 2800

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="pop-in fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-md"
      style={{
        background: 'color-mix(in srgb, var(--bg-elev) 92%, transparent)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <IconCheck size={15} />
          </span>
          <p className="truncate text-sm font-medium" style={{ color: 'var(--fg)' }}>
            {toast.message}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={toast.onAction}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-[0.96]"
              style={{ background: 'var(--accent)', color: '#141014' }}
            >
              <IconUndo size={13} />
              <span>{toast.actionLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-white/10"
            style={{ color: 'var(--muted)' }}
            aria-label="Fermer la notification"
          >
            <IconClose size={14} />
          </button>
        </div>
      </div>

      {/* Countdown progress bar */}
      <div className="h-[2px] w-full bg-white/5">
        <div
          className="toast-progress h-full origin-left"
          style={{
            background: 'var(--accent)',
            animationDuration: `${duration}ms`,
          }}
        />
      </div>
    </div>
  )
}

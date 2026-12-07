import { useEffect, useState } from 'react'
import { IconCheck, IconRefresh, IconWifiOff } from './Icons'
import { haptic } from '../lib/haptics'

export function OfflineBanner() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [justReconnected, setJustReconnected] = useState(false)

  useEffect(() => {
    const handleOffline = () => {
      setOnline(false)
      setJustReconnected(false)
      haptic('warning')
    }
    const handleOnline = () => {
      setOnline(true)
      setJustReconnected(true)
      haptic('success')
      window.setTimeout(() => setJustReconnected(false), 3200)
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  if (online && !justReconnected) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fade-in border-b px-4 py-2.5 text-xs sm:text-sm"
      style={
        online
          ? {
              background: 'color-mix(in srgb, var(--accent-soft) 90%, var(--bg))',
              borderColor: 'var(--border)',
              color: 'var(--fg)',
            }
          : {
              background: 'rgba(180, 92, 108, 0.16)',
              borderColor: 'rgba(240, 120, 120, 0.3)',
              color: '#f7d4d8',
            }
      }
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {online ? <IconCheck size={15} /> : <IconWifiOff size={15} />}
          <span>
            {online
              ? 'Connexion rétablie — ton carnet est de nouveau synchronisé.'
              : 'Connexion perdue — tu peux consulter ce qui est déjà chargé, mais les ajouts nécessitent internet.'}
          </span>
        </div>
        {!online && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition hover:bg-white/10"
            style={{ borderColor: 'rgba(240, 120, 120, 0.4)' }}
          >
            <IconRefresh size={13} />
            <span>Réessayer</span>
          </button>
        )}
      </div>
    </div>
  )
}

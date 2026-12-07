import { IconRefresh } from './Icons'
import { MuseMascot } from './MuseMascot'
import { haptic } from '../lib/haptics'

export function ErrorState({
  title,
  detail,
  onRetry,
}: {
  title: string
  detail?: string
  onRetry: () => void
}) {
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine

  return (
    <div
      className="fade-up flex flex-col items-center justify-center rounded-3xl border px-6 py-12 text-center"
      style={{
        borderColor: 'rgba(240, 120, 120, 0.3)',
        background: 'rgba(240, 120, 120, 0.06)',
      }}
    >
      <MuseMascot variant={isOffline ? 'offline' : 'error'} />
      <h2 className="font-serif text-3xl" style={{ color: 'var(--fg)' }}>
        {isOffline ? 'Tu sembles hors ligne' : title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed" style={{ color: '#f2b6b6' }}>
        {isOffline
          ? 'Vérifie ton Wi-Fi ou ta connexion mobile puis relance le chargement.'
          : detail || 'Une erreur inattendue est survenue pendant la récupération de tes données.'}
      </p>
      <p className="mt-3 text-xs" style={{ color: 'var(--muted)' }}>
        Pistes rapides : vérifie ta connexion internet ou recharge la page si ta session a expiré.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            haptic('light')
            onRetry()
          }}
          className="btn-primary"
        >
          <IconRefresh size={15} />
          <span>Réessayer</span>
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-ghost"
        >
          Recharger la page
        </button>
      </div>
    </div>
  )
}

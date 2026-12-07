import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export function LoginPage() {
  const { signInLocal } = useAuth()
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setLoading(true)
    try {
      await signInLocal()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
    >
      {/* ambient glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(232,180,192,0.25) 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(155,184,214,0.18) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-md text-center">
        <p className="mb-4 text-[11px] uppercase tracking-[0.35em]" style={{ color: 'var(--muted)' }}>
          Carnet visuel privé
        </p>
        <h1 className="font-serif text-6xl leading-none tracking-tight sm:text-7xl" style={{ color: 'var(--fg)' }}>
          Muses
        </h1>
        <p className="mx-auto mt-5 max-w-xs text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          Ton recueil personnel de personnalités qui t'inspirent. Privé, élégant, à ton image.
        </p>

        <div
          className="mx-auto mt-10 rounded-3xl border p-6 text-left shadow-soft backdrop-blur-sm"
          style={{
            background: 'color-mix(in srgb, var(--bg-elev) 85%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <p className="font-serif text-2xl" style={{ color: 'var(--fg)' }}>
            Entrer dans le carnet
          </p>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Mode local activé. Tes fiches et photos sont enregistrées directement dans ton navigateur, sans compte requis.
          </p>

          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="btn-primary mt-6 w-full py-3"
          >
            {loading ? 'Ouverture…' : 'Ouvrir mon carnet'}
          </button>
        </div>

        <p className="mt-8 text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>
          Stockage 100 % local (IndexedDB). Aucune donnée envoyée en ligne.
        </p>
      </div>
    </div>
  )
}

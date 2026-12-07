type MascotVariant = 'empty' | 'search' | 'offline' | 'error'

export function MuseMascot({ variant = 'empty' }: { variant?: MascotVariant }) {
  return (
    <div
      className="float-slow relative mb-5 flex h-24 w-24 items-center justify-center rounded-full border"
      style={{
        background: 'radial-gradient(circle at 35% 30%, var(--accent-soft), transparent 72%)',
        borderColor: 'var(--border)',
      }}
      aria-hidden="true"
    >
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        {/* Soft halo sparkle */}
        <path
          d="M50 10l1.4 3.4L55 15l-3.6 1.4L50 20l-1.4-3.6L45 15l3.6-1.6L50 10Z"
          fill="var(--accent)"
          opacity="0.85"
        />
        <circle cx="14" cy="18" r="1.8" fill="var(--accent)" opacity="0.45" />

        {/* Little notebook sprite body */}
        <rect
          x="16"
          y="16"
          width="32"
          height="36"
          rx="9"
          fill="var(--bg-elev)"
          stroke="var(--accent)"
          strokeWidth="1.8"
        />
        {/* Spine accent */}
        <path d="M23 17v34" stroke="var(--accent)" strokeOpacity="0.28" strokeWidth="1.4" />

        {/* Face expressions */}
        {variant === 'empty' && (
          <>
            <circle cx="31" cy="31" r="2.2" fill="var(--fg)" />
            <circle cx="41" cy="31" r="2.2" fill="var(--fg)" />
            <path
              d="M32.5 37.5c1.8 2 5.2 2 7 0"
              stroke="var(--accent)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {variant === 'search' && (
          <>
            <circle cx="30" cy="30" r="2" fill="var(--fg)" />
            <circle cx="40" cy="30" r="2" fill="var(--fg)" />
            <circle cx="44" cy="40" r="5" stroke="var(--accent)" strokeWidth="1.8" fill="var(--bg)" />
            <path d="M48 44l4 4" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {variant === 'offline' && (
          <>
            <path d="M28 31h5" stroke="var(--fg)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M38 31h5" stroke="var(--fg)" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M33 39c1.5-1.4 3.5-1.4 5 0"
              stroke="var(--muted)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {variant === 'error' && (
          <>
            <path d="M29 29l4 4m0-4l-4 4" stroke="#f2b6b6" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M39 29l4 4m0-4l-4 4" stroke="#f2b6b6" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M32.5 40c2-1.8 5-1.8 7 0"
              stroke="#f2b6b6"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  )
}

import { useSide } from '../contexts/SideContext'
import { cn } from '../lib/utils'
import { haptic } from '../lib/haptics'

export function SideToggle() {
  const { side, toggleSide } = useSide()
  const isFemme = side === 'femme'

  const handleToggle = () => {
    haptic('medium')
    toggleSide()
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={cn(
        'group fixed bottom-5 left-1/2 z-40 -translate-x-1/2',
        'flex items-center gap-3 rounded-full border px-2 py-2 pr-5 shadow-glow backdrop-blur-md transition-all duration-300',
        'hover:scale-[1.02] active:scale-[0.96]'
      )}
      style={{
        background: 'color-mix(in srgb, var(--bg-elev) 85%, transparent)',
        borderColor: 'var(--border)',
      }}
      aria-label={`Basculer vers l'univers ${isFemme ? 'Hommes' : 'Femmes'}`}
      title={`Basculer vers ${isFemme ? 'Hommes' : 'Femmes'}`}
    >
      <span
        className="relative flex h-10 w-20 items-center rounded-full p-1 transition-colors duration-300"
        style={{ background: 'rgba(255,255,255,0.06)' }}
      >
        <span
          className={cn(
            'absolute top-1 h-8 w-8 rounded-full shadow-md transition-all duration-300 ease-out',
            isFemme ? 'left-1' : 'left-[calc(100%-2.25rem)]'
          )}
          style={{ background: 'var(--accent)' }}
        />
        <span className="relative z-10 flex w-1/2 justify-center text-base" aria-hidden>
          <span className={cn('transition-opacity', isFemme ? 'opacity-100' : 'opacity-40')}>♀</span>
        </span>
        <span className="relative z-10 flex w-1/2 justify-center text-base" aria-hidden>
          <span className={cn('transition-opacity', !isFemme ? 'opacity-100' : 'opacity-40')}>♂</span>
        </span>
      </span>
      <span className="text-left">
        <span className="block text-[10px] uppercase tracking-[0.22em]" style={{ color: 'var(--muted)' }}>
          Univers
        </span>
        <span className="font-serif block text-[17px] leading-tight" style={{ color: 'var(--fg)' }}>
          {isFemme ? 'Femmes' : 'Hommes'}
        </span>
      </span>
    </button>
  )
}

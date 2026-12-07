import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Side } from '../lib/types'

interface SideContextValue {
  side: Side
  setSide: (s: Side) => void
  toggleSide: () => void
}

const SideContext = createContext<SideContextValue | undefined>(undefined)

const STORAGE_KEY = 'muses-side'

export function SideProvider({ children }: { children: ReactNode }) {
  const [side, setSideState] = useState<Side>(() => {
    if (typeof window === 'undefined') return 'femme'
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'homme' ? 'homme' : 'femme'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-side', side)
    window.localStorage.setItem(STORAGE_KEY, side)
  }, [side])

  const setSide = (s: Side) => setSideState(s)
  const toggleSide = () => setSideState((s) => (s === 'femme' ? 'homme' : 'femme'))

  return (
    <SideContext.Provider value={{ side, setSide, toggleSide }}>
      {children}
    </SideContext.Provider>
  )
}

export function useSide() {
  const ctx = useContext(SideContext)
  if (!ctx) throw new Error('useSide must be used within SideProvider')
  return ctx
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { SideProvider } from './contexts/SideContext'
import { LoginPage } from './pages/LoginPage'
import { HomePage } from './pages/HomePage'
import { GalleryPage } from './pages/GalleryPage'
import { TopBar } from './components/TopBar'
import { SideToggle } from './components/SideToggle'
import { OfflineBanner } from './components/OfflineBanner'

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="text-center">
        <p className="font-serif text-4xl" style={{ color: 'var(--fg)' }}>Muses</p>
        <p className="mt-3 text-sm" style={{ color: 'var(--muted)' }}>Chargement…</p>
      </div>
    </div>
  )
}

function AuthedApp() {
  return (
    <SideProvider>
      <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
        <TopBar />
        <OfflineBanner />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/galerie" element={<GalleryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <SideToggle />
      </div>
    </SideProvider>
  )
}

function RouterGate() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )
  }
  return <AuthedApp />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RouterGate />
      </BrowserRouter>
    </AuthProvider>
  )
}

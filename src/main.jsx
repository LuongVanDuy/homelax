import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ErrorBoundary from './components/ui/feedback/ErrorBoundary'
import AppProviders from './app/providers/AppProviders.tsx'
import { cleanupLegacyStorage } from './app/migrations/legacyStorage.ts'
import './index.css'
import App from './App.jsx'

cleanupLegacyStorage()

/** A slow or blocked font must not hold the page back for longer than this. */
const FONT_WAIT_MS = 1500
const fontReady = Promise.race([window.__fontReady, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))])

fontReady.then(() => createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <AppProviders>
        <App />
      </AppProviders>
    </ErrorBoundary>
  </StrictMode>,
))



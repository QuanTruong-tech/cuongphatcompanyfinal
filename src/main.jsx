import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import './index.css'
import App from './App.jsx'

import {
  SiteSettingsProvider
} from './contexts/SiteSettingsContext'

const rootElement = document.getElementById('root')

const app = (
  <StrictMode>
    <SiteSettingsProvider>
      <App />
    </SiteSettingsProvider>
  </StrictMode>
)

if (
  import.meta.env.DEV ||
  window.location.pathname !== '/'
) {
  createRoot(rootElement).render(app)
} else {
  hydrateRoot(rootElement, app)
}
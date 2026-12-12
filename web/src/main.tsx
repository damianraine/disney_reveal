import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

const rootEl = document.getElementById('root')!
rootEl.setAttribute('data-app-ready', 'true')
createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
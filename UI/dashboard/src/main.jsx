import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import { logToFile } from './utils/logger'

// Initial boot log
logToFile('Dynashift dashboard client initialized', 'sys')

// Capture any uncaught global errors
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    logToFile(`Uncaught error: ${e.message} at ${e.filename}:${e.lineno}`, 'warn')
  })
  window.addEventListener('unhandledrejection', (e) => {
    logToFile(`Unhandled rejection: ${e.reason}`, 'warn')
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

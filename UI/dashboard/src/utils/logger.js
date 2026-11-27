import { useStore } from '../store/useStore'

const LOG_KEY = 'dynashift_session_log'

export function logToFile(msg, type = 'sys') {
  const timestamp = new Date().toISOString()
  const line = `[${timestamp}] [${type.toUpperCase()}] ${msg}\n`
  
  // Push to Zustand store
  useStore.getState().addLog(msg, type)

  // Append to localStorage log buffer (keeping last 1000 lines)
  try {
    const existing = localStorage.getItem(LOG_KEY) || ''
    const lines = existing.split('\n')
    lines.push(line.trim())
    if (lines.length > 1000) lines.shift()
    localStorage.setItem(LOG_KEY, lines.join('\n'))
  } catch (e) {
    // ignore
  }

  // Send to backend server to append to physical log file on disk
  try {
    fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timestamp, type, msg }),
      keepalive: true
    }).catch(err => {
      console.warn('Failed to send log to /api/log', err)
    })
  } catch (e) {
    // ignore
  }

  // Expose download helper on window so user can download log file anytime
  if (typeof window !== 'undefined') {
    window.downloadLogs = () => {
      const content = localStorage.getItem(LOG_KEY) || ''
      const blob = new Blob([content], { type: 'text/plain' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `dynashift_${Date.now()}.log`
      a.click()
    }
  }
}

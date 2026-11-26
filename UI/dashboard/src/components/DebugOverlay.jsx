import React from 'react'
import { useStore } from '../store/useStore'
import './DebugOverlay.css'

export default function DebugOverlay() {
  const [isVisible, setIsVisible] = React.useState(false)
  const logs = useStore(s => s.logs)

  if (!isVisible) {
    return (
      <button 
        className="debug-toggle"
        onClick={() => setIsVisible(true)}
      >
        LOGS
      </button>
    )
  }

  return (
    <div className="debug-overlay">
      <div className="debug-header">
        <span>SYSTEM LOGS</span>
        <button onClick={() => setIsVisible(false)}>CLOSE</button>
      </div>
      <div className="debug-content">
        {logs.length === 0 && <div className="debug-empty">No logs yet...</div>}
        {logs.map(log => (
          <div key={log.id} className={`debug-line ${log.type}`}>
            <span className="debug-time">[{log.t}]</span>
            <span className="debug-type">[{log.type.toUpperCase()}]</span>
            <span className="debug-msg">{log.msg}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

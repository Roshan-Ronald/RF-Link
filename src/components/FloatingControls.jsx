import React from 'react'

export default function FloatingControls({ onClearAll, onExport, onFit, theme, setTheme }) {
  return (
    <div className="absolute right-6 top-6 z-40 floating-controls">
      <button className="fc-btn" title="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '🌙' : '🌤️'}</button>
      <button className="fc-btn" title="Export" onClick={onExport}>⬇️</button>
      <button className="fc-btn" title="Clear all" onClick={onClearAll}>🧹</button>
      <button className="fc-btn" title="Fit to bounds" onClick={onFit}>🔍</button>
    </div>
  )
}

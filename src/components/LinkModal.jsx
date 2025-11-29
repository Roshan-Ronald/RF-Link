import React, { useEffect, useRef, useState } from 'react'

export default function LinkModal({ open, link, onClose, onExportSingle, onPostLink }) {
  const preRef = useRef(null)
  const previousActive = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open) {
      previousActive.current = document.activeElement
      setTimeout(() => preRef.current?.focus?.(), 0)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      previousActive.current?.focus?.()
      setCopied(false)
    }
  }, [open])

  if (!open) return null

  const json = link ? JSON.stringify(link, null, 2) : '{}'

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(json)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch (e) {
      // ignore
    }
  }

  function handleExport() {
    onExportSingle && onExportSingle(link)
  }

  function handlePost() {
    onPostLink && onPostLink(link)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="absolute inset-0 bg-black/50" onClick={() => onClose && onClose()} />

      <div className="relative w-full max-w-2xl mx-auto bg-white/5 border border-white/10 rounded-lg p-4 shadow-lg backdrop-blur text-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Link JSON</h3>
            <div className="text-xs text-slate-300">Full link details for copy/export/post</div>
          </div>

          <div className="flex gap-2">
            <button className="px-3 py-1 rounded bg-zinc-800 text-white text-sm" onClick={handleCopy} aria-label="Copy JSON">
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button className="px-3 py-1 rounded bg-amber-500 text-black text-sm" onClick={handleExport} aria-label="Export link JSON">Export</button>
            {onPostLink && (
              <button className="px-3 py-1 rounded bg-sky-600 text-white text-sm" onClick={handlePost} aria-label="Post link JSON">POST</button>
            )}
            <button className="px-2 py-1 rounded border text-sm" onClick={() => onClose && onClose()} aria-label="Close modal">Close</button>
          </div>
        </div>

        <div className="mt-3">
          <pre ref={preRef} tabIndex={0} className="max-h-80 overflow-auto bg-white/5 p-3 rounded text-xs text-white/90">{json}</pre>
        </div>
      </div>
    </div>
  )
}

import React from 'react'

export default function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden></div>
      <div className="z-10">{children}</div>
    </div>
  )
}

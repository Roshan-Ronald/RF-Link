import React from 'react'
import { Polyline, Tooltip } from 'react-leaflet'
import { haversineDistanceMeters } from '../utils/geo'

export default function LinkPolyline({ link, towers = [], selected = false, onClick }) {
  const a = towers.find((t) => t.id === (link.fromId || link.from))
  const b = towers.find((t) => t.id === (link.toId || link.to))
  if (!a || !b) return null

  const positions = [[a.lat, a.lng], [b.lat, b.lng]]
  const distance = haversineDistanceMeters(a, b)
  const mid = [(a.lat + b.lat) / 2, (a.lng + b.lng) / 2]

  return (
    <Polyline
      positions={positions}
      pathOptions={{ color: selected ? '#ff7b00' : '#0077cc', weight: selected ? 5 : 3, opacity: 0.9 }}
      eventHandlers={{ click: (e) => { e.originalEvent.preventDefault(); onClick && onClick(link) } }}
    >
      <Tooltip permanent direction="center" offset={[0, 0]}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{(distance/1000).toFixed(2)} km • {link.frequencyGHz} GHz</div>
      </Tooltip>
    </Polyline>
  )
}

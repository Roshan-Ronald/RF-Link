import React from 'react'
import { Marker, Tooltip, Popup } from 'react-leaflet'
import L from 'leaflet'
function svgIcon(frequency, selected = false) {
  const size = selected ? 44 : 36
  const r = selected ? 7 : 6
  const bg = selected ? '#FFB020' : '#2b7cff'
  const text = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>
    <defs>
      <filter id='s' x='-50%' y='-50%' width='200%' height='200%'><feDropShadow dx='0' dy='2' stdDeviation='2' flood-color='#000' flood-opacity='0.2'/></filter>
    </defs>
    <g filter='url(#s)'>
      <circle cx='${size/2}' cy='${size/2 - 4}' r='${r}' fill='${bg}' />
    </g>
    <text x='50%' y='${size - 6}' text-anchor='middle' font-size='10' fill='white' font-family='Inter,Arial'>${frequency}</text>
  </svg>`
  return L.divIcon({ html: text, className: 'tower-icon', iconSize: [size, size], iconAnchor: [size / 2, size / 2] })
}

export default function TowerMarker({ tower, selected = false, onClick, onDelete, onEdit, onSelectForLink }) {
  const { lat, lng, frequencyGHz } = tower
  return (
    <Marker position={[lat, lng]} icon={svgIcon(frequencyGHz, selected)} eventHandlers={{ click: (e) => { e.originalEvent.preventDefault(); onClick && onClick(tower) } }}>
      <Tooltip direction="top" offset={[0, -12]}>
        <div className="text-xs">
          <div className="font-semibold">{tower.label || tower.id.slice(0,6)}</div>
          <div className="text-[11px] text-slate-300">{lat.toFixed(5)}, {lng.toFixed(5)}</div>
          <div className="mt-1 text-xs">{frequencyGHz} GHz</div>
        </div>
      </Tooltip>
      <Popup>
        <div className="min-w-[220px]">
          <div className="font-semibold mb-1">{tower.label || 'Tower'}</div>
          <div className="text-xs text-slate-500 mb-2">{lat.toFixed(6)}, {lng.toFixed(6)}</div>
          <div className="flex gap-2">
            <button className="px-2 py-1 bg-amber-500 rounded text-xs" onClick={() => onSelectForLink && onSelectForLink(tower)}>Select</button>
            <button className="px-2 py-1 bg-slate-200 rounded text-xs" onClick={() => {
              const newFreq = window.prompt('Frequency (GHz)', String(tower.frequencyGHz))
              if (newFreq === null) return
              const newLabel = window.prompt('Label (optional)', tower.label || '')
              onEdit && onEdit(tower.id, { frequencyGHz: Number(newFreq), label: newLabel })
            }}>Edit</button>
            <button className="px-2 py-1 bg-rose-500 rounded text-xs text-white" onClick={() => onDelete && onDelete(tower.id)}>Delete</button>
          </div>
        </div>
      </Popup>
    </Marker>
  )
}

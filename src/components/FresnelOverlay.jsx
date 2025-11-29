import React, { useEffect, useState } from 'react'
import { fresnelRadiusMeters } from '../utils/fresnel'
import { haversineDistanceMeters, bearingDegrees, destinationPoint } from '../utils/geo'
export default function FresnelOverlay({ link, towers = [], map, containerRef }) {
  const [geometry, setGeometry] = useState(null)

  useEffect(() => {
    if (!map || !link) return

    const a = towers.find((t) => t.id === link.fromId)
    const b = towers.find((t) => t.id === link.toId)
    if (!a || !b) return

    const totalMeters = haversineDistanceMeters(a, b)
    const freqHz = Number(link.frequencyGHz) * 1e9
    const rMeters = fresnelRadiusMeters(freqHz, totalMeters)
    const brng = bearingDegrees(a, b)
    const midpoint = destinationPoint(a, brng, totalMeters / 2)

    
    const pA = map.latLngToContainerPoint([a.lat, a.lng])
    const pB = map.latLngToContainerPoint([b.lat, b.lng])
    const pMid = map.latLngToContainerPoint([midpoint.lat, midpoint.lng])

    
    const perpPointGeo = destinationPoint(midpoint, brng + 90, rMeters)
    const pPerp = map.latLngToContainerPoint([perpPointGeo.lat, perpPointGeo.lng])

    const width = Math.max(30, Math.hypot(pB.x - pA.x, pB.y - pA.y))
    const height = Math.max(6, Math.hypot(pPerp.x - pMid.x, pPerp.y - pMid.y) * 2)
    const rotate = brng

    setGeometry({ pMid, width, height, rotate, rMeters, totalMeters })
  }, [map, link, towers])

  if (!geometry) return null

  const { pMid, width, height, rotate, rMeters, totalMeters } = geometry

  
  const left = pMid.x - width / 2
  const top = pMid.y - height / 2

  return (
    <svg className="fresnel-svg" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0%" stopColor="#ffd966" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ff7b00" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      <g transform={`translate(${left + width / 2}, ${top + height / 2}) rotate(${rotate})`}>
        <ellipse cx={0} cy={0} rx={width / 2} ry={height / 2} fill="url(#g1)" stroke="#ff9f43" strokeWidth={2} fillOpacity={0.12} />
        <ellipse cx={0} cy={0} rx={width / 2} ry={height / 2} stroke="#ff9f43" strokeWidth={1} fill="none" strokeOpacity={0.25} />
      </g>

      
      <g transform={`translate(${pMid.x + 12}, ${pMid.y - 6})`}>
        <rect x={-6} y={-18} rx={6} ry={6} width={180} height={36} fill="#0b1220" fillOpacity={0.7} />
        <text x={6} y={0} fill="#fff" fontSize={12} fontWeight={700}>{`${(rMeters).toFixed(1)} m radius • ${(totalMeters/1000).toFixed(2)} km`}</text>
      </g>
    </svg>
  )
}

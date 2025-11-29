import React, { useCallback, useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import TowerMarker from './TowerMarker'
import LinkPolyline from './LinkPolyline'
import FresnelOverlay from './FresnelOverlay'
import { destinationPoint } from '../utils/geo'

function MapEventHandlers({ onMapClick, onMove, setMap }) {
  const map = useMapEvents({
    click(e) {
      onMapClick && onMapClick(e.latlng)
    },
    move() {
      onMove && onMove(map.getCenter(), map.getZoom())
    },
    zoom() {
      onMove && onMove(map.getCenter(), map.getZoom())
    }
  })

  useEffect(() => {
    setMap(map)
  }, [map, setMap])

  return null
}

export default function MapView({ towers = [], links = [], selectedTowerForLink, activeLinkId, onMapClick, onTowerClick, onDeleteTower, onEditTower, onLinkClick, theme, fitRequest }) {
  const [map, setMap] = useState(null)
  const overlayRef = useRef(null)
  const containerRef = useRef(null)

  
  let initialCenter = [39, -96]
  let initialZoom = 4
  try {
    const raw = localStorage.getItem('rf:mapView')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.center) initialCenter = [parsed.center.lat, parsed.center.lng]
      if (parsed?.zoom) initialZoom = parsed.zoom
    }
  } catch (e) {}

  
  useFitHandler(map, towers, links, fitRequest)

  return (
    <div className="map-wrapper" ref={containerRef}>
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        scrollWheelZoom={true}
        className="map-container"
      >
        <MapEventHandlers onMapClick={onMapClick} setMap={setMap} onMove={(c,z) => {
          try { localStorage.setItem('rf:mapView', JSON.stringify({ center: { lat: c.lat, lng: c.lng }, zoom: z })) } catch (e) {}
        }} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {links.map((l) => (
          <LinkPolyline
            key={l.id}
            link={l}
            towers={towers}
            selected={activeLinkId === l.id}
            onClick={() => onLinkClick(l)}
          />
        ))}

        {towers.map((t) => (
          <TowerMarker
            key={t.id}
            tower={t}
            selected={selectedTowerForLink === t.id}
            onClick={() => onTowerClick(t)}
            onSelectForLink={() => onTowerClick(t)}
            onDelete={() => onDeleteTower && onDeleteTower(t.id)}
            onEdit={() => onEditTower && onEditTower(t.id)}
          />
        ))}
      </MapContainer>

      
      <div className="svg-overlay" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {activeLinkId && map && (
          <FresnelOverlay
            link={links.find((l) => l.id === activeLinkId)}
            towers={towers}
            map={map}
            containerRef={containerRef}
          />
        )}
      </div>
      <div className="absolute right-6 bottom-6 z-40 map-legend">
        <div className="bg-black/50 text-white text-xs rounded-lg p-3 shadow-lg backdrop-blur flex flex-col gap-2">
          <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-400 rounded-full"/> Fresnel zone</div>
          <div className="flex items-center gap-2"><span className="w-3 h-1.5 bg-sky-500"/> Link</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 bg-sky-600 rounded-full"/> Tower</div>
        </div>
      </div>
    </div>
  )
}


export function useFitHandler(map, towers, links, fitRequest) {
  const last = useRef(fitRequest)
  useEffect(() => {
    if (!map) return
    if (typeof last.current === 'undefined') last.current = fitRequest
    if (fitRequest === last.current) return
    last.current = fitRequest
  
    try {
      const latlngs = [...towers.map(t => [t.lat, t.lng]), ...links.flatMap(l => {
        const a = towers.find(t => t.id === l.fromId)
        const b = towers.find(t => t.id === l.toId)
        return a && b ? [[a.lat, a.lng], [b.lat, b.lng]] : []
      })]
      if (latlngs.length === 0) return
      const bounds = map.latLngBounds(latlngs)
      map.fitBounds(bounds.pad ? bounds.pad(0.15) : bounds, { animate: true })
    } catch (e) { }
  }, [map, fitRequest, towers, links])
}

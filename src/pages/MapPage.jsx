import React, { useState } from 'react'
import MapView from '../components/MapView'
import AddTowerModal from '../components/AddTowerModal'

export default function MapPage({ towers, links, selectedTowerForLink, activeLinkId, onMapClick, onTowerClick, onDeleteTower, onEditTower, fitRequest, onLinkClick, onSaveTower }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [pendingCoords, setPendingCoords] = useState(null)

  function handleMapClick(latlng) {
    setPendingCoords(latlng)
    setModalOpen(true)
    onMapClick && onMapClick(latlng)
  }

  function handleSave(obj) {
    onSaveTower && onSaveTower(obj)
    setModalOpen(false)
    setPendingCoords(null)
  }

  function handleClose() {
    setModalOpen(false)
    setPendingCoords(null)
  }

  return (
    <div className="map-area">
      <MapView
        towers={towers}
        links={links}
        selectedTowerForLink={selectedTowerForLink}
        activeLinkId={activeLinkId}
        onMapClick={handleMapClick}
        onTowerClick={onTowerClick}
        onDeleteTower={onDeleteTower}
        onEditTower={onEditTower}
        fitRequest={fitRequest}
        onLinkClick={onLinkClick}
      />

      <AddTowerModal open={modalOpen} lat={pendingCoords?.lat || 0} lng={pendingCoords?.lng || 0} onSave={handleSave} onClose={handleClose} />
    </div>
  )
}

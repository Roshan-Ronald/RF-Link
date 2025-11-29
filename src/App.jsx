// App - top-level application state, persistence, and UI layout for RF Link Planner
import React, { useCallback, useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import MapView from './components/MapView'
import Sidebar from './components/Sidebar'
import FloatingControls from './components/FloatingControls'
import Modal from './components/Modal'
import useLocalStorage from './hooks/useLocalStorage'
import { haversineDistanceMeters } from './utils/geo'

const STORAGE_KEY = 'rf-link-planner:v2'


export default function App() {
    const sampleTowers = [
        { id: 't-sf', lat: 37.7749, lng: -122.4194, frequencyGHz: 5.0, label: 'SF Tower' },
        { id: 't-la', lat: 34.0522, lng: -118.2437, frequencyGHz: 5.0, label: 'LA Tower' },
        { id: 't-nyc', lat: 40.7128, lng: -74.0060, frequencyGHz: 2.4, label: 'NYC Tower' }
    ]

    const [data, setData] = useLocalStorage(STORAGE_KEY, { towers: sampleTowers, links: [], mapView: null })
    const [towers, setTowers] = useState(data.towers || [])
    const [links, setLinks] = useState(data.links || [])

    const [selectedTowerForLink, setSelectedTowerForLink] = useLocalStorage('rf:selectedTower', null)
    const [activeLinkId, setActiveLinkId] = useLocalStorage('rf:activeLink', null)
    const [showModal, setShowModal] = useState(false)
    const [modalCoords, setModalCoords] = useState(null)
    const [theme, setTheme] = useLocalStorage('rf:theme', 'dark')
    const [toast, setToast] = useState(null)
    const [fitRequest, setFitRequest] = useState(0)

    const persistAll = useCallback((next) => {
        setData((prev) => ({ ...prev, ...next }))
    }, [setData])

    function addTower(lat, lng, frequencyGHz = 5.0, label = '') {
        const tower = { id: uuidv4(), lat, lng, frequencyGHz: Number(frequencyGHz), label }
        setTowers((s) => {
            const updated = [...s, tower]
            persistAll({ towers: updated })
            return updated
        })
    }

    function editTower(id, patch) {
        setTowers((s) => {
            const updated = s.map((t) => (t.id === id ? { ...t, ...patch } : t))
            persistAll({ towers: updated })
            return updated
        })
    }

    function deleteTower(id) {
        setTowers((s) => {
            const updated = s.filter((t) => t.id !== id)
            persistAll({ towers: updated })
            return updated
        })
        setLinks((s) => {
            const updated = s.filter((l) => l.fromId !== id && l.toId !== id)
            persistAll({ links: updated })
            return updated
        })
        if (selectedTowerForLink === id) setSelectedTowerForLink(null)
    }

    function createLink(aId, bId) {
        const a = towers.find((t) => t.id === aId)
        const b = towers.find((t) => t.id === bId)
        if (!a || !b) return null
        if (Number(a.frequencyGHz) !== Number(b.frequencyGHz)) {
            setToast('Frequencies do not match')
            setTimeout(() => setToast(null), 2500)
            return null
        }
        const distanceMeters = haversineDistanceMeters(a, b)
        // avoid duplicate link in either direction
        if (links.find(l => (l.fromId === a.id && l.toId === b.id) || (l.fromId === b.id && l.toId === a.id))) return null
        const link = { id: uuidv4(), fromId: a.id, toId: b.id, frequencyGHz: Number(a.frequencyGHz), distanceMeters }
        setLinks((s) => {
            const updated = [...s, link]
            persistAll({ links: updated })
            return updated
        })
        return link
    }

    function removeLink(id) {
        setLinks((s) => {
            const updated = s.filter((l) => l.id !== id)
            persistAll({ links: updated })
            return updated
        })
        if (activeLinkId === id) setActiveLinkId(null)
    }

    function handleMapClick(latlng) {
        setModalCoords(latlng)
        setShowModal(true)
    }

    function handleTowerClick(tower) {
        if (!selectedTowerForLink) {
            setSelectedTowerForLink(tower.id)
            setToast('Selected tower for linking — click another tower with matching frequency')
            setTimeout(() => setToast(null), 2500)
            return
        }

        if (selectedTowerForLink === tower.id) {
            setSelectedTowerForLink(null)
            return
        }

        const link = createLink(selectedTowerForLink, tower.id)
        setSelectedTowerForLink(null)
        if (link) setActiveLinkId(link.id)
    }

    function handleLinkClick(link) {
        setActiveLinkId((id) => (id === link.id ? null : link.id))
    }

    const exportJson = useCallback(() => {
        const payload = { towers, links }
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'rf-data.json'
        a.click()
        URL.revokeObjectURL(url)
    }, [towers, links])

    const importJson = useCallback((raw) => {
        try {
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
            if (parsed.towers) setTowers(parsed.towers)
            if (parsed.links) setLinks(parsed.links)
            persistAll({ towers: parsed.towers || [], links: parsed.links || [] })
        } catch (e) {
            setToast('Invalid JSON')
            setTimeout(() => setToast(null), 2000)
        }
    }, [persistAll])

    const clearAll = useCallback(() => {
        setTowers([])
        setLinks([])
        persistAll({ towers: [], links: [] })
        setSelectedTowerForLink(null)
        setActiveLinkId(null)
    }, [persistAll, setSelectedTowerForLink])

    React.useEffect(() => {
        if (data?.towers) setTowers(data.towers)
        if (data?.links) setLinks(data.links)
    }, [data])

    return (
        <div className={`min-h-screen flex ${theme === 'dark' ? 'bg-gradient-to-r from-[#081226] via-[#071129] to-[#06101a]' : 'bg-slate-50'}`}>
            <Sidebar
                towers={towers}
                links={links}
                selectedLinkId={activeLinkId}
                onEditTower={editTower}
                onDeleteTower={deleteTower}
                onShowFresnel={(id) => setActiveLinkId(id)}
                onDeleteLink={removeLink}
                onExport={exportJson}
                onImport={importJson}
                onClearAll={clearAll}
                theme={theme}
                setTheme={setTheme}
            />

            <div className="flex-1 relative">
                <MapView
                    towers={towers}
                    links={links}
                    selectedTowerForLink={selectedTowerForLink}
                    activeLinkId={activeLinkId}
                    onMapClick={handleMapClick}
                    onTowerClick={handleTowerClick}
                    onDeleteTower={deleteTower}
                    onEditTower={editTower}
                    fitRequest={fitRequest}
                    onLinkClick={handleLinkClick}
                    theme={theme}
                />

                <FloatingControls
                    onClearAll={clearAll}
                    onExport={exportJson}
                    onFit={() => setFitRequest((v) => v + 1)}
                    theme={theme}
                    setTheme={setTheme}
                />

                {showModal && (
                    <Modal onClose={() => setShowModal(false)}>
                        <AddTowerForm
                            lat={modalCoords.lat}
                            lng={modalCoords.lng}
                            onCancel={() => setShowModal(false)}
                            onAdd={(freq, label) => { addTower(modalCoords.lat, modalCoords.lng, freq, label); setShowModal(false) }}
                        />
                    </Modal>
                )}

                
                {toast && (
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-amber-600 text-white px-4 py-2 rounded-lg shadow-lg">{toast}</div>
                )}
            </div>
        </div>
    )
}

function AddTowerForm({ lat, lng, onAdd, onCancel }) {
    const [freq, setFreq] = useState(5.0)
    const [label, setLabel] = useState('')
    return (
        <div className="w-[380px] p-6 bg-white rounded-lg shadow-lg text-slate-900">
            <h3 className="text-lg font-semibold mb-2">Add Tower</h3>
            <div className="text-sm text-slate-600 mb-3">Lat: {lat.toFixed(6)}, Lng: {lng.toFixed(6)}</div>
            <label className="block text-sm mb-2">Frequency (GHz)</label>
            <input className="w-full mb-3 rounded border px-3 py-2" type="number" step="0.1" min="0" value={freq} onChange={(e) => setFreq(e.target.value)} />
            <label className="block text-sm mb-2">Label (optional)</label>
            <input className="w-full mb-4 rounded border px-3 py-2" value={label} onChange={(e) => setLabel(e.target.value)} />
            <div className="flex gap-2 justify-end">
                <button className="px-4 py-2 rounded border" onClick={onCancel}>Cancel</button>
                <button className="px-4 py-2 rounded bg-amber-600 text-white" onClick={() => onAdd(freq, label)}>Add</button>
            </div>
        </div>
    )
}
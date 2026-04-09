'use client'
import { useState, useEffect, useRef } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { incidentsApi } from '@/lib/api'

// ─── Leaflet lazy-loaded only on client ───────────────────────────────────────
import type { Map as LeafletMap, Marker, DivIcon } from 'leaflet'

const typeIcons: Record<string, string> = {
  Flood: '🌊', Cyclone: '🌀', Earthquake: '⚡', Landslide: '⛰️',
  Fire: '🔥', Drought: '☀️', Tsunami: '🌊', Other: '⚠️',
}
const severityColors: Record<string, string> = {
  critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#16a34a',
}

export default function MapPage() {
  const mapRef = useRef<LeafletMap | null>(null)
  const markersRef = useRef<Record<string, Marker>>({})
  const mapContainerRef = useRef<HTMLDivElement>(null)

  const [incidents, setIncidents] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [filterSeverity, setFilterSeverity] = useState('All')
  const [filterType, setFilterType] = useState('All')
  const [loading, setLoading] = useState(true)
  const [mapReady, setMapReady] = useState(false)

  // ── Fetch incidents ──────────────────────────────────────────────────────────
  useEffect(() => { fetchIncidents() }, [filterSeverity, filterType])

  const fetchIncidents = async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = { limit: '50' }
      if (filterSeverity !== 'All') params.severity = filterSeverity.toLowerCase()
      if (filterType !== 'All') params.type = filterType
      const data = await incidentsApi.getAll(params)
      setIncidents(data.incidents || [])
    } catch { setIncidents([]) }
    finally { setLoading(false) }
  }

  // ── Initialise Leaflet map (once) ────────────────────────────────────────────
  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return

    // Dynamically import Leaflet so it never runs on the server
    import('leaflet').then((L) => {
      // Fix default icon path broken by webpack
      // @ts-ignore
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      if (!mapContainerRef.current) return

      const map = L.map(mapContainerRef.current, {
        center: [22.5, 82.5],   // centre of India
        zoom: 5,
        zoomControl: true,
        attributionControl: true,
      })

      // ── Tile layer — OpenStreetMap ──────────────────────────────────────────
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map)

      mapRef.current = map
      setMapReady(true)
    })

    // Inject Leaflet CSS once
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link')
      link.id = 'leaflet-css'
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)
    }

    return () => {
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  // ── Sync markers whenever incidents or map readiness changes ─────────────────
  useEffect(() => {
    if (!mapReady || !mapRef.current) return

    import('leaflet').then((L) => {
      const map = mapRef.current!
      const active = incidents.filter((i) => i.status !== 'resolved' && i.lat && i.lng)

      // Remove stale markers
      const activeIds = new Set(active.map((i) => i._id))
      Object.keys(markersRef.current).forEach((id) => {
        if (!activeIds.has(id)) {
          markersRef.current[id].remove()
          delete markersRef.current[id]
        }
      })

      // Add / update markers
      active.forEach((inc) => {
        const color = severityColors[inc.severity] || '#6b7280'
        const emoji = typeIcons[inc.type] || '⚠️'
        const isSelected = selected?._id === inc._id

        const icon: DivIcon = L.divIcon({
          className: '',
          html: `
            <div style="
              position: relative;
              display: flex;
              flex-direction: column;
              align-items: center;
              cursor: pointer;
            ">
              <div style="
                width: ${isSelected ? 44 : 36}px;
                height: ${isSelected ? 44 : 36}px;
                border-radius: 50%;
                background: ${color};
                border: ${isSelected ? '3px' : '2px'} solid white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: ${isSelected ? '1.2rem' : '1rem'};
                box-shadow: 0 0 ${isSelected ? 20 : 10}px ${color}99,
                            0 2px 8px rgba(0,0,0,0.5);
                transition: all 0.2s;
              ">${emoji}</div>
              <div style="
                background: rgba(0,0,0,0.85);
                color: white;
                font-size: 0.58rem;
                font-family: system-ui, sans-serif;
                padding: 1px 5px;
                border-radius: 3px;
                margin-top: 2px;
                white-space: nowrap;
                max-width: 90px;
                overflow: hidden;
                text-overflow: ellipsis;
              ">${inc.location?.split(',')[0] || ''}</div>
            </div>`,
          iconSize: [isSelected ? 44 : 36, isSelected ? 60 : 50],
          iconAnchor: [isSelected ? 22 : 18, isSelected ? 60 : 50],
        })

        if (markersRef.current[inc._id]) {
          markersRef.current[inc._id].setIcon(icon)
        } else {
          const marker = L.marker([inc.lat, inc.lng], { icon })
            .addTo(map)
            .on('click', () => setSelected((prev: any) => prev?._id === inc._id ? null : inc))
          markersRef.current[inc._id] = marker
        }
      })
    })
  }, [incidents, mapReady, selected])

  // ── Pan to selected incident ─────────────────────────────────────────────────
  useEffect(() => {
    if (selected && mapRef.current) {
      mapRef.current.panTo([selected.lat, selected.lng], { animate: true, duration: 0.5 })
    }
  }, [selected])

  const active = incidents.filter((i) => i.status !== 'resolved')

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', background: 'var(--iris-charcoal)' }}>
        {/* ── Header bar ────────────────────────────────────────────────────── */}
        <div style={{ background: 'var(--iris-charcoal)', borderBottom: '1px solid #374151', padding: '1rem 0' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontFamily: 'Georgia,serif', color: 'white', fontSize: '1.5rem', fontWeight: 900 }}>
                🗺️ Live Disaster Map — India
              </h1>
              <p style={{ fontFamily: 'system-ui', color: '#9ca3af', fontSize: '0.8rem' }}>
                {loading ? 'Loading…' : `${active.length} active incidents · Click a pin for details`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <select
                className="input-field"
                style={{ background: '#374151', border: '1px solid #4b5563', color: 'white', padding: '0.4rem 0.75rem', fontSize: '0.8rem', width: 'auto' }}
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
              >
                {['All', 'Critical', 'High', 'Medium', 'Low'].map((s) => <option key={s}>{s}</option>)}
              </select>
              <select
                className="input-field"
                style={{ background: '#374151', border: '1px solid #4b5563', color: 'white', padding: '0.4rem 0.75rem', fontSize: '0.8rem', width: 'auto' }}
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                {['All', 'Flood', 'Cyclone', 'Earthquake', 'Landslide', 'Fire', 'Drought'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* ── Main grid ─────────────────────────────────────────────────────── */}
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>

          {/* ── Leaflet map container ────────────────────────────────────────── */}
          <div style={{ borderRadius: '12px', overflow: 'hidden', position: 'relative', minHeight: '580px', border: '1px solid #374151' }}>
            {/* Loading overlay */}
            {!mapReady && (
              <div style={{ position: 'absolute', inset: 0, background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, borderRadius: '12px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🗺️</div>
                  <p style={{ fontFamily: 'system-ui', color: '#9ca3af', fontSize: '0.875rem' }}>Loading map…</p>
                </div>
              </div>
            )}

            {/* The actual map div — Leaflet mounts into this */}
            <div ref={mapContainerRef} style={{ width: '100%', height: '580px' }} />

            {/* Severity legend overlaid on top-left */}
            <div style={{ position: 'absolute', bottom: '1.5rem', left: '0.5rem', background: 'rgba(15,23,42,0.9)', borderRadius: '8px', padding: '0.75rem', backdropFilter: 'blur(6px)', zIndex: 1000, border: '1px solid #374151' }}>
              <p style={{ fontFamily: 'system-ui', fontSize: '0.65rem', color: '#9ca3af', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Severity</p>
              {Object.entries(severityColors).map(([sev, col]) => (
                <div key={sev} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                  <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: col }} />
                  <span style={{ fontFamily: 'system-ui', fontSize: '0.7rem', color: 'white', textTransform: 'capitalize' }}>{sev}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Sidebar ───────────────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {selected ? (
              <div style={{ background: '#1f2937', borderRadius: '12px', overflow: 'hidden', border: '1px solid #374151' }}>
                {selected.imageUrl && (
                  <img src={selected.imageUrl} alt={selected.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                )}
                <div style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className={`badge-${selected.severity}`}>{selected.severity?.toUpperCase()}</span>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.72rem', color: '#6b7280' }}>{selected._id?.slice(-6)}</span>
                  </div>
                  <h3 style={{ fontFamily: 'Georgia,serif', color: 'white', fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.4 }}>{selected.title}</h3>
                  <p style={{ fontFamily: 'system-ui', fontSize: '0.78rem', color: '#9ca3af', lineHeight: 1.6, marginBottom: '0.75rem' }}>{selected.description?.substring(0, 130)}…</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', marginBottom: '0.75rem' }}>
                    {[['Type', selected.type], ['State', selected.state], ['Status', selected.status], ['Affected', selected.affectedCount?.toLocaleString('en-IN') || '0']].map(([k, v]) => (
                      <div key={k} style={{ background: '#374151', borderRadius: '4px', padding: '0.4rem 0.5rem' }}>
                        <p style={{ fontFamily: 'system-ui', fontSize: '0.6rem', color: '#6b7280', textTransform: 'uppercase', marginBottom: '1px' }}>{k}</p>
                        <p style={{ fontFamily: 'system-ui', fontSize: '0.78rem', color: 'white', fontWeight: 600 }}>{v}</p>
                      </div>
                    ))}
                  </div>
                  {/* Coordinates badge */}
                  <div style={{ background: '#111827', borderRadius: '4px', padding: '0.35rem 0.5rem', marginBottom: '0.75rem', fontFamily: 'monospace', fontSize: '0.68rem', color: '#6b7280' }}>
                    📍 {selected.lat?.toFixed(4)}, {selected.lng?.toFixed(4)}
                  </div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    {selected.needsDonation && <span style={{ fontFamily: 'system-ui', fontSize: '0.65rem', background: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: '4px' }}>💰 Funds</span>}
                    {selected.needsVolunteers && <span style={{ fontFamily: 'system-ui', fontSize: '0.65rem', background: '#eff6ff', color: '#1e40af', padding: '2px 6px', borderRadius: '4px' }}>🙋 Volunteers</span>}
                    {selected.needsSupplies && <span style={{ fontFamily: 'system-ui', fontSize: '0.65rem', background: '#f0fdf4', color: '#166534', padding: '2px 6px', borderRadius: '4px' }}>📦 Supplies</span>}
                    {selected.needsBlood && <span style={{ fontFamily: 'system-ui', fontSize: '0.65rem', background: '#fef2f2', color: '#991b1b', padding: '2px 6px', borderRadius: '4px' }}>🩸 Blood</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href="/contribute" style={{ flex: 1 }}>
                      <button style={{ width: '100%', background: 'var(--iris-green)', color: 'white', border: 'none', borderRadius: '5px', padding: '0.5rem', fontFamily: 'system-ui', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>❤️ Contribute</button>
                    </a>
                    <button onClick={() => setSelected(null)} style={{ background: '#374151', color: '#9ca3af', border: 'none', borderRadius: '5px', padding: '0.5rem 0.75rem', fontFamily: 'system-ui', fontSize: '0.78rem', cursor: 'pointer' }}>✕</button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ background: '#1f2937', borderRadius: '12px', padding: '1.5rem', border: '1px solid #374151', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👆</div>
                <p style={{ fontFamily: 'system-ui', color: '#9ca3af', fontSize: '0.875rem' }}>Click any map pin to view incident details</p>
              </div>
            )}

            {/* Active incidents list */}
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '1.25rem', border: '1px solid #374151', flex: 1 }}>
              <h3 style={{ fontFamily: 'Georgia,serif', color: 'white', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid #374151', paddingBottom: '0.5rem' }}>
                Active Incidents ({active.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '360px', overflowY: 'auto' }}>
                {active.map((inc) => (
                  <button
                    key={inc._id}
                    onClick={() => setSelected(selected?._id === inc._id ? null : inc)}
                    style={{ background: selected?._id === inc._id ? '#374151' : 'transparent', border: '1px solid #374151', borderRadius: '6px', padding: '0.65rem', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                      <span style={{ fontFamily: 'system-ui', color: 'white', fontSize: '0.8rem', fontWeight: 600 }}>{typeIcons[inc.type] || '⚠️'} {inc.location?.split(',')[0]}</span>
                      <span className={`badge-${inc.severity}`} style={{ fontSize: '0.62rem', padding: '1px 5px' }}>{inc.severity}</span>
                    </div>
                    <p style={{ fontFamily: 'system-ui', color: '#9ca3af', fontSize: '0.72rem', lineHeight: 1.3 }}>{inc.title?.substring(0, 50)}…</p>
                    <p style={{ fontFamily: 'system-ui', color: '#6b7280', fontSize: '0.68rem', marginTop: '2px' }}>📍 {inc.state}</p>
                  </button>
                ))}
                {active.length === 0 && !loading && (
                  <p style={{ fontFamily: 'system-ui', color: '#6b7280', textAlign: 'center', fontSize: '0.82rem' }}>No active incidents.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
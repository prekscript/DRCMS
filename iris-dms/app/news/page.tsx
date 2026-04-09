'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { newsApi, incidentsApi } from '@/lib/api'

const disasterTypes = ['All','Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami']

export default function NewsPage() {
  const [news, setNews] = useState<any[]>([])
  const [incidents, setIncidents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [locationFilter, setLocationFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [searched, setSearched] = useState(false)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [nData, iData] = await Promise.all([
        newsApi.getAll({ limit: '30' }),
        incidentsApi.getAll({ status: 'responding', limit: '5' }),
      ])
      setNews(nData.news || [])
      setIncidents(iData.incidents || [])
    } catch { setNews([]); setIncidents([]) }
    finally { setLoading(false) }
  }

  const handleSearch = async () => {
    setLoading(true); setSearched(true)
    try {
      const params: Record<string,string> = {}
      if (locationFilter) params.search = locationFilter
      if (typeFilter !== 'All') params.type = typeFilter
      const data = await newsApi.getAll(params)
      setNews(data.news || [])
    } catch { setNews([]) }
    finally { setLoading(false) }
  }

  const handleClear = async () => {
    setLocationFilter(''); setTypeFilter('All'); setSearched(false)
    const data = await newsApi.getAll({ limit: '30' })
    setNews(data.news || [])
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', background: 'var(--iris-light)' }}>
        <div style={{ background: 'white', borderBottom: '1px solid var(--iris-sand)', padding: '2rem 0' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>IRIS Platform</p>
            <h1 style={{ fontFamily: 'Georgia,serif', fontSize: '2.5rem', fontWeight: 900, marginTop: '4px' }}>Disaster News & Alerts — India</h1>
          </div>
        </div>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem' }}>
            <div>
              {/* Search */}
              <div style={{ background: 'white', borderRadius: '8px', padding: '1.25rem', marginBottom: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <input className="input-field" style={{ flex: '1', minWidth: '140px' }} placeholder="Search by city, state or keyword..." value={locationFilter} onChange={e => setLocationFilter(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
                <select className="input-field" style={{ flex: '1', minWidth: '140px' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                  {disasterTypes.map(t => <option key={t}>{t}</option>)}
                </select>
                <button className="btn-primary" style={{ padding: '0.625rem 1.5rem' }} onClick={handleSearch}>Search</button>
                {searched && <button onClick={handleClear} style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: '4px', padding: '0.625rem 1rem', fontFamily: 'system-ui', fontSize: '0.8rem', cursor: 'pointer', color: '#6b7280' }}>Clear</button>}
              </div>

              {searched && <p style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>{news.length} result{news.length !== 1 ? 's' : ''} found</p>}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', fontFamily: 'system-ui', color: '#6b7280' }}>Loading news...</div>
              ) : news.length === 0 ? (
                <div style={{ background: 'white', borderRadius: '8px', padding: '3rem', textAlign: 'center' }}>
                  <p style={{ fontFamily: 'system-ui', color: '#6b7280' }}>No news found. Try a different search.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {news.map(item => (
                    <div key={item._id} className="card" style={{ display: 'flex', overflow: 'hidden' }}>
                      {item.imageUrl && <img src={item.imageUrl} alt={item.title} style={{ width: '140px', objectFit: 'cover', flexShrink: 0 }} />}
                      <div style={{ padding: '1.25rem', flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                          <h3 style={{ fontFamily: 'Georgia,serif', fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.4, flex: 1, paddingRight: '1rem', color: 'var(--iris-green)' }}>{item.title}</h3>
                          <span style={{ fontFamily: 'system-ui', fontSize: '0.78rem', fontWeight: 700, color: 'var(--iris-dark)', flexShrink: 0 }}>{item.state}</span>
                        </div>
                        <p style={{ fontFamily: 'system-ui', fontSize: '0.82rem', color: '#4b5563', lineHeight: 1.6, marginBottom: '0.75rem' }}>{item.summary}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <span className={`badge-${item.severity}`}>{item.type}</span>
                            <span style={{ fontFamily: 'system-ui', fontSize: '0.72rem', color: '#9ca3af' }}>📍 {item.location}</span>
                            <span style={{ fontFamily: 'system-ui', fontSize: '0.72rem', color: '#9ca3af' }}>· {item.source}</span>
                          </div>
                          <span style={{ fontFamily: 'system-ui', fontSize: '0.72rem', color: '#9ca3af' }}>{item.daysAgo}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div>
              <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: '1.5rem' }}>
                <div style={{ background: 'linear-gradient(135deg,#0f1e0f,#1a3a1a)', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ fontSize: '2.5rem' }}>🗺️</div>
                  <p style={{ fontFamily: 'system-ui', fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>India Disaster Map</p>
                  <a href="/map"><button className="btn-primary" style={{ fontSize: '0.8rem' }}>Open Map →</button></a>
                </div>
              </div>

              <div style={{ background: 'white', borderRadius: '8px', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', marginBottom: '1.5rem' }}>
                <h3 style={{ fontFamily: 'Georgia,serif', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '2px solid var(--iris-green)', paddingBottom: '0.5rem' }}>Active Incidents</h3>
                {incidents.length === 0 ? <p style={{ fontFamily: 'system-ui', fontSize: '0.82rem', color: '#9ca3af' }}>No active incidents.</p> :
                  incidents.map(inc => (
                    <div key={inc._id} style={{ paddingBottom: '0.75rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--iris-sand)' }}>
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '3px' }}>
                        <span className={`badge-${inc.severity}`} style={{ fontSize: '0.62rem' }}>{inc.severity}</span>
                        <span style={{ fontFamily: 'system-ui', fontSize: '0.7rem', color: '#9ca3af' }}>{inc.type}</span>
                      </div>
                      <p style={{ fontFamily: 'system-ui', fontSize: '0.8rem', fontWeight: 600 }}>{inc.title}</p>
                      <p style={{ fontFamily: 'system-ui', fontSize: '0.72rem', color: '#9ca3af', marginTop: '2px' }}>📍 {inc.location}, {inc.state}</p>
                    </div>
                  ))}
              </div>

              <div style={{ background: '#fef2f2', borderRadius: '8px', padding: '1.25rem', border: '1px solid #fecaca' }}>
                <h3 style={{ fontFamily: 'Georgia,serif', fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: '#dc2626' }}>🚨 Emergency Numbers</h3>
                {[['National Emergency','112'],['NDRF Control','011-24363260'],['Disaster Helpline','1078'],['Ambulance','108'],['Fire','101']].map(([n,num]) => (
                  <div key={n} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.8rem', color: '#374151' }}>{n}</span>
                    <a href={`tel:${num}`} style={{ textDecoration: 'none' }}><span style={{ fontFamily: 'Georgia,serif', fontSize: '0.9rem', fontWeight: 900, color: '#dc2626' }}>{num}</span></a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { incidentsApi, usersApi, notificationsApi } from '@/lib/api'

export default function DashboardPage() {
  const { user, isLoggedIn } = useAuth()
  const router = useRouter()
  const [incidents, setIncidents] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const [responders, setResponders] = useState<any[]>([])
  const [userStats, setUserStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState<string|null>(null)
  const [selectedResponders, setSelectedResponders] = useState<string[]>([])
  const [actionMsg, setActionMsg] = useState('')

  useEffect(() => { if (!isLoggedIn) router.push('/signin') }, [isLoggedIn])

  useEffect(() => {
    if (!user) return
    fetchData()
  }, [user])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [incData, statsData, notifData] = await Promise.all([
        incidentsApi.getAll({ limit: '20' }),
        incidentsApi.getStats(),
        notificationsApi.getAll(),
      ])
      setIncidents(incData.incidents || [])
      setStats(statsData.stats || {})
      setNotifications(notifData.notifications || [])

      if (user?.role === 'authority' || user?.role === 'admin') {
        const [respData, usrStats] = await Promise.all([
          usersApi.getResponders(),
          usersApi.getStats(),
        ])
        setResponders(respData.responders || [])
        setUserStats(usrStats.stats || {})
      }
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleVerify = async (id: string) => {
    try {
      await incidentsApi.verify(id)
      setActionMsg('✅ Incident verified!')
      fetchData()
    } catch(e:any) { setActionMsg(`❌ ${e.message}`) }
    setTimeout(() => setActionMsg(''), 3000)
  }

  const handleAssign = async (id: string) => {
    if (!selectedResponders.length) { setActionMsg('❌ Select at least one responder.'); setTimeout(()=>setActionMsg(''),3000); return }
    try {
      await incidentsApi.assign(id, selectedResponders)
      setActionMsg('✅ Responders assigned and notified!')
      setAssigningId(null); setSelectedResponders([])
      fetchData()
    } catch(e:any) { setActionMsg(`❌ ${e.message}`) }
    setTimeout(() => setActionMsg(''), 4000)
  }

  const handleResolve = async (id: string) => {
    try {
      await incidentsApi.resolve(id)
      setActionMsg('✅ Incident marked as resolved!')
      fetchData()
    } catch(e:any) { setActionMsg(`❌ ${e.message}`) }
    setTimeout(() => setActionMsg(''), 3000)
  }

  const markNotifRead = async (id: string) => {
    try { await notificationsApi.markRead(id); fetchData() } catch {}
  }

  if (!user) return null

  const bgColor = user.role==='authority'||user.role==='admin' ? 'linear-gradient(135deg,#7c3aed 0%,#5b21b6 100%)' : user.role==='responder' ? 'linear-gradient(135deg,#1e40af 0%,#1e3a8a 100%)' : 'linear-gradient(135deg,#4a7c59 0%,#2d5a3d 100%)'
  const roleLabel: Record<string,string> = { citizen:'👤 Citizen', authority:'🏛️ Authority', responder:'🚑 Responder', admin:'⚙️ Admin' }

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', background:'var(--iris-light)' }}>
        {/* Header */}
        <div style={{ background:bgColor, padding:'2rem 0' }}>
          <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem' }}>
            <div>
              <p style={{ fontFamily:'system-ui', color:'rgba(255,255,255,0.7)', fontSize:'0.85rem' }}>{roleLabel[user.role]} Dashboard</p>
              <h1 style={{ fontFamily:'Georgia,serif', color:'white', fontSize:'1.75rem', fontWeight:900 }}>Welcome, {user.fullName.split(' ')[0]}</h1>
              <p style={{ fontFamily:'system-ui', color:'rgba(255,255,255,0.7)', fontSize:'0.8rem', marginTop:'2px' }}>{user.city}, {user.state}</p>
            </div>
            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
              {user.role==='citizen' && <Link href="/dashboard/report"><button style={{ background:'white', color:'var(--iris-orange)', padding:'0.625rem 1.25rem', borderRadius:'6px', fontFamily:'system-ui', fontWeight:700, fontSize:'0.85rem', border:'none', cursor:'pointer' }}>⚠️ Report Incident</button></Link>}
              {user.role==='citizen' && <Link href="/contribute"><button style={{ background:'rgba(255,255,255,0.15)', color:'white', padding:'0.625rem 1.25rem', borderRadius:'6px', fontFamily:'system-ui', fontWeight:700, fontSize:'0.85rem', border:'1.5px solid rgba(255,255,255,0.5)', cursor:'pointer' }}>❤️ Contribute</button></Link>}
              {(user.role==='authority'||user.role==='admin') && <Link href="/dashboard/admin"><button style={{ background:'rgba(255,255,255,0.15)', color:'white', padding:'0.625rem 1.25rem', borderRadius:'6px', fontFamily:'system-ui', fontWeight:700, fontSize:'0.85rem', border:'1.5px solid rgba(255,255,255,0.5)', cursor:'pointer' }}>⚙️ Admin Panel</button></Link>}
            </div>
          </div>
        </div>

        <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'2rem 1.5rem' }}>
          {actionMsg && <div style={{ background:actionMsg.startsWith('✅')?'#f0fdf4':'#fef2f2', border:`1px solid ${actionMsg.startsWith('✅')?'#bbf7d0':'#fecaca'}`, borderRadius:'8px', padding:'0.875rem 1.25rem', marginBottom:'1.5rem', fontFamily:'system-ui', fontSize:'0.875rem', fontWeight:600, color:actionMsg.startsWith('✅')?'#16a34a':'#dc2626' }}>{actionMsg}</div>}

          {/* Stats */}
          {stats && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
              {[
                { v:stats.total||0, l:'Total Reports', c:'#6366f1' },
                { v:stats.active||0, l:'Active Incidents', c:'#dc2626' },
                { v:stats.critical||0, l:'Critical', c:'#ea580c' },
                { v:stats.resolved||0, l:'Resolved', c:'#16a34a' },
                ...(userStats ? [{ v:userStats.total||0, l:'Registered Users', c:'#0284c7' }] : []),
              ].map((s,i)=>(
                <div key={i} style={{ background:'white', borderRadius:'12px', padding:'1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <p style={{ fontFamily:'Georgia,serif', fontSize:'2rem', fontWeight:900, color:s.c, lineHeight:1 }}>{s.v}</p>
                  <p style={{ fontFamily:'system-ui', fontSize:'0.78rem', color:'#6b7280', marginTop:'4px' }}>{s.l}</p>
                </div>
              ))}
            </div>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'2rem' }}>
            {/* Incidents */}
            <div>
              <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.2rem', fontWeight:700, marginBottom:'1rem' }}>
                {user.role==='citizen' ? 'Active Incidents' : user.role==='responder' ? '🚨 All Open Incidents' : '📋 Incidents Requiring Action'}
              </h2>
              {loading ? <p style={{ fontFamily:'system-ui', color:'#6b7280', padding:'2rem', textAlign:'center' }}>Loading incidents...</p> : (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                  {incidents.filter(i=>i.status!=='resolved').map(inc=>(
                    <div key={inc._id} style={{ background:'white', borderRadius:'10px', padding:'1rem 1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.06)', borderLeft:`4px solid ${{critical:'#dc2626',high:'#ea580c',medium:'#ca8a04',low:'#16a34a'}[inc.severity as string]||'#6b7280'}` }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'1rem' }}>
                        <div style={{ flex:1 }}>
                          <div style={{ display:'flex', gap:'6px', marginBottom:'4px', flexWrap:'wrap' }}>
                            <span className={`badge-${inc.severity}`}>{inc.severity?.toUpperCase()}</span>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af', background:'#f3f4f6', padding:'1px 6px', borderRadius:'4px' }}>{inc.type}</span>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:inc.status==='verified'?'#0284c7':inc.status==='responding'?'#ea580c':'#6b7280', background:inc.status==='verified'?'#eff6ff':inc.status==='responding'?'#fff7ed':'#f3f4f6', padding:'1px 6px', borderRadius:'4px', fontWeight:600 }}>{inc.status}</span>
                          </div>
                          <h3 style={{ fontFamily:'system-ui', fontSize:'0.9rem', fontWeight:700 }}>{inc.title}</h3>
                          <p style={{ fontFamily:'system-ui', fontSize:'0.78rem', color:'#6b7280', marginTop:'2px' }}>📍 {inc.location}, {inc.state} · {inc.daysAgo} · {inc.affectedCount?.toLocaleString('en-IN')} affected</p>
                          {inc.reportedBy && <p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af', marginTop:'2px' }}>Reported by: {inc.reportedBy.fullName} ({inc.reportedBy.role})</p>}
                        </div>
                        {/* Action buttons based on role */}
                        <div style={{ display:'flex', flexDirection:'column', gap:'4px', flexShrink:0 }}>
                          {user.role==='citizen' && (
                            <Link href="/contribute"><button style={{ background:'#f0fdf4', color:'var(--iris-green)', border:'1px solid #bbf7d0', borderRadius:'5px', padding:'4px 10px', fontFamily:'system-ui', fontSize:'0.75rem', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>❤️ Contribute</button></Link>
                          )}
                          {(user.role==='authority'||user.role==='admin') && inc.status==='reported' && (
                            <button onClick={()=>handleVerify(inc._id)} style={{ background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:'5px', padding:'4px 10px', fontFamily:'system-ui', fontSize:'0.75rem', fontWeight:600, cursor:'pointer' }}>✓ Verify</button>
                          )}
                          {(user.role==='authority'||user.role==='admin') && inc.status==='verified' && (
                            <button onClick={()=>setAssigningId(assigningId===inc._id?null:inc._id)} style={{ background:'#eff6ff', color:'#1d4ed8', border:'1px solid #bfdbfe', borderRadius:'5px', padding:'4px 10px', fontFamily:'system-ui', fontSize:'0.75rem', fontWeight:600, cursor:'pointer' }}>Assign Team</button>
                          )}
                          {(user.role==='authority'||user.role==='admin'||user.role==='responder') && inc.status==='responding' && (
                            <button onClick={()=>handleResolve(inc._id)} style={{ background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:'5px', padding:'4px 10px', fontFamily:'system-ui', fontSize:'0.75rem', fontWeight:600, cursor:'pointer' }}>Mark Resolved</button>
                          )}
                        </div>
                      </div>
                      {/* Assign panel */}
                      {assigningId===inc._id && (user.role==='authority'||user.role==='admin') && (
                        <div style={{ marginTop:'0.75rem', padding:'0.75rem', background:'#f9fafb', borderRadius:'8px', border:'1px solid #e5e7eb' }}>
                          <p style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, marginBottom:'0.5rem' }}>Select Responders to Assign:</p>
                          <div style={{ display:'flex', flexDirection:'column', gap:'4px', maxHeight:'150px', overflowY:'auto', marginBottom:'0.5rem' }}>
                            {responders.length===0 ? <p style={{ fontFamily:'system-ui', fontSize:'0.78rem', color:'#9ca3af' }}>No responders available.</p> :
                            responders.map(r=>(
                              <label key={r._id} style={{ display:'flex', alignItems:'center', gap:'8px', fontFamily:'system-ui', fontSize:'0.82rem', cursor:'pointer' }}>
                                <input type="checkbox" checked={selectedResponders.includes(r._id)} onChange={e=>setSelectedResponders(e.target.checked?[...selectedResponders,r._id]:selectedResponders.filter(x=>x!==r._id))} />
                                {r.fullName} — {r.department||r.city} ({r.mobile})
                              </label>
                            ))}
                          </div>
                          <div style={{ display:'flex', gap:'0.5rem' }}>
                            <button onClick={()=>handleAssign(inc._id)} style={{ background:'#1d4ed8', color:'white', border:'none', borderRadius:'5px', padding:'5px 12px', fontFamily:'system-ui', fontSize:'0.78rem', fontWeight:600, cursor:'pointer' }}>Assign & Notify</button>
                            <button onClick={()=>{setAssigningId(null);setSelectedResponders([])}} style={{ background:'#f3f4f6', color:'#374151', border:'none', borderRadius:'5px', padding:'5px 12px', fontFamily:'system-ui', fontSize:'0.78rem', cursor:'pointer' }}>Cancel</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {incidents.filter(i=>i.status!=='resolved').length===0 && !loading && (
                    <div style={{ background:'white', borderRadius:'10px', padding:'2rem', textAlign:'center' }}>
                      <p style={{ fontFamily:'system-ui', color:'#6b7280' }}>No active incidents at the moment.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Notifications + Quick Actions */}
            <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              {/* Notifications */}
              <div style={{ background:'white', borderRadius:'12px', padding:'1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.75rem' }}>
                  <h3 style={{ fontFamily:'Georgia,serif', fontSize:'1rem', fontWeight:700 }}>🔔 Notifications</h3>
                  {notifications.some(n=>!n.isRead) && (
                    <button onClick={async()=>{await notificationsApi.markAllRead();fetchData()}} style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'var(--iris-green)', background:'none', border:'none', cursor:'pointer', fontWeight:600 }}>Mark all read</button>
                  )}
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', maxHeight:'280px', overflowY:'auto' }}>
                  {notifications.length===0 ? <p style={{ fontFamily:'system-ui', fontSize:'0.82rem', color:'#9ca3af', textAlign:'center', padding:'1rem' }}>No notifications.</p> :
                  notifications.slice(0,8).map(n=>(
                    <div key={n._id} onClick={()=>!n.isRead&&markNotifRead(n._id)}
                      style={{ padding:'0.625rem 0.75rem', borderRadius:'6px', background:n.isRead?'white':'#f0fdf4', border:`1px solid ${n.isRead?'var(--iris-sand)':'#bbf7d0'}`, cursor:n.isRead?'default':'pointer', transition:'all 0.15s' }}>
                      <p style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:n.isRead?400:700, color:'var(--iris-dark)' }}>{n.title}</p>
                      <p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#6b7280', marginTop:'2px' }}>{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div style={{ background:'white', borderRadius:'12px', padding:'1.25rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                <h3 style={{ fontFamily:'Georgia,serif', fontSize:'1rem', fontWeight:700, marginBottom:'0.75rem' }}>Quick Actions</h3>
                <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
                  {user.role==='citizen' && [['⚠️ Report Incident','/dashboard/report'],['❤️ Contribute','/contribute'],['🗺️ Disaster Map','/map'],['📰 Latest News','/news'],['👤 My Profile','/profile']].map(([l,h])=>(
                    <Link key={h} href={h} style={{ display:'block', fontFamily:'system-ui', fontSize:'0.85rem', color:'var(--iris-dark)', textDecoration:'none', padding:'0.5rem 0.75rem', borderRadius:'6px', transition:'background 0.15s', background:'transparent' }}>{l}</Link>
                  ))}
                  {(user.role==='authority'||user.role==='admin') && [['⚙️ Admin Panel','/dashboard/admin'],['🗺️ Disaster Map','/map'],['📋 All Incidents','/news'],['👥 Manage Users','/dashboard/admin'],['📰 Publish News','/dashboard/admin']].map(([l,h])=>(
                    <Link key={l} href={h} style={{ display:'block', fontFamily:'system-ui', fontSize:'0.85rem', color:'var(--iris-dark)', textDecoration:'none', padding:'0.5rem 0.75rem', borderRadius:'6px' }}>{l}</Link>
                  ))}
                  {user.role==='responder' && [['🗺️ Disaster Map','/map'],['📰 Latest Alerts','/news'],['👤 My Profile','/profile']].map(([l,h])=>(
                    <Link key={h} href={h} style={{ display:'block', fontFamily:'system-ui', fontSize:'0.85rem', color:'var(--iris-dark)', textDecoration:'none', padding:'0.5rem 0.75rem', borderRadius:'6px' }}>{l}</Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

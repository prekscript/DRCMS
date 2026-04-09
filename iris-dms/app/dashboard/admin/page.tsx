'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { incidentsApi, usersApi, newsApi, contributionsApi } from '@/lib/api'

type AdminTab = 'incidents' | 'users' | 'contributions' | 'news'

export default function AdminDashboard() {
  const { user, isLoggedIn } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<AdminTab>('incidents')
  const [incidents, setIncidents] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [contributions, setContributions] = useState<any[]>([])
  const [newsList, setNewsList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [userStats, setUserStats] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [actionMsg, setActionMsg] = useState('')
  const [newsForm, setNewsForm] = useState({ title:'',summary:'',location:'',state:'',type:'Flood',severity:'high',imageUrl:'',source:'IRIS Alert System' })
  const [showNewsForm, setShowNewsForm] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) { router.push('/signin'); return }
    if (user && !['authority','admin'].includes(user.role)) { router.push('/dashboard'); return }
  }, [isLoggedIn, user])

  useEffect(() => { if (user) fetchAll() }, [user, tab])

  const fetchAll = async () => {
    setLoading(true)
    try {
      if (tab==='incidents') {
        const [incData, statsData] = await Promise.all([incidentsApi.getAll({limit:'50'}), incidentsApi.getStats()])
        setIncidents(incData.incidents||[]); setStats(statsData.stats||{})
      } else if (tab==='users') {
        const [usrData, usrStats] = await Promise.all([usersApi.getAll({limit:'50'}), usersApi.getStats()])
        setUsers(usrData.users||[]); setUserStats(usrStats.stats||{})
      } else if (tab==='contributions') {
        const cData = await contributionsApi.getAll({limit:'50'})
        setContributions(cData.contributions||[])
      } else if (tab==='news') {
        const nData = await newsApi.getAll({limit:'30'})
        setNewsList(nData.news||[])
      }
    } catch(e) { console.error(e) }
    finally { setLoading(false) }
  }

  const msg = (m: string) => { setActionMsg(m); setTimeout(()=>setActionMsg(''),4000) }

  const handleVerify = async (id: string) => { try { await incidentsApi.verify(id); msg('✅ Incident verified!'); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handleResolve = async (id: string) => { try { await incidentsApi.resolve(id); msg('✅ Incident resolved!'); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handleDeleteIncident = async (id: string) => { if(!confirm('Delete this incident?')) return; try { await incidentsApi.delete(id); msg('🗑️ Deleted.'); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handleSuspend = async (id: string, isActive: boolean) => { try { await usersApi.setStatus(id,!isActive); msg(`✅ User ${!isActive?'activated':'suspended'}.`); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handleRoleChange = async (id: string, role: string) => { try { await usersApi.setRole(id,role); msg('✅ Role updated.'); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handleVerifyContrib = async (id: string) => { try { await contributionsApi.verify(id); msg('✅ Contribution verified!'); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handleDeleteNews = async (id: string) => { if(!confirm('Delete?')) return; try { await newsApi.delete(id); msg('🗑️ Deleted.'); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) } }
  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await newsApi.publish(newsForm); msg('✅ News published!'); setShowNewsForm(false); setNewsForm({title:'',summary:'',location:'',state:'',type:'Flood',severity:'high',imageUrl:'',source:'IRIS Alert System'}); fetchAll() } catch(e:any) { msg(`❌ ${e.message}`) }
  }

  if (!user || !['authority','admin'].includes(user.role)) return null

  const tabs: [AdminTab,string][] = [['incidents','📋 Incidents'],['users','👥 Users'],['contributions','❤️ Contributions'],['news','📰 News']]

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', background:'var(--iris-light)' }}>
        <div style={{ background:'var(--iris-charcoal)', padding:'1.5rem 0', borderBottom:'3px solid var(--iris-green)' }}>
          <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <p style={{ fontFamily:'system-ui', color:'#9ca3af', fontSize:'0.75rem', textTransform:'uppercase', letterSpacing:'0.1em' }}>Administrator Panel</p>
              <h1 style={{ fontFamily:'Georgia,serif', color:'white', fontSize:'1.5rem', fontWeight:900, marginTop:'2px' }}>IRIS Control Center</h1>
            </div>
            <Link href="/dashboard"><button className="btn-primary" style={{ fontSize:'0.8rem' }}>← Dashboard</button></Link>
          </div>
        </div>

        <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'2rem 1.5rem' }}>
          {actionMsg && <div style={{ background:actionMsg.startsWith('✅')?'#f0fdf4':actionMsg.startsWith('🗑️')?'#f9fafb':'#fef2f2', border:`1px solid ${actionMsg.startsWith('✅')?'#bbf7d0':actionMsg.startsWith('🗑️')?'#e5e7eb':'#fecaca'}`, borderRadius:'8px', padding:'0.875rem 1.25rem', marginBottom:'1.5rem', fontFamily:'system-ui', fontSize:'0.875rem', fontWeight:600 }}>{actionMsg}</div>}

          {/* Stats row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:'1rem', marginBottom:'2rem' }}>
            {[{v:stats.total||0,l:'Total Incidents',c:'#6366f1'},{v:stats.active||0,l:'Active',c:'#ea580c'},{v:stats.critical||0,l:'Critical',c:'#dc2626'},{v:stats.resolved||0,l:'Resolved',c:'#16a34a'},{v:userStats.total||0,l:'Users',c:'#0284c7'},{v:userStats.responders||0,l:'Responders',c:'#7c3aed'}].map((s,i)=>(
              <div key={i} style={{ background:'white', borderRadius:'10px', padding:'1rem', boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                <p style={{ fontFamily:'Georgia,serif', fontSize:'1.75rem', fontWeight:900, color:s.c, lineHeight:1 }}>{s.v}</p>
                <p style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#6b7280', marginTop:'2px' }}>{s.l}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display:'flex', gap:'2px', background:'white', borderRadius:'10px', padding:'4px', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', marginBottom:'1.5rem', width:'fit-content' }}>
            {tabs.map(([id,label])=>(
              <button key={id} onClick={()=>setTab(id)} style={{ padding:'0.5rem 1.25rem', borderRadius:'7px', border:'none', fontFamily:'system-ui', fontSize:'0.85rem', fontWeight:tab===id?700:400, background:tab===id?'var(--iris-green)':'transparent', color:tab===id?'white':'#6b7280', cursor:'pointer', transition:'all 0.15s' }}>{label}</button>
            ))}
          </div>

          {loading ? <div style={{ textAlign:'center', padding:'3rem', fontFamily:'system-ui', color:'#6b7280' }}>Loading...</div> : (
            <>
              {/* Incidents Tab */}
              {tab==='incidents' && (
                <div style={{ background:'white', borderRadius:'12px', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ background:'#f9fafb' }}>
                        {['ID','Title','Type','Severity','Status','Location','Affected','Reporter','Actions'].map(h=>(
                          <th key={h} style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:700, color:'#6b7280', textAlign:'left', padding:'0.75rem 1rem', textTransform:'uppercase', letterSpacing:'0.05em', borderBottom:'1px solid var(--iris-sand)', whiteSpace:'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {incidents.map(inc=>(
                        <tr key={inc._id} style={{ borderBottom:'1px solid var(--iris-sand)' }}>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af' }}>{inc._id?.slice(-6)}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:600, maxWidth:'200px' }}>{inc.title}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{inc.type}</td>
                          <td style={{ padding:'0.75rem 1rem' }}><span className={`badge-${inc.severity}`}>{inc.severity}</span></td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:600, padding:'2px 8px', borderRadius:'9999px', background:inc.status==='resolved'?'#f0fdf4':inc.status==='responding'?'#fff7ed':inc.status==='verified'?'#eff6ff':'#f3f4f6', color:inc.status==='resolved'?'#16a34a':inc.status==='responding'?'#ea580c':inc.status==='verified'?'#1d4ed8':'#6b7280' }}>{inc.status}</span>
                          </td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{inc.location}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem', textAlign:'center' }}>{inc.affectedCount?.toLocaleString('en-IN')}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{inc.reportedBy?.fullName||'—'}</td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            <div style={{ display:'flex', gap:'4px', flexWrap:'wrap' }}>
                              {inc.status==='reported' && <button onClick={()=>handleVerify(inc._id)} style={{ background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:'4px', padding:'3px 8px', fontFamily:'system-ui', fontSize:'0.7rem', fontWeight:600, cursor:'pointer' }}>Verify</button>}
                              {inc.status!=='resolved' && <button onClick={()=>handleResolve(inc._id)} style={{ background:'#eff6ff', color:'#1d4ed8', border:'1px solid #bfdbfe', borderRadius:'4px', padding:'3px 8px', fontFamily:'system-ui', fontSize:'0.7rem', fontWeight:600, cursor:'pointer' }}>Resolve</button>}
                              {user.role==='admin' && <button onClick={()=>handleDeleteIncident(inc._id)} style={{ background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:'4px', padding:'3px 8px', fontFamily:'system-ui', fontSize:'0.7rem', fontWeight:600, cursor:'pointer' }}>Delete</button>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {incidents.length===0 && <p style={{ fontFamily:'system-ui', color:'#9ca3af', textAlign:'center', padding:'2rem' }}>No incidents found.</p>}
                </div>
              )}

              {/* Users Tab */}
              {tab==='users' && (
                <div style={{ background:'white', borderRadius:'12px', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ background:'#f9fafb' }}>
                        {['Name','Email','Mobile','Role','Location','Status','Actions'].map(h=>(
                          <th key={h} style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:700, color:'#6b7280', textAlign:'left', padding:'0.75rem 1rem', textTransform:'uppercase', letterSpacing:'0.05em', borderBottom:'1px solid var(--iris-sand)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u=>(
                        <tr key={u._id} style={{ borderBottom:'1px solid var(--iris-sand)' }}>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:600 }}>{u.fullName}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem', color:'#6b7280' }}>{u.email}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{u.mobile}</td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            {user.role==='admin' ? (
                              <select value={u.role} onChange={e=>handleRoleChange(u._id,e.target.value)} style={{ fontFamily:'system-ui', fontSize:'0.78rem', padding:'3px 6px', borderRadius:'4px', border:'1px solid #e5e7eb', cursor:'pointer' }}>
                                {['citizen','responder','authority','admin'].map(r=><option key={r} value={r}>{r}</option>)}
                              </select>
                            ) : <span style={{ fontFamily:'system-ui', fontSize:'0.78rem', background:'#f3f4f6', padding:'2px 8px', borderRadius:'4px' }}>{u.role}</span>}
                          </td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{u.city}, {u.state}</td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:600, padding:'3px 10px', borderRadius:'9999px', background:u.isActive?'#f0fdf4':'#fef2f2', color:u.isActive?'#16a34a':'#dc2626', border:`1px solid ${u.isActive?'#bbf7d0':'#fecaca'}` }}>
                              {u.isActive?'Active':'Suspended'}
                            </span>
                          </td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            {user.role==='admin' && u._id!==user.id && (
                              <button onClick={()=>handleSuspend(u._id,u.isActive)} style={{ background:u.isActive?'#fef2f2':'#f0fdf4', color:u.isActive?'#dc2626':'#16a34a', border:`1px solid ${u.isActive?'#fecaca':'#bbf7d0'}`, borderRadius:'4px', padding:'3px 10px', fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:600, cursor:'pointer' }}>
                                {u.isActive?'Suspend':'Activate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length===0 && <p style={{ fontFamily:'system-ui', color:'#9ca3af', textAlign:'center', padding:'2rem' }}>No users found.</p>}
                </div>
              )}

              {/* Contributions Tab */}
              {tab==='contributions' && (
                <div style={{ background:'white', borderRadius:'12px', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse' }}>
                    <thead>
                      <tr style={{ background:'#f9fafb' }}>
                        {['Ref ID','Type','From','Amount/Details','Incident','Verified','Actions'].map(h=>(
                          <th key={h} style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:700, color:'#6b7280', textAlign:'left', padding:'0.75rem 1rem', textTransform:'uppercase', letterSpacing:'0.05em', borderBottom:'1px solid var(--iris-sand)' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {contributions.map(c=>(
                        <tr key={c._id} style={{ borderBottom:'1px solid var(--iris-sand)' }}>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af' }}>{c.referenceId}</td>
                          <td style={{ padding:'0.75rem 1rem' }}><span style={{ fontFamily:'system-ui', fontSize:'0.78rem', background:'#f0fdf4', color:'var(--iris-green)', padding:'2px 8px', borderRadius:'4px', fontWeight:600 }}>{c.type}</span></td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{c.contributedBy?.fullName||c.guestName||'Guest'}</td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:600 }}>
                            {c.type==='donation'?`₹${c.amount?.toLocaleString('en-IN')}`:c.type==='blood'?c.bloodGroup:c.type==='volunteer'?c.availability||'Registered':c.supplyCategory||c.shelterCapacity+' persons'||'—'}
                          </td>
                          <td style={{ padding:'0.75rem 1rem', fontFamily:'system-ui', fontSize:'0.78rem' }}>{c.incident?.title?.substring(0,30)||'General Relief'}</td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', background:c.isVerified?'#f0fdf4':'#f9fafb', color:c.isVerified?'#16a34a':'#9ca3af', padding:'2px 8px', borderRadius:'4px' }}>{c.isVerified?'✓ Yes':'Pending'}</span>
                          </td>
                          <td style={{ padding:'0.75rem 1rem' }}>
                            {!c.isVerified && <button onClick={()=>handleVerifyContrib(c._id)} style={{ background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:'4px', padding:'3px 8px', fontFamily:'system-ui', fontSize:'0.7rem', fontWeight:600, cursor:'pointer' }}>Verify</button>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {contributions.length===0 && <p style={{ fontFamily:'system-ui', color:'#9ca3af', textAlign:'center', padding:'2rem' }}>No contributions yet.</p>}
                </div>
              )}

              {/* News Tab */}
              {tab==='news' && (
                <div>
                  <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'1rem' }}>
                    <button onClick={()=>setShowNewsForm(!showNewsForm)} className="btn-primary" style={{ fontSize:'0.85rem' }}>{showNewsForm?'Cancel':'+ Publish News'}</button>
                  </div>
                  {showNewsForm && (
                    <form onSubmit={handlePublishNews} style={{ background:'white', borderRadius:'12px', padding:'1.5rem', marginBottom:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                      <h3 style={{ fontFamily:'Georgia,serif', fontSize:'1.1rem', fontWeight:700, marginBottom:'1rem' }}>Publish New Alert / News</h3>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
                        {[{l:'Title *',k:'title',span:2},{l:'Summary *',k:'summary',span:2},{l:'Location *',k:'location',span:1},{l:'State *',k:'state',span:1},{l:'Image URL',k:'imageUrl',span:1},{l:'Source',k:'source',span:1}].map(f=>(
                          <div key={f.k} style={{ gridColumn:`span ${f.span}` }}>
                            <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>{f.l}</label>
                            <input className="input-field" value={newsForm[f.k as keyof typeof newsForm]} onChange={e=>setNewsForm({...newsForm,[f.k]:e.target.value})} required={f.l.includes('*')} />
                          </div>
                        ))}
                        <div>
                          <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Type</label>
                          <select className="input-field" value={newsForm.type} onChange={e=>setNewsForm({...newsForm,type:e.target.value})}>
                            {['Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami','Other'].map(t=><option key={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Severity</label>
                          <select className="input-field" value={newsForm.severity} onChange={e=>setNewsForm({...newsForm,severity:e.target.value})}>
                            {['critical','high','medium','low'].map(s=><option key={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                      <button type="submit" className="btn-primary" style={{ fontSize:'0.875rem' }}>Publish Alert</button>
                    </form>
                  )}
                  <div style={{ background:'white', borderRadius:'12px', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                    {newsList.map(n=>(
                      <div key={n._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'1rem 1.25rem', borderBottom:'1px solid var(--iris-sand)' }}>
                        <div>
                          <div style={{ display:'flex', gap:'8px', marginBottom:'4px' }}>
                            <span className={`badge-${n.severity}`}>{n.type}</span>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af' }}>{n.location}, {n.state}</span>
                          </div>
                          <p style={{ fontFamily:'system-ui', fontSize:'0.875rem', fontWeight:600 }}>{n.title}</p>
                          <p style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#9ca3af', marginTop:'2px' }}>{n.publishedAt} · {n.source}</p>
                        </div>
                        <button onClick={()=>handleDeleteNews(n._id)} style={{ background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca', borderRadius:'4px', padding:'4px 10px', fontFamily:'system-ui', fontSize:'0.75rem', fontWeight:600, cursor:'pointer', flexShrink:0 }}>Delete</button>
                      </div>
                    ))}
                    {newsList.length===0 && <p style={{ fontFamily:'system-ui', color:'#9ca3af', textAlign:'center', padding:'2rem' }}>No news published yet.</p>}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

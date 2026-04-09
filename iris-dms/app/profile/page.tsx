'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { authApi, incidentsApi, contributionsApi } from '@/lib/api'

type Tab = 'profile' | 'reports' | 'contributions' | 'password'

export default function ProfilePage() {
  const { user, isLoggedIn, updateUser, logout } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('profile')
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState<any>({})
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [reports, setReports] = useState<any[]>([])
  const [contributions, setContributions] = useState<any[]>([])
  const [loadingData, setLoadingData] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirmNew:'' })
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => { if (!isLoggedIn) router.push('/signin') }, [isLoggedIn])
  useEffect(() => { if (user) setEditForm({ ...user }) }, [user])

  useEffect(() => {
    if (tab === 'reports') fetchReports()
    if (tab === 'contributions') fetchContributions()
  }, [tab])

  const fetchReports = async () => {
    setLoadingData(true)
    try {
      const data = await incidentsApi.getAll({ reportedBy: user?.id || '' })
      setReports(data.incidents || [])
    } catch { setReports([]) } finally { setLoadingData(false) }
  }

  const fetchContributions = async () => {
    setLoadingData(true)
    try {
      const data = await contributionsApi.getMy()
      setContributions(data.contributions || [])
    } catch { setContributions([]) } finally { setLoadingData(false) }
  }

  const handleSave = async () => {
    setSaving(true); setApiError('')
    try {
      const data = await authApi.updateProfile({
        fullName: editForm.fullName, mobile: editForm.mobile,
        homeAddress: editForm.homeAddress, city: editForm.city,
        district: editForm.district, state: editForm.state, pincode: editForm.pincode,
      })
      updateUser(data.user)
      setSaved(true); setEditing(false)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) { setApiError(err.message) } finally { setSaving(false) }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError(''); setPwSuccess(false)
    if (pwForm.newPassword !== pwForm.confirmNew) { setPwError('New passwords do not match.'); return }
    if (pwForm.newPassword.length < 6) { setPwError('New password must be at least 6 characters.'); return }
    try {
      await authApi.changePassword(pwForm.currentPassword, pwForm.newPassword)
      setPwSuccess(true)
      setPwForm({ currentPassword:'', newPassword:'', confirmNew:'' })
    } catch (err: any) { setPwError(err.message) }
  }

  if (!user) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', fontFamily:'system-ui' }}>Loading...</div>

  const roleLabel: Record<string,string> = { citizen:'👤 Citizen', authority:'🏛️ Authority', responder:'🚑 Responder', admin:'⚙️ Admin' }

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', background:'var(--iris-light)' }}>
        <div style={{ maxWidth:'1100px', margin:'0 auto', padding:'2rem 1.5rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:'2rem' }}>
            {/* Sidebar */}
            <div>
              <div style={{ background:'white', borderRadius:'12px', overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                <div style={{ background:'linear-gradient(135deg,var(--iris-green) 0%,#2d5a3d 100%)', padding:'2rem', textAlign:'center' }}>
                  <div style={{ width:'72px', height:'72px', borderRadius:'50%', background:'rgba(255,255,255,0.2)', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.2rem', border:'2px solid rgba(255,255,255,0.4)' }}>👤</div>
                  <h3 style={{ fontFamily:'Georgia,serif', color:'white', fontSize:'1rem', fontWeight:700, marginTop:'0.75rem' }}>{user.fullName}</h3>
                  <p style={{ fontFamily:'system-ui', color:'rgba(255,255,255,0.75)', fontSize:'0.78rem', marginTop:'2px' }}>{user.city}, {user.state}</p>
                  <div style={{ marginTop:'0.5rem', background:'rgba(255,255,255,0.2)', borderRadius:'4px', padding:'2px 10px', display:'inline-block' }}>
                    <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'white', fontWeight:600 }}>{roleLabel[user.role]}</span>
                  </div>
                </div>
                <div style={{ padding:'0.75rem' }}>
                  {([['profile','👤 Profile'],['reports','📋 My Reports'],['contributions','❤️ My Contributions'],['password','🔒 Change Password']] as [Tab,string][]).map(([id,label])=>(
                    <button key={id} onClick={()=>setTab(id)} style={{ width:'100%', textAlign:'left', padding:'0.7rem 1rem', borderRadius:'6px', background:tab===id?'#f0fdf4':'transparent', color:tab===id?'var(--iris-green)':'var(--iris-dark)', fontFamily:'system-ui', fontSize:'0.875rem', fontWeight:tab===id?700:400, border:'none', cursor:'pointer', display:'block', marginBottom:'2px' }}>{label}</button>
                  ))}
                  <hr style={{ border:'none', borderTop:'1px solid var(--iris-sand)', margin:'0.5rem 0' }} />
                  <button onClick={()=>{logout();router.push('/')}} style={{ width:'100%', textAlign:'left', padding:'0.7rem 1rem', borderRadius:'6px', background:'transparent', color:'#dc2626', fontFamily:'system-ui', fontSize:'0.875rem', border:'none', cursor:'pointer' }}>🚪 Sign Out</button>
                </div>
              </div>
            </div>

            {/* Main */}
            <div>
              {tab==='profile' && (
                <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', borderBottom:'2px solid var(--iris-green)', paddingBottom:'0.75rem' }}>
                    <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700 }}>Profile Information</h2>
                    {!editing && <button onClick={()=>setEditing(true)} className="btn-outline" style={{ fontSize:'0.8rem', padding:'0.4rem 1rem' }}>Edit Profile</button>}
                  </div>
                  {saved && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'6px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#16a34a' }}>✅ Profile updated successfully!</p></div>}
                  {apiError && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'6px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#dc2626' }}>⚠️ {apiError}</p></div>}
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem' }}>
                    {[{label:'Full Name',key:'fullName'},{label:'Email',key:'email'},{label:'Mobile',key:'mobile'},{label:'Aadhaar / ID',key:'nic'},{label:'Home Address',key:'homeAddress'},{label:'City',key:'city'},{label:'District',key:'district'},{label:'State',key:'state'},{label:'PIN Code',key:'pincode'}].map(f=>(
                      <div key={f.key} style={{ gridColumn: f.key==='homeAddress'?'span 2':'span 1' }}>
                        <label style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.05em', display:'block', marginBottom:'4px' }}>{f.label}</label>
                        {editing && f.key!=='email' && f.key!=='nic' ? (
                          <input className="input-field" value={editForm[f.key]||''} onChange={e=>setEditForm({...editForm,[f.key]:e.target.value})} />
                        ) : (
                          <p style={{ fontFamily:'system-ui', fontSize:'0.9rem', color:'var(--iris-dark)', fontWeight:500 }}>{user[f.key as keyof typeof user]||'—'}</p>
                        )}
                      </div>
                    ))}
                  </div>
                  {editing && (
                    <div style={{ display:'flex', gap:'0.75rem', marginTop:'1.5rem' }}>
                      <button className="btn-primary" style={{ padding:'0.625rem 1.5rem', opacity:saving?0.7:1 }} onClick={handleSave} disabled={saving}>{saving?'Saving...':'Save Changes'}</button>
                      <button className="btn-outline" style={{ padding:'0.625rem 1.5rem' }} onClick={()=>{setEditing(false);setEditForm({...user});setApiError('')}}>Cancel</button>
                    </div>
                  )}
                </div>
              )}

              {tab==='reports' && (
                <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', borderBottom:'2px solid var(--iris-green)', paddingBottom:'0.75rem' }}>
                    <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700 }}>My Reports</h2>
                    <Link href="/dashboard/report"><button className="btn-danger" style={{ fontSize:'0.8rem', padding:'0.4rem 1rem' }}>+ New Report</button></Link>
                  </div>
                  {loadingData ? <p style={{ fontFamily:'system-ui', color:'#6b7280', textAlign:'center', padding:'2rem' }}>Loading...</p> :
                  reports.length===0 ? <p style={{ fontFamily:'system-ui', color:'#6b7280', textAlign:'center', padding:'2rem' }}>No reports submitted yet.</p> :
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                    {reports.map(r=>(
                      <div key={r._id} style={{ border:'1px solid var(--iris-sand)', borderRadius:'8px', padding:'1rem 1.25rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div>
                          <div style={{ display:'flex', gap:'8px', marginBottom:'4px' }}><span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af' }}>{r._id?.slice(-6)}</span><span className={`badge-${r.severity}`}>{r.type}</span></div>
                          <p style={{ fontFamily:'system-ui', fontSize:'0.9rem', fontWeight:600 }}>{r.title}</p>
                          <p style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#9ca3af', marginTop:'2px' }}>📍 {r.location}, {r.state} · {r.daysAgo}</p>
                        </div>
                        <span style={{ fontFamily:'system-ui', fontSize:'0.75rem', fontWeight:600, padding:'4px 12px', borderRadius:'9999px', background:r.status==='resolved'?'#f0fdf4':r.status==='responding'?'#fff7ed':'#f0f9ff', color:r.status==='resolved'?'#16a34a':r.status==='responding'?'#ea580c':'#0284c7', border:`1px solid ${r.status==='resolved'?'#bbf7d0':r.status==='responding'?'#fed7aa':'#bae6fd'}` }}>
                          {r.status.charAt(0).toUpperCase()+r.status.slice(1)}
                        </span>
                      </div>
                    ))}
                  </div>}
                </div>
              )}

              {tab==='contributions' && (
                <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
                  <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700, marginBottom:'1.5rem', borderBottom:'2px solid var(--iris-green)', paddingBottom:'0.75rem' }}>My Contributions</h2>
                  {loadingData ? <p style={{ fontFamily:'system-ui', color:'#6b7280', textAlign:'center', padding:'2rem' }}>Loading...</p> :
                  contributions.length===0 ? (
                    <div style={{ textAlign:'center', padding:'3rem' }}>
                      <p style={{ fontFamily:'system-ui', color:'#6b7280', marginBottom:'1rem' }}>No contributions yet.</p>
                      <Link href="/contribute"><button className="btn-primary">Make a Contribution ❤️</button></Link>
                    </div>
                  ) : (
                    <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                      {contributions.map(c=>(
                        <div key={c._id} style={{ border:'1px solid var(--iris-sand)', borderRadius:'8px', padding:'1rem 1.25rem' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                            <div>
                              <div style={{ display:'flex', gap:'8px', marginBottom:'4px' }}>
                                <span style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:700, background:'#f0fdf4', color:'var(--iris-green)', padding:'2px 8px', borderRadius:'4px' }}>
                                  {c.type==='donation'?'💰':c.type==='volunteer'?'🙋':c.type==='supplies'?'📦':c.type==='shelter'?'🏠':'🩸'} {c.type.charAt(0).toUpperCase()+c.type.slice(1)}
                                </span>
                                <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af' }}>{c.referenceId}</span>
                              </div>
                              {c.incident && <p style={{ fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:600 }}>For: {c.incident.title||'General Relief'}</p>}
                              {c.type==='donation' && <p style={{ fontFamily:'system-ui', fontSize:'0.82rem', color:'var(--iris-green)', fontWeight:700 }}>₹{c.amount?.toLocaleString('en-IN')}</p>}
                              <p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af', marginTop:'2px' }}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</p>
                            </div>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.75rem', background:c.isVerified?'#f0fdf4':'#f9f7f4', color:c.isVerified?'#16a34a':'#9ca3af', border:`1px solid ${c.isVerified?'#bbf7d0':'#e5e7eb'}`, padding:'3px 10px', borderRadius:'9999px', fontWeight:600 }}>
                              {c.isVerified?'✓ Verified':'Pending'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab==='password' && (
                <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', maxWidth:'480px' }}>
                  <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700, marginBottom:'1.5rem', borderBottom:'2px solid var(--iris-green)', paddingBottom:'0.75rem' }}>Change Password</h2>
                  {pwSuccess && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'6px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#16a34a' }}>✅ Password updated!</p></div>}
                  {pwError && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'6px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#dc2626' }}>⚠️ {pwError}</p></div>}
                  <form onSubmit={handleChangePassword} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                    {[{label:'Current Password',key:'currentPassword'},{label:'New Password',key:'newPassword'},{label:'Confirm New Password',key:'confirmNew'}].map(f=>(
                      <div key={f.key}>
                        <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>{f.label}</label>
                        <input className="input-field" type="password" placeholder="••••••••" value={pwForm[f.key as keyof typeof pwForm]} onChange={e=>setPwForm({...pwForm,[f.key]:e.target.value})} required />
                      </div>
                    ))}
                    <button type="submit" className="btn-primary" style={{ padding:'0.75rem' }}>Update Password</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

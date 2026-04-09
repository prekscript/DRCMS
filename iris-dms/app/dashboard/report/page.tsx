'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { incidentsApi } from '@/lib/api'

const disasterTypes = ['Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami','Other']
const severities = [
  { id:'critical', label:'Critical', desc:'Immediate life threat, mass casualties', color:'#dc2626', bg:'#fef2f2' },
  { id:'high', label:'High', desc:'Serious danger, evacuation needed', color:'#ea580c', bg:'#fff7ed' },
  { id:'medium', label:'Medium', desc:'Significant damage, some risk', color:'#ca8a04', bg:'#fefce8' },
  { id:'low', label:'Low', desc:'Minor impact, no immediate danger', color:'#16a34a', bg:'#f0fdf4' },
]

export default function ReportPage() {
  const { user, isLoggedIn } = useAuth()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ title:'', type:'', severity:'', location:'', district:'', state:'', description:'', affectedCount:'', needsDonation:false, needsVolunteers:false, needsSupplies:false, needsBlood:false, donationTarget:'' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [reportedIncident, setReportedIncident] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => { if (!isLoggedIn) router.push('/signin') }, [isLoggedIn])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true); setError('')
    try {
      const body: any = { ...form, affectedCount: Number(form.affectedCount)||0, donationTarget: Number(form.donationTarget)||0 }
      const data = await incidentsApi.report(body)
      setReportedIncident(data.incident)
      setSubmitted(true)
    } catch (err: any) { setError(err.message || 'Failed to submit report.') }
    finally { setSubmitting(false) }
  }

  if (submitted && reportedIncident) {
    return (
      <>
        <Navbar />
        <main style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--iris-light)', padding:'2rem' }}>
          <div style={{ background:'white', borderRadius:'16px', padding:'3rem', maxWidth:'520px', width:'100%', textAlign:'center', boxShadow:'0 4px 24px rgba(0,0,0,0.1)' }}>
            <div style={{ width:'80px', height:'80px', borderRadius:'50%', background:'#f0fdf4', border:'3px solid #bbf7d0', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.5rem', margin:'0 auto 1.5rem' }}>✅</div>
            <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.75rem', fontWeight:900, marginBottom:'0.5rem' }}>Report Submitted!</h2>
            <div style={{ background:'#f3f4f6', borderRadius:'6px', padding:'0.75rem', marginBottom:'0.75rem', display:'inline-block' }}>
              <span style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#6b7280' }}>Report ID: </span>
              <span style={{ fontFamily:'Georgia,serif', fontWeight:900, color:'var(--iris-green)', fontSize:'1rem' }}>{reportedIncident._id?.slice(-8).toUpperCase()}</span>
            </div>
            <p style={{ fontFamily:'system-ui', color:'#6b7280', fontSize:'0.875rem', lineHeight:1.7, marginBottom:'1.5rem' }}>
              Your incident <strong>"{reportedIncident.title}"</strong> has been received. Authorities have been alerted. You will be notified when it is verified.
            </p>
            <div style={{ display:'flex', gap:'0.75rem', justifyContent:'center', flexWrap:'wrap' }}>
              <Link href="/dashboard"><button className="btn-primary" style={{ padding:'0.625rem 1.5rem' }}>Back to Dashboard</button></Link>
              <Link href="/map"><button className="btn-outline" style={{ padding:'0.625rem 1.5rem' }}>View on Map</button></Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', background:'var(--iris-light)' }}>
        <div style={{ background:'var(--iris-orange)', padding:'1.5rem 0' }}>
          <div style={{ maxWidth:'800px', margin:'0 auto', padding:'0 1.5rem' }}>
            <h1 style={{ fontFamily:'Georgia,serif', color:'white', fontSize:'1.75rem', fontWeight:900 }}>⚠️ Report Disaster Incident</h1>
            <p style={{ fontFamily:'system-ui', color:'rgba(255,255,255,0.85)', fontSize:'0.875rem', marginTop:'4px' }}>Provide accurate information. False reports may result in account suspension.</p>
          </div>
        </div>
        <div style={{ maxWidth:'800px', margin:'0 auto', padding:'2rem 1.5rem' }}>
          {/* Steps */}
          <div style={{ background:'white', borderRadius:'12px', padding:'1.25rem 1.5rem', marginBottom:'1.5rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
            <div style={{ display:'flex', gap:0, alignItems:'center' }}>
              {['Incident Details','Location & Impact','Review & Submit'].map((label,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', flex:i<2?1:'auto' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                    <div style={{ width:'28px', height:'28px', borderRadius:'50%', flexShrink:0, background:step>i+1?'var(--iris-green)':step===i+1?'var(--iris-orange)':'#e5e7eb', color:step>=i+1?'white':'#9ca3af', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'system-ui', fontWeight:700, fontSize:'0.8rem' }}>{step>i+1?'✓':i+1}</div>
                    <span style={{ fontFamily:'system-ui', fontSize:'0.8rem', color:step===i+1?'var(--iris-dark)':'#9ca3af', fontWeight:step===i+1?600:400, whiteSpace:'nowrap' }}>{label}</span>
                  </div>
                  {i<2&&<div style={{ flex:1, height:'2px', background:step>i+1?'var(--iris-green)':'#e5e7eb', margin:'0 12px' }}/>}
                </div>
              ))}
            </div>
          </div>

          {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'8px', padding:'0.875rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.875rem', color:'#dc2626' }}>⚠️ {error}</p></div>}

          <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>
            {/* Step 1 */}
            {step===1 && (
              <div>
                <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.25rem', fontWeight:700, marginBottom:'1.5rem' }}>Incident Details</h2>
                <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Incident Title *</label>
                    <input className="input-field" placeholder="e.g. Severe flooding on MG Road" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Disaster Type *</label>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'0.5rem' }}>
                      {disasterTypes.map(t=>(
                        <button key={t} type="button" onClick={()=>setForm({...form,type:t})} style={{ padding:'0.5rem', borderRadius:'6px', border:form.type===t?'2px solid var(--iris-orange)':'2px solid var(--iris-sand)', background:form.type===t?'#fff7ed':'white', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:form.type===t?700:400, color:form.type===t?'var(--iris-orange)':'var(--iris-dark)', transition:'all 0.15s' }}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Severity Level *</label>
                    <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                      {severities.map(s=>(
                        <button key={s.id} type="button" onClick={()=>setForm({...form,severity:s.id})} style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'0.75rem 1rem', borderRadius:'8px', border:form.severity===s.id?`2px solid ${s.color}`:'2px solid var(--iris-sand)', background:form.severity===s.id?s.bg:'white', cursor:'pointer', textAlign:'left', transition:'all 0.15s' }}>
                          <div style={{ width:'12px', height:'12px', borderRadius:'50%', background:s.color, flexShrink:0 }} />
                          <div>
                            <p style={{ fontFamily:'system-ui', fontWeight:700, fontSize:'0.875rem', color:s.color }}>{s.label}</p>
                            <p style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#6b7280' }}>{s.desc}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Description * (min 20 characters)</label>
                    <textarea className="input-field" style={{ minHeight:'120px', resize:'vertical', fontFamily:'system-ui' }} placeholder="Describe the situation in detail — what happened, current conditions, what help is needed..." value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
                    <p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:form.description.length<20?'#dc2626':'#9ca3af', marginTop:'3px' }}>{form.description.length}/20 min characters</p>
                  </div>
                </div>
                <button className="btn-primary" style={{ width:'100%', padding:'0.75rem', fontSize:'0.95rem', marginTop:'1.5rem' }}
                  onClick={()=>{ if(!form.title||!form.type||!form.severity||form.description.length<20){setError('Please fill all fields. Description needs 20+ characters.');return}; setError(''); setStep(2) }}>
                  Continue →
                </button>
              </div>
            )}

            {/* Step 2 */}
            {step===2 && (
              <div>
                <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.25rem', fontWeight:700, marginBottom:'1.5rem' }}>Location & Impact</h2>
                <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Location / Address *</label>
                      <input className="input-field" placeholder="e.g. MG Road, Bengaluru" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} />
                    </div>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>District *</label>
                      <input className="input-field" placeholder="e.g. Bengaluru Urban" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} />
                    </div>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>State *</label>
                      <input className="input-field" placeholder="e.g. Karnataka" value={form.state} onChange={e=>setForm({...form,state:e.target.value})} />
                    </div>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Estimated Affected People</label>
                      <input className="input-field" type="number" placeholder="e.g. 250" value={form.affectedCount} onChange={e=>setForm({...form,affectedCount:e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'8px' }}>What Help is Needed?</label>
                    <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                      {[['needsDonation','💰 Funds'],['needsVolunteers','🙋 Volunteers'],['needsSupplies','📦 Supplies'],['needsBlood','🩸 Blood']].map(([key,label])=>(
                        <button key={key} type="button" onClick={()=>setForm({...form,[key]:!form[key as keyof typeof form]})}
                          style={{ padding:'0.5rem 1rem', borderRadius:'6px', border:(form[key as keyof typeof form] as boolean)?'2px solid var(--iris-green)':'2px solid #e5e7eb', background:(form[key as keyof typeof form] as boolean)?'#f0fdf4':'white', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:(form[key as keyof typeof form] as boolean)?700:400, color:(form[key as keyof typeof form] as boolean)?'var(--iris-green)':'var(--iris-dark)', transition:'all 0.15s' }}>
                          {(form[key as keyof typeof form] as boolean)?'✓ ':''}{label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {form.needsDonation && (
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Donation Target (₹)</label>
                      <input className="input-field" type="number" placeholder="e.g. 100000" value={form.donationTarget} onChange={e=>setForm({...form,donationTarget:e.target.value})} />
                    </div>
                  )}
                </div>
                <div style={{ display:'flex', gap:'0.75rem', marginTop:'1.5rem' }}>
                  <button className="btn-outline" style={{ flex:1, padding:'0.75rem' }} onClick={()=>setStep(1)}>← Back</button>
                  <button className="btn-primary" style={{ flex:2, padding:'0.75rem' }}
                    onClick={()=>{ if(!form.location||!form.district||!form.state){setError('Location, district and state are required.');return}; setError(''); setStep(3) }}>
                    Continue →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step===3 && (
              <form onSubmit={handleSubmit}>
                <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.25rem', fontWeight:700, marginBottom:'1.5rem' }}>Review & Submit</h2>
                <div style={{ background:'#f9f7f4', borderRadius:'8px', padding:'1.25rem', marginBottom:'1.5rem', border:'1px solid var(--iris-sand)' }}>
                  <p style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.05em', fontWeight:600, marginBottom:'0.75rem' }}>Report Summary</p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
                    {[['Title',form.title],['Type',form.type],['Severity',form.severity?.toUpperCase()],['Location',form.location],['District',form.district],['State',form.state],['Affected',form.affectedCount||'Unknown']].map(([k,v])=>(
                      <div key={k}>
                        <span style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#9ca3af' }}>{k}: </span>
                        <span style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'var(--iris-dark)' }}>{v||'—'}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop:'0.5rem' }}>
                    <span style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#9ca3af' }}>Description: </span>
                    <span style={{ fontFamily:'system-ui', fontSize:'0.8rem', color:'var(--iris-dark)' }}>{form.description.substring(0,100)}...</span>
                  </div>
                  <div style={{ display:'flex', gap:'6px', marginTop:'0.5rem', flexWrap:'wrap' }}>
                    {form.needsDonation&&<span style={{ fontFamily:'system-ui', fontSize:'0.72rem', background:'#fef3c7', color:'#92400e', padding:'2px 6px', borderRadius:'4px' }}>💰 Funds needed</span>}
                    {form.needsVolunteers&&<span style={{ fontFamily:'system-ui', fontSize:'0.72rem', background:'#eff6ff', color:'#1e40af', padding:'2px 6px', borderRadius:'4px' }}>🙋 Volunteers needed</span>}
                    {form.needsSupplies&&<span style={{ fontFamily:'system-ui', fontSize:'0.72rem', background:'#f0fdf4', color:'#166534', padding:'2px 6px', borderRadius:'4px' }}>📦 Supplies needed</span>}
                    {form.needsBlood&&<span style={{ fontFamily:'system-ui', fontSize:'0.72rem', background:'#fef2f2', color:'#991b1b', padding:'2px 6px', borderRadius:'4px' }}>🩸 Blood needed</span>}
                  </div>
                </div>
                <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'8px', padding:'1rem', marginBottom:'1.5rem' }}>
                  <p style={{ fontFamily:'system-ui', fontSize:'0.8rem', color:'#dc2626', lineHeight:1.6 }}>⚠️ By submitting, I confirm this information is accurate. Submitting false reports may result in legal action.</p>
                </div>
                <div style={{ display:'flex', gap:'0.75rem' }}>
                  <button type="button" className="btn-outline" style={{ flex:1, padding:'0.75rem' }} onClick={()=>setStep(2)}>← Back</button>
                  <button type="submit" className="btn-danger" style={{ flex:2, padding:'0.75rem', fontSize:'0.95rem', opacity:submitting?0.7:1 }} disabled={submitting}>
                    {submitting?'Submitting...':'⚠️ Submit Report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { incidentsApi, contributionsApi } from '@/lib/api'
import { contributionOptions, type ContributionType } from '@/lib/data'

type Step = 'pick-disaster' | 'pick-type' | 'form' | 'done'

export default function ContributePage() {
  const { user } = useAuth()
  const [incidents, setIncidents] = useState<any[]>([])
  const [step, setStep] = useState<Step>('pick-disaster')
  const [selectedIncident, setSelectedIncident] = useState<any>(null)
  const [contribType, setContribType] = useState<ContributionType | null>(null)
  const [form, setForm] = useState({ amount:'', name: user?.fullName||'', mobile: user?.mobile||'', email:'', message:'', bloodGroup:'', bloodCity: user?.city||'', quantity:'', supplyCategory:'', shelterAddress:'', shelterCapacity:'', shelterDuration:'1 week', skills:[] as string[], availability:'Immediate (within 24h)', paymentMethod:'upi' })
  const [submitting, setSubmitting] = useState(false)
  const [refId, setRefId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchIncidents() }, [])
  useEffect(() => { if (user) setForm(f => ({ ...f, name: user.fullName, mobile: user.mobile, bloodCity: user.city })) }, [user])

  const fetchIncidents = async () => {
    try {
      const data = await incidentsApi.getAll({ status: 'responding', limit: '20' })
      setIncidents(data.incidents?.filter((i: any) => i.status !== 'resolved') || [])
    } catch { setIncidents([]) }
    finally { setLoading(false) }
  }

  const availableTypes = selectedIncident ? contributionOptions.filter(c => {
    if (c.type==='donation') return selectedIncident.needsDonation
    if (c.type==='volunteer') return selectedIncident.needsVolunteers
    if (c.type==='supplies') return selectedIncident.needsSupplies
    if (c.type==='blood') return selectedIncident.needsBlood
    return true
  }) : contributionOptions

  const toggleSkill = (s: string) => setForm(f => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x=>x!==s) : [...f.skills,s] }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSubmitting(true)
    try {
      const body: any = { type: contribType, incidentId: selectedIncident?._id||null, message: form.message }
      if (user) { /* token sent via header */ } else { body.guestName=form.name; body.guestMobile=form.mobile; body.guestEmail=form.email }
      if (contribType==='donation') { body.amount=Number(form.amount); body.paymentMethod=form.paymentMethod }
      if (contribType==='volunteer') { body.skills=form.skills; body.availability=form.availability }
      if (contribType==='supplies') { body.supplyCategory=form.supplyCategory; body.quantity=form.quantity }
      if (contribType==='shelter') { body.shelterAddress=form.shelterAddress; body.shelterCapacity=Number(form.shelterCapacity); body.shelterDuration=form.shelterDuration }
      if (contribType==='blood') { body.bloodGroup=form.bloodGroup; body.bloodCity=form.bloodCity }
      const data = await contributionsApi.submit(body)
      setRefId(data.referenceId)
      setStep('done')
    } catch (err: any) { setError(err.message||'Submission failed.') }
    finally { setSubmitting(false) }
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', background:'var(--iris-light)' }}>
        <div style={{ background:'linear-gradient(135deg,#4a7c59 0%,#2d5a3d 100%)', padding:'2.5rem 0' }}>
          <div style={{ maxWidth:'900px', margin:'0 auto', padding:'0 1.5rem', textAlign:'center' }}>
            <h1 style={{ fontFamily:'Georgia,serif', color:'white', fontSize:'clamp(1.75rem,4vw,2.5rem)', fontWeight:900 }}>❤️ Contribute to Disaster Relief</h1>
            <p style={{ fontFamily:'system-ui', color:'rgba(255,255,255,0.85)', fontSize:'1rem', marginTop:'0.5rem' }}>Donate funds, volunteer, send supplies, offer shelter, or donate blood.</p>
          </div>
        </div>

        <div style={{ maxWidth:'900px', margin:'0 auto', padding:'2rem 1.5rem' }}>
          {step!=='done' && (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'2rem', gap:0 }}>
              {['Choose Disaster','How to Help','Your Details'].map((label,i)=>{
                const idx = step==='pick-disaster'?0:step==='pick-type'?1:2
                return (
                  <div key={i} style={{ display:'flex', alignItems:'center' }}>
                    <div style={{ textAlign:'center' }}>
                      <div style={{ width:'30px', height:'30px', borderRadius:'50%', background:idx>i?'var(--iris-green)':idx===i?'var(--iris-green)':'#e5e7eb', color:idx>=i?'white':'#9ca3af', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'system-ui', fontWeight:700, fontSize:'0.82rem', margin:'0 auto' }}>{idx>i?'✓':i+1}</div>
                      <p style={{ fontFamily:'system-ui', fontSize:'0.7rem', color:idx===i?'var(--iris-green)':'#9ca3af', marginTop:'4px', whiteSpace:'nowrap' }}>{label}</p>
                    </div>
                    {i<2&&<div style={{ width:'70px', height:'2px', background:idx>i?'var(--iris-green)':'#e5e7eb', margin:'0 6px 16px' }}/>}
                  </div>
                )
              })}
            </div>
          )}

          {/* Step 1 */}
          {step==='pick-disaster' && (
            <div>
              <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700, marginBottom:'1.25rem' }}>Which disaster do you want to help?</h2>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
                <button onClick={()=>{setSelectedIncident(null);setStep('pick-type')}} style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'1.25rem', borderRadius:'10px', border:'2px dashed var(--iris-green)', background:'#f0fdf4', cursor:'pointer', textAlign:'left' }}>
                  <span style={{ fontSize:'2rem' }}>🌐</span>
                  <div>
                    <p style={{ fontFamily:'system-ui', fontWeight:700, fontSize:'1rem', color:'var(--iris-green)' }}>General Disaster Relief Fund</p>
                    <p style={{ fontFamily:'system-ui', fontSize:'0.82rem', color:'#6b7280' }}>Your contribution will be allocated where most needed</p>
                  </div>
                </button>
                {loading ? <p style={{ fontFamily:'system-ui', color:'#9ca3af', textAlign:'center', padding:'1rem' }}>Loading active incidents...</p> :
                incidents.map(inc => (
                  <button key={inc._id} onClick={()=>{setSelectedIncident(inc);setStep('pick-type')}} style={{ display:'flex', gap:'1rem', padding:'1.25rem', borderRadius:'10px', border:'2px solid #e5e7eb', background:'white', cursor:'pointer', textAlign:'left', transition:'border 0.15s' }}>
                    {inc.imageUrl&&<img src={inc.imageUrl} alt="" style={{ width:'80px', height:'70px', objectFit:'cover', borderRadius:'6px', flexShrink:0 }} />}
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', gap:'6px', marginBottom:'4px' }}>
                        <span className={`badge-${inc.severity}`}>{inc.severity?.toUpperCase()}</span>
                        <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#9ca3af' }}>{inc.type}</span>
                      </div>
                      <p style={{ fontFamily:'system-ui', fontWeight:700, fontSize:'0.9rem' }}>{inc.title}</p>
                      <p style={{ fontFamily:'system-ui', fontSize:'0.78rem', color:'#6b7280' }}>📍 {inc.location}, {inc.state}</p>
                      {inc.needsDonation && inc.donationTarget > 0 && (
                        <div style={{ marginTop:'6px' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'3px' }}>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#6b7280' }}>₹{inc.donationRaised?.toLocaleString('en-IN')} raised of ₹{inc.donationTarget?.toLocaleString('en-IN')}</span>
                            <span style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:700, color:'var(--iris-green)' }}>{Math.round((inc.donationRaised/inc.donationTarget)*100)}%</span>
                          </div>
                          <div style={{ height:'5px', background:'#e5e7eb', borderRadius:'3px' }}><div style={{ height:'100%', width:`${Math.min(100,(inc.donationRaised/inc.donationTarget)*100)}%`, background:'var(--iris-green)', borderRadius:'3px' }}/></div>
                        </div>
                      )}
                      <div style={{ display:'flex', gap:'6px', marginTop:'6px' }}>
                        {inc.needsDonation&&<span style={{ fontFamily:'system-ui', fontSize:'0.68rem', background:'#fef3c7', color:'#92400e', padding:'2px 6px', borderRadius:'4px' }}>💰</span>}
                        {inc.needsVolunteers&&<span style={{ fontFamily:'system-ui', fontSize:'0.68rem', background:'#eff6ff', color:'#1e40af', padding:'2px 6px', borderRadius:'4px' }}>🙋</span>}
                        {inc.needsSupplies&&<span style={{ fontFamily:'system-ui', fontSize:'0.68rem', background:'#f0fdf4', color:'#166534', padding:'2px 6px', borderRadius:'4px' }}>📦</span>}
                        {inc.needsBlood&&<span style={{ fontFamily:'system-ui', fontSize:'0.68rem', background:'#fef2f2', color:'#991b1b', padding:'2px 6px', borderRadius:'4px' }}>🩸</span>}
                      </div>
                    </div>
                  </button>
                ))}
                {!loading&&incidents.length===0&&<p style={{ fontFamily:'system-ui', color:'#9ca3af', textAlign:'center', padding:'1rem' }}>No active incidents requiring contributions right now.</p>}
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step==='pick-type' && (
            <div>
              <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700, marginBottom:'0.5rem' }}>How would you like to help?</h2>
              {selectedIncident&&<p style={{ fontFamily:'system-ui', fontSize:'0.875rem', color:'#6b7280', marginBottom:'1.5rem' }}>For: <strong>{selectedIncident.title}</strong></p>}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:'0.875rem', marginBottom:'1.5rem' }}>
                {availableTypes.map(opt=>(
                  <button key={opt.type} onClick={()=>setContribType(opt.type)} style={{ display:'flex', flexDirection:'column', alignItems:'flex-start', gap:'0.5rem', padding:'1.25rem', borderRadius:'10px', border:contribType===opt.type?'2px solid var(--iris-green)':'2px solid #e5e7eb', background:contribType===opt.type?'#f0fdf4':'white', cursor:'pointer', textAlign:'left', transition:'all 0.15s' }}>
                    <span style={{ fontSize:'2rem' }}>{opt.icon}</span>
                    <p style={{ fontFamily:'system-ui', fontWeight:700, fontSize:'0.95rem', color:contribType===opt.type?'var(--iris-green)':'var(--iris-dark)' }}>{opt.label}</p>
                    <p style={{ fontFamily:'system-ui', fontSize:'0.8rem', color:'#6b7280', lineHeight:1.5 }}>{opt.description}</p>
                  </button>
                ))}
              </div>
              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button className="btn-outline" style={{ flex:1, padding:'0.75rem' }} onClick={()=>setStep('pick-disaster')}>← Back</button>
                <button className="btn-primary" style={{ flex:2, padding:'0.75rem' }} onClick={()=>contribType&&setStep('form')} disabled={!contribType}>Continue →</button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step==='form' && (
            <form onSubmit={handleSubmit}>
              <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700, marginBottom:'0.5rem' }}>
                {contributionOptions.find(c=>c.type===contribType)?.icon} {contributionOptions.find(c=>c.type===contribType)?.label}
              </h2>
              {selectedIncident&&<p style={{ fontFamily:'system-ui', fontSize:'0.875rem', color:'#6b7280', marginBottom:'1.5rem' }}>For: <strong>{selectedIncident.title}</strong></p>}

              {error&&<div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'8px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#dc2626' }}>⚠️ {error}</p></div>}

              <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.07)', display:'flex', flexDirection:'column', gap:'1.1rem' }}>
                {!user && (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Your Name *</label><input className="input-field" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Mobile *</label><input className="input-field" placeholder="9876543210" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} required /></div>
                  </div>
                )}
                {user && <p style={{ fontFamily:'system-ui', fontSize:'0.82rem', color:'#6b7280', background:'#f9f7f4', padding:'0.75rem', borderRadius:'6px' }}>Contributing as: <strong>{user.fullName}</strong> ({user.mobile})</p>}

                {contribType==='donation' && (
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Donation Amount (₹) *</label>
                    <div style={{ display:'flex', gap:'0.5rem', marginBottom:'0.5rem', flexWrap:'wrap' }}>
                      {[500,1000,2000,5000,10000].map(a=>(
                        <button type="button" key={a} onClick={()=>setForm({...form,amount:String(a)})} style={{ padding:'0.4rem 0.875rem', borderRadius:'5px', border:form.amount===String(a)?'2px solid var(--iris-green)':'2px solid #e5e7eb', background:form.amount===String(a)?'#f0fdf4':'white', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.85rem', fontWeight:600 }}>₹{a.toLocaleString('en-IN')}</button>
                      ))}
                    </div>
                    <input className="input-field" type="number" placeholder="Custom amount" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required min="1" />
                    <div style={{ marginTop:'0.75rem' }}>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Payment Method</label>
                      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                        {[['upi','UPI'],['netbanking','Net Banking'],['card','Card'],['paytm','Paytm']].map(([v,l])=>(
                          <button type="button" key={v} onClick={()=>setForm({...form,paymentMethod:v})} style={{ padding:'0.4rem 0.875rem', borderRadius:'5px', border:form.paymentMethod===v?'2px solid var(--iris-green)':'2px solid #e5e7eb', background:form.paymentMethod===v?'#f0fdf4':'white', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:form.paymentMethod===v?700:400 }}>{l}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {contribType==='volunteer' && (
                  <>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Skills / Expertise</label>
                      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                        {['First Aid','Search & Rescue','Medical','Cooking','Logistics','Driving','Translation','IT/Tech','Counselling'].map(s=>(
                          <button type="button" key={s} onClick={()=>toggleSkill(s)} style={{ padding:'0.3rem 0.75rem', borderRadius:'5px', border:form.skills.includes(s)?'1.5px solid var(--iris-green)':'1.5px solid #e5e7eb', background:form.skills.includes(s)?'#f0fdf4':'white', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.78rem', fontWeight:form.skills.includes(s)?700:400 }}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Availability</label>
                      <select className="input-field" value={form.availability} onChange={e=>setForm({...form,availability:e.target.value})}>
                        {['Immediate (within 24h)','This week','Weekends only','As needed'].map(a=><option key={a}>{a}</option>)}
                      </select>
                    </div>
                  </>
                )}

                {contribType==='supplies' && (
                  <>
                    <div>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'6px' }}>Supply Category</label>
                      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'0.75rem' }}>
                        {['Food & Water','Clothing','Medicines','Blankets','Tarpaulins','Sanitation','Baby Supplies','Other'].map(s=>(
                          <button type="button" key={s} onClick={()=>setForm({...form,supplyCategory:s})} style={{ padding:'0.3rem 0.75rem', borderRadius:'5px', border:form.supplyCategory===s?'1.5px solid var(--iris-green)':'1.5px solid #e5e7eb', background:form.supplyCategory===s?'#f0fdf4':'white', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.78rem', fontWeight:form.supplyCategory===s?700:400 }}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Approximate Quantity</label><input className="input-field" placeholder="e.g. 50 kg rice, 20 blankets" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} /></div>
                  </>
                )}

                {contribType==='shelter' && (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                    <div style={{ gridColumn:'span 2' }}><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Full Address</label><input className="input-field" placeholder="Complete address" value={form.shelterAddress} onChange={e=>setForm({...form,shelterAddress:e.target.value})} required /></div>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Capacity (persons)</label><input className="input-field" type="number" placeholder="4" value={form.shelterCapacity} onChange={e=>setForm({...form,shelterCapacity:e.target.value})} required min="1" /></div>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Duration</label><select className="input-field" value={form.shelterDuration} onChange={e=>setForm({...form,shelterDuration:e.target.value})}>{['1-3 days','1 week','1 month','Until resolved'].map(d=><option key={d}>{d}</option>)}</select></div>
                  </div>
                )}

                {contribType==='blood' && (
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Blood Group *</label>
                      <select className="input-field" value={form.bloodGroup} onChange={e=>setForm({...form,bloodGroup:e.target.value})} required>
                        <option value="">Select</option>
                        {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g=><option key={g}>{g}</option>)}
                      </select>
                    </div>
                    <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Nearest City</label><input className="input-field" value={form.bloodCity} onChange={e=>setForm({...form,bloodCity:e.target.value})} /></div>
                  </div>
                )}

                <div><label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Message (optional)</label><textarea className="input-field" style={{ minHeight:'80px', resize:'vertical', fontFamily:'system-ui' }} placeholder="Any message for the relief team..." value={form.message} onChange={e=>setForm({...form,message:e.target.value})} /></div>
              </div>

              <div style={{ display:'flex', gap:'0.75rem', marginTop:'1.25rem' }}>
                <button type="button" className="btn-outline" style={{ flex:1, padding:'0.75rem' }} onClick={()=>setStep('pick-type')}>← Back</button>
                <button type="submit" className="btn-primary" style={{ flex:2, padding:'0.75rem', opacity:submitting?0.7:1 }} disabled={submitting}>
                  {submitting?'Submitting...':` Submit ${contributionOptions.find(c=>c.type===contribType)?.label}`}
                </button>
              </div>
            </form>
          )}

          {/* Done */}
          {step==='done' && (
            <div style={{ background:'white', borderRadius:'16px', padding:'3rem', textAlign:'center', boxShadow:'0 4px 24px rgba(0,0,0,0.08)' }}>
              <div style={{ width:'80px', height:'80px', borderRadius:'50%', background:'#f0fdf4', border:'3px solid #bbf7d0', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.5rem', margin:'0 auto 1.5rem' }}>✅</div>
              <h2 style={{ fontFamily:'Georgia,serif', fontSize:'2rem', fontWeight:900, marginBottom:'0.5rem' }}>Thank You!</h2>
              <div style={{ background:'#f3f4f6', borderRadius:'6px', padding:'0.75rem', display:'inline-block', marginBottom:'1rem' }}>
                <span style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#6b7280' }}>Reference ID: </span>
                <span style={{ fontFamily:'Georgia,serif', fontWeight:900, color:'var(--iris-green)', fontSize:'1rem' }}>{refId}</span>
              </div>
              <p style={{ fontFamily:'system-ui', color:'#6b7280', lineHeight:1.7, maxWidth:'440px', margin:'0 auto 2rem' }}>Your contribution has been recorded in our system. The relief team will contact you within 24 hours.</p>
              <div style={{ display:'flex', gap:'0.75rem', justifyContent:'center', flexWrap:'wrap' }}>
                <button className="btn-primary" onClick={()=>{setStep('pick-disaster');setSelectedIncident(null);setContribType(null);setRefId('');setError('')}}>Contribute Again</button>
                <a href="/dashboard"><button className="btn-outline">Back to Dashboard</button></a>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

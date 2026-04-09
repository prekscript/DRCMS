'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { authApi } from '@/lib/api'
import { indianStates, districtsByState } from '@/lib/data'

const roles = [
  { id:'citizen', label:'Citizen', icon:'👤', desc:'Report disasters, track incidents, request help & contribute to relief' },
  { id:'responder', label:'Emergency Responder', icon:'🚑', desc:'View assigned incidents, update rescue status, coordinate on ground' },
  { id:'authority', label:'Government Authority', icon:'🏛️', desc:'Verify reports, assign teams, manage resources & issue alerts' },
]

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState('')
  const [form, setForm] = useState({ fullName:'', email:'', mobile:'', nic:'', password:'', confirmPassword:'', homeAddress:'', city:'', district:'', state:'', pincode:'' })
  const [errors, setErrors] = useState<Record<string,string>>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const { login } = useAuth()
  const router = useRouter()
  const districts = form.state ? (districtsByState[form.state] || []) : []

  const validateStep2 = () => {
    const e: Record<string,string> = {}
    if (!form.fullName.trim()) e.fullName='Full name required'
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email='Valid email required'
    if (!form.mobile||form.mobile.length<10) e.mobile='Valid 10-digit mobile required'
    if (!form.nic.trim()) e.nic='Aadhaar/ID required'
    if (!form.password||form.password.length<6) e.password='Min 6 characters'
    if (form.password!==form.confirmPassword) e.confirmPassword='Passwords do not match'
    return e
  }

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault()
    const e2: Record<string,string> = {}
    if (!form.city.trim()) e2.city='City required'
    if (!form.state) e2.state='State required'
    if (!form.pincode||form.pincode.length!==6) e2.pincode='Valid 6-digit PIN required'
    if (Object.keys(e2).length) { setErrors(e2); return }
    setLoading(true); setApiError('')
    try {
      const data = await authApi.register({ ...form, role: role || 'citizen' })
      login(data.user, data.token)
      router.push('/dashboard')
    } catch (err: any) {
      setApiError(err.message || 'Registration failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', background:'var(--iris-light)', padding:'3rem 1.5rem' }}>
        <div style={{ maxWidth:'700px', margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:'2rem' }}>
            <span className="iris-logo" style={{ fontSize:'2rem' }}>IRIS</span>
            <h1 style={{ fontFamily:'Georgia,serif', fontSize:'2rem', fontWeight:900, marginTop:'0.5rem' }}>Create Account</h1>
          </div>
          {/* Steps indicator */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'2rem', gap:0 }}>
            {['Select Role','Personal Info','Location'].map((label,i)=>(
              <div key={i} style={{ display:'flex', alignItems:'center' }}>
                <div style={{ textAlign:'center' }}>
                  <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:step>i+1?'var(--iris-green)':step===i+1?'var(--iris-green)':'#e5e7eb', color:step>=i+1?'white':'#9ca3af', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'system-ui', fontWeight:700, fontSize:'0.85rem', margin:'0 auto' }}>
                    {step>i+1?'✓':i+1}
                  </div>
                  <p style={{ fontFamily:'system-ui', fontSize:'0.7rem', color:step===i+1?'var(--iris-green)':'#9ca3af', marginTop:'4px', whiteSpace:'nowrap' }}>{label}</p>
                </div>
                {i<2&&<div style={{ width:'80px', height:'2px', background:step>i+1?'var(--iris-green)':'#e5e7eb', margin:'0 6px 16px' }}/>}
              </div>
            ))}
          </div>
          <div style={{ background:'white', borderRadius:'12px', padding:'2rem', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>
            {apiError && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'6px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.85rem', color:'#dc2626' }}>⚠️ {apiError}</p></div>}

            {/* Step 1 */}
            {step===1 && (
              <div>
                <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.25rem', fontWeight:700, marginBottom:'1.25rem' }}>Select Your Role</h2>
                <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', marginBottom:'1.5rem' }}>
                  {roles.map(r=>(
                    <button key={r.id} onClick={()=>setRole(r.id)} style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'1rem 1.25rem', borderRadius:'8px', border:role===r.id?'2px solid var(--iris-green)':'2px solid #e5e7eb', background:role===r.id?'#f0fdf4':'white', cursor:'pointer', textAlign:'left', transition:'all 0.15s' }}>
                      <span style={{ fontSize:'1.75rem' }}>{r.icon}</span>
                      <div style={{ flex:1 }}>
                        <p style={{ fontFamily:'system-ui', fontWeight:700, fontSize:'0.95rem' }}>{r.label}</p>
                        <p style={{ fontFamily:'system-ui', fontSize:'0.78rem', color:'#6b7280', marginTop:'2px' }}>{r.desc}</p>
                      </div>
                      {role===r.id&&<span style={{ color:'var(--iris-green)', fontWeight:700 }}>✓</span>}
                    </button>
                  ))}
                </div>
                <button className="btn-primary" style={{ width:'100%', padding:'0.75rem' }} onClick={()=>role&&setStep(2)} disabled={!role}>Continue →</button>
              </div>
            )}

            {/* Step 2 */}
            {step===2 && (
              <form onSubmit={e=>{ e.preventDefault(); const errs=validateStep2(); setErrors(errs); if(!Object.keys(errs).length) setStep(3) }}>
                <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.25rem', fontWeight:700, marginBottom:'1.25rem' }}>Personal Information</h2>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1.5rem' }}>
                  {[
                    { label:'Full Name *', key:'fullName', type:'text', placeholder:'Arjun Sharma', span:2 },
                    { label:'Email Address *', key:'email', type:'email', placeholder:'arjun@gmail.com', span:1 },
                    { label:'Mobile Number *', key:'mobile', type:'tel', placeholder:'9876543210', span:1 },
                    { label:'Aadhaar / Govt ID *', key:'nic', type:'text', placeholder:'XXXXX-XXXXX-XXXX', span:1 },
                    { label:'Password *', key:'password', type:'password', placeholder:'••••••••', span:1 },
                    { label:'Confirm Password *', key:'confirmPassword', type:'password', placeholder:'••••••••', span:2 },
                  ].map(f=>(
                    <div key={f.key} style={{ gridColumn:`span ${f.span}` }}>
                      <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>{f.label}</label>
                      <input className="input-field" type={f.type} placeholder={f.placeholder} value={form[f.key as keyof typeof form]} onChange={e=>setForm({...form,[f.key]:e.target.value})} style={{ borderColor:errors[f.key]?'#dc2626':undefined }} />
                      {errors[f.key]&&<p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#dc2626', marginTop:'3px' }}>{errors[f.key]}</p>}
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:'0.75rem' }}>
                  <button type="button" className="btn-outline" style={{ flex:1, padding:'0.75rem' }} onClick={()=>setStep(1)}>← Back</button>
                  <button type="submit" className="btn-primary" style={{ flex:2, padding:'0.75rem' }}>Continue →</button>
                </div>
              </form>
            )}

            {/* Step 3 */}
            {step===3 && (
              <form onSubmit={handleFinish}>
                <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.25rem', fontWeight:700, marginBottom:'1.25rem' }}>Location in India</h2>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1.5rem' }}>
                  <div style={{ gridColumn:'span 2' }}>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Home Address</label>
                    <input className="input-field" placeholder="Flat no, Street, Locality" value={form.homeAddress} onChange={e=>setForm({...form,homeAddress:e.target.value})} />
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>State *</label>
                    <select className="input-field" value={form.state} onChange={e=>setForm({...form,state:e.target.value,district:''})} style={{ borderColor:errors.state?'#dc2626':undefined }}>
                      <option value="">Select State</option>
                      {indianStates.map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.state&&<p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#dc2626', marginTop:'3px' }}>{errors.state}</p>}
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>District</label>
                    <select className="input-field" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} disabled={!form.state}>
                      <option value="">Select District</option>
                      {districts.map(d=><option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>City / Town *</label>
                    <input className="input-field" placeholder="Mumbai" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} style={{ borderColor:errors.city?'#dc2626':undefined }} />
                    {errors.city&&<p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#dc2626', marginTop:'3px' }}>{errors.city}</p>}
                  </div>
                  <div>
                    <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>PIN Code *</label>
                    <input className="input-field" placeholder="400001" maxLength={6} value={form.pincode} onChange={e=>setForm({...form,pincode:e.target.value.replace(/\D/,'')})} style={{ borderColor:errors.pincode?'#dc2626':undefined }} />
                    {errors.pincode&&<p style={{ fontFamily:'system-ui', fontSize:'0.72rem', color:'#dc2626', marginTop:'3px' }}>{errors.pincode}</p>}
                  </div>
                </div>
                <div style={{ display:'flex', gap:'0.75rem' }}>
                  <button type="button" className="btn-outline" style={{ flex:1, padding:'0.75rem' }} onClick={()=>setStep(2)}>← Back</button>
                  <button type="submit" className="btn-primary" style={{ flex:2, padding:'0.75rem', opacity:loading?0.7:1 }} disabled={loading}>
                    {loading?'Creating Account...':'Create Account & Sign In'}
                  </button>
                </div>
              </form>
            )}
          </div>
          <p style={{ textAlign:'center', fontFamily:'system-ui', fontSize:'0.875rem', color:'#6b7280', marginTop:'1.5rem' }}>
            Already have an account? <Link href="/signin" style={{ color:'var(--iris-green)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}

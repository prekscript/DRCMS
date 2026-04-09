'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { useAuth } from '@/context/AuthContext'
import { authApi } from '@/lib/api'

export default function SignInPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const data = await authApi.login(form.email, form.password)
      login(data.user, data.token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Login failed. Check your credentials.')
    } finally { setLoading(false) }
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight:'100vh', position:'relative', display:'flex', alignItems:'center', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'url(https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center' }} />
        <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.6)' }} />
        <div style={{ position:'relative', marginLeft:'auto', marginRight:'8%', width:'100%', maxWidth:'420px', padding:'1.5rem' }}>
          <div style={{ background:'rgba(255,255,255,0.97)', borderRadius:'12px', padding:'2.5rem', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
              <span className="iris-logo" style={{ fontSize:'2.5rem' }}>IRIS</span>
              <h2 style={{ fontFamily:'Georgia,serif', fontSize:'1.5rem', fontWeight:700, marginTop:'0.5rem' }}>Welcome Back!</h2>
              <p style={{ fontFamily:'system-ui', fontSize:'0.82rem', color:'#6b7280', marginTop:'4px' }}>Sign in to your IRIS account</p>
            </div>
            {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'6px', padding:'0.75rem', marginBottom:'1rem' }}><p style={{ fontFamily:'system-ui', fontSize:'0.82rem', color:'#dc2626' }}>⚠️ {error}</p></div>}
            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div>
                <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Email</label>
                <input className="input-field" type="email" placeholder="your@email.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required />
              </div>
              <div>
                <label style={{ fontFamily:'system-ui', fontSize:'0.8rem', fontWeight:600, color:'#374151', display:'block', marginBottom:'4px' }}>Password</label>
                <input className="input-field" type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required />
              </div>
              <button type="submit" className="btn-primary" style={{ padding:'0.75rem', fontSize:'0.9rem', opacity:loading?0.7:1 }} disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
            <div style={{ marginTop:'1.25rem', padding:'1rem', background:'#f9f7f4', borderRadius:'8px', border:'1px solid var(--iris-sand)' }}>
              <p style={{ fontFamily:'system-ui', fontSize:'0.72rem', fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.5rem' }}>Demo Accounts (after seeding)</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.4rem' }}>
                {[
                  { label:'👤 Citizen', email:'arjun@gmail.com', pass:'password123' },
                  { label:'🏛️ Authority', email:'priya.ias@gov.in', pass:'password123' },
                  { label:'🚑 Responder', email:'ravi.ndrf@gov.in', pass:'password123' },
                  { label:'⚙️ Admin', email:'admin@iris.gov.in', pass:'admin1234' },
                ].map(d => (
                  <button key={d.email} onClick={()=>setForm({email:d.email,password:d.pass})}
                    style={{ padding:'0.4rem 0.5rem', background:'white', border:'1px solid #e5e7eb', borderRadius:'5px', fontFamily:'system-ui', fontSize:'0.75rem', cursor:'pointer', fontWeight:600 }}>
                    {d.label}
                  </button>
                ))}
              </div>
              <p style={{ fontFamily:'system-ui', fontSize:'0.68rem', color:'#9ca3af', marginTop:'0.4rem' }}>Click a role to fill credentials, then Sign In</p>
            </div>
            <p style={{ textAlign:'center', fontFamily:'system-ui', fontSize:'0.875rem', color:'#6b7280', marginTop:'1.25rem' }}>
              No account? <Link href="/register" style={{ color:'var(--iris-green)', fontWeight:600, textDecoration:'none' }}>Register</Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

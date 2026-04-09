'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout, isLoggedIn } = useAuth()

  const links = [
    { href:'/', label:'HOME' },
    { href:'/news', label:'NEWS' },
    { href:'/map', label:'MAP' },
    { href:'/contribute', label:'CONTRIBUTE' },
    { href:'/contact', label:'CONTACT' },
  ]

  const roleLabel: Record<string,string> = { citizen:'👤', authority:'🏛️', responder:'🚑', admin:'⚙️' }

  const handleLogout = () => { logout(); setDropOpen(false); router.push('/') }

  return (
    <nav style={{ background:'white', borderBottom:'1px solid #e8e0d5', position:'sticky', top:0, zIndex:100 }}>
      <style>{`
        .nav-link-item{text-decoration:none;font-family:system-ui;font-size:0.8rem;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;padding-bottom:2px;transition:color 0.2s;}
        .nav-link-item:hover{color:var(--iris-green)!important;}
        .user-drop{position:absolute;top:calc(100% + 8px);right:0;background:white;border:1px solid #e8e0d5;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.12);min-width:210px;z-index:200;overflow:hidden;}
        .drop-item{display:block;padding:0.65rem 1rem;font-family:system-ui;font-size:0.85rem;color:#374151;text-decoration:none;transition:background 0.15s;cursor:pointer;border:none;background:none;width:100%;text-align:left;}
        .drop-item:hover{background:#f9f7f4;color:var(--iris-green);}
        @media(max-width:768px){.desktop-links{display:none!important}.mobile-btn{display:block!important}}
      `}</style>
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 1.5rem' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', height:'64px' }}>
          <Link href="/" style={{ textDecoration:'none' }}><span className="iris-logo" style={{ fontSize:'2rem' }}>IRIS</span></Link>

          <div className="desktop-links" style={{ display:'flex', alignItems:'center', gap:'1.75rem' }}>
            {links.map(link=>(
              <Link key={link.href} href={link.href} className="nav-link-item"
                style={{ color:pathname===link.href?'var(--iris-green)':'#374151', borderBottom:pathname===link.href?'2px solid var(--iris-green)':'2px solid transparent' }}>
                {link.label}
              </Link>
            ))}
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            {isLoggedIn && user ? (
              <div style={{ position:'relative' }}>
                <button onClick={()=>setDropOpen(!dropOpen)}
                  style={{ display:'flex', alignItems:'center', gap:'8px', background:'#f0fdf4', border:'1.5px solid var(--iris-green)', borderRadius:'6px', padding:'0.4rem 0.875rem', cursor:'pointer', fontFamily:'system-ui', fontSize:'0.82rem', fontWeight:600, color:'var(--iris-green)' }}>
                  {roleLabel[user.role]} {user.fullName.split(' ')[0]} ▾
                </button>
                {dropOpen && (
                  <div className="user-drop">
                    <div style={{ padding:'0.75rem 1rem', borderBottom:'1px solid #f3f4f6', background:'#fafafa' }}>
                      <p style={{ fontFamily:'system-ui', fontWeight:700, fontSize:'0.875rem', color:'#111' }}>{user.fullName}</p>
                      <p style={{ fontFamily:'system-ui', fontSize:'0.75rem', color:'#9ca3af' }}>{user.email}</p>
                      <span style={{ fontFamily:'system-ui', fontSize:'0.7rem', background:'#f0fdf4', color:'var(--iris-green)', padding:'2px 8px', borderRadius:'4px', marginTop:'4px', display:'inline-block', fontWeight:600, textTransform:'capitalize' }}>{user.role}</span>
                    </div>
                    <Link href="/dashboard" className="drop-item" onClick={()=>setDropOpen(false)}>📊 Dashboard</Link>
                    <Link href="/profile" className="drop-item" onClick={()=>setDropOpen(false)}>👤 My Profile</Link>
                    {user.role==='citizen' && <Link href="/dashboard/report" className="drop-item" onClick={()=>setDropOpen(false)}>⚠️ Report Incident</Link>}
                    {(user.role==='authority'||user.role==='admin') && <Link href="/dashboard/admin" className="drop-item" onClick={()=>setDropOpen(false)}>⚙️ Admin Panel</Link>}
                    <Link href="/contribute" className="drop-item" onClick={()=>setDropOpen(false)}>❤️ Contribute</Link>
                    <button className="drop-item" style={{ color:'#dc2626' }} onClick={handleLogout}>🚪 Sign Out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/signin"><button className="btn-outline" style={{ fontSize:'0.8rem', padding:'0.4rem 1rem' }}>Sign in</button></Link>
                <Link href="/register"><button className="btn-primary" style={{ fontSize:'0.8rem', padding:'0.4rem 1rem' }}>Register</button></Link>
              </>
            )}
            <button onClick={()=>setOpen(!open)} className="mobile-btn" style={{ background:'none', border:'none', cursor:'pointer', fontSize:'1.25rem', display:'none' }}>☰</button>
          </div>
        </div>
        {open && (
          <div style={{ paddingBottom:'1rem', borderTop:'1px solid var(--iris-sand)' }}>
            {links.map(link=>(
              <Link key={link.href} href={link.href} className="nav-link-item"
                style={{ display:'block', padding:'0.75rem 0', borderBottom:'1px solid var(--iris-sand)', color:'#374151' }}
                onClick={()=>setOpen(false)}>{link.label}</Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}

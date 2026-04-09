import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { incidents, newsItems } from '@/lib/data'

export default function HomePage() {
  const critical = incidents.filter(i => i.severity === 'critical' || i.severity === 'high')
  const stats = [
    { label: 'Active Incidents', value: '24', color: 'var(--iris-orange)' },
    { label: 'NDRF Teams Deployed', value: '48', color: 'var(--iris-green)' },
    { label: 'Citizens Affected', value: '4,23,560', color: 'var(--iris-amber)' },
    { label: 'Reports This Month', value: '1,247', color: '#6366f1' },
  ]

  return (
    <>
      <Navbar />

      {/* HERO */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        {/* Background: uploaded wildfire image */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/hero-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
        }} />
        {/* Subtle dark gradient only on left so text is legible, right stays vivid */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to right, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 55%, rgba(0,0,0,0.05) 100%)',
        }} />

        <div style={{ position: 'relative', maxWidth: '1280px', margin: '0 auto', padding: '0 2rem', width: '100%' }}>
          <div style={{ maxWidth: '600px' }}>
            <h1 style={{
              color: 'white',
              fontFamily: 'system-ui, sans-serif',
              fontSize: 'clamp(2rem, 5vw, 3.25rem)',
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: '1.75rem',
              letterSpacing: '-0.01em',
            }}>
              Welcome to<br />
              <span style={{ color: '#8B4513' }}>Disaster</span>{' '}
              <span style={{ color: 'white' }}>Management System</span>
            </h1>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link href="/news">
                <button style={{
                  background: 'rgba(74,107,80,0.85)',
                  color: 'white',
                  padding: '0.65rem 1.5rem',
                  borderRadius: '6px',
                  fontFamily: 'system-ui',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  border: 'none',
                  cursor: 'pointer',
                  backdropFilter: 'blur(4px)',
                }}>Latest updates</button>
              </Link>
              <Link href="/map">
                <button style={{
                  background: 'white',
                  color: '#1a1a1a',
                  padding: '0.65rem 1.5rem',
                  borderRadius: '6px',
                  fontFamily: 'system-ui',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  border: 'none',
                  cursor: 'pointer',
                }}>Disaster Map</button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: 'var(--iris-charcoal)', padding: '2rem 0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1px', background: '#374151' }}>
            {stats.map((s, i) => (
              <div key={i} style={{ background: 'var(--iris-charcoal)', padding: '1.5rem 2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2.25rem', fontWeight: 900, fontFamily: 'Georgia,serif', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: '#9ca3af', fontFamily: 'system-ui', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACTIVE ALERTS */}
      <section style={{ padding: '5rem 0', background: 'var(--iris-light)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
            <div>
              <p style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>Real-time</p>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 900, marginTop: '4px' }}>Active Alerts</h2>
            </div>
            <Link href="/news" style={{ textDecoration: 'none' }}><span style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: 'var(--iris-green)', fontWeight: 600, borderBottom: '1px solid var(--iris-green)', paddingBottom: '2px' }}>View all →</span></Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {critical.map(inc => (
              <div key={inc.id} className="card">
                <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
                  <img src={inc.imageUrl} alt={inc.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '12px', left: '12px' }}><span className={`badge-${inc.severity}`}>{inc.severity.toUpperCase()}</span></div>
                  <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.6)', borderRadius: '4px', padding: '2px 8px' }}><span style={{ color: 'white', fontSize: '0.7rem', fontFamily: 'system-ui', fontWeight: 600 }}>{inc.type}</span></div>
                </div>
                <div style={{ padding: '1.25rem' }}>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.4 }}>{inc.title}</h3>
                  <p style={{ fontFamily: 'system-ui', fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.75rem', lineHeight: 1.5 }}>{inc.description.substring(0, 100)}...</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', fontWeight: 600 }}>📍 {inc.location}</span>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: '#9ca3af' }}>{inc.daysAgo}</span>
                  </div>
                  {inc.needsDonation && (
                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                        <span style={{ fontFamily: 'system-ui', fontSize: '0.7rem', color: '#6b7280' }}>₹{inc.donationRaised.toLocaleString('en-IN')} raised</span>
                        <span style={{ fontFamily: 'system-ui', fontSize: '0.7rem', fontWeight: 700, color: 'var(--iris-green)' }}>{Math.round(inc.donationRaised/inc.donationTarget*100)}%</span>
                      </div>
                      <div style={{ height: '5px', background: '#e5e7eb', borderRadius: '3px' }}><div style={{ height: '100%', width: `${Math.min(100,inc.donationRaised/inc.donationTarget*100)}%`, background: 'var(--iris-green)', borderRadius: '3px' }}/></div>
                    </div>
                  )}
                  <Link href="/contribute" style={{ textDecoration: 'none' }}>
                    <button style={{ width: '100%', background: '#f0fdf4', color: 'var(--iris-green)', border: '1.5px solid #bbf7d0', borderRadius: '6px', padding: '0.5rem', fontFamily: 'system-ui', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>❤️ Contribute to this Relief</button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: '5rem 0', background: 'white' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>Platform</p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 900, marginTop: '4px' }}>How IRIS Works</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {[
              { icon: '📋', step: '01', title: 'Report', desc: 'Citizens report disaster incidents in real-time with location, photos, and severity level.' },
              { icon: '✅', step: '02', title: 'Verify', desc: 'Govt. authorities verify and prioritize reports, assigning severity and response teams.' },
              { icon: '🚁', step: '03', title: 'Respond', desc: 'NDRF and state teams are dispatched with full situational awareness from the live map.' },
              { icon: '❤️', step: '04', title: 'Contribute', desc: 'Citizens donate funds, volunteer, send supplies, offer shelter, or donate blood.' },
            ].map(item => (
              <div key={item.step} style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{item.icon}</div>
                <div style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '0.5rem' }}>STEP {item.step}</div>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>{item.title}</h3>
                <p style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: '#6b7280', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTRIBUTE BANNER */}
      <section style={{ padding: '4rem 0', background: '#fef2f2' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { icon: '💰', label: 'Donate Funds', desc: 'Send money directly to relief ops', href: '/contribute' },
              { icon: '🙋', label: 'Volunteer', desc: 'Register as on-ground volunteer', href: '/contribute' },
              { icon: '📦', label: 'Send Supplies', desc: 'Food, clothes, medicines & more', href: '/contribute' },
              { icon: '🏠', label: 'Offer Shelter', desc: 'Open your home to displaced families', href: '/contribute' },
              { icon: '🩸', label: 'Donate Blood', desc: 'Register at a blood bank near you', href: '/contribute' },
            ].map(c => (
              <Link key={c.label} href={c.href} style={{ textDecoration: 'none' }}>
                <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer', height: '100%' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{c.icon}</div>
                  <h4 style={{ fontFamily: 'system-ui', fontWeight: 700, fontSize: '0.9rem', color: 'var(--iris-dark)', marginBottom: '0.4rem' }}>{c.label}</h4>
                  <p style={{ fontFamily: 'system-ui', fontSize: '0.78rem', color: '#6b7280' }}>{c.desc}</p>
                </div>
              </Link>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <Link href="/contribute"><button className="btn-danger" style={{ padding: '0.875rem 2.5rem', fontSize: '1rem' }}>❤️ Contribute to Relief Now</button></Link>
          </div>
        </div>
      </section>

      {/* LATEST NEWS */}
      <section style={{ padding: '5rem 0', background: 'var(--iris-light)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
            <div>
              <p style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>Updates</p>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 900, marginTop: '4px' }}>Latest News</h2>
            </div>
            <Link href="/news" style={{ textDecoration: 'none' }}><span style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: 'var(--iris-green)', fontWeight: 600, borderBottom: '1px solid var(--iris-green)', paddingBottom: '2px' }}>All news →</span></Link>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {newsItems.slice(0, 3).map(news => (
              <div key={news.id} className="card" style={{ display: 'flex', overflow: 'hidden' }}>
                <img src={news.imageUrl} alt={news.title} style={{ width: '160px', objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ padding: '1.25rem', flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                    <span className={`badge-${news.severity}`}>{news.type}</span>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: '#9ca3af' }}>{news.location}, {news.state}</span>
                  </div>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.4 }}>{news.title}</h3>
                  <p style={{ fontFamily: 'system-ui', fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.5 }}>{news.summary}</p>
                  <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', fontWeight: 600 }}>{news.source}</span>
                    <span style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: '#9ca3af' }}>{news.daysAgo}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '5rem 0', background: 'var(--iris-green)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto', padding: '0 1.5rem', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', color: 'white', fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 900, marginBottom: '1rem' }}>Join India's Disaster Response Network</h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontFamily: 'system-ui', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem' }}>
            Register as a citizen to report incidents, as a responder to coordinate on-ground, or as an authority to manage resources. Together we build resilience.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register"><button style={{ background: 'white', color: 'var(--iris-green)', padding: '0.875rem 2rem', borderRadius: '4px', fontFamily: 'system-ui', fontWeight: 700, fontSize: '0.9rem', border: 'none', cursor: 'pointer' }}>Register Now</button></Link>
            <Link href="/contribute"><button style={{ background: 'transparent', color: 'white', padding: '0.875rem 2rem', borderRadius: '4px', fontFamily: 'system-ui', fontWeight: 600, fontSize: '0.9rem', border: '1.5px solid rgba(255,255,255,0.6)', cursor: 'pointer' }}>❤️ Contribute</button></Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
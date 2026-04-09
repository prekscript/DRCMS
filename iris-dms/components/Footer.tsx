'use client'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer style={{ background: 'var(--iris-charcoal)', color: '#d1d5db', marginTop: 'auto' }}>
      <style>{`
        .footer-nav-link {
          display: block;
          color: #9ca3af;
          text-decoration: none;
          font-size: 0.875rem;
          margin-bottom: 0.5rem;
          transition: color 0.2s;
          font-family: system-ui, sans-serif;
        }
        .footer-nav-link:hover { color: #6aab7a; }
      `}</style>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '3rem 1.5rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <span className="iris-logo" style={{ fontSize: '1.75rem', color: '#6aab7a' }}>IRIS</span>
            <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', lineHeight: '1.6', color: '#9ca3af', fontFamily: 'system-ui' }}>
              Incident Response & Information System — a real-time disaster coordination platform for citizens, responders, and authorities.
            </p>
          </div>
          <div>
            <h4 style={{ fontFamily: 'system-ui', fontWeight: 600, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: '1rem' }}>Navigation</h4>
            {['Home', 'News', 'Map', 'Contact'].map(l => (
              <Link key={l} href={`/${l.toLowerCase() === 'home' ? '' : l.toLowerCase()}`} className="footer-nav-link">{l}</Link>
            ))}
          </div>
          <div>
            <h4 style={{ fontFamily: 'system-ui', fontWeight: 600, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: '1rem' }}>Emergency</h4>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Police: <span style={{ color: 'white' }}>119 / 118</span></p>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Ambulance / Fire: <span style={{ color: 'white' }}>110</span></p>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.4rem' }}>Ambulance: <span style={{ color: 'white' }}>108</span></p>
          </div>
          <div>
            <h4 style={{ fontFamily: 'system-ui', fontWeight: 600, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: '1rem' }}>Contact</h4>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.4rem' }}>alert.warmhands@gmail.com</p>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.4rem' }}>011-1234567</p>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.85rem', color: '#9ca3af' }}>NDMA Bhawan, Safdarjung Enclave, New Delhi</p>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #374151', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <p style={{ fontFamily: 'system-ui', fontSize: '0.8rem', color: '#6b7280' }}>© 2024 IRIS – Disaster Response & Coordination Management System. VIT University.</p>
          <p style={{ fontFamily: 'system-ui', fontSize: '0.8rem', color: '#6b7280' }}>Built by Preksha Chawla · 23BCE5030</p>
        </div>
      </div>
    </footer>
  )
}

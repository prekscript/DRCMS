'use client'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { emergencyContacts } from '@/lib/data'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', background: 'var(--iris-light)' }}>
        <div style={{ background: 'white', borderBottom: '1px solid var(--iris-sand)', padding: '2rem 0' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
            <p style={{ fontFamily: 'system-ui', fontSize: '0.75rem', color: 'var(--iris-green)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>Get in Touch</p>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2.5rem', fontWeight: 900, marginTop: '4px' }}>Contact & Emergency</h1>
          </div>
        </div>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div>
              <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
                <div style={{ background: 'var(--iris-orange)', padding: '1.25rem 1.5rem' }}>
                  <h2 style={{ fontFamily: 'Georgia, serif', color: 'white', fontSize: '1.25rem', fontWeight: 700 }}>🚨 India Emergency Contacts</h2>
                  <p style={{ fontFamily: 'system-ui', color: 'rgba(255,255,255,0.85)', fontSize: '0.8rem', marginTop: '4px' }}>Call immediately in case of emergency</p>
                </div>
                <div style={{ padding: '1rem' }}>
                  {emergencyContacts.map((contact, i) => (
                    <div key={i} style={{ background: i % 2 === 0 ? '#f9f7f4' : 'white', borderRadius: '8px', padding: '1rem 1.25rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--iris-sand)' }}>
                      <span style={{ fontFamily: 'system-ui', fontSize: '0.85rem', fontWeight: 700, color: 'var(--iris-dark)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{contact.icon}</span>{contact.name}
                      </span>
                      <a href={`tel:${contact.number.replace(/[^0-9]/g, '')}`} style={{ textDecoration: 'none' }}>
                        <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 900, color: 'var(--iris-orange)' }}>{contact.number}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', marginTop: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', border: '1px solid var(--iris-sand)' }}>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>IRIS Office — India</h3>
                {[['📧','Email','alert.iris@ndma.gov.in'],['📞','Phone','011-26701700'],['📍','Address','NDMA Bhawan, A-1, Safdarjung Enclave, New Delhi – 110029']].map(([icon,label,val])=>(
                  <div key={label} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>{icon}</span>
                    <div>
                      <p style={{ fontFamily: 'system-ui', fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                      <p style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: 'var(--iris-dark)', fontWeight: 500 }}>{val}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={{ background: 'white', borderRadius: '12px', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
                <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Contact Us</h2>
                <p style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.5rem' }}>For non-emergency queries. For active disasters, call 112 immediately.</p>
                {submitted ? (
                  <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                    <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Message Sent!</h3>
                    <p style={{ fontFamily: 'system-ui', color: '#6b7280', fontSize: '0.875rem' }}>We'll get back to you within 24 hours.</p>
                    <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', message: '' }) }} className="btn-primary" style={{ marginTop: '1.5rem', fontSize: '0.85rem' }}>Send Another</button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div><label style={{ fontFamily: 'system-ui', fontSize: '0.8rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>Name *</label><input className="input-field" placeholder="Your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                    <div><label style={{ fontFamily: 'system-ui', fontSize: '0.8rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>Email *</label><input className="input-field" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                    <div><label style={{ fontFamily: 'system-ui', fontSize: '0.8rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '4px' }}>Message *</label><textarea className="input-field" style={{ minHeight: '140px', resize: 'vertical', fontFamily: 'system-ui' }} placeholder="Describe your query..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required /></div>
                    <button type="submit" className="btn-primary" style={{ padding: '0.75rem', fontSize: '0.9rem' }}>Send Message</button>
                  </form>
                )}
              </div>

              <div style={{ background: 'var(--iris-green)', borderRadius: '12px', padding: '1.5rem', marginTop: '1.5rem', color: 'white' }}>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>⚠️ In Active Emergency?</h3>
                <p style={{ fontFamily: 'system-ui', fontSize: '0.875rem', color: 'rgba(255,255,255,0.85)', marginBottom: '1rem', lineHeight: 1.6 }}>Don't use this form. Call <strong>112</strong> or <strong>1078</strong> immediately, or file an incident report on IRIS.</p>
                <a href="/dashboard/report" style={{ textDecoration: 'none' }}><button style={{ background: 'white', color: 'var(--iris-green)', padding: '0.625rem 1.5rem', borderRadius: '4px', fontFamily: 'system-ui', fontWeight: 700, fontSize: '0.85rem', border: 'none', cursor: 'pointer' }}>Report Incident</button></a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

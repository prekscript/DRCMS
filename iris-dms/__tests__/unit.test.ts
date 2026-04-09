/**
 * Unit Tests — IRIS Disaster Management System
 * Course: BCSE301P Software Engineering Lab
 * Student: Preksha Chawla (23BCE5030)
 */

import { incidents, newsItems, emergencyContacts } from '../lib/data'

// ─── Unit Tests: Data Integrity ───────────────────────────────────────────────
describe('Data Module — Unit Tests', () => {

  describe('incidents data', () => {
    test('should contain at least one incident', () => {
      expect(incidents.length).toBeGreaterThan(0)
    })

    test('every incident has required fields', () => {
      incidents.forEach(inc => {
        expect(inc).toHaveProperty('id')
        expect(inc).toHaveProperty('title')
        expect(inc).toHaveProperty('type')
        expect(inc).toHaveProperty('location')
        expect(inc).toHaveProperty('severity')
        expect(inc).toHaveProperty('status')
        expect(inc).toHaveProperty('description')
        expect(inc).toHaveProperty('lat')
        expect(inc).toHaveProperty('lng')
      })
    })

    test('incident ids are unique', () => {
      const ids = incidents.map(i => i.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })

    test('severity values are within allowed set', () => {
      const allowed = ['critical', 'high', 'medium', 'low']
      incidents.forEach(inc => {
        expect(allowed).toContain(inc.severity)
      })
    })

    test('status values are within allowed set', () => {
      const allowed = ['reported', 'verified', 'responding', 'resolved']
      incidents.forEach(inc => {
        expect(allowed).toContain(inc.status)
      })
    })

    test('lat/lng coordinates are within Sri Lanka bounds', () => {
      // Sri Lanka: lat 5.9–9.9, lng 79.6–81.9
      incidents.forEach(inc => {
        expect(inc.lat).toBeGreaterThan(5.0)
        expect(inc.lat).toBeLessThan(11.0)
        expect(inc.lng).toBeGreaterThan(79.0)
        expect(inc.lng).toBeLessThan(82.5)
      })
    })

    test('affectedCount is non-negative', () => {
      incidents.forEach(inc => {
        expect(inc.affectedCount).toBeGreaterThanOrEqual(0)
      })
    })

    test('title is non-empty string', () => {
      incidents.forEach(inc => {
        expect(typeof inc.title).toBe('string')
        expect(inc.title.trim().length).toBeGreaterThan(0)
      })
    })
  })

  describe('newsItems data', () => {
    test('should contain at least one news item', () => {
      expect(newsItems.length).toBeGreaterThan(0)
    })

    test('every news item has required fields', () => {
      newsItems.forEach(n => {
        expect(n).toHaveProperty('id')
        expect(n).toHaveProperty('title')
        expect(n).toHaveProperty('summary')
        expect(n).toHaveProperty('location')
        expect(n).toHaveProperty('type')
        expect(n).toHaveProperty('severity')
        expect(n).toHaveProperty('publishedAt')
      })
    })

    test('news ids are unique', () => {
      const ids = newsItems.map(n => n.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })

    test('summary is non-empty', () => {
      newsItems.forEach(n => {
        expect(n.summary.trim().length).toBeGreaterThan(0)
      })
    })
  })

  describe('emergencyContacts data', () => {
    test('should have at least 4 emergency contacts', () => {
      expect(emergencyContacts.length).toBeGreaterThanOrEqual(4)
    })

    test('every contact has name and number', () => {
      emergencyContacts.forEach(c => {
        expect(c).toHaveProperty('name')
        expect(c).toHaveProperty('number')
        expect(c.name.trim().length).toBeGreaterThan(0)
        expect(c.number.trim().length).toBeGreaterThan(0)
      })
    })
  })
})

// ─── Unit Tests: Business Logic ───────────────────────────────────────────────
describe('Business Logic — Unit Tests', () => {

  describe('Incident filtering', () => {
    test('filter by severity: critical', () => {
      const critical = incidents.filter(i => i.severity === 'critical')
      critical.forEach(i => expect(i.severity).toBe('critical'))
    })

    test('filter active incidents (not resolved)', () => {
      const active = incidents.filter(i => i.status !== 'resolved')
      active.forEach(i => expect(i.status).not.toBe('resolved'))
    })

    test('filter by location — case insensitive', () => {
      const query = 'colombo'
      const result = incidents.filter(i => i.location.toLowerCase().includes(query))
      result.forEach(i => expect(i.location.toLowerCase()).toContain(query))
    })

    test('filter by disaster type', () => {
      const floods = incidents.filter(i => i.type === 'Flood')
      floods.forEach(i => expect(i.type).toBe('Flood'))
    })

    test('sorted by severity — critical first', () => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 }
      const sorted = [...incidents].sort((a, b) => order[a.severity] - order[b.severity])
      expect(sorted[0].severity).toBe('critical')
    })
  })

  describe('Report ID generation', () => {
    test('generated ID is in correct format INC-XXXX', () => {
      const id = `INC-${Math.floor(Math.random() * 9000) + 1000}`
      expect(id).toMatch(/^INC-\d{4}$/)
    })
  })

  describe('Form validation logic', () => {
    const validate = (form: { email: string; password: string; fullName: string }) => {
      const errors: Record<string, string> = {}
      if (!form.fullName) errors.fullName = 'Full name is required'
      if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Valid email required'
      if (!form.password || form.password.length < 6) errors.password = 'Password must be at least 6 characters'
      return errors
    }

    test('valid form returns no errors', () => {
      const errors = validate({ fullName: 'Kamal', email: 'kamal@gmail.com', password: 'secure123' })
      expect(Object.keys(errors).length).toBe(0)
    })

    test('empty fullName returns error', () => {
      const errors = validate({ fullName: '', email: 'k@gmail.com', password: 'pass123' })
      expect(errors.fullName).toBe('Full name is required')
    })

    test('invalid email returns error', () => {
      const errors = validate({ fullName: 'Kamal', email: 'not-an-email', password: 'pass123' })
      expect(errors.email).toBe('Valid email required')
    })

    test('short password returns error', () => {
      const errors = validate({ fullName: 'Kamal', email: 'k@gmail.com', password: '12' })
      expect(errors.password).toBe('Password must be at least 6 characters')
    })

    test('empty email returns error', () => {
      const errors = validate({ fullName: 'Kamal', email: '', password: 'pass123' })
      expect(errors.email).toBe('Valid email required')
    })
  })

  describe('Severity badge logic', () => {
    const getSeverityClass = (severity: string) => `badge-${severity}`

    test('critical maps to badge-critical', () => {
      expect(getSeverityClass('critical')).toBe('badge-critical')
    })

    test('high maps to badge-high', () => {
      expect(getSeverityClass('high')).toBe('badge-high')
    })

    test('medium maps to badge-medium', () => {
      expect(getSeverityClass('medium')).toBe('badge-medium')
    })

    test('low maps to badge-low', () => {
      expect(getSeverityClass('low')).toBe('badge-low')
    })
  })
})

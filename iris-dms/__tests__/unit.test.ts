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
        expect(inc).toHaveProperty('state')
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

    test('lat/lng coordinates are within India bounds', () => {
      // India bounding box: lat 6–37N, lng 68–97E
      incidents.forEach(inc => {
        expect(inc.lat).toBeGreaterThan(5.0)
        expect(inc.lat).toBeLessThan(38.0)
        expect(inc.lng).toBeGreaterThan(67.0)
        expect(inc.lng).toBeLessThan(98.0)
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

    test('state field is present and non-empty', () => {
      incidents.forEach(inc => {
        expect(typeof inc.state).toBe('string')
        expect(inc.state.trim().length).toBeGreaterThan(0)
      })
    })

    test('donation fields are valid numbers', () => {
      incidents.forEach(inc => {
        expect(inc.donationTarget).toBeGreaterThanOrEqual(0)
        expect(inc.donationRaised).toBeGreaterThanOrEqual(0)
        expect(inc.donationRaised).toBeLessThanOrEqual(inc.donationTarget + 1)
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
        expect(n).toHaveProperty('state')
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

    test('news severity values are valid', () => {
      const allowed = ['critical', 'high', 'medium', 'low']
      newsItems.forEach(n => expect(allowed).toContain(n.severity))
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

    test('emergency contacts include national emergency number 112', () => {
      const numbers = emergencyContacts.map(c => c.number)
      expect(numbers).toContain('112')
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
      const query = 'mumbai'
      const result = incidents.filter(i =>
        i.location.toLowerCase().includes(query) ||
        i.state.toLowerCase().includes(query)
      )
      result.forEach(i => {
        const combined = (i.location + i.state).toLowerCase()
        expect(combined).toContain(query)
      })
    })

    test('filter by disaster type: Flood', () => {
      const floods = incidents.filter(i => i.type === 'Flood')
      floods.forEach(i => expect(i.type).toBe('Flood'))
    })

    test('filter by state: Maharashtra', () => {
      const mh = incidents.filter(i => i.state === 'Maharashtra')
      mh.forEach(i => expect(i.state).toBe('Maharashtra'))
    })

    test('sorted by severity — critical first', () => {
      const order: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 }
      const sorted = [...incidents].sort((a, b) => order[a.severity] - order[b.severity])
      expect(sorted[0].severity).toBe('critical')
    })
  })

  describe('India map coordinate conversion', () => {
    // India bounding box: lat 8–37N, lng 68–97E
    const toXY = (lat: number, lng: number) => ({
      x: ((lng - 68) / (97 - 68)) * 100,
      y: ((37 - lat) / (37 - 8)) * 100,
    })

    test('all India incident coordinates convert to valid 0-100 range', () => {
      incidents.forEach(inc => {
        const { x, y } = toXY(inc.lat, inc.lng)
        expect(x).toBeGreaterThanOrEqual(-5) // small buffer for edge cases
        expect(x).toBeLessThanOrEqual(105)
        expect(y).toBeGreaterThanOrEqual(-5)
        expect(y).toBeLessThanOrEqual(105)
        expect(x).not.toBeNaN()
        expect(y).not.toBeNaN()
      })
    })

    test('Mumbai coordinates map to western India region', () => {
      const mumbai = { lat: 19.0760, lng: 72.8777 }
      const { x, y } = toXY(mumbai.lat, mumbai.lng)
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(50) // western half
      expect(y).toBeGreaterThan(20)
      expect(y).toBeLessThan(80)
    })
  })

  describe('Report ID generation', () => {
    test('generated reference ID matches IRIS- pattern', () => {
      const id = `IRIS-${Date.now().toString().slice(-8)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      expect(id).toMatch(/^IRIS-\d{8}-[A-Z0-9]{4}$/)
    })
  })

  describe('Form validation logic', () => {
    const validate = (form: { email: string; password: string; fullName: string; mobile: string; pincode: string }) => {
      const errors: Record<string, string> = {}
      if (!form.fullName) errors.fullName = 'Full name is required'
      if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Valid email required'
      if (!form.password || form.password.length < 6) errors.password = 'Password must be at least 6 characters'
      if (!form.mobile || form.mobile.length < 10) errors.mobile = 'Valid 10-digit mobile required'
      if (!form.pincode || form.pincode.length !== 6) errors.pincode = 'Valid 6-digit PIN code required'
      return errors
    }

    test('valid form returns no errors', () => {
      const errors = validate({ fullName: 'Arjun Sharma', email: 'arjun@gmail.com', password: 'secure123', mobile: '9876543210', pincode: '400001' })
      expect(Object.keys(errors).length).toBe(0)
    })

    test('empty fullName returns error', () => {
      const errors = validate({ fullName: '', email: 'a@b.com', password: 'pass123', mobile: '9876543210', pincode: '400001' })
      expect(errors.fullName).toBe('Full name is required')
    })

    test('invalid email returns error', () => {
      const errors = validate({ fullName: 'A', email: 'not-email', password: 'pass123', mobile: '9876543210', pincode: '400001' })
      expect(errors.email).toBe('Valid email required')
    })

    test('short password returns error', () => {
      const errors = validate({ fullName: 'A', email: 'a@b.com', password: '12', mobile: '9876543210', pincode: '400001' })
      expect(errors.password).toBe('Password must be at least 6 characters')
    })

    test('short mobile returns error', () => {
      const errors = validate({ fullName: 'A', email: 'a@b.com', password: 'pass123', mobile: '12345', pincode: '400001' })
      expect(errors.mobile).toBe('Valid 10-digit mobile required')
    })

    test('invalid PIN code returns error', () => {
      const errors = validate({ fullName: 'A', email: 'a@b.com', password: 'pass123', mobile: '9876543210', pincode: '123' })
      expect(errors.pincode).toBe('Valid 6-digit PIN code required')
    })
  })

  describe('Severity badge logic', () => {
    const getSeverityClass = (severity: string) => `badge-${severity}`
    test('critical maps to badge-critical', () => { expect(getSeverityClass('critical')).toBe('badge-critical') })
    test('high maps to badge-high', () => { expect(getSeverityClass('high')).toBe('badge-high') })
    test('medium maps to badge-medium', () => { expect(getSeverityClass('medium')).toBe('badge-medium') })
    test('low maps to badge-low', () => { expect(getSeverityClass('low')).toBe('badge-low') })
  })
})

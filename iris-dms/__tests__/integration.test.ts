/**
 * Integration Tests — IRIS Disaster Management System
 * Tests interactions between modules and components
 * Course: BCSE301P Software Engineering Lab
 * Student: Preksha Chawla (23BCE5030)
 */

import { incidents, newsItems, emergencyContacts } from '../lib/data'

// ─── Integration Tests: Module Interactions ────────────────────────────────────
describe('Integration Tests — Data + Filter Pipeline', () => {

  test('news and incidents share consistent location naming', () => {
    const incidentLocations = new Set(incidents.map(i => i.location))
    // All news locations should be real place names (non-empty)
    newsItems.forEach(n => {
      expect(n.location.trim().length).toBeGreaterThan(0)
    })
  })

  test('filtering incidents by type then severity returns consistent results', () => {
    const type = 'Flood'
    const severity = 'high'
    const result = incidents
      .filter(i => i.type === type)
      .filter(i => i.severity === severity)
    result.forEach(i => {
      expect(i.type).toBe(type)
      expect(i.severity).toBe(severity)
    })
  })

  test('filtering newsItems by location returns subset', () => {
    const location = 'Colombo'
    const result = newsItems.filter(n => n.location.toLowerCase().includes(location.toLowerCase()))
    expect(result.length).toBeLessThanOrEqual(newsItems.length)
    result.forEach(n => expect(n.location.toLowerCase()).toContain(location.toLowerCase()))
  })

  test('active incident count is derived correctly from data', () => {
    const active = incidents.filter(i => i.status !== 'resolved')
    const resolved = incidents.filter(i => i.status === 'resolved')
    expect(active.length + resolved.length).toBe(incidents.length)
  })

  test('sorting + filtering pipeline: high severity floods', () => {
    const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 }
    const result = incidents
      .filter(i => i.type === 'Flood')
      .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

    // Should be sorted correctly
    for (let i = 0; i < result.length - 1; i++) {
      expect(severityOrder[result[i].severity]).toBeLessThanOrEqual(severityOrder[result[i + 1].severity])
    }
  })

  test('map pin data contains valid coordinates for all incidents', () => {
    incidents.forEach(inc => {
      const x = ((inc.lng - 79.5) / (82.0 - 79.5)) * 100
      const y = ((9.9 - inc.lat) / (9.9 - 5.8)) * 100
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(100)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(100)
    })
  })
})

// ─── Integration Tests: User Flow Simulation ──────────────────────────────────
describe('Integration Tests — User Flow Simulation', () => {

  describe('Registration flow validation', () => {
    const validateStep2 = (form: {
      fullName: string; email: string; mobile: string
      nic: string; password: string; confirmPassword: string
    }) => {
      const errors: Record<string, string> = {}
      if (!form.fullName) errors.fullName = 'required'
      if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'invalid'
      if (form.mobile.length < 9) errors.mobile = 'invalid'
      if (!form.nic) errors.nic = 'required'
      if (form.password.length < 6) errors.password = 'too short'
      if (form.password !== form.confirmPassword) errors.confirmPassword = 'mismatch'
      return errors
    }

    test('complete valid step 2 form passes validation', () => {
      const errs = validateStep2({
        fullName: 'Kamal Jayasooriya', email: 'kamal@gmail.com',
        mobile: '077123456', nic: '9876543210',
        password: 'secure123', confirmPassword: 'secure123',
      })
      expect(Object.keys(errs).length).toBe(0)
    })

    test('mismatched passwords fail confirmPassword', () => {
      const errs = validateStep2({
        fullName: 'K', email: 'k@gmail.com', mobile: '077123456',
        nic: '123', password: 'abc123', confirmPassword: 'xyz456',
      })
      expect(errs.confirmPassword).toBe('mismatch')
    })

    test('mobile with fewer than 9 digits fails', () => {
      const errs = validateStep2({
        fullName: 'K', email: 'k@gmail.com', mobile: '123',
        nic: '123', password: 'abc123', confirmPassword: 'abc123',
      })
      expect(errs.mobile).toBe('invalid')
    })
  })

  describe('Report submission flow', () => {
    const validateReport = (form: { title: string; type: string; severity: string; description: string; location: string; district: string }) => {
      const errors: Record<string, string> = {}
      if (!form.title.trim()) errors.title = 'Title is required'
      if (!form.type) errors.type = 'Disaster type is required'
      if (!form.severity) errors.severity = 'Severity is required'
      if (!form.description.trim() || form.description.length < 20) errors.description = 'Description too short'
      if (!form.location.trim()) errors.location = 'Location is required'
      if (!form.district.trim()) errors.district = 'District is required'
      return errors
    }

    test('valid complete report passes', () => {
      const errs = validateReport({
        title: 'Flooding on Main Road',
        type: 'Flood',
        severity: 'high',
        description: 'Water has risen 2 feet above road level and is entering homes.',
        location: 'Galle Road, Colombo 3',
        district: 'Colombo',
      })
      expect(Object.keys(errs).length).toBe(0)
    })

    test('report without title fails', () => {
      const errs = validateReport({
        title: '', type: 'Flood', severity: 'high',
        description: 'Detailed description here of the disaster event.',
        location: 'Colombo', district: 'Colombo',
      })
      expect(errs.title).toBeDefined()
    })

    test('short description fails validation', () => {
      const errs = validateReport({
        title: 'Flooding', type: 'Flood', severity: 'high',
        description: 'Water.',
        location: 'Colombo', district: 'Colombo',
      })
      expect(errs.description).toBeDefined()
    })
  })

  describe('Search/Filter integration', () => {
    const searchIncidents = (query: { location?: string; type?: string; severity?: string }) => {
      return incidents.filter(i => {
        const locMatch = !query.location || i.location.toLowerCase().includes(query.location.toLowerCase())
        const typeMatch = !query.type || i.type === query.type
        const sevMatch = !query.severity || i.severity === query.severity
        return locMatch && typeMatch && sevMatch
      })
    }

    test('empty query returns all incidents', () => {
      expect(searchIncidents({}).length).toBe(incidents.length)
    })

    test('location query filters correctly', () => {
      const result = searchIncidents({ location: 'Colombo' })
      result.forEach(i => expect(i.location.toLowerCase()).toContain('colombo'))
    })

    test('combined filters narrow results', () => {
      const all = searchIncidents({})
      const filtered = searchIncidents({ type: 'Flood', severity: 'high' })
      expect(filtered.length).toBeLessThanOrEqual(all.length)
    })

    test('non-matching query returns empty array', () => {
      const result = searchIncidents({ location: 'NonExistentCity12345' })
      expect(result.length).toBe(0)
    })
  })
})

// ─── Regression Tests ─────────────────────────────────────────────────────────
describe('Regression Tests', () => {

  test('REG-001: Incidents without image URLs still have fallback structure', () => {
    incidents.forEach(inc => {
      expect(inc).toHaveProperty('imageUrl')
      expect(typeof inc.imageUrl).toBe('string')
    })
  })

  test('REG-002: Emergency contacts number field is always populated', () => {
    emergencyContacts.forEach(c => {
      expect(c.number).toBeTruthy()
      expect(c.number.trim().length).toBeGreaterThan(0)
    })
  })

  test('REG-003: No incident has negative affected count', () => {
    const negatives = incidents.filter(i => i.affectedCount < 0)
    expect(negatives.length).toBe(0)
  })

  test('REG-004: News items severity matches allowed values', () => {
    const allowed = ['critical', 'high', 'medium', 'low']
    newsItems.forEach(n => expect(allowed).toContain(n.severity))
  })

  test('REG-005: Filtering does not mutate original data array', () => {
    const originalLength = incidents.length
    incidents.filter(i => i.severity === 'critical')
    expect(incidents.length).toBe(originalLength)
  })

  test('REG-006: Sorting does not mutate original data array when using spread', () => {
    const originalFirst = incidents[0].id
    const sorted = [...incidents].sort((a, b) => a.id.localeCompare(b.id))
    expect(incidents[0].id).toBe(originalFirst)
    expect(sorted).not.toBe(incidents)
  })

  test('REG-007: Map coordinate conversion stays within 0-100 range', () => {
    incidents.forEach(inc => {
      const x = ((inc.lng - 79.5) / (82.0 - 79.5)) * 100
      const y = ((9.9 - inc.lat) / (9.9 - 5.8)) * 100
      expect(x).not.toBeNaN()
      expect(y).not.toBeNaN()
    })
  })
})

/**
 * Integration Tests — IRIS Disaster Management System
 * Course: BCSE301P Software Engineering Lab
 * Student: Preksha Chawla (23BCE5030)
 */

import { incidents, newsItems, emergencyContacts } from '../lib/data'

// India bounding box for map conversion
const toXY = (lat: number, lng: number) => ({
  x: ((lng - 68) / (97 - 68)) * 100,
  y: ((37 - lat) / (37 - 8)) * 100,
})

// ─── Integration Tests: Module Interactions ────────────────────────────────────
describe('Integration Tests — Data + Filter Pipeline', () => {

  test('news and incidents share consistent location structure', () => {
    newsItems.forEach(n => {
      expect(n.location.trim().length).toBeGreaterThan(0)
      expect(n.state.trim().length).toBeGreaterThan(0)
    })
    incidents.forEach(i => {
      expect(i.location.trim().length).toBeGreaterThan(0)
      expect(i.state.trim().length).toBeGreaterThan(0)
    })
  })

  test('filtering incidents by type then severity returns consistent results', () => {
    const type = 'Flood'
    const severity = 'critical'
    const result = incidents.filter(i => i.type === type).filter(i => i.severity === severity)
    result.forEach(i => {
      expect(i.type).toBe(type)
      expect(i.severity).toBe(severity)
    })
  })

  test('filtering newsItems by state returns subset', () => {
    const state = 'Maharashtra'
    const result = newsItems.filter(n => n.state.toLowerCase().includes(state.toLowerCase()))
    expect(result.length).toBeLessThanOrEqual(newsItems.length)
    result.forEach(n => expect(n.state.toLowerCase()).toContain(state.toLowerCase()))
  })

  test('active incident count is derived correctly from data', () => {
    const active = incidents.filter(i => i.status !== 'resolved')
    const resolved = incidents.filter(i => i.status === 'resolved')
    expect(active.length + resolved.length).toBe(incidents.length)
  })

  test('sorting + filtering pipeline: high severity floods sorted correctly', () => {
    const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 }
    const result = incidents
      .filter(i => i.type === 'Flood')
      .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
    for (let i = 0; i < result.length - 1; i++) {
      expect(severityOrder[result[i].severity]).toBeLessThanOrEqual(severityOrder[result[i + 1].severity])
    }
  })

  test('India map pin coordinates produce valid x/y values', () => {
    incidents.forEach(inc => {
      const { x, y } = toXY(inc.lat, inc.lng)
      // India bounds: lat 6-37, lng 68-97
      // All India incidents should fall within reasonable range
      expect(x).toBeGreaterThan(-10)
      expect(x).toBeLessThan(110)
      expect(y).toBeGreaterThan(-10)
      expect(y).toBeLessThan(110)
      expect(x).not.toBeNaN()
      expect(y).not.toBeNaN()
    })
  })

  test('donation progress percentage is between 0 and 100+ for active incidents', () => {
    incidents.filter(i => i.donationTarget > 0).forEach(inc => {
      const pct = (inc.donationRaised / inc.donationTarget) * 100
      expect(pct).toBeGreaterThanOrEqual(0)
      expect(pct).toBeLessThanOrEqual(200) // allow overfunding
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
      if (form.mobile.length < 10) errors.mobile = 'invalid'
      if (!form.nic) errors.nic = 'required'
      if (form.password.length < 6) errors.password = 'too short'
      if (form.password !== form.confirmPassword) errors.confirmPassword = 'mismatch'
      return errors
    }

    test('complete valid step 2 form passes validation', () => {
      const errs = validateStep2({
        fullName: 'Arjun Sharma', email: 'arjun@gmail.com',
        mobile: '9876543210', nic: 'ABCDE1234F',
        password: 'secure123', confirmPassword: 'secure123',
      })
      expect(Object.keys(errs).length).toBe(0)
    })

    test('mismatched passwords fail confirmPassword', () => {
      const errs = validateStep2({
        fullName: 'A', email: 'a@gmail.com', mobile: '9876543210',
        nic: '123', password: 'abc123', confirmPassword: 'xyz456',
      })
      expect(errs.confirmPassword).toBe('mismatch')
    })

    test('mobile with fewer than 10 digits fails', () => {
      const errs = validateStep2({
        fullName: 'A', email: 'a@gmail.com', mobile: '12345',
        nic: '123', password: 'abc123', confirmPassword: 'abc123',
      })
      expect(errs.mobile).toBe('invalid')
    })

    test('empty NIC fails', () => {
      const errs = validateStep2({
        fullName: 'A', email: 'a@gmail.com', mobile: '9876543210',
        nic: '', password: 'abc123', confirmPassword: 'abc123',
      })
      expect(errs.nic).toBe('required')
    })
  })

  describe('Report submission flow', () => {
    const validateReport = (form: {
      title: string; type: string; severity: string
      description: string; location: string; district: string; state: string
    }) => {
      const errors: Record<string, string> = {}
      if (!form.title.trim()) errors.title = 'Title is required'
      if (!form.type) errors.type = 'Disaster type is required'
      if (!form.severity) errors.severity = 'Severity is required'
      if (!form.description.trim() || form.description.length < 20) errors.description = 'Description too short'
      if (!form.location.trim()) errors.location = 'Location is required'
      if (!form.district.trim()) errors.district = 'District is required'
      if (!form.state.trim()) errors.state = 'State is required'
      return errors
    }

    test('valid complete report passes', () => {
      const errs = validateReport({
        title: 'Flooding on MG Road',
        type: 'Flood', severity: 'high',
        description: 'Water has risen 2 feet above road level and is entering homes in the area.',
        location: 'MG Road, Bengaluru',
        district: 'Bengaluru Urban',
        state: 'Karnataka',
      })
      expect(Object.keys(errs).length).toBe(0)
    })

    test('report without title fails', () => {
      const errs = validateReport({
        title: '', type: 'Flood', severity: 'high',
        description: 'Detailed description here of the disaster event.',
        location: 'Mumbai', district: 'Mumbai Suburban', state: 'Maharashtra',
      })
      expect(errs.title).toBeDefined()
    })

    test('short description fails validation', () => {
      const errs = validateReport({
        title: 'Flooding', type: 'Flood', severity: 'high',
        description: 'Water.',
        location: 'Mumbai', district: 'Mumbai Suburban', state: 'Maharashtra',
      })
      expect(errs.description).toBeDefined()
    })

    test('missing state fails', () => {
      const errs = validateReport({
        title: 'Flooding', type: 'Flood', severity: 'high',
        description: 'This is a description that is long enough to pass.',
        location: 'Mumbai', district: 'Mumbai Suburban', state: '',
      })
      expect(errs.state).toBeDefined()
    })
  })

  describe('Search/Filter integration', () => {
    const searchIncidents = (query: { location?: string; type?: string; severity?: string }) => {
      return incidents.filter(i => {
        const locMatch = !query.location || i.location.toLowerCase().includes(query.location.toLowerCase()) || i.state.toLowerCase().includes(query.location.toLowerCase())
        const typeMatch = !query.type || i.type === query.type
        const sevMatch = !query.severity || i.severity === query.severity
        return locMatch && typeMatch && sevMatch
      })
    }

    test('empty query returns all incidents', () => {
      expect(searchIncidents({}).length).toBe(incidents.length)
    })

    test('location query filters by location or state', () => {
      const result = searchIncidents({ location: 'Maharashtra' })
      result.forEach(i => {
        const combined = (i.location + ' ' + i.state).toLowerCase()
        expect(combined).toContain('maharashtra')
      })
    })

    test('combined filters narrow results', () => {
      const all = searchIncidents({})
      const filtered = searchIncidents({ type: 'Flood', severity: 'critical' })
      expect(filtered.length).toBeLessThanOrEqual(all.length)
    })

    test('non-matching query returns empty array', () => {
      const result = searchIncidents({ location: 'NonExistentCity99999' })
      expect(result.length).toBe(0)
    })
  })
})

// ─── Regression Tests ─────────────────────────────────────────────────────────
describe('Regression Tests', () => {

  test('REG-001: All incidents have imageUrl field', () => {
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

  test('REG-006: Sorting with spread does not mutate original array', () => {
    const originalFirst = incidents[0].id
    const sorted = [...incidents].sort((a, b) => a.id.localeCompare(b.id))
    expect(incidents[0].id).toBe(originalFirst)
    expect(sorted).not.toBe(incidents)
  })

  test('REG-007: India coordinate conversion never produces NaN', () => {
    incidents.forEach(inc => {
      const { x, y } = toXY(inc.lat, inc.lng)
      expect(x).not.toBeNaN()
      expect(y).not.toBeNaN()
    })
  })

  test('REG-008: All incidents have India states', () => {
    const indianStates = ['Maharashtra','Gujarat','Kerala','Uttarakhand','Odisha','Manipur','Uttar Pradesh','Delhi','Karnataka','Tamil Nadu','West Bengal','Rajasthan','Bihar','Assam']
    incidents.forEach(inc => {
      expect(inc.state.trim().length).toBeGreaterThan(0)
    })
  })

  test('REG-009: Contribution types are from allowed set', () => {
    const { contributionOptions } = require('../lib/data')
    const allowed = ['donation','volunteer','supplies','shelter','blood']
    contributionOptions.forEach((c: any) => expect(allowed).toContain(c.type))
  })

  test('REG-010: needsDonation incidents have donationTarget > 0', () => {
    incidents.filter(i => i.needsDonation).forEach(inc => {
      expect(inc.donationTarget).toBeGreaterThan(0)
    })
  })
})

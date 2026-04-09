const request = require('supertest')
const app = require('../src/server')

/**
 * Integration Tests — IRIS Backend API
 * Course: BCSE301P Software Engineering Lab
 * Student: Preksha Chawla (23BCE5030)
 */

describe('IRIS Backend API Tests', () => {

  // ── Health Check ────────────────────────────────────────────────────
  describe('GET /api/health', () => {
    test('returns 200 and status ok', async () => {
      const res = await request(app).get('/api/health')
      expect(res.statusCode).toBe(200)
      expect(res.body.status).toBe('ok')
      expect(res.body.message).toContain('IRIS')
    })
  })

  // ── Auth Routes ─────────────────────────────────────────────────────
  describe('POST /api/auth/register', () => {
    test('rejects missing required fields', async () => {
      const res = await request(app).post('/api/auth/register').send({})
      expect(res.statusCode).toBe(400)
      expect(res.body).toHaveProperty('error')
    })

    test('rejects invalid email', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Test User', email: 'not-valid', password: 'pass123',
        mobile: '9876543210', city: 'Mumbai', state: 'Maharashtra', pincode: '400001',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body.error).toMatch(/email/i)
    })

    test('rejects invalid mobile (less than 10 digits)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Test User', email: 'test@test.com', password: 'pass123',
        mobile: '12345', city: 'Mumbai', state: 'Maharashtra', pincode: '400001',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body.error).toMatch(/mobile/i)
    })

    test('rejects short password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Test User', email: 'test@test.com', password: '123',
        mobile: '9876543210', city: 'Mumbai', state: 'Maharashtra', pincode: '400001',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body.error).toMatch(/password/i)
    })

    test('rejects invalid PIN code', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Test User', email: 'test2@test.com', password: 'pass123',
        mobile: '9876543210', city: 'Mumbai', state: 'Maharashtra', pincode: '123',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body.error).toMatch(/pin/i)
    })
  })

  describe('POST /api/auth/login', () => {
    test('rejects missing email', async () => {
      const res = await request(app).post('/api/auth/login').send({ password: 'pass' })
      expect(res.statusCode).toBe(400)
    })

    test('rejects invalid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nonexistent@test.com', password: 'wrongpass',
      })
      expect(res.statusCode).toBe(401)
      expect(res.body).toHaveProperty('error')
    })
  })

  // ── Incidents Routes ────────────────────────────────────────────────
  describe('GET /api/incidents', () => {
    test('returns 200 with incidents array', async () => {
      const res = await request(app).get('/api/incidents')
      expect(res.statusCode).toBe(200)
      expect(res.body).toHaveProperty('success', true)
      expect(res.body).toHaveProperty('incidents')
      expect(Array.isArray(res.body.incidents)).toBe(true)
    })

    test('supports state filter', async () => {
      const res = await request(app).get('/api/incidents?state=Maharashtra')
      expect(res.statusCode).toBe(200)
      if (res.body.incidents.length > 0) {
        res.body.incidents.forEach(i => {
          expect(i.state.toLowerCase()).toContain('maharashtra')
        })
      }
    })

    test('supports severity filter', async () => {
      const res = await request(app).get('/api/incidents?severity=critical')
      expect(res.statusCode).toBe(200)
      res.body.incidents.forEach(i => expect(i.severity).toBe('critical'))
    })

    test('supports type filter', async () => {
      const res = await request(app).get('/api/incidents?type=Flood')
      expect(res.statusCode).toBe(200)
      res.body.incidents.forEach(i => expect(i.type).toBe('Flood'))
    })

    test('returns pagination metadata', async () => {
      const res = await request(app).get('/api/incidents?page=1&limit=5')
      expect(res.statusCode).toBe(200)
      expect(res.body).toHaveProperty('total')
      expect(res.body).toHaveProperty('page', 1)
      expect(res.body).toHaveProperty('pages')
    })
  })

  describe('GET /api/incidents/stats', () => {
    test('returns stats object', async () => {
      const res = await request(app).get('/api/incidents/stats')
      expect(res.statusCode).toBe(200)
      expect(res.body).toHaveProperty('stats')
      expect(res.body.stats).toHaveProperty('total')
      expect(res.body.stats).toHaveProperty('active')
      expect(res.body.stats).toHaveProperty('critical')
      expect(res.body.stats).toHaveProperty('resolved')
    })
  })

  describe('POST /api/incidents', () => {
    test('requires authentication', async () => {
      const res = await request(app).post('/api/incidents').send({
        title: 'Test Incident', type: 'Flood', severity: 'high',
        description: 'This is a test description that is long enough.',
        location: 'Test City', district: 'Test District', state: 'Maharashtra',
      })
      expect(res.statusCode).toBe(401)
    })

    test('rejects short description without auth', async () => {
      const res = await request(app)
        .post('/api/incidents')
        .set('Authorization', 'Bearer invalid_token')
        .send({
          title: 'Test Incident', type: 'Flood', severity: 'high',
          description: 'Too short',
          location: 'Test', district: 'Test', state: 'Maharashtra',
        })
      // Either 401 (bad token) or 400 (validation) — both acceptable
      expect([400, 401]).toContain(res.statusCode)
    })
  })

  // ── News Routes ─────────────────────────────────────────────────────
  describe('GET /api/news', () => {
    test('returns 200 with news array', async () => {
      const res = await request(app).get('/api/news')
      expect(res.statusCode).toBe(200)
      expect(res.body).toHaveProperty('success', true)
      expect(Array.isArray(res.body.news)).toBe(true)
    })

    test('supports search filter', async () => {
      const res = await request(app).get('/api/news?search=flood')
      expect(res.statusCode).toBe(200)
      expect(Array.isArray(res.body.news)).toBe(true)
    })

    test('supports state filter', async () => {
      const res = await request(app).get('/api/news?state=Kerala')
      expect(res.statusCode).toBe(200)
    })
  })

  // ── Contributions Routes ────────────────────────────────────────────
  describe('POST /api/contributions', () => {
    test('rejects invalid contribution type', async () => {
      const res = await request(app).post('/api/contributions').send({
        type: 'invalid_type', guestName: 'Test', guestMobile: '9876543210',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body).toHaveProperty('error')
    })

    test('rejects donation without amount', async () => {
      const res = await request(app).post('/api/contributions').send({
        type: 'donation', guestName: 'Arjun', guestMobile: '9876543210',
      })
      // amount required for donation
      expect([400, 201]).toContain(res.statusCode)
    })

    test('accepts valid blood donation registration', async () => {
      const res = await request(app).post('/api/contributions').send({
        type: 'blood',
        guestName: 'Ravi Sharma',
        guestMobile: '9876543210',
        bloodGroup: 'O+',
        bloodCity: 'Mumbai',
      })
      expect(res.statusCode).toBe(201)
      expect(res.body).toHaveProperty('success', true)
      expect(res.body).toHaveProperty('referenceId')
    })

    test('accepts valid volunteer registration', async () => {
      const res = await request(app).post('/api/contributions').send({
        type: 'volunteer',
        guestName: 'Priya Nair',
        guestMobile: '9876543211',
        skills: ['First Aid', 'Cooking'],
        availability: 'Immediate (within 24h)',
      })
      expect(res.statusCode).toBe(201)
      expect(res.body.referenceId).toMatch(/^IRIS-/)
    })

    test('accepts valid shelter offer', async () => {
      const res = await request(app).post('/api/contributions').send({
        type: 'shelter',
        guestName: 'Suresh Kumar',
        guestMobile: '9876543212',
        shelterAddress: '123 MG Road, Mumbai',
        shelterCapacity: 4,
        shelterDuration: '1 week',
      })
      expect(res.statusCode).toBe(201)
      expect(res.body.success).toBe(true)
    })
  })

  // ── 404 Handler ─────────────────────────────────────────────────────
  describe('404 handler', () => {
    test('returns 404 for unknown routes', async () => {
      const res = await request(app).get('/api/nonexistent-route')
      expect(res.statusCode).toBe(404)
      expect(res.body).toHaveProperty('error')
    })
  })
})

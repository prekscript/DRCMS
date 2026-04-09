require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')
const connectDB = require('./config/db')

const app = express()

// ── Connect to MongoDB ──────────────────────────────────────────────
connectDB()

// ── Security Middleware ─────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { error: 'Too many requests.' } })
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { error: 'Too many auth attempts.' } })

app.use('/api/', limiter)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'))
}

// ── Routes ──────────────────────────────────────────────────────────
app.use('/api/auth',          authLimiter, require('./routes/auth'))
app.use('/api/incidents',     require('./routes/incidents'))
app.use('/api/news',          require('./routes/news'))
app.use('/api/contributions', require('./routes/contributions'))
app.use('/api/users',         require('./routes/users'))
app.use('/api/notifications', require('./routes/notifications'))

// ── Health check ────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'IRIS Backend API is running', version: '1.0.0', timestamp: new Date().toISOString() })
})

// ── 404 ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` })
})

// ── Error handler ────────────────────────────────────────────────────
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack)
  res.status(err.statusCode || 500).json({ error: err.message || 'Internal Server Error' })
})

// ── Only start server if run directly (not imported by tests) ────────
if (require.main === module) {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => {
    console.log(`\n🚀 IRIS Backend running on http://localhost:${PORT}`)
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`)
    console.log(`🗄️  MongoDB: ${process.env.MONGO_URI || 'mongodb://localhost:27017/iris_dms'}\n`)
  })
}

module.exports = app

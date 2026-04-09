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
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests. Please try again later.' },
})
app.use('/api/', limiter)

// Auth routes get stricter limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000*15,
  max: 20,
  message: { error: 'Too many auth attempts. Please try again later.' },
})

// ── Body Parser ─────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ── Logging ─────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// ── Routes ──────────────────────────────────────────────────────────
app.use('/api/auth',         authLimiter, require('./routes/auth'))
app.use('/api/incidents',    require('./routes/incidents'))
app.use('/api/news',         require('./routes/news'))
app.use('/api/contributions',require('./routes/contributions'))
app.use('/api/users',        require('./routes/users'))
app.use('/api/notifications',require('./routes/notifications'))

// ── Health check ────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'IRIS Backend API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

// ── 404 Handler ─────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` })
})

// ── Global Error Handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack)
  const status = err.statusCode || 500
  res.status(status).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
})

// ── Start Server ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`\n🚀 IRIS Backend running on http://localhost:${PORT}`)
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`🗄️  MongoDB: ${process.env.MONGO_URI || 'mongodb://localhost:27017/iris_dms'}\n`)
})

module.exports = app

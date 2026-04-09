const jwt = require('jsonwebtoken')
const User = require('../models/User')

const protect = async (req, res, next) => {
  let token
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }
  if (!token) return res.status(401).json({ error: 'Not authorised. Please login.' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'iris_secret')
    const user = await User.findById(decoded.id).select('-password')
    if (!user) return res.status(401).json({ error: 'User no longer exists.' })
    if (!user.isActive) return res.status(401).json({ error: 'Account suspended. Contact admin.' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token. Please login again.' })
  }
}

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: `Access denied. Requires role: ${roles.join(' or ')}` })
  }
  next()
}

const optionalAuth = async (req, res, next) => {
  let token
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }
  if (!token) return next()
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'iris_secret')
    req.user = await User.findById(decoded.id).select('-password')
  } catch {}
  next()
}

module.exports = { protect, authorize, optionalAuth }

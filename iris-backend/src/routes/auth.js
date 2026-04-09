const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const User = require('../models/User')
const { protect } = require('../middleware/auth')

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'iris_secret', { expiresIn: '7d' })

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id)
  res.status(statusCode).json({
    success: true, token,
    user: {
      id: user._id, fullName: user.fullName, email: user.email,
      mobile: user.mobile, role: user.role, city: user.city,
      district: user.district, state: user.state, pincode: user.pincode,
      nic: user.nic, homeAddress: user.homeAddress,
      joinedAt: user.createdAt?.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    },
  })
}

// POST /api/auth/register
router.post('/register', [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('mobile').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit Indian mobile required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('city').notEmpty().withMessage('City is required'),
  body('state').notEmpty().withMessage('State is required'),
  body('pincode').matches(/^\d{6}$/).withMessage('Valid 6-digit PIN code required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })
  try {
    const existing = await User.findOne({ email: req.body.email.toLowerCase() })
    if (existing) return res.status(400).json({ error: 'An account with this email already exists.' })
    const { fullName, email, mobile, password, role, city, district, state, pincode, homeAddress, nic } = req.body
    const user = await User.create({ fullName, email, mobile, password, role: role || 'citizen', city, district, state, pincode, homeAddress, nic })
    sendTokenResponse(user, 201, res)
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Email already registered.' })
    res.status(500).json({ error: err.message })
  }
})

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password')
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }
    if (!user.isActive) return res.status(401).json({ error: 'Account suspended. Contact admin.' })
    user.lastLogin = new Date()
    await user.save({ validateBeforeSave: false })
    sendTokenResponse(user, 200, res)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    res.json({ success: true, user: { id: user._id, fullName: user.fullName, email: user.email, mobile: user.mobile, role: user.role, city: user.city, district: user.district, state: user.state, pincode: user.pincode, nic: user.nic, homeAddress: user.homeAddress, joinedAt: user.createdAt?.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), lastLogin: user.lastLogin } })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// PUT /api/auth/update-profile
router.put('/update-profile', protect, async (req, res) => {
  try {
    const allowed = ['fullName','mobile','homeAddress','city','district','state','pincode']
    const updates = {}
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f] })
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
    res.json({ success: true, user: user.toPublicJSON() })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// PUT /api/auth/change-password
router.put('/change-password', protect, [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password min 6 characters'),
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg })
  try {
    const user = await User.findById(req.user._id).select('+password')
    if (!(await user.comparePassword(req.body.currentPassword))) {
      return res.status(401).json({ error: 'Current password is incorrect.' })
    }
    user.password = req.body.newPassword
    await user.save()
    res.json({ success: true, message: 'Password updated successfully.' })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router

const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Incident = require('../models/Incident')
const Contribution = require('../models/Contribution')
const { protect, authorize } = require('../middleware/auth')

// GET /api/users (admin/authority)
router.get('/', protect, authorize('admin','authority'), async (req,res) => {
  try {
    const { role, state, search, isActive, page=1, limit=30 } = req.query
    const filter = {}
    if (role) filter.role = role
    if (state) filter.state = new RegExp(state,'i')
    if (isActive !== undefined) filter.isActive = isActive==='true'
    if (search) filter.$or = [{ fullName:new RegExp(search,'i') },{ email:new RegExp(search,'i') },{ mobile:new RegExp(search,'i') }]
    const total = await User.countDocuments(filter)
    const users = await User.find(filter).select('-password').sort({ createdAt:-1 }).skip((page-1)*limit).limit(Number(limit))
    res.json({ success:true, total, users })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/users/responders
router.get('/responders', protect, authorize('admin','authority'), async (req,res) => {
  try {
    const filter = { role:'responder', isActive:true }
    if (req.query.state) filter.state = new RegExp(req.query.state,'i')
    const responders = await User.find(filter).select('fullName mobile city state district department badgeNumber lastLogin').sort({ fullName:1 })
    res.json({ success:true, responders })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/users/stats/summary
router.get('/stats/summary', protect, authorize('admin','authority'), async (req,res) => {
  try {
    const [total,citizens,responders,authorities,active,suspended] = await Promise.all([
      User.countDocuments(), User.countDocuments({role:'citizen'}),
      User.countDocuments({role:'responder'}), User.countDocuments({role:{$in:['authority','admin']}}),
      User.countDocuments({isActive:true}), User.countDocuments({isActive:false})
    ])
    res.json({ success:true, stats:{total,citizens,responders,authorities,active,suspended} })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/users/:id
router.get('/:id', protect, async (req,res) => {
  try {
    if (req.user._id.toString()!==req.params.id && !['admin','authority'].includes(req.user.role)) {
      return res.status(403).json({ error:'Not authorised.' })
    }
    const user = await User.findById(req.params.id).select('-password')
    if (!user) return res.status(404).json({ error:'User not found.' })
    const [reports, contributions] = await Promise.all([
      Incident.find({reportedBy:req.params.id}).select('title type severity status createdAt location state').sort({createdAt:-1}).limit(10),
      Contribution.find({contributedBy:req.params.id}).select('type amount referenceId createdAt paymentStatus').sort({createdAt:-1}).limit(10)
    ])
    res.json({ success:true, user:user.toPublicJSON(), reports, contributions })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/users/:id/status - suspend/activate
router.put('/:id/status', protect, authorize('admin'), async (req,res) => {
  try {
    const { isActive } = req.body
    if (isActive===undefined) return res.status(400).json({ error:'isActive required.' })
    const user = await User.findByIdAndUpdate(req.params.id,{isActive},{new:true}).select('-password')
    if (!user) return res.status(404).json({ error:'User not found.' })
    res.json({ success:true, message:`User ${isActive?'activated':'suspended'}.`, user })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/users/:id/role
router.put('/:id/role', protect, authorize('admin'), async (req,res) => {
  try {
    const { role } = req.body
    if (!['citizen','authority','responder','admin'].includes(role)) return res.status(400).json({ error:'Invalid role.' })
    const user = await User.findByIdAndUpdate(req.params.id,{role},{new:true}).select('-password')
    if (!user) return res.status(404).json({ error:'User not found.' })
    res.json({ success:true, message:`Role updated to ${role}.`, user })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

module.exports = router

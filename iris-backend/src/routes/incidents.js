const express = require('express')
const router = express.Router()
const { body, validationResult } = require('express-validator')
const mongoose = require('mongoose')
const Incident = require('../models/Incident')
const Notification = require('../models/Notification')
const User = require('../models/User')
const { protect, authorize, optionalAuth } = require('../middleware/auth')

// GET /api/incidents
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { state, type, severity, status, search, page=1, limit=20 } = req.query
    const filter = {}
    if (state) filter.state = new RegExp(state,'i')
    if (type) filter.type = type
    if (severity) filter.severity = severity
    if (status) filter.status = status
    if (search) filter.$or = [{ title: new RegExp(search,'i') },{ location: new RegExp(search,'i') }]
    const total = await Incident.countDocuments(filter)
    const incidents = await Incident.find(filter)
      .populate('reportedBy','fullName role city state')
      .populate('assignedTo','fullName role mobile department')
      .populate('verifiedBy','fullName role designation')
      .sort({ createdAt: -1 })
      .skip((page-1)*limit).limit(Number(limit))
    res.json({ success:true, total, page:Number(page), pages:Math.ceil(total/limit), incidents })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/incidents/stats
router.get('/stats', async (req,res) => {
  try {
    const [total,active,critical,resolved,byType,byState,totalAffectedArr] = await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status:{$ne:'resolved'} }),
      Incident.countDocuments({ severity:'critical', status:{$ne:'resolved'} }),
      Incident.countDocuments({ status:'resolved' }),
      Incident.aggregate([{ $group:{_id:'$type',count:{$sum:1}} }]),
      Incident.aggregate([{ $group:{_id:'$state',count:{$sum:1},affected:{$sum:'$affectedCount'}} },{ $sort:{count:-1} },{ $limit:10 }]),
      Incident.aggregate([{ $match:{status:{$ne:'resolved'}} },{ $group:{_id:null,total:{$sum:'$affectedCount'}} }]),
    ])
    res.json({ success:true, stats:{ total,active,critical,resolved, totalAffected:totalAffectedArr[0]?.total||0, byType, byState } })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/incidents/:id
router.get('/:id', async (req,res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('reportedBy','fullName role city state mobile')
      .populate('assignedTo','fullName role mobile department badgeNumber')
      .populate('verifiedBy','fullName role designation')
    if (!incident) return res.status(404).json({ error:'Incident not found.' })
    res.json({ success:true, incident })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// POST /api/incidents - report (any logged in user)
router.post('/', protect, [
  body('title').trim().isLength({min:5}).withMessage('Title must be at least 5 characters'),
  body('type').isIn(['Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami','Other']).withMessage('Invalid disaster type'),
  body('severity').isIn(['critical','high','medium','low']).withMessage('Invalid severity'),
  body('description').isLength({min:20}).withMessage('Description must be at least 20 characters'),
  body('location').notEmpty().withMessage('Location required'),
  body('district').notEmpty().withMessage('District required'),
  body('state').notEmpty().withMessage('State required'),
], async (req,res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error:errors.array()[0].msg })
  try {
    const incident = await Incident.create({ ...req.body, reportedBy:req.user._id, status:'reported' })
    await incident.populate('reportedBy','fullName role')
    // Notify authorities
    if (['critical','high'].includes(incident.severity)) {
      const authorities = await User.find({ role:{$in:['authority','admin']}, isActive:true },'_id')
      if (authorities.length) {
        await Notification.insertMany(authorities.map(a => ({
          recipient:a._id, title:`New ${incident.severity.toUpperCase()} Incident Reported`,
          message:`${incident.title} — ${incident.location}, ${incident.state}`,
          type:'alert', severity:incident.severity, relatedIncident:incident._id
        })))
      }
    }
    res.status(201).json({ success:true, incident })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/incidents/:id/verify - authority/admin verify
router.put('/:id/verify', protect, authorize('authority','admin'), async (req,res) => {
  try {
    const incident = await Incident.findById(req.params.id)
    if (!incident) return res.status(404).json({ error:'Incident not found.' })
    if (incident.status !== 'reported') return res.status(400).json({ error:`Cannot verify incident with status: ${incident.status}` })
    incident.status = 'verified'
    incident.verifiedBy = req.user._id
    incident.verifiedAt = new Date()
    if (req.body.severity) incident.severity = req.body.severity
    if (req.body.adminNotes) incident.adminNotes = req.body.adminNotes
    await incident.save()
    await incident.populate('reportedBy','fullName role')
    await incident.populate('verifiedBy','fullName role designation')
    // Notify reporter
    await Notification.create({
      recipient:incident.reportedBy._id || incident.reportedBy,
      title:'Your incident report has been verified ✅',
      message:`"${incident.title}" has been verified by authorities and is being actioned.`,
      type:'update', severity:incident.severity, relatedIncident:incident._id
    })
    res.json({ success:true, message:'Incident verified successfully.', incident })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/incidents/:id/assign - authority/admin assign responders
router.put('/:id/assign', protect, authorize('authority','admin'), async (req,res) => {
  try {
    const { responderIds } = req.body
    if (!responderIds || !Array.isArray(responderIds) || !responderIds.length) {
      return res.status(400).json({ error:'responderIds array required.' })
    }
    // Cast all IDs to ObjectId — insertMany bypasses Mongoose schema casting
    // so without this the recipient is stored as a string and never matches
    // req.user._id (ObjectId) when the responder fetches their notifications.
    let objectIds
    try {
      objectIds = responderIds.map(id => new mongoose.Types.ObjectId(id))
    } catch (_) {
      return res.status(400).json({ error:'One or more responder IDs are invalid.' })
    }
    // Verify every ID is actually a responder account
    const foundUsers = await User.find({ _id: { $in: objectIds }, role: 'responder' }, '_id')
    if (foundUsers.length !== objectIds.length) {
      return res.status(400).json({ error:'One or more IDs do not match valid responder accounts.' })
    }
    const incident = await Incident.findById(req.params.id)
    if (!incident) return res.status(404).json({ error:'Incident not found.' })
    incident.assignedTo = objectIds
    incident.assignedAt = new Date()
    incident.status = 'responding'
    await incident.save()
    await incident.populate('assignedTo','fullName mobile department badgeNumber')
    // Notify — recipient is now a proper ObjectId, matching req.user._id in GET /notifications
    await Notification.insertMany(objectIds.map(rid => ({
      recipient: rid,
      title: '🚨 New Incident Assigned to You',
      message: `You have been assigned to: ${incident.title} — ${incident.location}, ${incident.state}. Severity: ${incident.severity.toUpperCase()}`,
      type: 'assignment', severity: incident.severity, relatedIncident: incident._id
    })))
    res.json({ success:true, message:'Responders assigned and notified.', incident })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/incidents/:id/resolve - authority/admin/responder resolve
router.put('/:id/resolve', protect, authorize('authority','admin','responder'), async (req,res) => {
  try {
    const incident = await Incident.findById(req.params.id)
    if (!incident) return res.status(404).json({ error:'Incident not found.' })
    incident.status = 'resolved'
    incident.resolvedAt = new Date()
    if (req.body.adminNotes) incident.adminNotes = req.body.adminNotes
    await incident.save()
    // Notify reporter
    await Notification.create({
      recipient:incident.reportedBy,
      title:'Incident Resolved ✅',
      message:`"${incident.title}" has been resolved. Thank you for reporting.`,
      type:'update', relatedIncident:incident._id
    })
    res.json({ success:true, message:'Incident marked as resolved.', incident })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/incidents/:id - general update (authority/admin/responder)
router.put('/:id', protect, authorize('authority','admin','responder'), async (req,res) => {
  try {
    const incident = await Incident.findById(req.params.id)
    if (!incident) return res.status(404).json({ error:'Incident not found.' })
    // Responders can only update status and notes
    if (req.user.role === 'responder') {
      if (req.body.status) incident.status = req.body.status
      if (req.body.adminNotes) incident.adminNotes = req.body.adminNotes
      if (req.body.status === 'resolved') incident.resolvedAt = new Date()
      await incident.save()
      return res.json({ success:true, incident })
    }
    const allowed = ['title','type','severity','status','description','location','district','state',
      'affectedCount','casualties','injured','displacedCount','needsVolunteers','needsSupplies',
      'needsDonation','needsBlood','needsShelter','donationTarget','imageUrl','adminNotes','tags']
    allowed.forEach(f => { if (req.body[f] !== undefined) incident[f] = req.body[f] })
    if (req.body.status === 'verified' && !incident.verifiedBy) {
      incident.verifiedBy = req.user._id; incident.verifiedAt = new Date()
    }
    if (req.body.status === 'resolved' && !incident.resolvedAt) incident.resolvedAt = new Date()
    await incident.save()
    await incident.populate('reportedBy','fullName role')
    res.json({ success:true, incident })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// DELETE /api/incidents/:id - admin only
router.delete('/:id', protect, authorize('admin'), async (req,res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id)
    if (!incident) return res.status(404).json({ error:'Incident not found.' })
    res.json({ success:true, message:'Incident deleted.' })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

module.exports = router
const express = require('express')
const router = express.Router()
const { body, validationResult } = require('express-validator')
const Contribution = require('../models/Contribution')
const Incident = require('../models/Incident')
const { protect, authorize, optionalAuth } = require('../middleware/auth')

// POST /api/contributions
router.post('/', optionalAuth, [
  body('type').isIn(['donation','volunteer','supplies','shelter','blood']).withMessage('Invalid contribution type'),
], async (req,res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error:errors.array()[0].msg })
  try {
    const data = { type:req.body.type, incident:req.body.incidentId||null, message:req.body.message }
    if (req.user) {
      data.contributedBy = req.user._id
    } else {
      data.guestName = req.body.guestName || req.body.name
      data.guestMobile = req.body.guestMobile || req.body.mobile
      data.guestEmail = req.body.guestEmail || req.body.email
      if (!data.guestName) return res.status(400).json({ error:'Name is required.' })
      if (!data.guestMobile) return res.status(400).json({ error:'Mobile is required.' })
    }
    switch(req.body.type) {
      case 'donation':
        if (!req.body.amount || Number(req.body.amount) < 1) return res.status(400).json({ error:'Valid amount required for donation.' })
        data.amount = Number(req.body.amount)
        data.paymentMethod = req.body.paymentMethod || 'upi'
        data.transactionId = req.body.transactionId
        data.paymentStatus = req.body.transactionId ? 'completed' : 'pending'
        break
      case 'volunteer':
        data.skills = req.body.skills || []
        data.availability = req.body.availability
        break
      case 'supplies':
        data.supplyCategory = req.body.supplyCategory
        data.supplyQuantity = req.body.quantity || req.body.supplyQuantity
        break
      case 'shelter':
        data.shelterAddress = req.body.shelterAddress
        data.shelterCapacity = req.body.shelterCapacity
        data.shelterDuration = req.body.shelterDuration
        break
      case 'blood':
        if (!req.body.bloodGroup) return res.status(400).json({ error:'Blood group required.' })
        data.bloodGroup = req.body.bloodGroup
        data.bloodCity = req.body.bloodCity || req.body.city
        break
    }
    const contribution = await Contribution.create(data)
    // Update donationRaised on incident
    if (data.type==='donation' && data.incident && data.paymentStatus==='completed') {
      await Incident.findByIdAndUpdate(data.incident,{ $inc:{ donationRaised:data.amount } })
    }
    res.status(201).json({ success:true, referenceId:contribution.referenceId, message:getMsg(data.type), contribution })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/contributions/my
router.get('/my', protect, async (req,res) => {
  try {
    const contributions = await Contribution.find({ contributedBy:req.user._id })
      .populate('incident','title location state type severity')
      .sort({ createdAt:-1 })
    res.json({ success:true, contributions })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/contributions/incident/:id
router.get('/incident/:id', async (req,res) => {
  try {
    const contributions = await Contribution.find({ incident:req.params.id })
      .populate('contributedBy','fullName city state')
      .sort({ createdAt:-1 })
    const summary = { donations:{count:0,total:0}, volunteers:0, supplies:0, shelters:0, blood:0 }
    contributions.forEach(c => {
      if (c.type==='donation'&&c.paymentStatus==='completed'){summary.donations.count++;summary.donations.total+=c.amount||0}
      if (c.type==='volunteer') summary.volunteers++
      if (c.type==='supplies') summary.supplies++
      if (c.type==='shelter') summary.shelters++
      if (c.type==='blood') summary.blood++
    })
    res.json({ success:true, summary, contributions })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// GET /api/contributions - all (admin/authority)
router.get('/', protect, authorize('admin','authority'), async (req,res) => {
  try {
    const { type, page=1, limit=30 } = req.query
    const filter = {}
    if (type) filter.type = type
    const total = await Contribution.countDocuments(filter)
    const contributions = await Contribution.find(filter)
      .populate('contributedBy','fullName email role city state')
      .populate('incident','title location state')
      .sort({ createdAt:-1 })
      .skip((page-1)*limit).limit(Number(limit))
    res.json({ success:true, total, contributions })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/contributions/:id/verify
router.put('/:id/verify', protect, authorize('admin','authority'), async (req,res) => {
  try {
    const contribution = await Contribution.findByIdAndUpdate(req.params.id,
      { isVerified:true, verifiedBy:req.user._id }, { new:true })
    if (!contribution) return res.status(404).json({ error:'Contribution not found.' })
    res.json({ success:true, contribution })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

// PUT /api/contributions/:id/status - update status (volunteer/supplies/shelter/blood)
router.put('/:id/status', protect, authorize('admin','authority'), async (req,res) => {
  try {
    const { status } = req.body
    const contribution = await Contribution.findById(req.params.id)
    if (!contribution) return res.status(404).json({ error:'Contribution not found.' })
    if (contribution.type==='volunteer') contribution.volunteerStatus=status
    else if (contribution.type==='supplies') contribution.supplyStatus=status
    else if (contribution.type==='shelter') contribution.shelterStatus=status
    else if (contribution.type==='blood') contribution.bloodStatus=status
    else if (contribution.type==='donation') contribution.paymentStatus=status
    await contribution.save()
    res.json({ success:true, contribution })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

function getMsg(type) {
  return { donation:'Donation recorded. Thank you!', volunteer:'Volunteer registered. Team will contact you soon.', supplies:'Supply donation recorded. Team will coordinate collection.', shelter:'Shelter offer registered. Families will be directed to you.', blood:'Blood registration done. Nearest bank will contact you.' }[type]||'Contribution submitted!'
}

module.exports = router

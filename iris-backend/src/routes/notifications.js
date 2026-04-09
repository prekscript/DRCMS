const express = require('express')
const router = express.Router()
const Notification = require('../models/Notification')
const { protect } = require('../middleware/auth')

router.get('/', protect, async (req,res) => {
  try {
    const filter = { recipient:req.user._id }
    if (req.query.unreadOnly==='true') filter.isRead = false
    const [total, unreadCount, notifications] = await Promise.all([
      Notification.countDocuments({ recipient:req.user._id }),
      Notification.countDocuments({ recipient:req.user._id, isRead:false }),
      Notification.find(filter).populate('relatedIncident','title location state severity').sort({createdAt:-1}).skip(((req.query.page||1)-1)*(req.query.limit||20)).limit(Number(req.query.limit||20))
    ])
    res.json({ success:true, total, unreadCount, notifications })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

router.put('/read-all', protect, async (req,res) => {
  try {
    await Notification.updateMany({ recipient:req.user._id, isRead:false },{ isRead:true, readAt:new Date() })
    res.json({ success:true, message:'All marked read.' })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

router.put('/:id/read', protect, async (req,res) => {
  try {
    const n = await Notification.findOneAndUpdate({ _id:req.params.id, recipient:req.user._id },{ isRead:true, readAt:new Date() },{ new:true })
    if (!n) return res.status(404).json({ error:'Not found.' })
    res.json({ success:true, notification:n })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

module.exports = router

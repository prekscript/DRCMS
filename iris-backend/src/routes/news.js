const express = require('express')
const router = express.Router()
const { body, validationResult } = require('express-validator')
const News = require('../models/News')
const { protect, authorize } = require('../middleware/auth')

router.get('/', async (req,res) => {
  try {
    const { state, type, severity, search, page=1, limit=20 } = req.query
    const filter = { isPublished:true }
    if (state) filter.state = new RegExp(state,'i')
    if (type) filter.type = type
    if (severity) filter.severity = severity
    if (search) filter.$or = [{ title:new RegExp(search,'i') },{ location:new RegExp(search,'i') },{ summary:new RegExp(search,'i') }]
    const total = await News.countDocuments(filter)
    const news = await News.find(filter).populate('publishedBy','fullName role').sort({createdAt:-1}).skip((page-1)*limit).limit(Number(limit))
    res.json({ success:true, total, news })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

router.get('/:id', async (req,res) => {
  try {
    const item = await News.findById(req.params.id).populate('publishedBy','fullName role')
    if (!item||!item.isPublished) return res.status(404).json({ error:'Not found.' })
    res.json({ success:true, news:item })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

router.post('/', protect, authorize('authority','admin'), [
  body('title').trim().notEmpty().withMessage('Title required'),
  body('summary').notEmpty().withMessage('Summary required'),
  body('location').notEmpty().withMessage('Location required'),
  body('state').notEmpty().withMessage('State required'),
  body('type').isIn(['Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami','Other']).withMessage('Invalid type'),
  body('severity').isIn(['critical','high','medium','low']).withMessage('Invalid severity'),
], async (req,res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ error:errors.array()[0].msg })
  try {
    const item = await News.create({ ...req.body, publishedBy:req.user._id })
    res.status(201).json({ success:true, news:item })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

router.put('/:id', protect, authorize('authority','admin'), async (req,res) => {
  try {
    const item = await News.findByIdAndUpdate(req.params.id, req.body, {new:true, runValidators:true})
    if (!item) return res.status(404).json({ error:'Not found.' })
    res.json({ success:true, news:item })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

router.delete('/:id', protect, authorize('admin'), async (req,res) => {
  try {
    await News.findByIdAndDelete(req.params.id)
    res.json({ success:true, message:'Deleted.' })
  } catch(err) { res.status(500).json({ error:err.message }) }
})

module.exports = router

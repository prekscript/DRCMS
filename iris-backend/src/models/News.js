const mongoose = require('mongoose')

const newsSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  summary: { type: String, required: true },
  content: { type: String },
  location: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  type: { type: String, enum: ['Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami','Other'], required: true },
  severity: { type: String, enum: ['critical','high','medium','low'], required: true },
  imageUrl: { type: String },
  source: { type: String, default: 'IRIS Alert System' },
  incident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', default: null },
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isPublished: { type: Boolean, default: true },
  tags: [{ type: String }],
}, { timestamps: true })

newsSchema.virtual('daysAgo').get(function() {
  const diff = Date.now() - this.createdAt.getTime()
  const days = Math.floor(diff / (1000*60*60*24))
  if (days === 0) return 'Today'
  if (days === 1) return '1 day ago'
  return `${days} days ago`
})
newsSchema.virtual('publishedAt').get(function() {
  return this.createdAt.toISOString().split('T')[0]
})
newsSchema.index({ state: 1, type: 1 })
newsSchema.index({ createdAt: -1 })
newsSchema.set('toJSON', { virtuals: true })
newsSchema.set('toObject', { virtuals: true })

module.exports = mongoose.model('News', newsSchema)

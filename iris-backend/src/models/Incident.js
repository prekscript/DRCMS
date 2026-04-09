const mongoose = require('mongoose')

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: [true,'Title required'], trim: true },
  type: { type: String, required: true, enum: ['Flood','Cyclone','Earthquake','Landslide','Fire','Drought','Tsunami','Other'] },
  severity: { type: String, required: true, enum: ['critical','high','medium','low'] },
  status: { type: String, enum: ['reported','verified','responding','resolved'], default: 'reported' },
  description: { type: String, required: [true,'Description required'] },
  location: { type: String, required: [true,'Location required'], trim: true },
  district: { type: String, required: [true,'District required'], trim: true },
  state: { type: String, required: [true,'State required'], trim: true },
  pincode: { type: String },
  lat: { type: Number },
  lng: { type: Number },
  affectedCount: { type: Number, default: 0 },
  casualties: { type: Number, default: 0 },
  injured: { type: Number, default: 0 },
  displacedCount: { type: Number, default: 0 },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedAt: { type: Date },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: { type: Date },
  resolvedAt: { type: Date },
  needsVolunteers: { type: Boolean, default: false },
  needsSupplies: { type: Boolean, default: false },
  needsDonation: { type: Boolean, default: false },
  needsBlood: { type: Boolean, default: false },
  needsShelter: { type: Boolean, default: false },
  donationTarget: { type: Number, default: 0 },
  donationRaised: { type: Number, default: 0 },
  imageUrl: { type: String, default: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80' },
  adminNotes: { type: String },
  tags: [{ type: String }],
}, { timestamps: true })

incidentSchema.virtual('daysAgo').get(function() {
  const diff = Date.now() - this.createdAt.getTime()
  const days = Math.floor(diff / (1000*60*60*24))
  if (days === 0) return 'Today'
  if (days === 1) return '1 day ago'
  return `${days} days ago`
})

incidentSchema.index({ state: 1, status: 1 })
incidentSchema.index({ severity: 1, status: 1 })
incidentSchema.index({ createdAt: -1 })
incidentSchema.set('toJSON', { virtuals: true })
incidentSchema.set('toObject', { virtuals: true })

module.exports = mongoose.model('Incident', incidentSchema)

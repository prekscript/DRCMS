const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['alert','assignment','update','contribution','system'], default: 'alert' },
  severity: { type: String, enum: ['critical','high','medium','low','info'], default: 'info' },
  relatedIncident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true })

notificationSchema.index({ recipient: 1, isRead: 1 })
notificationSchema.index({ createdAt: -1 })

module.exports = mongoose.model('Notification', notificationSchema)

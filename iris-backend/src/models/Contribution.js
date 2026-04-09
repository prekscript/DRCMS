const mongoose = require('mongoose')

const contributionSchema = new mongoose.Schema({
  contributedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  guestName: { type: String, trim: true },
  guestMobile: { type: String },
  guestEmail: { type: String },
  incident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', default: null },
  type: { type: String, required: true, enum: ['donation','volunteer','supplies','shelter','blood'] },
  // Donation
  amount: { type: Number },
  paymentMethod: { type: String, enum: ['upi','netbanking','card','paytm','cash','other'] },
  transactionId: { type: String },
  paymentStatus: { type: String, enum: ['pending','completed','failed'], default: 'pending' },
  // Volunteer
  skills: [{ type: String }],
  availability: { type: String },
  volunteerStatus: { type: String, enum: ['registered','assigned','active','completed'], default: 'registered' },
  // Supplies
  supplyCategory: { type: String },
  supplyQuantity: { type: String },
  supplyStatus: { type: String, enum: ['offered','collected','delivered'], default: 'offered' },
  // Shelter
  shelterAddress: { type: String },
  shelterCapacity: { type: Number },
  shelterDuration: { type: String },
  shelterStatus: { type: String, enum: ['available','occupied','full'], default: 'available' },
  // Blood
  bloodGroup: { type: String, enum: ['A+','A-','B+','B-','O+','O-','AB+','AB-'] },
  bloodCity: { type: String },
  bloodStatus: { type: String, enum: ['registered','contacted','donated'], default: 'registered' },
  // Common
  message: { type: String },
  referenceId: {
    type: String, unique: true,
    default: () => `IRIS-${Date.now().toString().slice(-8)}-${Math.random().toString(36).slice(2,6).toUpperCase()}`
  },
  isVerified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String },
}, { timestamps: true })

contributionSchema.index({ incident: 1, type: 1 })
contributionSchema.index({ contributedBy: 1 })

module.exports = mongoose.model('Contribution', contributionSchema)

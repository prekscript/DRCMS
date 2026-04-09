const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: [true,'Full name required'], trim: true },
  email: { type: String, required: [true,'Email required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true,'Password required'], minlength: 6, select: false },
  mobile: { type: String, required: [true,'Mobile required'] },
  role: { type: String, enum: ['citizen','authority','responder','admin'], default: 'citizen' },
  homeAddress: { type: String, trim: true },
  city: { type: String, required: [true,'City required'], trim: true },
  district: { type: String, trim: true },
  state: { type: String, required: [true,'State required'], trim: true },
  pincode: { type: String, required: [true,'PIN code required'] },
  nic: { type: String, trim: true },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  lastLogin: { type: Date },
  department: { type: String },
  badgeNumber: { type: String },
  designation: { type: String },
  jurisdiction: { type: String },
}, { timestamps: true })

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function(entered) {
  return await bcrypt.compare(entered, this.password)
}

userSchema.methods.toPublicJSON = function() {
  const obj = this.toObject()
  delete obj.password
  delete obj.__v
  return obj
}

module.exports = mongoose.model('User', userSchema)

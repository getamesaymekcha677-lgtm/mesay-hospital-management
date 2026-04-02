const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dateOfBirth: Date,
  gender: { type: String, enum: ['male', 'female', 'other'] },
  bloodGroup: String,
  address: String,
  emergencyContact: { name: String, phone: String, relation: String },
  allergies: [String],
  insuranceInfo: { provider: String, policyNumber: String }
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);

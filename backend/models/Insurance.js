// models/Insurance.js
const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema({
  assignedCar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  insuranceName: {
    type: String,
    required: true,
    trim: true
  },
  policyNo: {
    type: String,
    required: true,
    trim: true
  },
  amount: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  notes: {
    type: String,
    trim: true
  },

}, {
  timestamps: true
});

insuranceSchema.index({ policyNo: 1 }, { unique: true });

module.exports = mongoose.model('Insurance', insuranceSchema);
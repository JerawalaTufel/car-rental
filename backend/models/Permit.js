// models/Permit.js
const mongoose = require('mongoose');

const permitSchema = new mongoose.Schema({
  assignedCar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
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
  amount: {
    type: Number,
    required: true
  },
  notes: {
    type: String,
    trim: true
  },
}, {
  timestamps: true
});

module.exports = mongoose.model('Permit', permitSchema);
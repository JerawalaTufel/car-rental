const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  assignedCar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  amountReceived: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMode: {
    type: String,
    enum: ['Cash', 'Bank'],
    required: true
  },
  remarks: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for faster queries
paymentSchema.index({ driver: 1, date: -1 });
paymentSchema.index({ car: 1, date: -1 });

module.exports = mongoose.model('Payment', paymentSchema);
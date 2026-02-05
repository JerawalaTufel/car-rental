// models/Maintenance.js
const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
  assignedCar: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  driverName : {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver'
  },
  serviceType: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  workshopName: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Maintenance', maintenanceSchema);
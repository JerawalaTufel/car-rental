const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  regoNumber: {
    type: String,
    required: [true, 'Rego Number number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  carName: {
    type: String,
    required: [true, 'Car number is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  purchasePrice: {
    type: Number,
    required: [true, 'Purchase price is required'],
    min: [0, 'Purchase price must be positive']
  },
  purchaseDate: {
    type: Date,
    required: [true, 'Purchase date is required']
  },
  status: {
    type: String,
    enum: ['Active', 'In-Service', 'Sold', 'Maintenance'],
    default: 'Active',
    required: true
  },
  sellerName: {
    type: String,
    required: false,
    trim: true
  },
  notes: {
    type: String,
    default: '',
    trim: true
  }
}, {
  timestamps: true
});

// Add indexes for better query performance
carSchema.index({ carName: 1 });
carSchema.index({ regoNumber: 1 });

module.exports = mongoose.model('Car', carSchema);

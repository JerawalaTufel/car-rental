const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
    driverName: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    licenseNo: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    reference: {
        type: String,
        trim: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    assignedCar: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Car',
    },
    weeklyRent: {
        type: Number,
        required: true,
        min: 0
    },
    perDayAmount : {
        type: Number,
        required: true,
        min: 0
    },
    totalDays : {
        type: Number,
        required: true,
        min: 0
    },
    totalAmount : {
        type: Number,
        required: true,
        min: 0
    },
    totalRemaining : {
        type: Number,
        required: true,
        min: 0
    },
    totalCollected: {
        type: Number,
        default: 0,
        min: 0
    },
    periodsDues: {
        type: Number,
        default: 0,
        min: 0
    },
    lastPayment: {
        type: Date
    },
    address: {
        type: String,
        trim: true
    },
    rentDay: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Suspended'],
        default: 'Active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Update the updatedAt field on save
driverSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Driver', driverSchema);
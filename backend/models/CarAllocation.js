const mongoose = require('mongoose');

const carAllocation = new mongoose.Schema({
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
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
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
    note: {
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
    }
}, {
    timestamps: true
});


module.exports = mongoose.model('carAllocation', carAllocation);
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
    address: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Suspended'],
        default: 'Active'
    }
}, {
    timestamps: true
});


module.exports = mongoose.model('Driver', driverSchema);
const mongoose = require('mongoose');

const overDue = new mongoose.Schema({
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
    dueSince: {
        type: Date,
        required: true
    },
    overDueAmount: {
        type: Number,
        required: true,
        min: 0
    }
}, {
    timestamps: true
});


module.exports = mongoose.model('overDue', overDue);
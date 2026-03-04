const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: [true, 'Medicine name is required'],
        trim: true
    },
    dosage: {
        type: String,
        required: [true, 'Dosage string is required'],
        trim: true
    },
    timings: [{
        type: String,
        required: true,
    }],
    frequency: {
        type: String,
        default: 'Daily'
    }
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);

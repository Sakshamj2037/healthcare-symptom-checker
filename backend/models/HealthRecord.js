const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Document title is required'],
        trim: true,
    },
    type: {
        type: String,
        enum: ['Lab Report', 'Prescription', 'Medical Bill', 'Vaccination', 'Other'],
        default: 'Other',
    },
    date: {
        type: Date,
        default: Date.now,
    },
    fileUrl: {
        type: String,
        required: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    fileSize: {
        type: String,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('HealthRecord', healthRecordSchema);

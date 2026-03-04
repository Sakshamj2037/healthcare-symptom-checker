const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Doctor name is required'],
        trim: true,
    },
    specialty: {
        type: String,
        required: [true, 'Specialty is required'],
        trim: true,
    },
    experience: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    imageUrl: {
        type: String,
        default: 'https://via.placeholder.com/150', // Mock Avatar
    },
    available: {
        type: Boolean,
        default: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);

const mongoose = require('mongoose');
const Reminder = require('../models/Reminder');

// Fallback in-memory storage if MongoDB is not running locally
let mockReminders = [
    {
        _id: 'mock_r1',
        medicineName: 'Vitamin D3',
        dosage: '1 tablet',
        timings: ['09:00 AM'],
        frequency: 'Daily',
        createdAt: new Date(Date.now() - 86400000).toISOString()
    }
];

// @desc    Add a new reminder
// @route   POST /api/reminders/add
const addReminder = async (req, res) => {
    try {
        const { medicineName, dosage, timings, frequency } = req.body;

        if (!medicineName || !dosage || !timings || !Array.isArray(timings)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide medicineName, dosage, and timings array.'
            });
        }

        let reminder;
        if (mongoose.connection.readyState === 1) {
            reminder = await Reminder.create({
                medicineName,
                dosage,
                timings,
                frequency: frequency || 'Daily'
            });
        } else {
            console.warn('MongoDB not connected. Saving reminder to in-memory fallback array.');
            reminder = {
                _id: 'mock_' + Date.now().toString(),
                medicineName,
                dosage,
                timings,
                frequency: frequency || 'Daily',
                createdAt: new Date().toISOString()
            };
            mockReminders.unshift(reminder); // Add to beginning
        }

        res.status(201).json({
            success: true,
            message: 'Reminder created successfully',
            data: reminder
        });
    } catch (error) {
        console.error('Error adding reminder:', error);
        res.status(500).json({ success: false, message: 'Server error creating reminder.' });
    }
};

// @desc    Get all reminders
// @route   GET /api/reminders/list
const getReminders = async (req, res) => {
    try {
        let reminders;
        if (mongoose.connection.readyState === 1) {
            reminders = await Reminder.find().sort({ createdAt: -1 });
        } else {
            console.warn('MongoDB not connected. Returning in-memory fallback reminders.');
            reminders = mockReminders;
        }

        res.status(200).json({
            success: true,
            count: reminders.length,
            data: reminders
        });
    } catch (error) {
        console.error('Error fetching reminders:', error);
        res.status(500).json({ success: false, message: 'Server error fetching reminders.' });
    }
};

// @desc    Delete a reminder
// @route   DELETE /api/reminders/:id
const deleteReminder = async (req, res) => {
    try {
        const { id } = req.params;

        if (mongoose.connection.readyState === 1) {
            const reminder = await Reminder.findById(id);
            if (!reminder) {
                return res.status(404).json({ success: false, message: 'Reminder not found' });
            }
            await reminder.deleteOne();
        } else {
            console.warn('MongoDB not connected. Deleting from in-memory fallback array.');
            const initialLength = mockReminders.length;
            mockReminders = mockReminders.filter(r => r._id !== id);
            if (mockReminders.length === initialLength) {
                return res.status(404).json({ success: false, message: 'Reminder not found in fallback array' });
            }
        }

        res.status(200).json({
            success: true,
            message: 'Reminder deleted successfully',
            data: {}
        });
    } catch (error) {
        console.error('Error deleting reminder:', error);
        res.status(500).json({ success: false, message: 'Server error deleting reminder.' });
    }
};

module.exports = {
    addReminder,
    getReminders,
    deleteReminder
};

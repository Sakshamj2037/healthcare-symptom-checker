const mongoose = require('mongoose');
const HealthRecord = require('../models/HealthRecord');
const path = require('path');
const fs = require('fs');

// Fallback Mock Records if MongoDB is offline
let mockRecords = [
    {
        _id: 'mock_v1',
        title: 'Annual Blood Work',
        type: 'Lab Report',
        date: new Date(Date.now() - 30 * 86400000).toISOString(),
        fileUrl: '#',
        fileName: 'blood_test_results.pdf',
        fileSize: '450 KB'
    }
];

// Helper to format bytes
const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// @desc    Upload a new health document
// @route   POST /api/vault/upload
const uploadRecord = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload a file.' });
        }

        const { title, type, date } = req.body;

        if (!title) {
            // In a real app we'd delete the uploaded file from disk if validation fails
            return res.status(400).json({ success: false, message: 'Document title is required.' });
        }

        const fileName = req.file.filename;
        const originalName = req.file.originalname;
        const fileSize = formatBytes(req.file.size);
        const fileUrl = `/uploads/${fileName}`; // Local static route

        let record;

        if (mongoose.connection.readyState === 1) {
            // MongoDB Connected
            record = await HealthRecord.create({
                title,
                type: type || 'Other',
                date: date || Date.now(),
                fileUrl,
                fileName: originalName,
                fileSize
            });
        } else {
            // MongoDB Offline Fallback
            record = {
                _id: 'mock_' + Date.now(),
                title,
                type: type || 'Other',
                date: date ? new Date(date).toISOString() : new Date().toISOString(),
                fileUrl,
                fileName: originalName,
                fileSize,
                createdAt: new Date().toISOString()
            };
            mockRecords.unshift(record);
        }

        res.status(201).json({
            success: true,
            message: 'Document uploaded successfully to Health Vault.',
            data: record
        });

    } catch (error) {
        console.error('Error uploading record:', error);
        res.status(500).json({ success: false, message: 'Server error during upload.' });
    }
};

// @desc    Get all health records
// @route   GET /api/vault/list
const getRecords = async (req, res) => {
    try {
        let records;

        if (mongoose.connection.readyState === 1) {
            records = await HealthRecord.find().sort({ date: -1 });
        } else {
            records = mockRecords;
        }

        res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });
    } catch (error) {
        console.error('Error fetching records:', error);
        res.status(500).json({ success: false, message: 'Server error retrieving Health Vault.' });
    }
};

// @desc    Delete a health record
// @route   DELETE /api/vault/:id
const deleteRecord = async (req, res) => {
    try {
        const { id } = req.params;

        let recordToDelete;

        if (mongoose.connection.readyState === 1) {
            const record = await HealthRecord.findById(id);
            if (!record) {
                return res.status(404).json({ success: false, message: 'Record not found.' });
            }
            recordToDelete = record;
            await record.deleteOne();
        } else {
            const index = mockRecords.findIndex(r => r._id === id);
            if (index === -1) {
                return res.status(404).json({ success: false, message: 'Record not found in offline vault.' });
            }
            recordToDelete = mockRecords[index];
            mockRecords.splice(index, 1);
        }

        // Attempt to remove the physical file from disk safely
        if (recordToDelete && recordToDelete.fileUrl && recordToDelete.fileUrl !== '#') {
            const fileName = recordToDelete.fileUrl.split('/uploads/')[1];
            if (fileName) {
                const filePath = path.join(__dirname, '..', 'uploads', fileName);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }
        }

        res.status(200).json({
            success: true,
            message: 'Record deleted from Vault.'
        });

    } catch (error) {
        console.error('Error deleting record:', error);
        res.status(500).json({ success: false, message: 'Server error deleting document.' });
    }
};

module.exports = {
    uploadRecord,
    getRecords,
    deleteRecord
};

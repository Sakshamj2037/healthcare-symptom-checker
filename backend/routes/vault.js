const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadRecord, getRecords, deleteRecord } = require('../controllers/vaultController');

// Configure Multer for secure disk storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '..', 'uploads/'))
    },
    filename: function (req, file, cb) {
        // Create a unique filename dynamically
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Routes
router.post('/upload', upload.single('document'), uploadRecord);
router.get('/list', getRecords);
router.delete('/:id', deleteRecord);

module.exports = router;

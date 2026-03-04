const express = require('express');
const router = express.Router();
const multer = require('multer');
const { extractPrescriptionData } = require('../controllers/ocrController');

// Set up multer for memory storage (we will pass the buffer directly to Tesseract)
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// POST /api/ocr/extract
router.post('/extract', upload.single('prescription'), extractPrescriptionData);

module.exports = router;

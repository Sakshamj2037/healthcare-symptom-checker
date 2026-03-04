const express = require('express');
const router = express.Router();
const { analyzeSymptoms } = require('../controllers/symptomsController');

router.post('/analyze', analyzeSymptoms);

module.exports = router;

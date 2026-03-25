const express = require('express');
const router = express.Router();

// import functions
const { getNearbyHospitals } = require('./hospitalsController');

// basic route
router.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Healthcare AI Assistant Backend is running'
    });
});

// hospitals route
router.get('/hospitals', getNearbyHospitals);

// TEMP: comment others for now (we'll fix later)
// router.use('/chat', require('./chatbotController'));
// router.use('/reminders', require('./remindersController'));
// router.use('/ocr', require('./ocrController'));
// router.use('/tele', require('./teleController'));
// router.use('/vault', require('./vaultController'));

module.exports = router;
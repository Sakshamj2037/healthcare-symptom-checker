const express = require('express');
const router = express.Router();
const { getNearbyHospitals } = require('../controllers/hospitalsController');

// GET /api/hospitals/nearby?lat=...&lng=...
router.get('/nearby', getNearbyHospitals);

module.exports = router;

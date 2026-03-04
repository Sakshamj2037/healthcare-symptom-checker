const express = require('express');
const router = express.Router();
const { getDoctorsList, bookConsultation } = require('../controllers/teleController');

// For routing consistency, we map the doctor lists under /api/tele instead of separating it to /doctors
router.get('/doctors', getDoctorsList);
router.post('/book', bookConsultation);

module.exports = router;

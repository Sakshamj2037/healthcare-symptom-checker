const express = require('express');
const router = express.Router();
const { processChatMessage } = require('../controllers/chatbotController');

router.post('/message', processChatMessage);

module.exports = router;

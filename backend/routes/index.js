const express = require('express');
const router = express.Router();
const symptomsRouter = require('./symptoms');
const hospitalsRouter = require('./hospitals');
const ocrRouter = require('./ocr');
const remindersRouter = require('./reminders');
const teleRouter = require('./tele');
const vaultRouter = require('./vault');
const chatRouter = require('./chat');
router.get('/status', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Backend running'
    });
});

router.use('/symptoms', symptomsRouter);
router.use('/hospitals', hospitalsRouter);
router.use('/ocr', ocrRouter);
router.use('/reminders', remindersRouter);
router.use('/tele', teleRouter);
router.use('/vault', vaultRouter);
router.use('/chat', chatRouter);

module.exports = router;

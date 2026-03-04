const express = require('express');
const router = express.Router();
const { addReminder, getReminders, deleteReminder } = require('../controllers/remindersController');

router.post('/add', addReminder);
router.get('/list', getReminders);
router.delete('/:id', deleteReminder);

module.exports = router;

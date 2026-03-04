const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- FIX 1: REGISTER SYMPTOM ROUTES (missing earlier!) ---
app.use('/api/symptoms', require('./routes/symptoms'));

// Other routes
const indexRoutes = require('./routes/index');
app.use('/api', indexRoutes);

// Error Handling
app.use((err, req, res, next) => {
    console.error("🔥 Server Error:", err.message);
    res.status(500).json({
        message: 'Internal Server Error',
        error: err.message
    });
});

module.exports = app;
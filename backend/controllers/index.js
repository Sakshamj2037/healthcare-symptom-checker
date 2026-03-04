const getStatus = (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Healthcare AI Assistant Backend is running' });
};

module.exports = {
    getStatus
};

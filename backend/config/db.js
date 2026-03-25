const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "", {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log("✅ MongoDB Connected");
    } catch (error) {
        console.warn("⚠ MongoDB not connected (continuing without DB)");
    }
};

module.exports = connectDB;


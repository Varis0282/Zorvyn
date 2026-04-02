const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI;

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(MONGO_URI)
        console.log('Connected to Database:', connection.connection.name);
    }
    catch (err) {
        console.error('Failed to connect to MongoDB', err);
        process.exit(1);
    }
}

module.exports = connectDB;
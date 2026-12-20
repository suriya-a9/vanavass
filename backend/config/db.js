
const mongoose = require("mongoose");
const config = require("./default");
const logger = require("../logger");

const connectDB = async () => {
    if (!config.db_url) {
        throw new Error(
            "MONGODB_URI is missing from the environment variables"
        );
    }

    try {
        await mongoose.connect(config.db_url, {
            serverSelectionTimeoutMS: 15000,
        });

        logger.info("MongoDB connected successfully");

    } catch (error) {
        logger.error(
            `MongoDB connection failed: ${error.name}: ${error.message}`
        );

        throw error;
    }
};

module.exports = connectDB;

const mongoose = require("mongoose");
const config = require("./default");
const logger = require("../logger");

const connectDB = async () => {
    if (!config.db_url) {
        throw new Error("MONGODB_URI is not configured");
    }

    await mongoose.connect(config.db_url);

    logger.info("MongoDB connected successfully");
};

module.exports = connectDB;
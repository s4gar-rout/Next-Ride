
import mongoose from "mongoose";
import { configs } from "./env.js";
import { logger } from "../utils/logger.js";

export const connectDB = async () => {
    try {
        await mongoose.connect(configs.MONGO_URI);

        logger.info("MongoDB connected successfully");
    } catch (error) {
        logger.error("MongoDB connection failed", { message: error.message });
        throw error;
    }
};

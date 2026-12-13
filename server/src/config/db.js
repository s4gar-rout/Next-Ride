import mongoose from "mongoose";

import { configs } from './env.js';

export const connnectDB = async () => {
    try {
        await mongoose.connect(configs.MONGO_URI)
        console.log("MongoDB connected Successfully ✅")
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw new Error("MongoDB connection failed. Please check your connection string and try again.");
    }
}
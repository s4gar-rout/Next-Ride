
import mongoose from "mongoose";
import { configs } from "./env.js";

export const connectDB = async () => {
    try {
        await mongoose.connect(configs.MONGO_URI);

        console.log("MongoDB connected successfully ✅");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

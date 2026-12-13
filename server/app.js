import express from 'express';
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";


const app = express();
// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie Parser
app.use(cookieParser());

// CORS configuration
app.use(cors({
    origin: ['http://localhost:3000', 'https://nextride.vercel.app'],
    credentials: true
}));

// Security Middlewares
app.use(helmet());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// Apply the rate limiting middleware to all requests
app.use("/api",limiter);


//Health Check Route
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "NEXTRIDE API is running!"
    });
});

// Importing Routes

export default app;
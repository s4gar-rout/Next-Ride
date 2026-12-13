
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';

// Custom Middleware
import { errorMiddleware } from './src/middlewares/error.middleware.js';

// Constants
import { HTTP_STATUS } from './src/constants/httpStatus.js';

// Response Utility
import { sendResponse } from './src/utils/ApiResponse.js';

// Import Not Found Middleware
import { notFoundMiddleware } from './src/middlewares/notFound.middleware.js';

const app = express();


// 1. Basic Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// 2. CORS Configuration
app.use(cors({
    origin: [
        'http://localhost:3000',
        'https://nextride.vercel.app'
    ],
    credentials: true
}));


// 3. Security Middleware
app.use(helmet());


// 4. Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

app.use('/api', limiter);


// 5. Health Check Route
app.get('/api/v1/health', (req, res) => {
    sendResponse(
        res,
        HTTP_STATUS.OK,
        'NEXTRIDE API is running!'
    );
});


// 6. Test Error Route
app.get('/api/v1/test-error', (req, res, next) => {
    const error = new Error('This is a test error');

    error.statusCode = HTTP_STATUS.BAD_REQUEST;

    next(error);
});


// Not Found Middleware
app.use(notFoundMiddleware);

// 7. Global Error Middleware (Always Last)
app.use(errorMiddleware);


export default app;

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { configs } from './src/config/env.js';

// Custom Middleware
import { errorMiddleware } from './src/middlewares/error.middleware.js';
import { csrfProtection } from './src/middlewares/csrf.middleware.js';
import { requestErrorMiddleware } from './src/middlewares/requestError.middleware.js';

// Constants
import { HTTP_STATUS } from './src/constants/httpStatus.js';

// Response Utility
import { sendResponse } from './src/utils/ApiResponse.js';

// Not Found Middleware
import { notFoundMiddleware } from './src/middlewares/notFound.middleware.js';

// Routes
import authRoutes from './src/routes/auth.routes.js';
import carRoutes from './src/routes/car.routes.js';
import localPackageRoutes from './src/routes/localPackage.routes.js';
import tourPackageRoutes from './src/routes/tourPackage.routes.js';
import bookingRoutes from './src/routes/booking.routes.js';
import emailRoutes from './src/routes/email.routes.js';

const app = express();

// 1. Security Middleware
app.use(helmet());

// 2. Request Body Limits
app.use(express.json({
    limit: '1mb'
}));

app.use(express.urlencoded({
    extended: true,
    limit: '100kb',
    parameterLimit: 100
}));

app.use(cookieParser());

// 3. CORS Configuration
const allowedOrigins = configs.CLIENT_URL
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-CSRF-Protection'
    ]
}));

// 4. CSRF Protection
app.use(csrfProtection);

// 5. General API Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false
});

app.use('/api', limiter);

// 6. Health Check
app.get('/api/v1/health', (req, res) => {
    sendResponse(
        res,
        HTTP_STATUS.OK,
        'NEXTRIDE API is running!'
    );
});

// 7. API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/cars', carRoutes);
app.use('/api/v1/local-packages', localPackageRoutes);
app.use('/api/v1/tour-packages', tourPackageRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/email', emailRoutes);

// 8. Not Found
app.use(notFoundMiddleware);

// 9. Request Parsing and Upload Errors
app.use(requestErrorMiddleware);

// 10. Global Error Handler
app.use(errorMiddleware);

export default app;
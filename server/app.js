
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { configs } from './src/config/env.js';
// Custom Middleware
import { errorMiddleware } from './src/middlewares/error.middleware.js';
import { csrfProtection } from './src/middlewares/csrf.middleware.js';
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
const allowedOrigins = configs.CLIENT_URL
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error('Origin not allowed by CORS')
        );
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-CSRF-Protection'
    ]
}));

app.use(csrfProtection);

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

// 6. Routes
import authRoutes from './src/routes/auth.routes.js';
import carRoutes from './src/routes/car.routes.js';
import localPackageRoutes from './src/routes/localPackage.routes.js';
import tourPackageRoutes from './src/routes/tourPackage.routes.js';
import bookingRoutes from './src/routes/booking.routes.js';
import emailRoutes from './src/routes/email.routes.js';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/cars', carRoutes);
app.use('/api/v1/local-packages', localPackageRoutes);
app.use('/api/v1/tour-packages', tourPackageRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/email', emailRoutes);

// Not Found Middleware
app.use(notFoundMiddleware);

// 7. Global Error Middleware (Always Last)
app.use(errorMiddleware);






export default app;

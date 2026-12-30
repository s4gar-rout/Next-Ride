
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { configs } from './src/config/env.js';

// Custom Middleware
import { requestContextMiddleware } from './src/middlewares/requestContext.middleware.js';
import { errorMiddleware } from './src/middlewares/error.middleware.js';
import { csrfProtection } from './src/middlewares/csrf.middleware.js';
import { requestErrorMiddleware } from './src/middlewares/requestError.middleware.js';
import { logger } from './src/utils/logger.js';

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
import adminRoutes from './src/routes/admin.routes.js';
import settingsRoutes from './src/routes/settings.routes.js';
import destinationRoutes from './src/routes/destination.routes.js';
import issueRoutes from './src/routes/issue.routes.js';
import reviewRoutes from './src/routes/review.routes.js';

const app = express();

if (configs.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(requestContextMiddleware);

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
const allowedOrigins = configs.CLIENT_URLS
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        const normalizedOrigin = origin
            ? origin.trim().replace(/\/+$/, '')
            : null;

        if (!normalizedOrigin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(normalizedOrigin)) {
            return callback(null, true);
        }

        logger.warn('Blocked CORS origin', { origin: normalizedOrigin });

        return callback(new Error('Origin not allowed by CORS'));
    },

    credentials: true,

    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS'
    ],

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
    limit: process.env.NODE_ENV === 'production' ? 100 : 1000,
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
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/destinations', destinationRoutes);
app.use('/api/v1/issues', issueRoutes);
app.use('/api/v1/reviews', reviewRoutes);

// 8. Not Found Middleware
app.use(notFoundMiddleware);

// 9. Request Parsing and Upload Errors
app.use(requestErrorMiddleware);

// 10. Global Error Handler
app.use(errorMiddleware);



export default app;

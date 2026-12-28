import dns from 'node:dns';
import mongoose from 'mongoose';
import app from './app.js';
import { configs } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { connectRedis } from './src/config/redis.js';
import { logger } from './src/utils/logger.js';

if (configs.NODE_ENV !== 'production') {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const host =
    configs.HOST ||
    (configs.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');

let httpServer = null;

const shutdown = async (signal, exitCode = 0) => {
    logger.info(`Received ${signal}, shutting down gracefully`);
    try {
        if (httpServer) {
            await new Promise((resolve) => httpServer.close(resolve));
        }
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
        }
    } catch (error) {
        logger.error('Error during graceful shutdown', { message: error.message });
        exitCode = 1;
    } finally {
        process.exit(exitCode);
    }
};

process.on('SIGTERM', () => void shutdown('SIGTERM', 0));
process.on('SIGINT', () => void shutdown('SIGINT', 0));

process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection', {
        message: reason instanceof Error ? reason.message : String(reason),
    });
    void shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', {
        name: error.name,
        message: error.message,
    });
    void shutdown('uncaughtException', 1);
});

const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();

        httpServer = app.listen(configs.PORT, host, () => {
            logger.info(`NextRide server running on http://${host}:${configs.PORT}`);
        });
    } catch (error) {
        logger.error('Server startup failed', { message: error.message });
        process.exit(1);
    }
};

startServer();

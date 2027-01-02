import { createHash } from 'node:crypto';
import { configs } from '../config/env.js';
import redisClient from '../config/redis.js';
import { logger } from '../utils/logger.js';

const RATE_LIMIT_SCRIPT = `
    local limit = tonumber(ARGV[1])
    local window = tonumber(ARGV[2])

    for i, key in ipairs(KEYS) do
        local current = tonumber(redis.call('GET', key) or '0')

        if current >= limit then
            local ttl = redis.call('TTL', key)
            return {0, ttl, i}
        end
    end

    local results = {}

    for i, key in ipairs(KEYS) do
        local count = redis.call('INCR', key)

        if count == 1 then
            redis.call('EXPIRE', key, window)
        end

        table.insert(results, count)
    end

    return {1, window, 0}
`;

const hashValue = (value) => {
    return createHash('sha256')
        .update(String(value))
        .digest('hex');
};

export const authRateLimit = ({
    name,
    maxAttempts,
    windowSeconds,
    identityField
}) => {
    return async (req, res, next) => {
        if (configs.NODE_ENV !== 'production') {
            return next();
        }

        try {
            const ipAddress =
                req.ip ||
                req.socket?.remoteAddress ||
                'unknown';

            const keys = [
                `nextride:ratelimit:${name}:ip:${hashValue(ipAddress)}`
            ];

            const identity = req.body?.[identityField];

            if (identity) {
                keys.push(
                    `nextride:ratelimit:${name}:identity:${hashValue(
                        String(identity).trim().toLowerCase()
                    )}`
                );
            }

            const result = await redisClient.eval(
                RATE_LIMIT_SCRIPT,
                keys,
                [maxAttempts, windowSeconds]
            );

            const [allowed, ttl] = result;

            if (Number(allowed) === 0) {
                const retryAfter = Math.max(Number(ttl), 1);

                res.set('Retry-After', String(retryAfter));
                res.set('Cache-Control', 'no-store');

                return res.status(429).json({
                    success: false,
                    message: 'Too many attempts. Please try again later.',
                    errors: null,
                    retryAfter
                });
            }

            next();
        } catch (error) {
            logger.error(`Rate limiter error (${name})`, {
                message: error.message,
            });

            // Fail closed: do not allow authentication requests
            // when the rate-limit service is unavailable.
            return res.status(503).json({
                success: false,
                message: 'Authentication service temporarily unavailable. Please try again later.',
                errors: null
            });
        }
    };
};
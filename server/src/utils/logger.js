import { AsyncLocalStorage } from 'node:async_hooks';

const requestContextStorage = new AsyncLocalStorage();

const SENSITIVE_KEY_PATTERN =
    /^(password|token|accessToken|refreshToken|authorization|cookie|cookies|api[-_]?key|otp|secret|mongo_uri|email|phone|to|sender)$/i;

const sanitizeMeta = (value, depth = 0) => {
    if (value === null || value === undefined) return value;
    if (depth > 4) return '[Truncated]';

    if (value instanceof Error) {
        const errObj = {
            name: value.name,
            message: value.message,
        };
        if (process.env.NODE_ENV !== 'production' && value.stack) {
            errObj.stack = value.stack;
        }
        return errObj;
    }

    if (Array.isArray(value)) {
        return value.map((item) => sanitizeMeta(item, depth + 1));
    }

    if (typeof value === 'object') {
        const sanitized = {};
        for (const [key, val] of Object.entries(value)) {
            if (SENSITIVE_KEY_PATTERN.test(key)) {
                sanitized[key] = '[REDACTED]';
            } else {
                sanitized[key] = sanitizeMeta(val, depth + 1);
            }
        }
        return sanitized;
    }

    return value;
};

export const runWithRequestContext = (requestId, fn) =>
    requestContextStorage.run({ requestId }, fn);

export const getRequestId = () =>
    requestContextStorage.getStore()?.requestId || null;

const emit = (level, message, meta) => {
    const env = process.env.NODE_ENV || 'development';
    if (level === 'debug' && env === 'production') {
        return;
    }

    const requestId = getRequestId();
    const safeMeta = meta !== undefined ? sanitizeMeta(meta) : undefined;

    if (env === 'production') {
        const entry = {
            timestamp: new Date().toISOString(),
            level,
            env,
            ...(requestId ? { requestId } : {}),
            message,
            ...(safeMeta !== undefined ? { meta: safeMeta } : {}),
        };
        const line = JSON.stringify(entry);
        if (level === 'error') {
            console.error(line);
        } else if (level === 'warn') {
            console.warn(line);
        } else {
            console.log(line);
        }
        return;
    }

    const prefix = `[${new Date().toISOString()}] [${level.toUpperCase()}]${
        requestId ? ` [${requestId}]` : ''
    }`;
    const args = safeMeta !== undefined ? [prefix, message, safeMeta] : [prefix, message];
    if (level === 'error') {
        console.error(...args);
    } else if (level === 'warn') {
        console.warn(...args);
    } else {
        console.log(...args);
    }
};

export const logger = {
    error: (message, meta) => emit('error', message, meta),
    warn: (message, meta) => emit('warn', message, meta),
    info: (message, meta) => emit('info', message, meta),
    debug: (message, meta) => emit('debug', message, meta),
};

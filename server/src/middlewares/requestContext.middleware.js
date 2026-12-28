import { randomUUID } from 'node:crypto';
import { runWithRequestContext } from '../utils/logger.js';

export const requestContextMiddleware = (req, res, next) => {
    const incomingId = req.get('X-Request-Id');
    const requestId =
        typeof incomingId === 'string' && incomingId.trim()
            ? incomingId.trim().slice(0, 64)
            : randomUUID();

    res.setHeader('X-Request-Id', requestId);
    req.requestId = requestId;

    runWithRequestContext(requestId, () => next());
};

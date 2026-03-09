import { addLog } from '../service/tracking-service.js';

/**
 * Wraps an Express controller to automatically track request metrics.
 *
 * Logs endpoint access, response time, status code, and user information
 * after the response has finished.
 *
 * @param {import('express').RequestHandler} controller - Express controller to wrap.
 * @returns {import('express').RequestHandler} Express middleware with tracking enabled.
 */
export const withTracking = controller => {
    return async (req, res, next) => {
        const startTime = Date.now();

        res.on('finish', () => {
            const responseTime = Date.now() - startTime;
            const endpointAccess =
                req.baseUrl + (req.route ? req.route.path : req.path);

            // Remove end slash to keep URLs consistent
            // Otherwise we'd have different stats for /api/endpoint and /api/endpoint/
            const cleanEndpoint =
                endpointAccess.endsWith('/') && endpointAccess.length > 1
                    ? endpointAccess.slice(0, -1)
                    : endpointAccess;

            const log = {
                endpointAccess: cleanEndpoint,
                requestCount: 1,
                requestMethod: req.method,
                responseTime,
                statusCode: res.statusCode,
                timestamp: new Date().toISOString(),
                // @ts-ignore - this is added by the auth middleware
                userId: req.userId || null,
            };

            addLog(log);
        });

        try {
            await controller(req, res, next);
        } catch (error) {
            next(error);
        }
    };
};

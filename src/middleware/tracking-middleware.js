import { addLog } from '../service/tracking-service.js';

export const withTracking = controller => {
    return async (req, res, next) => {
        const startTime = Date.now();

        res.on('finish', () => {
            const responseTime = Date.now() - startTime;
            const endpointAccess =
                req.baseUrl + (req.route ? req.route.path : req.path);

            // Remove end slash to keep URLs consistent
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

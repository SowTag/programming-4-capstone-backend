import * as Result from '../utils/result.js';
import {
    CreateRouteBody,
    ListRoutesQuery,
    RouteIdParam,
} from '../schemas/route-schemas.js';
import express from 'express';
import service from '../service/route-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.post('/', validationMiddleware(CreateRouteBody), async (req, res) => {
    const result = await service.createRoute(req.body);
    return Result.mapToResponse(result, res);
});

router.get(
    '/',
    validationMiddleware(null, null, ListRoutesQuery),
    async (req, res) => {
        const result = await service.listRoutes(req.query.mapId);
        return Result.mapToResponse(result, res);
    },
);

router.get(
    '/:id',
    validationMiddleware(null, RouteIdParam),
    async (req, res) => {
        const result = await service.getRouteById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, RouteIdParam),
    async (req, res) => {
        const result = await service.deleteRoute(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

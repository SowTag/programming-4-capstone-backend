import * as Result from '../utils/result.js';
import { CreateRouteBody, RouteIdParam } from '../schemas/route-schemas.js';
import { NestedMapIdParam } from '../schemas/map-schemas.js';
import express from 'express';
import service from '../service/route-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { authMiddleware } from '../middleware/auth-middleware.js';

import { withTracking } from '../middleware/tracking-middleware.js';

const router = express.Router({ mergeParams: true });

router.use(authMiddleware);

router.get(
    '/',
    validationMiddleware(null, NestedMapIdParam),
    withTracking(listRoutes),
);
router.get(
    '/:routeId',
    validationMiddleware(null, NestedMapIdParam.extend(RouteIdParam.shape)),
    withTracking(getRouteById),
);
router.post(
    '/',
    validationMiddleware(CreateRouteBody, NestedMapIdParam),
    withTracking(createRoute),
);
router.delete(
    '/:routeId',
    validationMiddleware(null, NestedMapIdParam.extend(RouteIdParam.shape)),
    withTracking(deleteRoute),
);

export default router;

async function createRoute(req, res) {
    const result = await service.createRoute(req.params.mapId, req.body);
    return Result.mapToResponse(result, res);
}

async function listRoutes(req, res) {
    const result = await service.listRoutes(req.params.mapId);
    return Result.mapToResponse(result, res);
}

async function getRouteById(req, res) {
    const result = await service.getRouteById(
        req.params.mapId,
        req.params.routeId,
    );
    return Result.mapToResponse(result, res);
}

async function deleteRoute(req, res) {
    const result = await service.deleteRoute(
        req.params.mapId,
        req.params.routeId,
    );
    return Result.mapToResponse(result, res);
}

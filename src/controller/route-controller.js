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

router.get('/', validationMiddleware(null, null, ListRoutesQuery), listRoutes);
router.get('/:id', validationMiddleware(null, RouteIdParam), getRouteById);

router.post('/', validationMiddleware(CreateRouteBody), createRoute);

router.delete('/:id', validationMiddleware(null, RouteIdParam), deleteRoute);

export default router;

async function createRoute(req, res) {
    const result = await service.createRoute(req.body);
    return Result.mapToResponse(result, res);
}

async function listRoutes(req, res) {
    const result = await service.listRoutes(req.query.mapId);
    return Result.mapToResponse(result, res);
}

async function getRouteById(req, res) {
    const result = await service.getRouteById(req.params.id);
    return Result.mapToResponse(result, res);
}

async function deleteRoute(req, res) {
    const result = await service.deleteRoute(req.params.id);
    return Result.mapToResponse(result, res);
}

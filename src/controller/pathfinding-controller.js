import * as Result from '../utils/result.js';
import {
    FindPathBody,
    OptimizeBody,
    SaveRouteBody,
    TraverseBody,
    ValidateMapBody,
    ValidatePointsBody,
    ValidateStopsBody,
} from '../schemas/pathfinding-schemas.js';
import express from 'express';
import service from '../service/pathfinding-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.post(
    '/validate-points',
    validationMiddleware(ValidatePointsBody),
    async (req, res) => {
        const { map_id, start_point, destination_point } = req.body;
        const result = await service.validatePoints(
            map_id,
            start_point,
            destination_point,
        );
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/validate-map-config',
    validationMiddleware(ValidateMapBody),
    async (req, res) => {
        const { map_id } = req.body;
        const result = await service.validateMapConfig(map_id);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/find-path',
    validationMiddleware(FindPathBody),
    async (req, res) => {
        const result = await service.findPath(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/traverse',
    validationMiddleware(TraverseBody),
    async (req, res) => {
        const result = await service.traverseMap(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/optimize',
    validationMiddleware(OptimizeBody),
    async (req, res) => {
        const result = await service.optimizePath(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/validate-stops',
    validationMiddleware(ValidateStopsBody),
    async (req, res) => {
        const result = await service.validateStops(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/save-route',
    validationMiddleware(SaveRouteBody),
    async (req, res) => {
        const result = await service.saveRoute(req.body);
        return Result.mapToResponse(result, res);
    },
);

export default router;

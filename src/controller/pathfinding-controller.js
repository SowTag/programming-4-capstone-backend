import * as Result from '../utils/result.js';
import {
    FindPathBody,
    OptimizeBody,
    SaveRouteBody,
    TraverseBody,
    ValidateMapBody,
    ValidatePathReachabilityBody,
    ValidatePointsBody,
    ValidateStopsBody,
} from '../schemas/pathfinding-schemas.js';
import {
    findPathGenerator,
    hasPathRecursive,
} from '../utils/validation-utils.js';
import express from 'express';
import service from '../service/pathfinding-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.post(
    '/validate-unobstructed',
    validationMiddleware(ValidatePathReachabilityBody),
    (req, res) => {
        const { startPoint, endPoint, obstacles } = req.body;
        const mapConfig = { height: 10000, obstacles, width: 10000 };
        if (!hasPathRecursive(startPoint, endPoint, mapConfig)) {
            return res.status(404).json({
                error: 'There is no path available between the start point and the destination due to obstacles.',
            });
        }
        return res.status(200).json({
            message:
                'At least one valid path was found between the start point and the destination.',
        });
    },
);

router.post(
    '/validate-path',
    validationMiddleware(ValidatePathReachabilityBody),
    (req, res) => {
        const { startPoint, endPoint, obstacles } = req.body;
        const mapConfig = { height: 10000, obstacles, width: 10000 };
        const generator = findPathGenerator(startPoint, endPoint, mapConfig);
        const firstPath = generator.next();

        if (firstPath.done || !firstPath.value) {
            return res.status(404).json({
                error: 'There is no valid route from the start point to the destination.',
            });
        }
        return res.status(200).json({
            message:
                'At least one valid route was found from the start point to the destination.',
        });
    },
);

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

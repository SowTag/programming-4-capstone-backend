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

const isSamePoint = (p1, p2) => p1.x === p2.x && p1.y === p2.y;

router.post(
    '/validate-unobstructed',
    validationMiddleware(ValidatePathReachabilityBody),
    (req, res) =>
        isSamePoint(req.body.startPoint, req.body.endPoint) ||
        hasPathRecursive(req.body.startPoint, req.body.endPoint, {
            height: 10000,
            obstacles: req.body.obstacles,
            width: 10000,
        })
            ? res.status(200).json({
                  message:
                      'At least one valid path was found between the start point and the destination.',
              })
            : res.status(404).json({
                  error: 'There is no path available between the start point and the destination due to obstacles.',
              }),
);

router.post(
    '/validate-path',
    validationMiddleware(ValidatePathReachabilityBody),
    (req, res) =>
        isSamePoint(req.body.startPoint, req.body.endPoint)
            ? res.status(200).json({
                  message:
                      'At least one valid route was found from the start point to the destination.',
              })
            : (firstPath =>
                  firstPath.done || !firstPath.value
                      ? res.status(404).json({
                            error: 'There is no valid route from the start point to the destination.',
                        })
                      : res.status(200).json({
                            message:
                                'At least one valid route was found from the start point to the destination.',
                        }))(
                  findPathGenerator(req.body.startPoint, req.body.endPoint, {
                      height: 10000,
                      obstacles: req.body.obstacles,
                      width: 10000,
                  }).next(),
              ),
);

router.post(
    '/validate-points',
    validationMiddleware(ValidatePointsBody),
    async (req, res) =>
        Result.mapToResponse(
            await service.validatePoints(
                req.body.map_id,
                req.body.start_point,
                req.body.destination_point,
            ),
            res,
        ),
);

router.post(
    '/validate-map-config',
    validationMiddleware(ValidateMapBody),
    async (req, res) =>
        Result.mapToResponse(
            await service.validateMapConfig(req.body.map_id),
            res,
        ),
);

router.post(
    '/find-path',
    validationMiddleware(FindPathBody),
    async (req, res) =>
        isSamePoint(req.body.start_point, req.body.destination_point)
            ? Result.mapToResponse(
                  Result.ok({
                      calculationTimeMs: 0,
                      optimal_path: [req.body.start_point],
                  }),
                  res,
              )
            : Result.mapToResponse(await service.findPath(req.body), res),
);

router.post('/traverse', validationMiddleware(TraverseBody), async (req, res) =>
    Result.mapToResponse(await service.traverseMap(req.body), res),
);

router.post('/optimize', validationMiddleware(OptimizeBody), async (req, res) =>
    Result.mapToResponse(await service.optimizePath(req.body), res),
);

router.post(
    '/validate-stops',
    validationMiddleware(ValidateStopsBody),
    async (req, res) =>
        Result.mapToResponse(await service.validateStops(req.body), res),
);

router.post(
    '/save-route',
    validationMiddleware(SaveRouteBody),
    async (req, res) =>
        Result.mapToResponse(await service.saveRoute(req.body), res),
);

export default router;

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
import service from '../service/legacy-pathfinding-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

const isSamePoint = (p1, p2) => p1.x === p2.x && p1.y === p2.y;

router.post(
    '/validate-unobstructed',
    validationMiddleware(ValidatePathReachabilityBody),
    validateUnobstructed,
);
router.post(
    '/validate-path',
    validationMiddleware(ValidatePathReachabilityBody),
    validatePath,
);
router.post(
    '/validate-points',
    validationMiddleware(ValidatePointsBody),
    validatePoints,
);
router.post(
    '/validate-map-config',
    validationMiddleware(ValidateMapBody),
    validateMapConfig,
);
router.post('/find-path', validationMiddleware(FindPathBody), findPath);
router.post('/traverse', validationMiddleware(TraverseBody), traverse);
router.post('/optimize', validationMiddleware(OptimizeBody), optimize);
router.post(
    '/validate-stops',
    validationMiddleware(ValidateStopsBody),
    validateStops,
);
router.post('/save-route', validationMiddleware(SaveRouteBody), saveRoute);

export default router;

function validateUnobstructed(req, res) {
    return isSamePoint(req.body.startPoint, req.body.endPoint) ||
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
          });
}

function validatePath(req, res) {
    return isSamePoint(req.body.startPoint, req.body.endPoint)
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
          );
}

async function validatePoints(req, res) {
    return Result.mapToResponse(
        await service.validatePoints(
            req.body.map_id,
            req.body.start_point,
            req.body.destination_point,
        ),
        res,
    );
}

async function validateMapConfig(req, res) {
    return Result.mapToResponse(
        await service.validateMapConfig(req.body.map_id),
        res,
    );
}

async function findPath(req, res) {
    return isSamePoint(req.body.start_point, req.body.destination_point)
        ? Result.mapToResponse(
              Result.ok({
                  calculationTimeMs: 0,
                  optimal_path: [req.body.start_point],
              }),
              res,
          )
        : Result.mapToResponse(await service.findPath(req.body), res);
}

async function traverse(req, res) {
    return Result.mapToResponse(await service.traverseMap(req.body), res);
}

async function optimize(req, res) {
    return Result.mapToResponse(await service.optimizePath(req.body), res);
}

async function validateStops(req, res) {
    return Result.mapToResponse(await service.validateStops(req.body), res);
}

async function saveRoute(req, res) {
    return Result.mapToResponse(await service.saveRoute(req.body), res);
}

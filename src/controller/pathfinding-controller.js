import * as Result from '../utils/result.js';
import express from 'express';
import service from '../service/pathfinding-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { z } from 'zod';

const router = express.Router();

/* eslint-disable */
const PointSchema = z.object({
    x: z.number().int(),
    y: z.number().int(),
});

const MapIdSchema = z.number().int().positive();

const ValidatePointsSchema = z
    .object({
        map_id: z.number().int().positive(),
        start_point: PointSchema,
        destination_point: PointSchema,
    })
    .strict();

const ValidateMapSchema = z
    .object({
        map_id: z.number().int().positive(),
    })
    .strict();

const FindPathSchema = z
    .object({
        start_point: PointSchema,
        destination_point: PointSchema,
        map_data: z.object({
            width: z.number().int().positive(),
            height: z.number().int().positive(),
            obstacles: z.array(PointSchema).optional(),
        }),
    })
    .strict();

const TraverseSchema = z
    .object({
        optimal_path: z.array(PointSchema),
        map_data: z.object({
            obstacles: z.array(PointSchema).optional(),
        }),
    })
    .strict();

const OptimizeSchema = z
    .object({
        optimal_path: z.array(PointSchema),
        map_data: z.object({}),
        user_preferences: z.object({
            speed: z.number().positive().optional(),
        }),
    })
    .strict();

const ValidateStopsSchema = z
    .object({
        optimized_path: z.array(PointSchema),
        stopping_points: z.array(PointSchema),
    })
    .strict();

const SaveRouteSchema = z
    .object({
        optimized_path: z.array(PointSchema),
        map_id: z.number().int().positive(),
    })
    .strict();

/* eslint-enable */
// JSON is snake_case whether eslint likes it or not.
/* eslint-disable camelcase */

router.post(
    '/validate-points',
    validationMiddleware(ValidatePointsSchema),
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
    validationMiddleware(ValidateMapSchema),
    async (req, res) => {
        const { map_id } = req.body;
        const result = await service.validateMapConfig(map_id);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/find-path',
    validationMiddleware(FindPathSchema),
    async (req, res) => {
        const result = await service.findPath(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/traverse',
    validationMiddleware(TraverseSchema),
    async (req, res) => {
        const result = await service.traverseMap(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/optimize',
    validationMiddleware(OptimizeSchema),
    async (req, res) => {
        const result = await service.optimizePath(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/validate-stops',
    validationMiddleware(ValidateStopsSchema),
    async (req, res) => {
        const result = await service.validateStops(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/save-route',
    validationMiddleware(SaveRouteSchema),
    async (req, res) => {
        const result = await service.saveRoute(req.body);
        return Result.mapToResponse(result, res);
    },
);

export default router;

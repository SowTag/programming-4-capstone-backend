import * as Result from '../utils/result.js';
import express from 'express';
import service from '../service/obstacle-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { z } from 'zod';

const router = express.Router();

/* eslint-disable */
const CreateUpdateObstacleBodySchema = z
    .object({
        mapId: z.number().int().positive(),
        position: z.object({
            x: z.number().min(0),
            y: z.number().min(0),
        }),
        size: z.number().min(1),
    })
    .strict();

const ObstacleIDParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});
/* eslint-enable */

router.post(
    '/',
    validationMiddleware(CreateUpdateObstacleBodySchema),
    async (req, res) => {
        const result = await service.createObstacle(req.body);
        return Result.mapToResponse(result, res);
    },
);

const ListObstaclesQuerySchema = z.object({
    mapId: z.coerce.number().int().positive().optional(),
});

router.get(
    '/',
    validationMiddleware(null, null, ListObstaclesQuerySchema),
    async (req, res) => {
        const result = await service.listObstacles(req.query.mapId);
        return Result.mapToResponse(result, res);
    },
);

router.get(
    '/:id',
    validationMiddleware(null, ObstacleIDParamSchema),
    async (req, res) => {
        const result = await service.getObstacleById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateObstacleBodySchema, ObstacleIDParamSchema),
    async (req, res) => {
        const result = await service.updateObstacle(req.params.id, req.body);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, ObstacleIDParamSchema),
    async (req, res) => {
        const result = await service.deleteObstacle(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

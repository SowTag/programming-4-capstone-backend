import * as Result from '../utils/result.js';
import {
    CreateUpdateObstacleBody,
    ListObstaclesQuery,
    ObstacleIdParam,
} from '../schemas/obstacle-schemas.js';
import express from 'express';
import service from '../service/obstacle-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.post(
    '/',
    validationMiddleware(CreateUpdateObstacleBody),
    async (req, res) => {
        const result = await service.createObstacle(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.get(
    '/',
    validationMiddleware(null, null, ListObstaclesQuery),
    async (req, res) => {
        const result = await service.listObstacles(req.query.mapId);
        return Result.mapToResponse(result, res);
    },
);

router.get(
    '/:id',
    validationMiddleware(null, ObstacleIdParam),
    async (req, res) => {
        const result = await service.getObstacleById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateObstacleBody, ObstacleIdParam),
    async (req, res) => {
        const result = await service.updateObstacle(req.params.id, req.body);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, ObstacleIdParam),
    async (req, res) => {
        const result = await service.deleteObstacle(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

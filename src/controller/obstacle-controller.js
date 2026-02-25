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

router.get(
    '/',
    validationMiddleware(null, null, ListObstaclesQuery),
    listObstacles,
);
router.get(
    '/:id',
    validationMiddleware(null, ObstacleIdParam),
    getObstacleById,
);

router.post(
    '/',
    validationMiddleware(CreateUpdateObstacleBody),
    createObstacle,
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateObstacleBody, ObstacleIdParam),
    updateObstacle,
);

router.delete(
    '/:id',
    validationMiddleware(null, ObstacleIdParam),
    deleteObstacle,
);

export default router;

async function createObstacle(req, res) {
    const result = await service.createObstacle(req.body);
    return Result.mapToResponse(result, res);
}

async function listObstacles(req, res) {
    const result = await service.listObstacles(req.query.mapId);
    return Result.mapToResponse(result, res);
}

async function getObstacleById(req, res) {
    const result = await service.getObstacleById(req.params.id);
    return Result.mapToResponse(result, res);
}

async function updateObstacle(req, res) {
    const result = await service.updateObstacle(req.params.id, req.body);
    return Result.mapToResponse(result, res);
}

async function deleteObstacle(req, res) {
    const result = await service.deleteObstacle(req.params.id);
    return Result.mapToResponse(result, res);
}

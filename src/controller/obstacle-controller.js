import * as Result from '../utils/result.js';
import { UpdateObstaclesBody } from '../schemas/obstacle-schemas.js';
import { NestedMapIdParam } from '../schemas/map-schemas.js';
import express from 'express';
import service from '../service/obstacle-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { authMiddleware } from '../middleware/auth-middleware.js';

import { withTracking } from '../middleware/tracking-middleware.js';

const router = express.Router({ mergeParams: true });

router.use(authMiddleware);
router.use(validationMiddleware(null, NestedMapIdParam));

router.get('/', withTracking(getObstacles));
router.put(
    '/',
    validationMiddleware(UpdateObstaclesBody),
    withTracking(updateObstacles),
);

export default router;

async function getObstacles(req, res) {
    const result = await service.getObstacles(
        req.params.mapId,
        req.userId,
        req.params.version,
    );
    return Result.mapToResponse(result, res);
}

async function updateObstacles(req, res) {
    const result = await service.updateObstacles(
        req.params.mapId,
        req.userId,
        req.body.obstacles,
    );
    return Result.mapToResponse(result, res);
}

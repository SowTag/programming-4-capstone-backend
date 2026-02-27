import * as Result from '../utils/result.js';
import {
    CreateMapBody,
    MapIdParam,
    MapVersionQuery,
    UpdateMapBody,
} from '../schemas/map-schemas.js';
import express from 'express';
import service from '../service/map-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

import { authMiddleware } from '../middleware/auth-middleware.js';

router.use(authMiddleware);

router.get('/', listMaps);
router.get(
    '/:id',
    validationMiddleware(null, MapIdParam, MapVersionQuery),
    getMapById,
);
router.get(
    '/:id/versions/:version',
    validationMiddleware(null, MapIdParam),
    getMapByVersion,
);

router.post('/', validationMiddleware(CreateMapBody), createMap);

router.put('/:id', validationMiddleware(UpdateMapBody, MapIdParam), updateMap);

router.delete('/:id', validationMiddleware(null, MapIdParam), deleteMap);

export default router;

async function createMap(req, res) {
    const result = await service.createMap(req.userId, req.body);
    return Result.mapToResponse(result, res);
}

async function listMaps(req, res) {
    const result = await service.listMaps(req.userId);
    return Result.mapToResponse(result, res);
}

async function getMapById(req, res) {
    const result = await service.getMapById(
        req.params.id,
        req.userId,
        req.query.version,
    );
    return Result.mapToResponse(result, res);
}

async function getMapByVersion(req, res) {
    const result = await service.getMapById(
        req.params.id,
        req.userId,
        req.params.version,
    );
    return Result.mapToResponse(result, res);
}

async function updateMap(req, res) {
    const result = await service.updateMap(req.params.id, req.userId, req.body);
    return Result.mapToResponse(result, res);
}

async function deleteMap(req, res) {
    const result = await service.deleteMap(req.params.id, req.userId);
    return Result.mapToResponse(result, res);
}

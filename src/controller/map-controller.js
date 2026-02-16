import * as Result from '../utils/result.js';
import { CreateUpdateMapBody, MapIdParam } from '../schemas/map-schemas.js';
import express from 'express';
import service from '../service/map-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.post(
    '/',
    validationMiddleware(CreateUpdateMapBody),
    async (req, res) => {
        const result = await service.createMap(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.get('/', async (req, res) => {
    const result = await service.listMaps();
    return Result.mapToResponse(result, res);
});

router.get('/:id', validationMiddleware(null, MapIdParam), async (req, res) => {
    const result = await service.getMapById(req.params.id);
    return Result.mapToResponse(result, res);
});

router.put(
    '/:id',
    validationMiddleware(CreateUpdateMapBody, MapIdParam),
    async (req, res) => {
        const result = await service.updateMap(req.params.id, req.body);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, MapIdParam),
    async (req, res) => {
        const result = await service.deleteMap(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

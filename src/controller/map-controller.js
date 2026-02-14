import * as Result from '../utils/result.js';
import express from 'express';
import service from '../service/map-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { z } from 'zod';

const router = express.Router();

/* eslint-disable */
const CreateUpdateMapBodySchema = z
    .object({
        name: z.string().nonempty(),
        dimensions: z.object({
            height: z.number().min(1),
            width: z.number().min(1),
        }),
        obstacles: z.array(
            z.object({
                x: z.number().min(0),
                y: z.number().min(0),
            }),
        ),
    })
    .strict();

const MapIDParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});

/* eslint-enable */

router.post(
    '/',
    validationMiddleware(CreateUpdateMapBodySchema),
    async (req, res) => {
        const result = await service.createMap(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.get('/', async (req, res) => {
    const result = await service.listMaps();
    return Result.mapToResponse(result, res);
});

router.get(
    '/:id',
    validationMiddleware(null, MapIDParamSchema),
    async (req, res) => {
        const result = await service.getMapById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateMapBodySchema, MapIDParamSchema),
    async (req, res) => {
        const result = await service.updateMap(req.params.id, req.body);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, MapIDParamSchema),
    async (req, res) => {
        const result = await service.deleteMap(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

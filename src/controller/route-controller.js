import * as Result from '../utils/result.js';
import express from 'express';
import service from '../service/route-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { z } from 'zod';

const router = express.Router();

/* eslint-disable */
const CreateRouteBodySchema = z
    .object({
        mapId: z.number().int().positive(),
        start: z.object({
            x: z.number().min(0),
            y: z.number().min(0),
        }),
        end: z.object({
            x: z.number().min(0),
            y: z.number().min(0),
        }),
        distance: z.number().int().min(0),
    })
    .strict();

const RouteIDParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});
/* eslint-enable */

router.post(
    '/',
    validationMiddleware(CreateRouteBodySchema),
    async (req, res) => {
        const result = await service.createRoute(req.body);
        return Result.mapToResponse(result, res);
    },
);

const ListRoutesQuerySchema = z.object({
    mapId: z.coerce.number().int().positive().optional(),
});

router.get(
    '/',
    validationMiddleware(null, null, ListRoutesQuerySchema),
    async (req, res) => {
        const result = await service.listRoutes(req.query.mapId);
        return Result.mapToResponse(result, res);
    },
);

router.get(
    '/:id',
    validationMiddleware(null, RouteIDParamSchema),
    async (req, res) => {
        const result = await service.getRouteById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, RouteIDParamSchema),
    async (req, res) => {
        const result = await service.deleteRoute(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

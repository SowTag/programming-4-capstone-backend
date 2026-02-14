import * as Result from '../utils/result.js';
import express from 'express';
import service from '../service/waypoint-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { z } from 'zod';

const router = express.Router();

/* eslint-disable */
const CreateUpdateWaypointBodySchema = z
    .object({
        mapId: z.number().int().positive(),
        position: z.object({
            x: z.number().min(0),
            y: z.number().min(0),
        }),
        name: z.string().nonempty(),
    })
    .strict();

const WaypointIDParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});
/* eslint-enable */

router.post(
    '/',
    validationMiddleware(CreateUpdateWaypointBodySchema),
    async (req, res) => {
        const result = await service.createWaypoint(req.body);
        return Result.mapToResponse(result, res);
    },
);

const ListWaypointsQuerySchema = z.object({
    mapId: z.coerce.number().int().positive().optional(),
});

router.get(
    '/',
    validationMiddleware(null, null, ListWaypointsQuerySchema),
    async (req, res) => {
        const result = await service.listWaypoints(req.query.mapId);
        return Result.mapToResponse(result, res);
    },
);

router.get(
    '/:id',
    validationMiddleware(null, WaypointIDParamSchema),
    async (req, res) => {
        const result = await service.getWaypointById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateWaypointBodySchema, WaypointIDParamSchema),
    async (req, res) => {
        const result = await service.updateWaypoint(req.params.id, req.body);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, WaypointIDParamSchema),
    async (req, res) => {
        const result = await service.deleteWaypoint(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

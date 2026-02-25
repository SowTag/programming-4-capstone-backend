import * as Result from '../utils/result.js';
import {
    CreateUpdateWaypointBody,
    ListWaypointsQuery,
    ValidateCyclesBody,
    WaypointIdParam,
} from '../schemas/waypoint-schemas.js';
import { hasCyclicDependencies } from '../utils/validation-utils.js';
import express from 'express';
import service from '../service/waypoint-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.get(
    '/',
    validationMiddleware(null, null, ListWaypointsQuery),
    listWaypoints,
);
router.get(
    '/:id',
    validationMiddleware(null, WaypointIdParam),
    getWaypointById,
);

router.post(
    '/validate-cycles',
    validationMiddleware(ValidateCyclesBody),
    validateCycles,
);
router.post(
    '/',
    validationMiddleware(CreateUpdateWaypointBody),
    createWaypoint,
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateWaypointBody, WaypointIdParam),
    updateWaypoint,
);

router.delete(
    '/:id',
    validationMiddleware(null, WaypointIdParam),
    deleteWaypoint,
);

export default router;

function validateCycles(req, res) {
    const {
        mapConfig: { connections },
    } = req.body;

    if (hasCyclicDependencies(connections)) {
        return res.status(400).json({
            error: 'A cyclic dependency was found in the map configuration.',
        });
    }
    return res.status(200).json({
        message: 'No cyclic dependencies were found in the map configuration.',
    });
}

async function createWaypoint(req, res) {
    const result = await service.createWaypoint(req.body);
    return Result.mapToResponse(result, res);
}

async function listWaypoints(req, res) {
    const result = await service.listWaypoints(req.query.mapId);
    return Result.mapToResponse(result, res);
}

async function getWaypointById(req, res) {
    const result = await service.getWaypointById(req.params.id);
    return Result.mapToResponse(result, res);
}

async function updateWaypoint(req, res) {
    const result = await service.updateWaypoint(req.params.id, req.body);
    return Result.mapToResponse(result, res);
}

async function deleteWaypoint(req, res) {
    const result = await service.deleteWaypoint(req.params.id);
    return Result.mapToResponse(result, res);
}

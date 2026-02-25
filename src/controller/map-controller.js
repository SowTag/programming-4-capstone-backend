import * as Result from '../utils/result.js';
import {
    CreateUpdateMapBody,
    MapIdParam,
    MapIdValidationBody,
    ValidateDimensionsBody,
    ValidateMapConfigBody,
} from '../schemas/map-schemas.js';
import { validateMapConfigStructure } from '../utils/validation-utils.js';
import express from 'express';
import service from '../service/map-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.get('/', listMaps);
router.get(
    '/validate-format',
    validationMiddleware(MapIdValidationBody),
    validateFormat,
);
router.get(
    '/validate-existence',
    validationMiddleware(MapIdValidationBody),
    validateExistence,
);
router.get('/:id', validationMiddleware(null, MapIdParam), getMapById);

router.post('/', validationMiddleware(CreateUpdateMapBody), createMap);
router.post(
    '/validate-config',
    validationMiddleware(ValidateMapConfigBody),
    validateConfig,
);
router.post(
    '/validate-dimensions',
    validationMiddleware(ValidateDimensionsBody),
    validateDimensions,
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateMapBody, MapIdParam),
    updateMap,
);

router.delete('/:id', validationMiddleware(null, MapIdParam), deleteMap);

export default router;

async function createMap(req, res) {
    const result = await service.createMap(req.body);
    return Result.mapToResponse(result, res);
}

function validateConfig(req, res) {
    const { mapConfig } = req.body;
    if (!validateMapConfigStructure({ mapConfig })) {
        return res.status(400).json({
            error: 'The map configuration does not include obstacles or waypoints.',
        });
    }
    return res.status(200).json({
        message: 'Map configuration validated successfully.',
    });
}

function validateDimensions(req, res) {
    const { width, height } = req.body;
    const limitX = 10000;
    const limitY = 10000;
    if (width > limitX || height > limitY) {
        return res.status(400).json({
            error: 'The map dimensions exceed acceptable limits.',
        });
    }
    return res.status(200).json({
        message: 'Map dimensions are within acceptable limits.',
    });
}

async function listMaps(req, res) {
    const result = await service.listMaps();
    return Result.mapToResponse(result, res);
}

function validateFormat(req, res) {
    return res.status(200).json({
        message: 'Map ID format is valid.',
    });
}

async function validateExistence(req, res) {
    const { mapId } = req.body;
    try {
        const message = await service.validateMapId(mapId);
        return res.status(200).json({ message });
    } catch (error) {
        return res.status(404).json({ error: error.message });
    }
}

async function getMapById(req, res) {
    const result = await service.getMapById(req.params.id);
    return Result.mapToResponse(result, res);
}

async function updateMap(req, res) {
    const result = await service.updateMap(req.params.id, req.body);
    return Result.mapToResponse(result, res);
}

async function deleteMap(req, res) {
    const result = await service.deleteMap(req.params.id);
    return Result.mapToResponse(result, res);
}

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

router.post(
    '/',
    validationMiddleware(CreateUpdateMapBody),
    async (req, res) => {
        const result = await service.createMap(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.post(
    '/validate-config',
    validationMiddleware(ValidateMapConfigBody),
    (req, res) => {
        const { mapConfig } = req.body;
        if (!validateMapConfigStructure({ mapConfig })) {
            return res.status(400).json({
                error: 'The map configuration does not include obstacles or waypoints.',
            });
        }
        return res.status(200).json({
            message: 'Map configuration validated successfully.',
        });
    },
);

router.post(
    '/validate-dimensions',
    validationMiddleware(ValidateDimensionsBody),
    (req, res) => {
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
    },
);

router.get('/', async (req, res) => {
    const result = await service.listMaps();
    return Result.mapToResponse(result, res);
});

router.get(
    '/validate-format',
    validationMiddleware(MapIdValidationBody),
    (req, res) => {
        return res.status(200).json({
            message: 'Map ID format is valid.',
        });
    },
);

router.get(
    '/validate-existence',
    validationMiddleware(MapIdValidationBody),
    async (req, res) => {
        const { mapId } = req.body;
        try {
            const message = await service.validateMapId(mapId);
            return res.status(200).json({ message });
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    },
);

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

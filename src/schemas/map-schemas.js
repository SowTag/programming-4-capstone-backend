import { z } from 'zod';
import { isValidUuid } from '../utils/uuid-validator.js';

/* eslint-disable sort-keys */
const CreateMapBody = z
    .object({
        name: z.string().nonempty(),
        width: z.number().int().min(1),
        height: z.number().int().min(1),
    })
    .strict();

const UpdateMapBody = z
    .object({
        name: z.string().nonempty(),
    })
    .strict();

const MapIdParam = z.object({
    id: z.uuid(),
});

const NestedMapIdParam = z.object({
    mapId: z.uuid(),
});

const MapVersionQuery = z.object({
    version: z.coerce.number().int().min(1).optional(),
});

const MapIdValidationBody = z
    .object({
        mapId: z.string().refine(isValidUuid, {
            message: 'Invalid format for map ID.',
        }),
    })
    .strict();
const ValidateMapConfigBody = z
    .object({
        mapId: z.uuid(),
        mapConfig: z.object({
            obstacles: z.array(z.any()).optional(),
            waypoints: z.array(z.any()).optional(),
        }),
    })
    .strict();

const ValidateDimensionsBody = z
    .object({
        width: z.number().int().min(1),
        height: z.number().int().min(1),
    })
    .strict();
/* eslint-enable sort-keys */

export {
    CreateMapBody,
    UpdateMapBody,
    MapIdParam,
    MapIdValidationBody,
    ValidateMapConfigBody,
    ValidateDimensionsBody,
    MapVersionQuery,
    NestedMapIdParam,
};

import { z } from 'zod';
import { isValidUuid } from '../utils/uuid-validator.js';

/* eslint-disable sort-keys */
const CreateUpdateMapBody = z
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

const MapIdParam = z.object({
    id: z.coerce.number().int().positive(),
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
        mapId: z.string().uuid(),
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
    CreateUpdateMapBody,
    MapIdParam,
    MapIdValidationBody,
    ValidateMapConfigBody,
    ValidateDimensionsBody,
};

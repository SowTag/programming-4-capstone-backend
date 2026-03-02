import { z } from 'zod';

// Validation schemas for serialization endpoints
export const SerializeObstaclesBody = z
    .object({
        height: z.number().int().positive(),
        obstacles: z.array(
            z.object({
                x: z.number().int(),
                y: z.number().int(),
            }),
        ),
        width: z.number().int().positive(),
    })
    .strict();

export const DeserializeObstaclesBody = z
    .object({
        data: z.string().nonempty(),
        height: z.number().int().positive(),
        width: z.number().int().positive(),
    })
    .strict();

export const SerializePathBody = z
    .object({
        path: z.array(
            z.object({
                x: z.number().int(),
                y: z.number().int(),
            }),
        ),
    })
    .strict();

export const DeserializePathBody = z
    .object({
        data: z.string().nonempty(),
        start: z.object({
            x: z.number().int(),
            y: z.number().int(),
        }),
    })
    .strict();

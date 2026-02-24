import { z } from 'zod';

/* eslint-disable sort-keys */
const PointSchema = z.object({
    x: z.number().int(),
    y: z.number().int(),
});

const ValidatePointsBody = z
    .object({
        map_id: z.number().int().positive(),
        start_point: PointSchema,
        destination_point: PointSchema,
    })
    .strict();

const ValidateMapBody = z
    .object({
        map_id: z.number().int().positive(),
    })
    .strict();

const FindPathBody = z
    .object({
        start_point: PointSchema,
        destination_point: PointSchema,
        map_data: z.object({
            width: z.number().int().positive(),
            height: z.number().int().positive(),
            obstacles: z.array(PointSchema).optional(),
        }),
    })
    .strict();

const TraverseBody = z
    .object({
        optimal_path: z.array(PointSchema),
        map_data: z.object({
            obstacles: z.array(PointSchema).optional(),
        }),
    })
    .strict();

const OptimizeBody = z
    .object({
        optimal_path: z.array(PointSchema),
        map_data: z.object({}),
        user_preferences: z.object({
            speed: z.number().positive().optional(),
        }),
    })
    .strict();

const ValidateStopsBody = z
    .object({
        optimized_path: z.array(PointSchema),
        stopping_points: z.array(PointSchema),
    })
    .strict();

const SaveRouteBody = z
    .object({
        optimized_path: z.array(PointSchema),
        map_id: z.number().int().positive(),
    })
    .strict();
const ValidatePathReachabilityBody = z
    .object({
        startPoint: PointSchema,
        endPoint: PointSchema,
        obstacles: z.array(PointSchema).optional(),
    })
    .strict();
/* eslint-enable sort-keys */

export {
    FindPathBody,
    OptimizeBody,
    SaveRouteBody,
    TraverseBody,
    ValidateMapBody,
    ValidatePathReachabilityBody,
    ValidatePointsBody,
    ValidateStopsBody,
};

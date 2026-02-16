import { z } from 'zod';

const CreateUpdateObstacleBody = z
    .object({
        mapId: z.number().int().positive(),
        position: z.object({
            x: z.number().min(0),
            y: z.number().min(0),
        }),
        size: z.number().min(1),
    })
    .strict();

const ObstacleIdParam = z.object({
    id: z.coerce.number().int().positive(),
});

const ListObstaclesQuery = z.object({
    mapId: z.coerce.number().int().positive().optional(),
});

export { CreateUpdateObstacleBody, ObstacleIdParam, ListObstaclesQuery };

import { z } from 'zod';

/* eslint-disable sort-keys */
const CreateRouteBody = z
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

const RouteIdParam = z.object({
    id: z.coerce.number().int().positive(),
});

const ListRoutesQuery = z.object({
    mapId: z.coerce.number().int().positive().optional(),
});
/* eslint-enable sort-keys */

export { CreateRouteBody, RouteIdParam, ListRoutesQuery };

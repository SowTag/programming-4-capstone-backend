import { z } from 'zod';

/* eslint-disable sort-keys */
const CreateRouteBody = z
    .object({
        start: z.object({
            x: z.number().int().min(0),
            y: z.number().int().min(0),
        }),
        end: z.object({
            x: z.number().int().min(0),
            y: z.number().int().min(0),
        }),
        waypoints: z
            .array(
                z.object({
                    x: z.number().int().min(0),
                    y: z.number().int().min(0),
                }),
            )
            .optional(),
    })
    .strict();

const RouteIdParam = z.object({
    routeId: z.uuid(),
});

/* eslint-enable sort-keys */

export { CreateRouteBody, RouteIdParam };

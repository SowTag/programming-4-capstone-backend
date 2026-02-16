import { z } from 'zod';

/* eslint-disable sort-keys */
const CreateUpdateWaypointBody = z
    .object({
        mapId: z.number().int().positive(),
        position: z.object({
            x: z.number().min(0),
            y: z.number().min(0),
        }),
        name: z.string().nonempty(),
    })
    .strict();

const WaypointIdParam = z.object({
    id: z.coerce.number().int().positive(),
});

const ListWaypointsQuery = z.object({
    mapId: z.coerce.number().int().positive().optional(),
});
/* eslint-enable sort-keys */

export { CreateUpdateWaypointBody, WaypointIdParam, ListWaypointsQuery };

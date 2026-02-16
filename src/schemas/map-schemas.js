import { z } from 'zod';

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
/* eslint-enable sort-keys */

export { CreateUpdateMapBody, MapIdParam };

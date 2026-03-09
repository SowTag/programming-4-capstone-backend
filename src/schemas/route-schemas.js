import { z } from 'zod';
import { ENGINES } from '../worker/pathfinding-engines.js';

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
        algorithm: z.string(),
        distanceMetric: z.string(),
        engine: z.string(),
    })
    .strict()
    .superRefine((data, ctx) => {
        const { engine, algorithm, distanceMetric } = data;

        const selectedEngine = ENGINES[engine];
        if (!selectedEngine) {
            ctx.addIssue({
                code: 'invalid_value',
                message: `Invalid engine: ${engine}`,
                path: ['engine'],
                values: [engine],
            });
            return;
        }

        const selectedAlgo = selectedEngine[algorithm];
        if (!selectedAlgo) {
            ctx.addIssue({
                code: 'invalid_value',
                message: `Algorithm "${algorithm}" is not supported by engine "${engine}"`,
                path: ['algorithm'],
                values: [algorithm],
            });
            return;
        }

        if (!selectedAlgo[distanceMetric]) {
            ctx.addIssue({
                code: 'invalid_value',
                message: `Metric "${distanceMetric}" is not supported for ${engine}/${algorithm}`,
                path: ['distanceMetric'],
                values: [distanceMetric],
            });
        }
    });

const RouteIdParam = z.object({
    routeId: z.uuid(),
});

/* eslint-enable sort-keys */

export { CreateRouteBody, RouteIdParam };

import express from 'express';
import { getStats } from '../service/tracking-service.js';
import { withTracking } from '../middleware/tracking-middleware.js';
import { ENGINES } from '../worker/pathfinding-engines.js';
import * as routeService from '../service/route-service.js';
import * as Result from '../utils/result.js';

const router = express.Router();

router.get(
    '/algorithms',
    withTracking((req, res) => {
        const engines = Object.fromEntries(
            Object.entries(ENGINES).map(([engine, algos]) => [
                engine,
                Object.fromEntries(
                    Object.entries(algos).map(([algo, metrics]) => [
                        algo,
                        Object.keys(metrics),
                    ]),
                ),
            ]),
        );

        return res.json(engines);
    }),
);

router.get(
    '/stats',
    withTracking((req, res) => {
        const stats = getStats();
        return res.json(stats);
    }),
);

router.get(
    '/pathfinding-jobs',
    withTracking((req, res) => {
        const result = routeService.getJobs();
        Result.mapToResponse(result, res);
    }),
);

export default router;

import express from 'express';
import { getStats } from '../service/tracking-service.js';
import { withTracking } from '../middleware/tracking-middleware.js';
import { ENGINES } from '../worker/pathfinding-engines.js';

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

export default router;

import express from 'express';

const router = express.Router();

import { getStats } from '../service/tracking-service.js';
import { withTracking } from '../middleware/tracking-middleware.js';

// TODO: Make this work calling the pathfinding service itself
router.get(
    '/algorithms',
    withTracking((req, res) => {
        return res.json({
            distanceMode: ['taxicab'],
            executionEngine: ['node'],
            pathfinding: ['a_star'],
        });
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

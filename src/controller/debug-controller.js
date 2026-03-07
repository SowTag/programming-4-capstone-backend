import * as Result from '../utils/result.js';
import express from 'express';
import debugService from '../service/debug-service.js';
import { withTracking } from '../middleware/tracking-middleware.js';

/** @type {import('express').Router} */
const router = express.Router();

router.post('/schedule-job', async (req, res, next) => {
    try {
        const { ms } = req.body;

        if (!ms) {
            res.status(400).json({ error: { message: 'must contain ms' } });
            return;
        }

        const result = await debugService.scheduleJob({ ms: parseInt(ms, 10) });
        Result.mapToResponse(result, res);
    } catch (err) {
        next(err);
    }
});
router.get('/jobs', async (req, res, next) => {
    try {
        const result = debugService.getJobs();
        Result.mapToResponse(result, res);
    } catch (err) {
        next(err);
    }
});

router.get(
    '/code',
    withTracking(async (req, res) => {
        const httpCodeRequested = parseInt(String(req.query.code), 10);

        if (isNaN(httpCodeRequested)) {
            res.status(400).json({
                error: { message: 'must contain a valid numeric code' },
            });
            return;
        }

        res.status(httpCodeRequested).send();
    }),
);

export default router;

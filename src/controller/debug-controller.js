import * as Result from '../utils/result.js';
import express from 'express';
import debugService from '../service/debug-service.js';

const router = express.Router();

router.post('/schedule-job', async (req, res, next) => {
    try {
        const { ms } = req.body;

        if (!ms) {
            return res.status(400).json({ error: { message: "must contain ms" } });
        }

        const result = await debugService.scheduleJob({ ms: parseInt(ms, 10) });
        return Result.mapToResponse(result, res);
    } catch (err) {
        next(err);
    }
});
router.get('/jobs', async (req, res, next) => {
    try {
        const result = await debugService.getJobs();
        return Result.mapToResponse(result, res);
    } catch (err) {
        next(err);
    }
});

export default router;

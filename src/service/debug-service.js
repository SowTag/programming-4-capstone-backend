import { createWorkerPool, submitJob, getPendingJobs, getActiveJobs, getPoolStats } from './worker-pool.js';
import * as Result from '../utils/result.js';
import url from 'node:url';
import path from 'node:path';
import debugLib from 'debug';
import { randomUUID } from 'node:crypto';
import timers from 'node:timers/promises';

const debug = debugLib('app:debug-service');
const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const workerPath = path.join(__dirname, '../worker/pathfinding-worker.js');

const poolOptions = { size: 2, workerPath };
const pool = createWorkerPool(poolOptions);

async function scheduleJob({ ms }) {
    debug(`scheduleJob called with ms=${ms}`);

    const jobId = randomUUID();
    const scheduledTimestamp = Date.now();
    const job = { id: jobId, ms, scheduledTimestamp };

    pool.events.once(`job_done_${jobId}`, (result) => {
        debug(`Job ${jobId} complete. Saving result to db: ${result}`);
    });

    submitJob(pool, job);

    const jobDonePromise = new Promise(resolve => {
        pool.events.once(`job_done_${jobId}`, (result) => {
            resolve(Result.ok({ success: true, ms, message: result }));
        });
    });

    const timeoutPromise = timers.setTimeout(3000).then(() => {
        return Result.ok({ success: true, ms, message: "Job is running in background" }, 202);
    });

    return Promise.race([jobDonePromise, timeoutPromise]);
}

function getJobs() {
    const pending = [...getPendingJobs(pool)].sort((a, b) => a.scheduledTimestamp - b.scheduledTimestamp);
    const active = [...getActiveJobs(pool)].sort((a, b) => a.scheduledTimestamp - b.scheduledTimestamp);

    return Result.ok({
        stats: getPoolStats(pool),
        pending,
        active
    });
}

export default { scheduleJob, getJobs };

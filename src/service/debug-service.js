import {
    createWorkerPool,
    getActiveJobs,
    getPendingJobs,
    getPoolStats,
    submitJob,
} from './worker-pool.js';
import * as Result from '../utils/result.js';
import url from 'node:url';
import path from 'node:path';
import debugLib from 'debug';
import { randomUUID } from 'node:crypto';
import timers from 'node:timers/promises';

const debug = debugLib('app:debug-service');
const dirname = path.dirname(url.fileURLToPath(import.meta.url));
const workerPath = path.join(dirname, '../worker/pathfinding-worker.js');

const poolOptions = { size: 2, workerPath };
const pool = createWorkerPool(poolOptions);

async function scheduleJob({ ms }) {
    debug(`scheduleJob called with ms=${ms}`);

    const jobId = randomUUID();
    const scheduledTimestamp = Date.now();
    const job = { id: jobId, ms, scheduledTimestamp };

    pool.events.once(`job_done_${jobId}`, result => {
        debug(`Job ${jobId} complete. Saving result to db: ${result}`);
    });

    submitJob(pool, job);

    const ac = new AbortController();
    const jobDonePromise = new Promise(resolve => {
        pool.events.once(`job_done_${jobId}`, result => {
            ac.abort();
            resolve(Result.ok({ message: result, ms, success: true }));
        });
    });

    const timeoutPromise = timers
        .setTimeout(3000, null, { signal: ac.signal })
        .then(() => {
            return Result.ok(
                { message: 'Job is running in background', ms, success: true },
                202,
            );
        })
        .catch(err => {
            // Never resolve
            if (err.name === 'AbortError') {
                return new Promise(() => {
                    /* Do nothing */
                });
            }
            throw err;
        });

    return Promise.race([jobDonePromise, timeoutPromise]);
}

function getJobs() {
    const pending = [...getPendingJobs(pool)].sort(
        (a, b) => a.scheduledTimestamp - b.scheduledTimestamp,
    );
    const active = [...getActiveJobs(pool)].sort(
        (a, b) => a.scheduledTimestamp - b.scheduledTimestamp,
    );

    return Result.ok({
        active,
        pending,
        stats: getPoolStats(pool),
    });
}

async function shutdown() {
    await pool.terminate();
}

export default { getJobs, scheduleJob, shutdown };
export { getJobs, scheduleJob, shutdown };

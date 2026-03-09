import { EventEmitter } from 'node:events';
import { Worker } from 'node:worker_threads';
import debugLib from 'debug';

const debug = debugLib('app:worker-pool');

export function createWorkerPool(poolOptions) {
    debug('creating worker pool with size %d', poolOptions.size);
    const pool = {
        ...poolOptions,
        activeJobs: [],
        events: new EventEmitter(),
        freeWorkers: [],
        jobs: [],
        workers: [],
    };

    pool.events.on('job_submitted', () => processJobs(pool));
    pool.events.on('worker_idle', worker => {
        pool.freeWorkers.push(worker);
        processJobs(pool);
    });

    for (let i = 0; i < poolOptions.size; i++) {
        const worker = createWorker(i, poolOptions.workerPath, pool);
        pool.workers.push(worker);
    }

    pool.terminate = async () => {
        debug('terminating worker pool');
        const workersToTerminate = pool.workers;
        pool.workers = [];
        pool.freeWorkers = [];
        await Promise.all(workersToTerminate.map(worker => worker.terminate()));
    };

    return pool;
}

export function submitJob(pool, job) {
    pool.jobs.push(job);
    pool.events.emit('job_submitted');
}

export function getPendingJobs(pool) {
    return pool.jobs;
}

export function getActiveJobs(pool) {
    return pool.activeJobs;
}

export function getPoolStats(pool) {
    return {
        activeJobsCount: pool.activeJobs.length,
        activeWorkers: pool.workers.length - pool.freeWorkers.length,
        freeWorkers: pool.freeWorkers.length,
        pendingJobsCount: pool.jobs.length,
        totalWorkers: pool.workers.length,
    };
}

function processJobs(pool) {
    while (pool.jobs.length > 0 && pool.freeWorkers.length > 0) {
        const job = pool.jobs.shift();
        const worker = pool.freeWorkers.shift();
        pool.activeJobs.push(job);

        const { transferList } = job;
        const jobToPost = { ...job };
        delete jobToPost.transferList;

        if (transferList) {
            worker.postMessage(jobToPost, transferList);
        } else {
            worker.postMessage(jobToPost);
        }
    }
}

function createWorker(id, workerPath, pool) {
    debug('creating worker %d', id);
    const workerDebug = debugLib(`app:worker:${id}`);
    const worker = new Worker(workerPath, {
        workerData: { id },
    });

    worker.on('online', () => {
        workerDebug('worker %d is online!', id);
    });

    worker.on('message', message => {
        workerDebug('worker %d received message: %o', id, message);
        if (message && message.type === 'done') {
            pool.activeJobs = pool.activeJobs.filter(
                jobItem => jobItem.id !== message.jobId,
            );
            pool.events.emit(`job_done_${message.jobId}`, message.result);
        } else if (message && message.type === 'idle') {
            pool.events.emit('worker_idle', worker);
        }
    });

    worker.on('error', error => {
        workerDebug('worker %d error: %o', id, error);
    });

    worker.on('exit', code => {
        workerDebug('worker %d exited with code: %d', id, code);
    });

    return worker;
}

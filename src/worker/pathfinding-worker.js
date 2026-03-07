import { parentPort, workerData } from 'node:worker_threads';
import debugLib from 'debug';
import timers from 'node:timers/promises';

const debug = debugLib(`app:pathfinding-worker:${workerData.id}`);

async function execute(job) {
    debug('Executing job:', job.id);
    if (job.request && job.request.obstacles) {
        debug(
            'Received obstacles bitfield of size:',
            job.request.obstacles.byteLength,
            'bytes',
        );
    }

    if (job && job.request) {
        const { algorithm, distanceMetric, engine } = job.request;
        if (algorithm && distanceMetric && engine) {
            // TODO validateConfig(algorithm, distanceMetric, engine);
        }
    }

    if (job && job.ms) {
        await timers.setTimeout(job.ms);
    } else {
        await timers.setTimeout(1000);
    }

    if (job && job.id) {
        parentPort?.postMessage({
            jobId: job.id,
            result: `route resolved successfully!`,
            type: 'done',
        });
    }
    parentPort?.postMessage({ type: 'idle' });
}

parentPort?.on('message', message => {
    debug('worker received message:', message);
    execute(message).catch(err => {
        debug('Error executing job:', err);
        if (message && message.id) {
            parentPort?.postMessage({
                error: err.message,
                jobId: message.id,
                type: 'done',
            });
        }
        parentPort?.postMessage({ type: 'idle' });
    });
});

parentPort?.postMessage({ type: 'idle' });

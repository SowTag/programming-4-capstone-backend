import { parentPort, workerData } from 'node:worker_threads';
import debugLib from 'debug';
import timers from 'node:timers/promises';

const debug = debugLib(`app:pathfinding-worker:${workerData.id}`);

async function execute(job) {
    debug('Executing job:', job);
    if (job && job.ms) {
        await timers.setTimeout(job.ms);
    } else {
        await timers.setTimeout(1000);
    }

    if (job && job.id) {
        parentPort?.postMessage({ type: 'done', jobId: job.id, result: `awaited for ${job.ms} ms successfully!` });
    }
    parentPort?.postMessage({ type: 'idle' });
}

parentPort?.on('message', (message) => {
    debug('worker received message:', message);
    execute(message).catch(err => {
        debug('Error executing job:', err);
        if (message && message.id) {
            parentPort?.postMessage({ type: 'done', jobId: message.id, error: err.message });
        }
        parentPort?.postMessage({ type: 'idle' });
    });
});

parentPort?.postMessage({ type: 'idle' });

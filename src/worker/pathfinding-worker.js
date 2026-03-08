import { parentPort, workerData } from 'node:worker_threads';
import debugLib from 'debug';
import { ENGINES } from './pathfinding-engines.js';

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

    let result = null;
    let error = null;

    if (job && job.request) {
        const { algorithm, distanceMetric, engine } = job.request;

        const runner = ENGINES[engine]?.[algorithm]?.[distanceMetric];

        if (runner) {
            try {
                // Ensure obstacles is a Uint8Array and not some base64 or whatever
                const obstaclesBuffer = job.request.obstacles;
                const obstacles = obstaclesBuffer
                    ? new Uint8Array(obstaclesBuffer)
                    : null;

                const pathfindingResult = runner({
                    ...job.request,
                    obstacles,
                });

                if (pathfindingResult.path) {
                    result = {
                        message: 'route resolved successfully!',
                        path: pathfindingResult.path,
                        stats: pathfindingResult.stats,
                    };
                } else {
                    error = 'no_path_found';
                    // We can still return stats even if no path was found w/ 0 nodes visited and such
                    result = {
                        stats: pathfindingResult.stats,
                    };
                }
            } catch (err) {
                debug('Error running pathfinding engine:', err);
                error = err.message;
            }
        } else {
            error = `Unsupported engine configuration: ${engine}/${algorithm}/${distanceMetric}`;
        }
    } else {
        error = 'Invalid job request';
    }

    if (job && job.id) {
        if (error && !result) {
            parentPort?.postMessage({
                error,
                jobId: job.id,
                type: 'done',
            });
        } else {
            parentPort?.postMessage({
                error,
                jobId: job.id,
                result,
                type: 'done',
            });
        }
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

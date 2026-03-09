import { parentPort, workerData } from 'node:worker_threads';
import debugLib from 'debug';
import { ENGINES } from './pathfinding-engines.js';

const debug = debugLib(`app:pathfinding-worker:${workerData.id}`);

function runPathfinding(jobRequest) {
    const { algorithm, distanceMetric, engine, waypoints = [] } = jobRequest;
    const runner = ENGINES[engine]?.[algorithm]?.[distanceMetric];

    if (!runner) {
        throw new Error(
            `Unsupported engine configuration: ${engine}/${algorithm}/${distanceMetric}`,
        );
    }

    const obstacles = jobRequest.obstacles
        ? new Uint8Array(jobRequest.obstacles)
        : null;

    const segments = [jobRequest.start, ...waypoints, jobRequest.end];

    const combinedPath = [];
    const totalStats = {
        nodesVisited: 0,
        pathLength: 0,
        timeTakenMs: 0,
        totalCost: 0,
    };

    for (let i = 0; i < segments.length - 1; i++) {
        const segmentResult = runner({
            ...jobRequest,
            end: segments[i + 1],
            obstacles,
            start: segments[i],
        });

        if (!segmentResult.path) {
            totalStats.nodesVisited += segmentResult.stats.nodesVisited;
            totalStats.timeTakenMs += segmentResult.stats.timeTakenMs;
            return { stats: totalStats, success: false };
        }

        const pathSegment =
            i === 0 ? segmentResult.path : segmentResult.path.slice(1);
        combinedPath.push(...pathSegment);

        totalStats.nodesVisited += segmentResult.stats.nodesVisited;
        totalStats.timeTakenMs += segmentResult.stats.timeTakenMs;
        totalStats.totalCost += segmentResult.stats.totalCost;
    }

    totalStats.pathLength = combinedPath.length;
    return {
        path: combinedPath,
        stats: totalStats,
        success: true,
    };
}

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
        try {
            const pathfindingResult = runPathfinding(job.request);
            if (pathfindingResult.success) {
                result = {
                    path: pathfindingResult.path,
                    stats: pathfindingResult.stats,
                };
            } else {
                error = 'no_path_found';
                result = { stats: pathfindingResult.stats };
            }
        } catch (err) {
            debug('Error running pathfinding engine:', err);
            error = err.message;
        }
    } else {
        error = 'Invalid job request';
    }

    if (job && job.id) {
        parentPort?.postMessage({
            error,
            jobId: job.id,
            result,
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

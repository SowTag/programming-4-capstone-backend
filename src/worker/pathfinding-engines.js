import debugLib from 'debug';

const debug = debugLib('app:pathfinding-engines');

// ENGINES[execution engine][algorithm][distance metric]
/** @type any */
export const ENGINES = Object.freeze({
    // nodejs: {
    //     astar: {
    //         euclidean: () => {},
    //         taxicab: () => {},
    //     },
    //     dijkstra: {
    //         euclidean: () => {},
    //     },
    // },
});

function printEngineCombinations(obj, depth = 0) {
    let count = 0;

    for (const [key, value] of Object.entries(obj)) {
        debug(`${'\t'.repeat(depth)} ${key}`);

        if (value && typeof value === 'object') {
            count += printEngineCombinations(value, depth + 1);
        } else {
            count++;
        }
    }

    return count;
}

debug('available engine combinations:');
const count = printEngineCombinations(ENGINES);
debug(count, 'combinations available');

/* eslint-disable sort-keys, id-length */

/** @import {Point} from '../types/point.d.ts' */

/**
 * Runs the A* pathfinding algorithm on a given map from a start and destination
 * points.
 * @param map the map to pathfind in
 * @param {Point} start the start point
 * @param {Point} dest the end point
 * @param obstacles an array of obstacle points
 * @returns {null|*[]} null if no path is found or an array of points (the path) otherwise
 */
const runAStar = (map, start, dest, obstacles) => {
    // TODO: Enhance the performance of this implementation.
    // Some possibilities:
    //  - Convert isWalkable into a lookup Set instead of running every time
    //  - Make openSet searches O(1) using another set instead of doing a linear search
    //  - Use an actual priority queue in the open set.

    const gridWidth = map.width;
    const gridHeight = map.height;

    /**
     * Checks and ensures a given point is walkable.
     * A walkable point is that which is within the map's bounds and not an obstacle.
     * @param x the x coordinate of the point to check
     * @param y the y coordinate of the point to check
     * @returns {boolean} whether the point is walkable
     */
    const isWalkable = (x, y) => {
        if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) {
            return false;
        }

        for (const obs of obstacles) {
            if (obs.x === x && obs.y === y) {
                return false;
            }
        }

        return true;
    };

    /**
     * Heuristic function. Given we're in a grid and the corners are considered to
     * still have a distance of 1 this is just taxicab distance. If in the future
     * this is changed so that the corners have a cost of sqrt(2) then this should
     * be updated to use the Pythagorean theorem.
     * @param a point A, normally the pathfinding start point
     * @param b point B, normally the point in the open set that's being checked
     * @returns {number}
     */
    const heuristic = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

    // Nodes that have been "discovered" but not yet fully explored
    const openSet = [];

    // Nodes that have been visited and processed (had their f-score calculated)
    // Used to prevent revising visited nodes
    const closedSet = new Set();

    // Stores which node led to the current one (maps current -> previous)
    const cameFrom = new Map();

    // The actual cost to get to a given node, meaning the distance traveled to reach it
    const gScore = new Map();

    // Equal to g + h where g is the g-score (distance traveled) and h is the heuristic
    const fScore = new Map();

    const startKey = `${start.x},${start.y}`;

    gScore.set(startKey, 0);
    fScore.set(startKey, heuristic(start, dest));
    openSet.push({ x: start.x, y: start.y, f: fScore.get(startKey) });

    while (openSet.length > 0) {
        // Grab elements from the open set which have the lowest f-score (f = g + h)
        // This behaves somewhat like a priority queue which would be ideal here
        openSet.sort((a, b) => a.f - b.f);
        const current = openSet.shift();
        const currentKey = `${current.x},${current.y}`;

        // A valid path was found, the node we're checking is the destination point.
        // Backtrack through the parent pointers in 'cameFrom' to reconstruct the shortest path.
        if (current.x === dest.x && current.y === dest.y) {
            const path = [];
            let curr = currentKey;
            while (cameFrom.has(curr)) {
                const [cx, cy] = curr.split(',').map(Number);
                path.push({ x: cx, y: cy });
                curr = cameFrom.get(curr);
            }
            const [sx, sy] = startKey.split(',').map(Number);
            path.push({ x: sx, y: sy });
            return path.reverse();
        }

        closedSet.add(currentKey);

        const neighbors = [
            { x: current.x + 1, y: current.y },
            { x: current.x - 1, y: current.y },
            { x: current.x, y: current.y + 1 },
            { x: current.x, y: current.y - 1 },
        ];

        for (const neighbor of neighbors) {
            const neighborKey = `${neighbor.x},${neighbor.y}`;
            if (closedSet.has(neighborKey)) {
                continue;
            }
            if (!isWalkable(neighbor.x, neighbor.y)) {
                continue;
            }

            const tentativeGScore = gScore.get(currentKey) + 1;

            // If this new path to the neighbor is shorter than any previous path found, record it.
            if (tentativeGScore < (gScore.get(neighborKey) ?? Infinity)) {
                cameFrom.set(neighborKey, currentKey);
                gScore.set(neighborKey, tentativeGScore);
                const f = tentativeGScore + heuristic(neighbor, dest);
                fScore.set(neighborKey, f);

                if (
                    !openSet.find(n => n.x === neighbor.x && n.y === neighbor.y)
                ) {
                    openSet.push({ x: neighbor.x, y: neighbor.y, f });
                }
            }
        }
    }

    return null;
};
/* eslint-enable sort-keys, id-length */

export { runAStar };

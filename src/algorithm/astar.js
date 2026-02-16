/* eslint-disable sort-keys, id-length */
const runAStar = (map, start, dest, obstacles) => {
    const gridWidth = map.width;
    const gridHeight = map.height;

    const isValid = (x, y) => {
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

    const heuristic = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

    const openSet = [];
    const closedSet = new Set();
    const cameFrom = new Map();

    const gScore = new Map();
    const fScore = new Map();

    const startKey = `${start.x},${start.y}`;

    gScore.set(startKey, 0);
    fScore.set(startKey, heuristic(start, dest));
    openSet.push({ x: start.x, y: start.y, f: fScore.get(startKey) });

    while (openSet.length > 0) {
        openSet.sort((a, b) => a.f - b.f);
        const current = openSet.shift();
        const currentKey = `${current.x},${current.y}`;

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
            if (!isValid(neighbor.x, neighbor.y)) {
                continue;
            }

            const tentativeGScore = gScore.get(currentKey) + 1;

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

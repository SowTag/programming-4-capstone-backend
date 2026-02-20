const validateMapConfigStructure = (config, currentKey = '') => {
    if (typeof config !== 'object' || config === null) {
        return false;
    }

    if (currentKey === 'mapConfig') {
        const hasObstacles = Array.isArray(config.obstacles);
        const hasWaypoints = Array.isArray(config.waypoints);
        return hasObstacles && hasWaypoints;
    }

    const keys = Object.keys(config);
    if (keys.length === 0) {
        return false;
    }

    return keys.some(key => {
        if (key === 'mapConfig') {
            return validateMapConfigStructure(config[key], key);
        }
        if (typeof config[key] === 'object' && config[key] !== null) {
            return validateMapConfigStructure(config[key], key);
        }
        return false;
    });
};

const hasPathRecursive = (start, end, mapConfig, visited = new Set()) => {
    const { width = 1000, height = 1000, obstacles = [] } = mapConfig || {};
    const isObstacle = (x, y) =>
        obstacles.some(obs => obs.x === x && obs.y === y);
    const isOutOfBounds = (x, y) => x < 0 || x >= width || y < 0 || y >= height;

    const key = `${start.x},${start.y}`;

    if (start.x === end.x && start.y === end.y) {
        return true;
    }

    if (
        isOutOfBounds(start.x, start.y) ||
        isObstacle(start.x, start.y) ||
        visited.has(key)
    ) {
        return false;
    }

    visited.add(key);

    const neighbors = [
        { x: start.x + 1, y: start.y },
        { x: start.x - 1, y: start.y },
        { x: start.x, y: start.y + 1 },
        { x: start.x, y: start.y - 1 },
    ];

    return neighbors.some(neighbor =>
        hasPathRecursive(neighbor, end, mapConfig, visited),
    );
};

const hasCyclicDependencies = connections => {
    const adjacencyList = connections.reduce((acc, connection) => {
        const { source, target } = connection;
        if (!acc[source]) {
            acc[source] = [];
        }
        acc[source].push(target);
        return acc;
    }, {});

    const visited = new Set();
    const recursionStack = new Set();

    const dfs = node => {
        if (recursionStack.has(node)) {
            return true;
        }
        if (visited.has(node)) {
            return false;
        }

        visited.add(node);
        recursionStack.add(node);

        const neighbors = adjacencyList[node] || [];
        const hasCycle = neighbors.some(neighbor => dfs(neighbor));

        recursionStack.delete(node);
        return hasCycle;
    };

    const nodes = Object.keys(adjacencyList);
    return nodes.some(node => dfs(node));
};

function* findPathGenerator(start, end, mapConfig) {
    const { width = 1000, height = 1000, obstacles = [] } = mapConfig || {};
    const isObstacle = (x, y) =>
        obstacles.some(obs => obs.x === x && obs.y === y);
    const isOutOfBounds = (x, y) => x < 0 || x >= width || y < 0 || y >= height;

    const visited = new Set();
    const queue = [{ current: start, path: [start] }];

    while (queue.length > 0) {
        const { path, current } = queue.shift();
        const key = `${current.x},${current.y}`;

        if (current.x === end.x && current.y === end.y) {
            yield path;
            continue;
        }

        if (visited.has(key)) {
            continue;
        }
        visited.add(key);

        const neighbors = [
            { x: current.x + 1, y: current.y },
            { x: current.x - 1, y: current.y },
            { x: current.x, y: current.y + 1 },
            { x: current.x, y: current.y - 1 },
        ];

        for (const neighbor of neighbors) {
            if (
                !isOutOfBounds(neighbor.x, neighbor.y) &&
                !isObstacle(neighbor.x, neighbor.y) &&
                !visited.has(`${neighbor.x},${neighbor.y}`)
            ) {
                queue.push({ current: neighbor, path: [...path, neighbor] });
            }
        }
    }
}

export {
    validateMapConfigStructure,
    hasPathRecursive,
    hasCyclicDependencies,
    findPathGenerator,
};

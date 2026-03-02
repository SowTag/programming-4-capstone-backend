/**
 * Serializes an array of obstacles into a binpacked Uint8Array
 * @param {number} width the width of the grid
 * @param {number} height the height of the grid
 * @param {{ x: number, y: number }[]} obstacles the array of obstacles to serialize
 * @returns {Uint8Array<ArrayBuffer>}
 */
export function serializeObstacles({ width, height, obstacles }) {
    const length = Math.ceil((width * height) / 8);

    const arr = new Uint8Array(length);

    obstacles.forEach(obstacle => {
        const bitIndex = obstacle.y * width + obstacle.x;
        const index = (bitIndex / 8) | 0;

        arr[index] |= 1 << (bitIndex % 8);
    });

    return arr;
}

/**
 * Deserializes a binpacked Uint8Array back into an array of obstacles
 * @param {number} width the width of the grid
 * @param {number} height the height of the grid
 * @param {Uint8Array} buffer the bit-packed buffer to deserialize
 * @returns {{ x: number, y: number }[]}
 */
export function deserializeObstacles({ width, height, buffer }) {
    const obstacles = [];

    for (let bitIndex = 0; bitIndex < width * height; bitIndex++) {
        const index = (bitIndex / 8) | 0;
        const bit = bitIndex % 8;

        if ((buffer[index] & (1 << bit)) !== 0) {
            obstacles.push({
                x: bitIndex % width,
                y: (bitIndex / width) | 0,
            });
        }
    }

    return obstacles;
}

/**
 * Serializes the delta between two points into a binpacked nibble.
 * * The most significant two bits signify movement on the horizontal axis,
 *   that is 0b1000 = left and 0b0100 = right
 * * The least significant two bits signify movement on the vertical axis,
 *   that is 0b0001 = up and 0b0010 = down
 */
export function encodeStep({ from, to }) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;

    if (!(dx === -1 || dx === 1) && !(dy === -1 || dy === 1)) {
        throw new Error(
            'illegal argument: points within a path should have a Chebyshev distance of exactly 1',
        );
    }

    let horizontal = 0;
    if (dx === -1) {
        horizontal = 0b10;
    }

    if (dx === 1) {
        horizontal = 0b01;
    }

    let vertical = 0;
    if (dy === -1) {
        vertical = 0b01;
    }

    if (dy === 1) {
        vertical = 0b10;
    }

    return (horizontal << 2) | vertical;
}

/**
 * Serializes a path where every point is in a
 * {@link https://en.wikipedia.org/wiki/Moore_neighborhood Moore neighborhood}
 * and distinct of each other into a binpacked Uint8 array.
 * @param {{x: number, y: number}[]} path the path to serialize
 * @see https://en.wikipedia.org/wiki/Moore_neighborhood
 */
export function serializePath({ path }) {
    if (path.length <= 1) {
        return new Uint8Array(0);
    }

    const steps = [];
    for (let i = 0; i < path.length - 1; i++) {
        steps.push(encodeStep({ from: path[i], to: path[i + 1] }));
    }

    // We need to pad with a 0000 nibble at the end
    steps.push(0);

    const length = Math.ceil(steps.length / 2);
    const buffer = new Uint8Array(length);

    for (let i = 0; i < length; i++) {
        const high = steps[i * 2];
        const low = i * 2 + 1 < steps.length ? steps[i * 2 + 1] : 0;
        buffer[i] = (high << 4) | low;
    }

    return buffer;
}

/**
 * Deserializes a binpacked Uint8Array back into a path
 * @param {{x: number, y: number}} start the starting point of the path
 * @param {Uint8Array} buffer the bit-packed buffer to deserialize
 * @returns {{x: number, y: number}[]}
 */
export function deserializePath({ start, buffer }) {
    const path = [start];
    let current = { ...start };

    for (let i = 0; i < buffer.length; i++) {
        const byte = buffer[i];
        const high = (byte >> 4) & 0b1111;
        const low = byte & 0b1111;

        const steps = [high, low];

        for (const step of steps) {
            if (step === 0) {
                return path;
            }

            const horizontal = (step >> 2) & 0b11;
            const vertical = step & 0b11;

            let dx = 0;
            if (horizontal === 0b10) {
                dx = -1;
            }
            if (horizontal === 0b01) {
                dx = 1;
            }

            let dy = 0;
            if (vertical === 0b01) {
                dy = -1;
            }
            if (vertical === 0b10) {
                dy = 1;
            }

            current = { x: current.x + dx, y: current.y + dy };
            path.push(current);
        }
    }

    return path;
}

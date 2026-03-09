import { describe, expect, it } from '@jest/globals';
import {
    deserializeObstacles,
    deserializePath,
    encodeStep,
    serializeObstacles,
    serializePath,
} from '../../../src/utils/pathfinding-serialization-utils.js';

describe('obstacle serialization tests', () => {
    it('should serialize no obstacles as an all-zeroes Uint8Array', () => {
        const serialized = serializeObstacles({
            height: 10,
            obstacles: [],
            width: 10,
        });

        serialized.forEach(x => expect(x).toBe(0));
    });

    it('should return a Uint8Array with a length of ceil((width * height) / 8)', () => {
        const serialized = serializeObstacles({
            height: 10,
            obstacles: [],
            width: 10,
        });

        expect(serialized.length).toBe(Math.ceil((10 * 10) / 8));
    });

    it('should properly map the 0th index and LSB to x = y = 0', () => {
        const serialized = serializeObstacles({
            height: 10,
            obstacles: [{ x: 0, y: 0 }],
            width: 10,
        });

        serialized.forEach((x, index) => {
            expect(x).toBe(index === 0 ? 1 : 0);
        });
    });

    it('should properly map the last index and MSB to x = y', () => {
        const serialized = serializeObstacles({
            height: 8,
            obstacles: [{ x: 7, y: 7 }],
            width: 8,
        });

        serialized.forEach((x, index) => {
            expect(x).toBe(index === 7 ? 1 << 7 : 0);
        });
    });
});

describe('obstacle deserialization tests', () => {
    it('should deserialize an empty buffer to an empty array', () => {
        const width = 10;
        const height = 10;
        const buffer = new Uint8Array(Math.ceil((width * height) / 8));

        const obstacles = deserializeObstacles({ buffer, height, width });
        expect(obstacles).toEqual([]);
    });

    it('should deserialize a buffer with a single bit set', () => {
        const width = 8;
        const height = 8;
        const buffer = new Uint8Array(8);
        // Obstacle at x = 0 / y = 0
        buffer[0] = 1;

        const obstacles = deserializeObstacles({ buffer, height, width });
        expect(obstacles).toEqual([{ x: 0, y: 0 }]);
    });

    it('should deserialize a buffer with multiple bits set', () => {
        const width = 8;
        const height = 8;
        const buffer = new Uint8Array(8);
        // Obstacles at x = 0, y = 0 and x = 1, y = 0
        buffer[0] = 0b11;

        const obstacles = deserializeObstacles({ buffer, height, width });
        expect(obstacles).toEqual([
            { x: 0, y: 0 },
            { x: 1, y: 0 },
        ]);
    });
});

describe('obstacle serialization consistency tests', () => {
    it('should maintain consistency when mapping A -> B -> A', () => {
        const width = 10;
        const height = 10;
        const originalObstacles = [
            { x: 0, y: 0 },
            { x: 5, y: 5 },
            { x: 9, y: 9 },
        ];

        const serialized = serializeObstacles({
            height,
            obstacles: originalObstacles,
            width,
        });
        const deserialized = deserializeObstacles({
            buffer: serialized,
            height,
            width,
        });

        expect(deserialized).toEqual(originalObstacles);
    });

    it('should maintain consistency regardless of input order', () => {
        const width = 10;
        const height = 10;
        const originalObstacles = [
            { x: 9, y: 9 },
            { x: 0, y: 0 },
        ];

        // Expected output is sorted by position because of how deserialization works
        const expectedObstacles = [
            { x: 0, y: 0 },
            { x: 9, y: 9 },
        ];

        const serialized = serializeObstacles({
            height,
            obstacles: originalObstacles,
            width,
        });
        const deserialized = deserializeObstacles({
            buffer: serialized,
            height,
            width,
        });

        expect(deserialized).toEqual(expectedObstacles);
    });

    it('should maintain consistency when mapping B -> A -> B', () => {
        const width = 8;
        const height = 8;
        const originalBuffer = new Uint8Array(8);

        originalBuffer[0] = 0b10101010;
        originalBuffer[7] = 0b00000001;

        const deserialized = deserializeObstacles({
            buffer: originalBuffer,
            height,
            width,
        });
        const serialized = serializeObstacles({
            height,
            obstacles: deserialized,
            width,
        });

        expect(serialized).toEqual(originalBuffer);
    });
});

describe('path direction serialization tests', () => {
    const origin = { x: 0, y: 0 };

    it('should throw if given two points with a Chebyshev distance different to 1', () => {
        expect(() =>
            encodeStep({ from: origin, to: { x: 0, y: 0 } }),
        ).toThrow();

        expect(() =>
            encodeStep({ from: origin, to: { x: 0, y: 2 } }),
        ).toThrow();
    });

    it('should encode left movement as 0b1000', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: -1, y: 0 },
        });
        expect(serialized).toBe(0b1000);
    });

    it('should encode right movement as 0b0100', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: 1, y: 0 },
        });
        expect(serialized).toBe(0b0100);
    });

    it('should encode down movement as 0b0010', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: 0, y: 1 },
        });
        expect(serialized).toBe(0b0010);
    });

    it('should encode up movement as 0b0001', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: 0, y: -1 },
        });
        expect(serialized).toBe(0b0001);
    });

    it('should encode up-left movement as 0b1001', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: -1, y: -1 },
        });
        expect(serialized).toBe(0b1001);
    });

    it('should encode up-right movement as 0b0101', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: 1, y: -1 },
        });
        expect(serialized).toBe(0b0101);
    });

    it('should encode down-left movement as 0b1010', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: -1, y: 1 },
        });
        expect(serialized).toBe(0b1010);
    });

    it('should encode down-right movement as 0b0110', () => {
        const serialized = encodeStep({
            from: origin,
            to: { x: 1, y: 1 },
        });
        expect(serialized).toBe(0b0110);
    });
});

describe('path serialization tests', () => {
    it('should serialize a path with a single point as an empty buffer', () => {
        const path = [{ x: 0, y: 0 }];
        const serialized = serializePath({ path });
        expect(serialized.length).toBe(0);
    });

    it('should serialize a path with two points as a single byte', () => {
        const path = [
            { x: 0, y: 0 },
            { x: 1, y: 0 },
        ];
        const serialized = serializePath({ path });
        expect(serialized.length).toBe(1);
        // 0b0100 (right) << 4 | 0b0000 (stop)
        expect(serialized[0]).toBe(0b01000000);
    });

    it('should serialize a path with three points as two bytes', () => {
        const path = [
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 2, y: 0 },
        ];
        const serialized = serializePath({ path });
        expect(serialized.length).toBe(2);
        // 0b0100 (right) << 4 | 0b0100 (right)
        expect(serialized[0]).toBe(0b01000100);
        // 0b0000 (stop) << 4 | 0b0000 (padding)
        expect(serialized[1]).toBe(0);
    });

    it('should serialize a path with four points as two bytes', () => {
        const path = [
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 2, y: 0 },
            { x: 3, y: 0 },
        ];
        const serialized = serializePath({ path });
        expect(serialized.length).toBe(2);
        // 0b0100 (right) << 4 | 0b0100 (right)
        expect(serialized[0]).toBe(0b01000100);
        // 0b0100 (right) << 4 | 0b0000 (stop)
        expect(serialized[1]).toBe(0b01000000);
    });
});

describe('path deserialization tests', () => {
    it('should deserialize an empty buffer as a single point', () => {
        const start = { x: 0, y: 0 };
        const buffer = new Uint8Array(0);
        const path = deserializePath({ buffer, start });
        expect(path).toEqual([start]);
    });

    it('should deserialize a single byte buffer as two points', () => {
        const start = { x: 0, y: 0 };
        const buffer = new Uint8Array(1);
        // 0b0100 (right) << 4 | 0b0000 (stop)
        buffer[0] = 0b01000000;
        const path = deserializePath({ buffer, start });
        expect(path).toEqual([
            { x: 0, y: 0 },
            { x: 1, y: 0 },
        ]);
    });

    it('should deserialize a two byte buffer as three points', () => {
        const start = { x: 0, y: 0 };
        const buffer = new Uint8Array(2);
        // 0b0100 (right) << 4 | 0b0100 (right)
        buffer[0] = 0b01000100;
        // 0b0000 (stop)
        buffer[1] = 0;
        const path = deserializePath({ buffer, start });
        expect(path).toEqual([
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 2, y: 0 },
        ]);
    });

    it('should deserialize a two byte buffer as four points', () => {
        const start = { x: 0, y: 0 };
        const buffer = new Uint8Array(2);
        // 0b0100 (right) << 4 | 0b0100 (right)
        buffer[0] = 0b01000100;
        // 0b0100 (right) << 4 | 0b0000 (stop)
        buffer[1] = 0b01000000;
        const path = deserializePath({ buffer, start });
        expect(path).toEqual([
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 2, y: 0 },
            { x: 3, y: 0 },
        ]);
    });
});

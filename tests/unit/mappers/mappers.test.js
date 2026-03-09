import { describe, expect, it } from '@jest/globals';
import { toMapDto, toPlain } from '../../../src/mappers/map-mapper.js';
import { toObstacleDto } from '../../../src/mappers/obstacle-mapper.js';
import { toUserDto } from '../../../src/mappers/user-mapper.js';
import { toWaypointDto } from '../../../src/mappers/waypoint-mapper.js';
import { toRouteDto } from '../../../src/mappers/route-mapper.js';

/* eslint-disable sort-keys */

describe('DTO Mappers', () => {
    describe('toPlain', () => {
        it('should call get if available', () => {
            const entity = {
                get: () => ({ id: 1, name: 'Test' }),
            };
            expect(toPlain(entity)).toEqual({ id: 1, name: 'Test' });
        });

        it('should return entity as-is if no get method', () => {
            const entity = { id: 1, name: 'Test' };
            expect(toPlain(entity)).toEqual({ id: 1, name: 'Test' });
        });

        it('should handle null', () => {
            expect(toPlain(null)).toBeNull();
        });
    });

    describe('toMapDto', () => {
        it('should map entity with obstacles and waypoints', () => {
            const entity = {
                id: 1,
                name: 'Test Map',
                width: 10,
                height: 10,
                obstacles: [{ id: 1, x: 2, y: 3, size: 1 }],
                waypoints: [{ id: 1, x: 5, y: 6, name: 'Start' }],
                createdAt: '2026-01-01',
                updatedAt: '2026-01-02',
            };

            const dto = toMapDto(entity);

            expect(dto.id).toBe(1);
            expect(dto.dimensions).toEqual({ width: 10, height: 10 });
            expect(dto.obstacles).toHaveLength(1);
            expect(dto.waypoints).toHaveLength(1);
        });

        it('should return null for null entity', () => {
            expect(toMapDto(null)).toBeNull();
        });

        it('should handle missing obstacles and waypoints', () => {
            const entity = {
                id: 1,
                name: 'Empty',
                width: 5,
                height: 5,
                createdAt: '2026-01-01',
            };

            const dto = toMapDto(entity);
            expect(dto.obstacles).toEqual([]);
            expect(dto.waypoints).toEqual([]);
        });
    });

    describe('toObstacleDto', () => {
        it('should map obstacle entity', () => {
            const entity = {
                id: 1,
                map_id: 2,
                x: 3,
                y: 4,
                size: 1,
                createdAt: '2026-01-01',
                updatedAt: '2026-01-02',
            };

            const dto = toObstacleDto(entity);

            expect(dto.id).toBe(1);
            expect(dto.mapId).toBe(2);
            expect(dto.position).toEqual({ x: 3, y: 4 });
            expect(dto.size).toBe(1);
        });

        it('should return null for null entity', () => {
            expect(toObstacleDto(null)).toBeNull();
        });
    });

    describe('toUserDto', () => {
        it('should map user entity', () => {
            const entity = {
                id: 1,
                username: 'alice',
                email: 'alice@example.com',
                createdAt: '2026-01-01',
            };

            const dto = toUserDto(entity);

            expect(dto.id).toBe(1);
            expect(dto.username).toBe('alice');
            expect(dto.email).toBe('alice@example.com');
        });

        it('should return null for null entity', () => {
            expect(toUserDto(null)).toBeNull();
        });
    });

    describe('toWaypointDto', () => {
        it('should map waypoint entity', () => {
            const entity = {
                id: 1,
                map_id: 2,
                x: 5,
                y: 6,
                name: 'Point A',
                createdAt: '2026-01-01',
            };

            const dto = toWaypointDto(entity);

            expect(dto.id).toBe(1);
            expect(dto.mapId).toBe(2);
            expect(dto.position).toEqual({ x: 5, y: 6 });
            expect(dto.name).toBe('Point A');
        });

        it('should return null for null entity', () => {
            expect(toWaypointDto(null)).toBeNull();
        });
    });

    describe('toRouteDto', () => {
        it('should map route entity', () => {
            const entity = {
                id: 1,
                map_id: 2,
                startX: 0,
                startY: 0,
                endX: 10,
                endY: 10,
                distance: 20,
                createdAt: '2026-01-01',
            };

            const dto = toRouteDto(entity);

            expect(dto.id).toBe(1);
            expect(dto.mapId).toBe(2);
            expect(dto.start).toEqual({ x: 0, y: 0 });
            expect(dto.end).toEqual({ x: 10, y: 10 });
            expect(dto.distance).toBe(20);
        });

        it('should return null for null entity', () => {
            expect(toRouteDto(null)).toBeNull();
        });
    });
});

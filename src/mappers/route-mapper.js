import { toPlain } from './map-mapper.js';

/* eslint-disable sort-keys */
/**
 * Maps a Route entity to a DTO.
 * @param {any} entity
 * @param {boolean} verbose if true, includes full path array, start/end points, and detailed stats
 */
const toRouteDto = (entity, verbose = false) => {
    if (!entity) {
        return null;
    }

    const plain = toPlain(entity);

    const dto = {
        id: plain.id,
        mapId: plain.map_id || plain.mapId,
        algorithm: plain.algorithm,
        engine: plain.engine,
        distanceMetric: plain.distanceMetric,
        status: plain.status,
        version: plain.MapVersion?.version || plain.version,
        start: {
            x: plain.startX,
            y: plain.startY,
        },
        end: {
            x: plain.endX,
            y: plain.endY,
        },
        distance: plain.distance,
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt,
    };

    if (verbose) {
        if (plain.path) {
            dto.pathBitfield = Buffer.from(plain.path).toString('base64');
        }

        if (plain.Waypoints) {
            dto.path = plain.Waypoints.sort((a, b) => a.order - b.order).map(
                waypoint => ({
                    x: waypoint.x,
                    y: waypoint.y,
                }),
            );
        }

        if (plain.RouteStatistics) {
            const stats = { ...plain.RouteStatistics };
            delete stats.id;
            delete stats.routeId;
            delete stats.createdAt;
            delete stats.updatedAt;
            dto.stats = stats;
        }
    } else if (plain.RouteStatistics) {
        dto.stats = {
            pathLength: plain.RouteStatistics.pathLength,
            totalCost: plain.RouteStatistics.totalCost,
            pathfindingTime: plain.RouteStatistics.pathfindingTime,
        };
    }

    return dto;
};
/* eslint-enable sort-keys */

export { toRouteDto };

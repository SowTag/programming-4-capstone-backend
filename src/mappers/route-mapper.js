import { toPlain } from './map-mapper.js';

/* eslint-disable sort-keys */
const toRouteDto = entity => {
    if (!entity) {
        return null;
    }

    const plain = toPlain(entity);

    return {
        id: plain.id,
        mapId: plain.map_id,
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
};
/* eslint-enable sort-keys */

export { toRouteDto };

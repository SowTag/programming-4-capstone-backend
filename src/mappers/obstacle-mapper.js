import { toPlain } from './map-mapper.js';

/* eslint-disable sort-keys */
const toObstacleDto = entity => {
    if (!entity) {
        return null;
    }

    const plain = toPlain(entity);

    return {
        id: plain.id,
        mapId: plain.map_id,
        position: {
            x: plain.x,
            y: plain.y,
        },
        size: plain.size,
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt,
    };
};
/* eslint-enable sort-keys */

export { toObstacleDto };

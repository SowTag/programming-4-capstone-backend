import { toPlain } from './map-mapper.js';

/* eslint-disable sort-keys */
const toWaypointDto = entity => {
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
        name: plain.name,
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt,
    };
};
/* eslint-enable sort-keys */

export { toWaypointDto };

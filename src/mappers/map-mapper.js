const toPlain = entity => {
    if (!entity) {
        return entity;
    }
    if (entity.get) {
        return entity.get({ plain: true });
    }
    if (entity.toJSON) {
        return entity.toJSON();
    }
    return entity;
};

/* eslint-disable sort-keys */
const toMapDto = entity => {
    if (!entity) {
        return null;
    }

    const plain = toPlain(entity);

    return {
        id: plain.id,
        name: plain.name,
        dimensions: {
            width: plain.width,
            height: plain.height,
        },
        obstacles: (plain.obstacles || []).map(obs => ({
            id: obs.id,
            x: obs.x,
            y: obs.y,
            size: obs.size,
        })),
        waypoints: (plain.waypoints || []).map(wp => ({
            id: wp.id,
            x: wp.x,
            y: wp.y,
            name: wp.name,
        })),
        updatedAt: plain.updatedAt,
    };
};

const toMapListDto = entity => {
    if (!entity) {
        return null;
    }

    const plain = toPlain(entity);

    return {
        id: plain.id,
        name: plain.name,
        width: plain.width,
        height: plain.height,
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt,
    };
};
/* eslint-enable sort-keys */

export { toMapDto, toMapListDto, toPlain };

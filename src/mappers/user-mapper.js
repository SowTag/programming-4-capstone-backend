import { toPlain } from './map-mapper.js';

/* eslint-disable sort-keys */
const toUserDto = entity => {
    if (!entity) {
        return null;
    }

    const plain = toPlain(entity);

    return {
        id: plain.id,
        username: plain.username,
        email: plain.email,
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt,
    };
};
/* eslint-enable sort-keys */

export { toUserDto };

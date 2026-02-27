import * as Result from '../utils/result.js';
import { Map, MapVersion } from '../repository/main-repository.js';
import { toMapDto, toMapListDto } from '../mappers/map-mapper.js';

/* eslint-disable sort-keys */

const createMap = async (userId, createMapRequest) => {
    try {
        const map = await Map.create({
            name: createMapRequest.name,
            width: createMapRequest.width,
            height: createMapRequest.height,
            userId,
        });

        await MapVersion.create({
            mapId: map.id,
            version: 1,
            obstacles: Buffer.alloc(
                Math.ceil(
                    (createMapRequest.width * createMapRequest.height) / 8,
                ),
            ),
        });

        const created = await Map.findByPk(map.id, {
            include: [MapVersion],
        });

        return Result.ok(toMapDto(created), 201);
    } catch (_err) {
        return Result.fail(500, 'map_create_failed', 'Failed to create map');
    }
};

const listMaps = async userId => {
    try {
        const maps = await Map.findAll({
            where: { userId },
        });
        return Result.ok(maps.map(toMapListDto));
    } catch (_err) {
        return Result.fail(500, 'map_list_failed', 'Failed to list maps');
    }
};

const getMapById = async (id, userId, version) => {
    try {
        const includeOptions = {
            model: MapVersion,
        };

        if (version !== undefined) {
            includeOptions.where = { version };
        }

        const map = await Map.findOne({
            where: { id, userId },
            include: [includeOptions],
            order: [[MapVersion, 'version', 'DESC']],
        });

        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const dto = toMapDto(map);
        if (map.MapVersions && map.MapVersions.length > 0) {
            // eslint-disable-next-line prefer-destructuring
            const latestVersion = map.MapVersions[0];
            dto.version = latestVersion.version;
            dto.obstacles = latestVersion.obstacles
                ? latestVersion.obstacles.toString('base64')
                : null;
        }

        return Result.ok(dto);
    } catch (_err) {
        return Result.fail(500, 'map_fetch_failed', 'Failed to fetch map');
    }
};

const updateMap = async (id, userId, mapData) => {
    try {
        const existing = await Map.findOne({
            where: { id, userId },
        });

        if (!existing) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await existing.update({
            name: mapData.name,
        });

        const updated = await Map.findOne({
            where: { id, userId },
            include: [MapVersion],
            order: [[MapVersion, 'version', 'DESC']],
        });

        return Result.ok(toMapDto(updated));
    } catch (_err) {
        return Result.fail(500, 'map_update_failed', 'Failed to update map');
    }
};

const deleteMap = async (id, userId) => {
    try {
        const existing = await Map.findOne({
            where: { id, userId },
        });

        if (!existing) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        await existing.destroy();

        return Result.ok(null, 204);
    } catch (_err) {
        return Result.fail(500, 'map_delete_failed', 'Failed to delete map');
    }
};

const validateMapId = mapId => {
    return new Promise((resolve, reject) => {
        Map.findByPk(mapId)
            .then(existingMap => {
                if (existingMap) {
                    resolve('The map ID exists in the database.');
                } else {
                    reject(
                        new Error('The map ID does not exist in the database.'),
                    );
                }
            })
            .catch(() =>
                reject(new Error('The map ID does not exist in the database.')),
            );
    });
};
/* eslint-enable sort-keys */

export default {
    createMap,
    deleteMap,
    getMapById,
    listMaps,
    updateMap,
    validateMapId,
};

export { createMap, deleteMap, getMapById, listMaps, updateMap, validateMapId };

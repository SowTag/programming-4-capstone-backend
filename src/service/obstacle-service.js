import * as Result from '../utils/result.js';
import { Map, MapVersion } from '../repository/main-repository.js';

/* eslint-disable sort-keys */

const getObstacles = async (mapId, userId, version) => {
    try {
        const map = await Map.findOne({ where: { id: mapId, userId } });
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const query = { where: { mapId } };

        if (version) {
            query.where.version = version;
        } else {
            query.order = [['version', 'DESC']];
            query.limit = 1;
        }

        const versions = await MapVersion.findAll(query);

        if (versions.length === 0) {
            return Result.fail(
                404,
                'version_not_found',
                'Map version not found',
            );
        }

        const [mapVersion] = versions;

        return Result.ok({
            version: mapVersion.version,
            obstacles: mapVersion.obstacles
                ? mapVersion.obstacles.toString('base64')
                : null,
        });
    } catch (_err) {
        return Result.fail(
            500,
            'obstacles_fetch_failed',
            'Failed to fetch obstacles',
        );
    }
};

const updateObstacles = async (mapId, userId, obstaclesBase64) => {
    try {
        const map = await Map.findOne({ where: { id: mapId, userId } });
        if (!map) {
            return Result.fail(404, 'map_not_found', 'Map not found');
        }

        const buffer = Buffer.from(obstaclesBase64, 'base64');

        // Validate decoded buffer size matches expected dimensions
        const expectedBytes = Math.ceil((map.width * map.height) / 8);
        if (buffer.length !== expectedBytes) {
            return Result.fail(
                400,
                'invalid_obstacle_size',
                `Obstacle buffer has ${buffer.length} bytes but expected ${expectedBytes} bytes for a ${map.width}x${map.height} grid`,
            );
        }

        // Find latest version number
        const latest = await MapVersion.findOne({
            where: { mapId },
            order: [['version', 'DESC']],
        });

        const nextVersion = latest ? latest.version + 1 : 1;

        const created = await MapVersion.create({
            mapId,
            version: nextVersion,
            obstacles: buffer,
        });

        return Result.ok(
            {
                version: created.version,
                obstacles: created.obstacles.toString('base64'),
            },
            201,
        );
    } catch (_err) {
        return Result.fail(
            500,
            'obstacles_update_failed',
            'Failed to update obstacles',
        );
    }
};

/* eslint-enable sort-keys */

export default { getObstacles, updateObstacles };

export { getObstacles, updateObstacles };

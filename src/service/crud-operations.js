import * as Result from '../utils/result.js';
import debugLib from 'debug';

const debug = debugLib('app:crud-operations');

const makeReadable = (repository, toDto, entityName, includes = []) => ({
    getById: async id => {
        try {
            const options = includes.length > 0 ? { include: includes } : {};
            const entity = await repository.findByPk(id, options);
            if (!entity) {
                return Result.fail(
                    404,
                    `${entityName}_not_found`,
                    `${entityName} not found`,
                );
            }
            return Result.ok(toDto(entity));
        } catch (err) {
            debug(`Failed to fetch ${entityName}`, err.message);
            return Result.fail(
                500,
                `${entityName}_fetch_failed`,
                `Failed to fetch ${entityName}`,
            );
        }
    },
    listAll: async (where = {}, options = {}) => {
        try {
            const findOptions = { where, ...options };
            if (includes.length > 0 && !options.include) {
                findOptions.include = includes;
            }
            const entities = await repository.findAll(findOptions);
            return Result.ok(entities.map(toDto));
        } catch (err) {
            debug(`Failed to list ${entityName}s`, err.message);
            return Result.fail(
                500,
                `${entityName}_list_failed`,
                `Failed to list ${entityName}s`,
            );
        }
    },
});

const makeWritable = (repository, toDto, entityName, toDbRecord) => ({
    create: async (data, afterCreate) => {
        try {
            const record = toDbRecord(data);
            const entity = await repository.create(record);
            if (afterCreate) {
                return afterCreate(entity, data);
            }
            return Result.ok(toDto(entity), 201);
        } catch (err) {
            debug(`Failed to create ${entityName}`, err.message);
            return Result.fail(
                500,
                `${entityName}_create_failed`,
                `Failed to create ${entityName}`,
            );
        }
    },
    update: async (id, data, toUpdateRecord) => {
        try {
            const existing = await repository.findByPk(id);
            if (!existing) {
                return Result.fail(
                    404,
                    `${entityName}_not_found`,
                    `${entityName} not found`,
                );
            }
            const record = toUpdateRecord
                ? toUpdateRecord(data)
                : toDbRecord(data);
            await existing.update(record);
            return Result.ok(toDto(existing));
        } catch (err) {
            debug(`Failed to update ${entityName}`, err.message);
            return Result.fail(
                500,
                `${entityName}_update_failed`,
                `Failed to update ${entityName}`,
            );
        }
    },
});

const makeDeletable = (repository, entityName) => ({
    remove: async (id, beforeDelete) => {
        try {
            const existing = await repository.findByPk(id);
            if (!existing) {
                return Result.fail(
                    404,
                    `${entityName}_not_found`,
                    `${entityName} not found`,
                );
            }
            if (beforeDelete) {
                await beforeDelete(id);
            }
            await repository.destroy({ where: { id } });
            return Result.ok(null, 204);
        } catch (err) {
            debug(`Failed to delete ${entityName}`, err.message);
            return Result.fail(
                500,
                `${entityName}_delete_failed`,
                `Failed to delete ${entityName}`,
            );
        }
    },
});

const makeCrudService = ({
    repository,
    toDto,
    entityName,
    toDbRecord,
    includes = [],
}) => ({
    ...makeReadable(repository, toDto, entityName, includes),
    ...makeWritable(repository, toDto, entityName, toDbRecord),
    ...makeDeletable(repository, entityName),
});

export { makeReadable, makeWritable, makeDeletable, makeCrudService };

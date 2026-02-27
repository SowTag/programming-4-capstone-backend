import { jest } from '@jest/globals';

export const MapsRepository = {
    create: jest.fn(),
    destroy: jest.fn(),
    findByPk: jest.fn(),
    hasMany: jest.fn(),
    sync: jest.fn(),
    update: jest.fn(),
};

export const ObstaclesRepository = {
    bulkCreate: jest.fn(),
    destroy: jest.fn(),
    sync: jest.fn(),
};

export const WaypointsRepository = {
    destroy: jest.fn(),
    sync: jest.fn(),
};

export const RoutesRepository = {
    sync: jest.fn(),
};

export const UsersRepository = {
    create: jest.fn(),
    destroy: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    sync: jest.fn(),
    update: jest.fn(),
};

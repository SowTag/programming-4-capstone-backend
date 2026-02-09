import { jest } from '@jest/globals';

export const MapsRepository = {
    create: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    hasMany: jest.fn(),
    sync: jest.fn(),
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
    sync: jest.fn(),
};

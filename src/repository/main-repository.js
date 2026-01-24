import { DataTypes, Sequelize } from 'sequelize';
import debugLib from 'debug';

const debug = debugLib('app:main-repository');
const sequelize = new Sequelize('sqlite://pathfinder.db');

/* eslint-disable sort-keys, id-length */
export const MapsRepository = sequelize.define('maps', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: DataTypes.STRING,
    width: DataTypes.INTEGER,
    height: DataTypes.INTEGER,
});

export const ObstaclesRepository = sequelize.define('obstacles', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    x: DataTypes.INTEGER,
    y: DataTypes.INTEGER,
    size: DataTypes.INTEGER,
});

export const WaypointsRepository = sequelize.define('waypoints', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    x: DataTypes.INTEGER,
    y: DataTypes.INTEGER,
    name: DataTypes.STRING,
});

// TODO: This is bad and the lab (https://lms.jala.university/courses/602/assignments/11334) is wrong. We should NOT
// Store distance and there hasn't been a proper way to store the route info provided. Very bad!
export const RoutesRepository = sequelize.define('routes', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    startX: DataTypes.INTEGER,
    startY: DataTypes.INTEGER,
    endX: DataTypes.INTEGER,
    endY: DataTypes.INTEGER,
    distance: DataTypes.INTEGER,
});

export const UsersRepository = sequelize.define('users', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: DataTypes.STRING,
    age: DataTypes.INTEGER,
    email: DataTypes.STRING,
});

MapsRepository.hasMany(ObstaclesRepository, {
    foreignKey: 'map_id',
});

MapsRepository.hasMany(RoutesRepository, {
    foreignKey: 'map_id',
});

MapsRepository.hasMany(WaypointsRepository, {
    foreignKey: 'map_id',
});

debug('sync started');
await MapsRepository.sync();
await RoutesRepository.sync();
await ObstaclesRepository.sync();
await UsersRepository.sync();
await WaypointsRepository.sync();
debug('sync finished');

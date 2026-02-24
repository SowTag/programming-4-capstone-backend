import { DataTypes, Sequelize } from 'sequelize';
import debugLib from 'debug';

const debug = debugLib('app:main-repository');
const sequelize = new Sequelize('sqlite://pathfinder.db', { logging: false });

/* eslint-disable sort-keys */
const MapsRepository = sequelize.define('maps', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: DataTypes.STRING,
    width: DataTypes.INTEGER,
    height: DataTypes.INTEGER,
});

const ObstaclesRepository = sequelize.define('obstacles', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    x: DataTypes.INTEGER,
    y: DataTypes.INTEGER,
    size: DataTypes.INTEGER,
});

const WaypointsRepository = sequelize.define('waypoints', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    x: DataTypes.INTEGER,
    y: DataTypes.INTEGER,
    name: DataTypes.STRING,
});

const RoutesRepository = sequelize.define('routes', {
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
    path: DataTypes.JSON,
});

const UsersRepository = sequelize.define('users', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    username: DataTypes.STRING,
    email: DataTypes.STRING,
});
/* eslint-enable sort-keys */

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
await MapsRepository.sync({ alter: true });
await RoutesRepository.sync({ alter: true });
await ObstaclesRepository.sync({ alter: true });
await UsersRepository.sync({ alter: true });
await WaypointsRepository.sync({ alter: true });
debug('sync finished');

export {
    MapsRepository,
    ObstaclesRepository,
    WaypointsRepository,
    RoutesRepository,
    UsersRepository,
};

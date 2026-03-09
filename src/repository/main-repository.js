import { DataTypes, Sequelize } from 'sequelize';
import { ENGINES } from '../worker/pathfinding-engines.js';

const storage = process.env.DB_STORAGE || 'pathfinder.db';
const sequelize = new Sequelize({
    dialect: 'sqlite',
    logging: false,
    storage,
});

/* eslint-disable sort-keys */

// TODO: Unmock this, move to proper service
const getExecutionEngines = () => Object.keys(ENGINES);
const getAlgorithms = () =>
    Array.from(
        new Set(Object.values(ENGINES).flatMap(algos => Object.keys(algos))),
    );
const getDistanceMetrics = () =>
    Array.from(
        new Set(
            Object.values(ENGINES).flatMap(algos =>
                Object.values(algos).flatMap(metrics => Object.keys(metrics)),
            ),
        ),
    );
const getPathStates = () => [
    'SUCCESS_PATH_FOUND',
    'FAILED_NO_PATH',
    'FAILED_TIME_LIMIT_EXCEEDED',
    'FAILED_MEMORY_LIMIT_EXCEEDED',
];

export const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "The users's password, bcrypt-hashed",
    },
});

export const Map = sequelize.define('Map', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    width: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    height: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
});

export const MapVersion = sequelize.define('MapVersion', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    version: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        comment:
            "The map version, a map's obstacles are considered to be those contained in the map with the highest version",
    },
    obstacles: {
        type: DataTypes.BLOB,
        allowNull: true,
        comment:
            'An obstacle bitfield. A tile is an obstacle if this blob contains a 1 at the ((x * width) + y)th bit. This blob should be width * height bits.',
    },
});

export const Route = sequelize.define('Route', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    startX: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'Start point X coordinate',
    },
    startY: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'Start point Y coordinate',
    },
    endX: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'End point X coordinate',
    },
    endY: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'End point Y coordinate',
    },
    path: {
        type: DataTypes.BLOB,
        allowNull: true,
        comment:
            'Path blob is a bitfield, should be analyzed as a sequence of nibbles referencing the directions to reach the end point from the start point.',
    },
    algorithm: {
        type: DataTypes.ENUM(...getAlgorithms()),
        allowNull: false,
    },
    engine: {
        type: DataTypes.ENUM(...getExecutionEngines()),
        allowNull: false,
    },
    distanceMetric: {
        type: DataTypes.ENUM(...getDistanceMetrics()),
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM(...getPathStates()),
        allowNull: false,
    },
});

export const Waypoint = sequelize.define('Waypoint', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    x: { type: DataTypes.INTEGER, allowNull: false },
    y: { type: DataTypes.INTEGER, allowNull: false },
    order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment:
            'The order in which this waypoint should be visited, waypoints get visited from low to high.',
    },
});

export const RouteStatistics = sequelize.define('RouteStatistics', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    databaseAccessTime: { type: DataTypes.DOUBLE },
    heuristicTime: { type: DataTypes.DOUBLE },
    pathfindingTime: { type: DataTypes.DOUBLE },
    corneringTime: { type: DataTypes.DOUBLE },
    totalTime: { type: DataTypes.DOUBLE },
    memoryUsage: { type: DataTypes.DOUBLE },
    nodesVisited: { type: DataTypes.INTEGER },
    pathLength: { type: DataTypes.INTEGER },
    totalCost: { type: DataTypes.DOUBLE },
});

// Users 1:N Maps
User.hasMany(Map, { foreignKey: 'userId' });
Map.belongsTo(User, { foreignKey: 'userId' });

// Maps 1:N MapVersions
Map.hasMany(MapVersion, {
    foreignKey: 'mapId',
    hooks: true,
    onDelete: 'CASCADE',
});
MapVersion.belongsTo(Map, { foreignKey: 'mapId' });

// MapVersions 1:N Routes
MapVersion.hasMany(Route, {
    foreignKey: 'mapVersionId',
    hooks: true,
    onDelete: 'CASCADE',
});
Route.belongsTo(MapVersion, { foreignKey: 'mapVersionId' });

// Routes 1:N Waypoints
Route.hasMany(Waypoint, {
    foreignKey: 'routeId',
    hooks: true,
    onDelete: 'CASCADE',
});
Waypoint.belongsTo(Route, { foreignKey: 'routeId' });

// Routes 1:1 RouteStatistics
Route.hasOne(RouteStatistics, {
    foreignKey: 'routeId',
    onDelete: 'CASCADE',
    hooks: true,
});
RouteStatistics.belongsTo(Route, { foreignKey: 'routeId' });

export default sequelize;

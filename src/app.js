import authController from './controller/auth-controller.js';
import errorMiddleware from './middleware/error-middleware.js';
import express from 'express';
import mapsController from './controller/map-controller.js';
import morgan from 'morgan';
import notFoundMiddleware from './middleware/not-found-middleware.js';
import obstaclesController from './controller/obstacle-controller.js';
import pathfindingController from './controller/pathfinding-controller.js';
import routesController from './controller/route-controller.js';
import usersController from './controller/user-controller.js';
import waypointsController from './controller/waypoint-controller.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());

app.use('/api/auth', authController);
app.use('/api/maps', mapsController);
app.use('/api/obstacles', obstaclesController);
app.use('/api/routes', routesController);
app.use('/api/users', usersController);
app.use('/api/waypoints', waypointsController);
app.use('/api/pathfinding', pathfindingController);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;

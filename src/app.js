import authController from './controller/auth-controller.js';
import errorMiddleware from './middleware/error-middleware.js';
import express from 'express';
import mapsController from './controller/map-controller.js';
import morgan from 'morgan';
import notFoundMiddleware from './middleware/not-found-middleware.js';
import obstaclesController from './controller/obstacle-controller.js';
// Import pathfindingController from './controller/pathfinding-controller.js';
import routesController from './controller/route-controller.js';
import usersController from './controller/user-controller.js';
// Import waypointsController from './controller/waypoint-controller.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());

app.use('/api/auth', authController);
app.use('/api/maps', mapsController);
app.use('/api/maps/:mapId/obstacles', obstaclesController);
app.use('/api/maps/:mapId/routes', routesController);
app.use('/api/users', usersController);
// App.use('/api/waypoints', waypointsController);
// App.use('/api/pathfinding', pathfindingController);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;

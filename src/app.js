import authController from './controller/auth-controller.js';
import errorMiddleware from './middleware/error-middleware.js';
import express from 'express';
import mapsController from './controller/map-controller.js';
import metadataController from './controller/metadata-controller.js';
import morgan from 'morgan';
import notFoundMiddleware from './middleware/not-found-middleware.js';
import obstaclesController from './controller/obstacle-controller.js';
import routesController from './controller/route-controller.js';
import serializationController from './controller/serialization-controller.js';
import usersController from './controller/user-controller.js';
import { MAX_BODY_SIZE } from './utils/env.js';
import debugController from './controller/debug-controller.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json({ limit: MAX_BODY_SIZE }));

app.use('/api/auth', authController);
app.use('/api/maps', mapsController);
app.use('/api/maps/:mapId/obstacles', obstaclesController);
app.use('/api/maps/:mapId/versions/:version/obstacles', obstaclesController);
app.use('/api/maps/:mapId/routes', routesController);
app.use('/api/metadata', metadataController);
app.use('/api/serialization', serializationController);
app.use('/api/users', usersController);
app.use('/', debugController);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;

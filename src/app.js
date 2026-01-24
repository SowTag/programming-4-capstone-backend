import errorMiddleware from './middleware/error-middleware.js';
import express from 'express';
import mapsController from './controller/map-controller.js';
import morgan from 'morgan';

const app = express();

app.use(morgan('dev'));
app.use(express.json());

app.use('/api/maps', mapsController);

app.use(errorMiddleware);

export default app;

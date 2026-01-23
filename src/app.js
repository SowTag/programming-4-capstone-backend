import errorController from './controller/error-controller.js';
import express from 'express';
import morgan from 'morgan';

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(errorController);

export default app;

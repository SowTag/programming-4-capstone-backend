import errorMiddleware from './middleware/error-middleware.js';
import express from 'express';
import morgan from 'morgan';

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(errorController);
app.use(errorMiddleware);

export default app;

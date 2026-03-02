import * as Result from '../utils/result.js';
import { LoginBody } from '../schemas/auth-schemas.js';
import express from 'express';
import service from '../service/auth-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

import { withTracking } from '../middleware/tracking-middleware.js';

const router = express.Router();

router.post('/login', validationMiddleware(LoginBody), withTracking(login));

export default router;

async function login(req, res) {
    const result = await service.login(req.body);
    return Result.mapToResponse(result, res);
}

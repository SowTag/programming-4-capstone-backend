import * as Result from '../utils/result.js';
import { CreateUserBody, UpdateUserBody } from '../schemas/user-schemas.js';
import { authMiddleware } from '../middleware/auth-middleware.js';
import express from 'express';
import service from '../service/user-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

import { withTracking } from '../middleware/tracking-middleware.js';

const router = express.Router();

router.get('/me', authMiddleware, withTracking(getOwnUser));
router.post(
    '/',
    validationMiddleware(CreateUserBody),
    withTracking(createUser),
);
router.put(
    '/me',
    authMiddleware,
    validationMiddleware(UpdateUserBody),
    withTracking(updateUser),
);

export default router;

async function getOwnUser(req, res) {
    const result = await service.getUserById(req.userId);
    return Result.mapToResponse(result, res);
}

async function createUser(req, res) {
    const result = await service.createUser(req.body);
    return Result.mapToResponse(result, res);
}

async function updateUser(req, res) {
    const result = await service.updateUser(req.userId, req.body);
    return Result.mapToResponse(result, res);
}

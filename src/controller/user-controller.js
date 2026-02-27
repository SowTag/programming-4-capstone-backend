import * as Result from '../utils/result.js';
import { CreateUserBody, UpdateUserBody } from '../schemas/user-schemas.js';
import { authMiddleware } from '../middleware/auth-middleware.js';
import express from 'express';
import service from '../service/user-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';

const router = express.Router();

router.get('/me', authMiddleware, getOwningUser);
router.post('/', validationMiddleware(CreateUserBody), createUser);
router.put(
    '/me',
    authMiddleware,
    validationMiddleware(UpdateUserBody),
    updateUser,
);

export default router;

async function getOwningUser(req, res) {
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

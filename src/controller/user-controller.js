import * as Result from '../utils/result.js';
import { CreateUpdateUserBody, UserIdParam } from '../schemas/user-schemas.js';
import express from 'express';
import service from '../service/user-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { memoizationMiddleware } from '../middleware/memoization-middleware.js';

const router = express.Router();

router.get('/', listUsers);
router.get(
    '/:id',
    validationMiddleware(null, UserIdParam),
    memoizationMiddleware({ maxItems: 100, ttl: 5 * 60 * 1000 }),
    getUserById,
);

router.post('/', validationMiddleware(CreateUpdateUserBody), createUser);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateUserBody, UserIdParam),
    updateUser,
);

router.delete('/:id', validationMiddleware(null, UserIdParam), deleteUser);

export default router;

async function createUser(req, res) {
    const result = await service.createUser(req.body);
    return Result.mapToResponse(result, res);
}

async function listUsers(req, res) {
    const result = await service.listUsers();
    return Result.mapToResponse(result, res);
}

async function getUserById(req, res) {
    const result = await service.getUserById(req.params.id);
    return Result.mapToResponse(result, res);
}

async function updateUser(req, res) {
    const result = await service.updateUser(req.params.id, req.body);
    return Result.mapToResponse(result, res);
}

async function deleteUser(req, res) {
    const result = await service.deleteUser(req.params.id);
    return Result.mapToResponse(result, res);
}

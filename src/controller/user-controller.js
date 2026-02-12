import * as Result from '../utils/result.js';
import express from 'express';
import service from '../service/user-service.js';
import validationMiddleware from '../middleware/validation-middleware.js';
import { z } from 'zod';

const router = express.Router();

/* eslint-disable */
const CreateUpdateUserBodySchema = z
    .object({
        username: z.string().nonempty(),
        email: z.email(),
    })
    .strict();

const UserIDParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});
/* eslint-enable */

router.post(
    '/',
    validationMiddleware(CreateUpdateUserBodySchema),
    async (req, res) => {
        const result = await service.createUser(req.body);
        return Result.mapToResponse(result, res);
    },
);

router.get('/', async (req, res) => {
    const result = await service.listUsers();
    return Result.mapToResponse(result, res);
});

router.get(
    '/:id',
    validationMiddleware(null, UserIDParamSchema),
    async (req, res) => {
        const result = await service.getUserById(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

router.put(
    '/:id',
    validationMiddleware(CreateUpdateUserBodySchema, UserIDParamSchema),
    async (req, res) => {
        const result = await service.updateUser(req.params.id, req.body);
        return Result.mapToResponse(result, res);
    },
);

router.delete(
    '/:id',
    validationMiddleware(null, UserIDParamSchema),
    async (req, res) => {
        const result = await service.deleteUser(req.params.id);
        return Result.mapToResponse(result, res);
    },
);

export default router;

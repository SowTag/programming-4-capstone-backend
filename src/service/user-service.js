import * as Result from '../utils/result.js';
import { UsersRepository } from '../repository/main-repository.js';
import debugLib from 'debug';

const debug = debugLib('app:user-service');

/* eslint-disable sort-keys */
const toUserDto = user => {
    if (!user) {
        return null;
    }

    const plainUser = user.get ? user.get({ plain: true }) : user;

    return {
        id: plainUser.id,
        username: plainUser.username,
        email: plainUser.email,
        createdAt: plainUser.createdAt,
        updatedAt: plainUser.updatedAt,
    };
};

/* eslint-enable sort-keys */

export async function createUser(createUserRequest) {
    try {
        const user = await UsersRepository.create({
            email: createUserRequest.email,
            username: createUserRequest.username,
        });

        return Result.ok(toUserDto(user), 201);
    } catch (err) {
        debug('Failed to create user', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'user_create_failed', 'Failed to create user');
    }
}

export async function listUsers() {
    try {
        const users = await UsersRepository.findAll();
        return Result.ok(users.map(toUserDto));
    } catch (err) {
        debug('Failed to list users', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'user_list_failed', 'Failed to list users');
    }
}

export async function getUserById(id) {
    try {
        const user = await UsersRepository.findByPk(id);
        if (!user) {
            return Result.fail(404, 'user_not_found', 'User not found');
        }
        return Result.ok(toUserDto(user));
    } catch (err) {
        debug('Failed to fetch user', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'user_fetch_failed', 'Failed to fetch user');
    }
}

export async function updateUser(id, user) {
    try {
        const existing = await UsersRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'user_not_found', 'User not found');
        }

        await existing.update({
            email: user.email,
            username: user.username,
        });

        return Result.ok(toUserDto(existing));
    } catch (err) {
        debug('Failed to update user', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'user_update_failed', 'Failed to update user');
    }
}

export async function deleteUser(id) {
    try {
        const existing = await UsersRepository.findByPk(id);
        if (!existing) {
            return Result.fail(404, 'user_not_found', 'User not found');
        }

        await UsersRepository.destroy({ where: { id } });

        return Result.ok(null, 204);
    } catch (err) {
        debug('Failed to delete user', err.message, err.stack?.split('\n'));
        return Result.fail(500, 'user_delete_failed', 'Failed to delete user');
    }
}

export default {
    createUser,
    deleteUser,
    getUserById,
    listUsers,
    updateUser,
};

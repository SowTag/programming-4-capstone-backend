/* eslint-disable sort-keys */
import * as Result from '../utils/result.js';
import { User } from '../repository/main-repository.js';
import bcrypt from 'bcrypt';
import { toUserDto } from '../mappers/user-mapper.js';

const SALT_ROUNDS = 10;

const createUser = async createUserRequest => {
    try {
        const hashedPassword = await bcrypt.hash(
            createUserRequest.password,
            SALT_ROUNDS,
        );

        const user = await User.create({
            username: createUserRequest.username,
            password: hashedPassword,
        });

        return Result.ok(toUserDto(user), 201);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return Result.fail(409, 'username_taken', 'Username taken');
        }
        console.error('Create user error:', error);
        return Result.fail(500, 'internal_error', 'Internal server error');
    }
};

const getUserById = async id => {
    try {
        const user = await User.findByPk(id);

        if (!user) {
            return Result.fail(404, 'user_not_found', `user ${id} not found`);
        }

        return Result.ok(toUserDto(user), 200);
    } catch (error) {
        console.error('Get user error:', error);
        return Result.fail(500, 'internal_error', 'Internal server error');
    }
};

const updateUser = async (id, updateUserRequest) => {
    try {
        const user = await User.findByPk(id);

        if (!user) {
            return Result.fail(404, 'user_not_found', `user ${id} not found`);
        }

        await user.update({
            username: updateUserRequest.username,
        });

        return Result.ok(toUserDto(user), 200);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return Result.fail(409, 'username_taken', 'Username taken');
        }
        console.error('Update user error:', error);
        return Result.fail(500, 'internal_error', 'Internal server error');
    }
};

export default {
    createUser,
    getUserById,
    updateUser,
};

export { createUser, getUserById, updateUser };

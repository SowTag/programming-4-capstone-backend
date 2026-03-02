import * as Result from '../utils/result.js';
import { User } from '../repository/main-repository.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_SECRET } from '../utils/env.js';

const login = async ({ username, password }) => {
    try {
        const user = await User.findOne({ where: { username } });

        if (!user) {
            return Result.fail(
                401,
                'invalid_credentials',
                'Invalid credentials',
            );
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return Result.fail(
                401,
                'invalid_credentials',
                'Invalid credentials',
            );
        }

        const token = jwt.sign({ id: user.id }, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });

        return Result.ok({ token }, 200);
    } catch (error) {
        console.error('Login error:', error);
        return Result.fail(500, 'internal_error', 'Internal server error');
    }
};

export default { login };
export { login };

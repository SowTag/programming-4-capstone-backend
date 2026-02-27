import * as Result from '../utils/result.js';
import { User } from '../repository/main-repository.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_development';
const JWT_EXPIRES_IN = '24h';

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

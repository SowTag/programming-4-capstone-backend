import 'dotenv/config';

export const JWT_SECRET =
    process.env.JWT_SECRET || 'fallback_secret_for_development';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const MAX_BODY_SIZE = process.env.MAX_BODY_SIZE || '2.5mb';

import 'dotenv/config';
import { cpus } from 'node:os';

// TODO: Add zod validations here and more constrained type checks

export const JWT_SECRET =
    process.env.JWT_SECRET || 'fallback_secret_for_development';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
export const MAX_BODY_SIZE = process.env.MAX_BODY_SIZE || '2.5mb';
export const WORKER_POOL_MAX_WORKERS =
    parseInt(process.env.WORKER_POOL_MAX_WORKERS, 10) || cpus().length;
export const DB_STORAGE = process.env.DB_STORAGE || 'pathfinder.db';

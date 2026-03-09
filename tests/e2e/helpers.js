// In-memory DB so the main db isn't touched
if (!process.env.DB_STORAGE) {
    process.env.DB_STORAGE = ':memory:';
}

import app from '../../src/app.js';
import sequelize from '../../src/repository/main-repository.js';
import { shutdown as routeServiceShutdown } from '../../src/service/route-service.js';
import { shutdown as debugServiceShutdown } from '../../src/service/debug-service.js';

let server = null;
let API_BASE_URL = 'http://localhost:3000/api';

/**
 * Starts the server on a dynamic port for E2E testing.
 * Also synchronizes the database.
 * @returns {Promise<void>}
 */
export async function startServer() {
    if (server) {
        return;
    }

    await sequelize.sync({ force: true });

    await new Promise(resolve => {
        // Express will pick a random port if I set it to zero (i think?)
        server = app.listen(0, () => {
            const { port } = server.address();
            API_BASE_URL = `http://localhost:${port}/api`;
            console.log(`Test server started on port ${port}`);
            resolve();
        });
    });
}

/**
 * Stops the server.
 * @returns {Promise<void>}
 */
export async function stopServer() {
    if (!server) {
        return;
    }

    await routeServiceShutdown();
    await debugServiceShutdown();
    await sequelize.close();

    await new Promise(resolve => {
        server.close(() => {
            server = null;
            resolve();
        });
    });
}

/**
 * @typedef {Object} ApiResponse
 * @property {number} status - HTTP status code
 * @property {any} data - Parsed JSON body or raw text
 * @property {Response} response - Original fetch Response object
 */

/**
 * Helper to make API requests and implicitly parse JSON
 *
 * @param {string} endpoint - API endpoint (e.g., '/users')
 * @param {Object} [options={}] - Fetch options
 * @param {string} [options.token] - Optional Bearer token
 * @param {string} [options.method] - HTTP method
 * @param {Object} [options.headers] - Custom headers
 * @param {string|FormData|Buffer} [options.body] - Request body
 * @returns {Promise<ApiResponse>}
 */
export async function apiFetch(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const { token } = options;

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        // @ts-ignore
        headers.Authorization = `Bearer ${token}`;
    }

    const fetchOptions = {
        ...options,
        headers,
    };

    // @ts-ignore
    const response = await fetch(url, fetchOptions);

    let data = null;
    const isJson = response.headers
        .get('content-type')
        ?.includes('application/json');

    if (isJson) {
        data = await response.json();
    } else {
        const text = await response.text();
        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = text;
            }
        }
    }

    return {
        data,
        response,
        status: response.status,
    };
}

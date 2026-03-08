export const API_BASE_URL = 'http://localhost:3000/api';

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

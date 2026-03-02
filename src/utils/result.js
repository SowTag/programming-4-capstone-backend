/* eslint-disable sort-keys */

/**
 * @template T
 * @typedef {{ ok: true, status: number, data: T }} Ok
 */

/**
 * @template E
 * @typedef {{ ok: false, status: number, error: any }} Fail
 */

/**
 * @template T
 * @template E
 * @typedef {Ok<T> | Fail<E>} Result
 */

/**
 * @template T
 * @param {T} data
 * @param {number} [status=200]
 * @returns {Ok<T>}
 */
const ok = (data, status = 200) => ({ ok: true, status, data });

/**
 * @template E
 * @param {number} status
 * @param {string} code
 * @param {string} message
 * @param {E} [details=null]
 * @returns {Fail<E>}
 */
const fail = (status, code, message, details = null) => ({
    error: { code, details, message },
    ok: false,
    status,
});

const map = (result, fn) =>
    result.ok ? ok(fn(result.data), result.status) : result;

const flatMap = (result, fn) => (result.ok ? fn(result.data) : result);

const tryCatch = (fn, errorMapper) => {
    try {
        return ok(fn());
    } catch (err) {
        const { code, message, status } = errorMapper(err);
        return fail(
            status || 500,
            code || 'unexpected_error',
            message || err.message,
        );
    }
};

const fromPromise = async (promise, errorMapper) => {
    try {
        const data = await promise;
        return ok(data);
    } catch (err) {
        const { code, message, status } = errorMapper(err);
        return fail(
            status || 500,
            code || 'unexpected_error',
            message || err.message,
        );
    }
};

const mapToResponse = (result, response) => {
    if (!result || typeof result !== 'object') {
        return response.status(500).json({
            error: {
                code: 'invalid_result',
                message: 'Invalid result',
            },
        });
    }

    if (result.ok) {
        if (result.status === 204) {
            return response.status(204).end();
        }
        return response.status(result.status || 200).json(result.data);
    }

    const status = result.status || 500;
    const error = result.error || {
        code: 'internal_error',
        message: 'Unknown error',
    };
    return response.status(status).json({ error });
};

export { ok, fail, map, flatMap, tryCatch, fromPromise, mapToResponse };

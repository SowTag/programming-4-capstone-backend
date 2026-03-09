/* eslint-disable sort-keys */
// @ts-check

/**
 * Error structure returned in Fail
 * @template E
 * @typedef {Object} ResultError
 * @property {string} code
 * @property {string} message
 * @property {E | null} details
 */

/**
 * Successful result
 * @template T
 * @typedef {Object} Ok
 * @property {true} ok
 * @property {number} status
 * @property {T} data
 */

/**
 * Failed result
 * @template E
 * @typedef {Object} Fail
 * @property {false} ok
 * @property {number} status
 * @property {ResultError<E>} error
 */

/**
 * Result union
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
export const ok = (data, status = 200) => ({
    ok: true,
    status,
    data,
});

/**
 * @template E
 * @param {number} status
 * @param {string} code
 * @param {string} message
 * @param {E | null} [details=null]
 * @returns {Fail<E>}
 */
export const fail = (status, code, message, details = null) => ({
    ok: false,
    status,
    error: { code, message, details },
});

/**
 * Map success value
 * @template T
 * @template U
 * @template E
 * @param {Result<T,E>} result
 * @param {(value: T) => U} fn
 * @returns {Result<U,E>}
 */
export const map = (result, fn) =>
    result.ok ? ok(fn(result.data), result.status) : result;

/**
 * FlatMap success value
 * @template T
 * @template U
 * @template E
 * @param {Result<T,E>} result
 * @param {(value: T) => Result<U,E>} fn
 * @returns {Result<U,E>}
 */
export const flatMap = (result, fn) => (result.ok ? fn(result.data) : result);

/**
 * Wrap sync code in Result
 * @template T
 * @template E
 * @param {() => T} fn
 * @param {(err: unknown) => {status?: number, code?: string, message?: string, details?: E}} errorMapper
 * @returns {Result<T,E>}
 */
export const tryCatch = (fn, errorMapper) => {
    try {
        return ok(fn());
    } catch (err) {
        const { status, code, message, details } = errorMapper(err);
        return fail(
            status ?? 500,
            code ?? 'unexpected_error',
            message ?? (err instanceof Error ? err.message : 'Unknown error'),
            details ?? null,
        );
    }
};

/**
 * Wrap promise in Result
 * @template T
 * @template E
 * @param {Promise<T>} promise
 * @param {(err: unknown) => {status?: number, code?: string, message?: string, details?: E}} errorMapper
 * @returns {Promise<Result<T,E>>}
 */
export const fromPromise = async (promise, errorMapper) => {
    try {
        const data = await promise;
        return ok(data);
    } catch (err) {
        const { status, code, message, details } = errorMapper(err);
        return fail(
            status ?? 500,
            code ?? 'unexpected_error',
            message ?? (err instanceof Error ? err.message : 'Unknown error'),
            details ?? null,
        );
    }
};

/**
 * Map a Result to an Express response
 * @template T
 * @template E
 * @param {Result<T,E>} result
 * @param {import('express').Response} res
 * @returns {void}
 */
export const mapToResponse = (result, res) => {
    if (!result || typeof result !== 'object') {
        res.status(500).json({
            error: {
                code: 'invalid_result',
                message: 'Invalid result',
            },
        });
        return;
    }

    if (result.ok) {
        if (result.status === 204) {
            res.status(204).end();
            return;
        }

        res.status(result.status ?? 200).json(result.data);
        return;
    }

    res.status(result.status ?? 500).json({
        error: result.error ?? {
            code: 'internal_error',
            message: 'Unknown error',
        },
    });
};

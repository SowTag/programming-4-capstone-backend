import { describe, expect, it, jest } from '@jest/globals';
import {
    fail,
    flatMap,
    fromPromise,
    map,
    mapToResponse,
    ok,
    tryCatch,
} from '../../../src/utils/result.js';

/* eslint-disable sort-keys */

describe('Result monad', () => {
    describe('ok', () => {
        it('should return a success result with default status 200', () => {
            const data = { id: 1 };
            const result = ok(data);
            expect(result).toEqual({ ok: true, status: 200, data });
        });

        it('should return a success result with custom status', () => {
            const data = { id: 1 };
            const result = ok(data, 201);
            expect(result).toEqual({ ok: true, status: 201, data });
        });
    });

    describe('fail', () => {
        it('should return a failure result', () => {
            const result = fail(400, 'bad_request', 'Invalid input');
            expect(result).toEqual({
                ok: false,
                status: 400,
                error: {
                    code: 'bad_request',
                    message: 'Invalid input',
                    details: null,
                },
            });
        });

        it('should return a failure result with details', () => {
            const details = ['field required'];
            const result = fail(400, 'bad_request', 'Invalid input', details);
            expect(result.error.details).toBe(details);
        });
    });

    describe('map', () => {
        it('should transform data of an ok result', () => {
            const result = ok(5);
            const mapped = map(result, x => x * 2);
            expect(mapped).toEqual({ ok: true, status: 200, data: 10 });
        });

        it('should pass through a fail result unchanged', () => {
            const result = fail(404, 'not_found', 'Not found');
            const mapped = map(result, x => x * 2);
            expect(mapped).toEqual(result);
        });

        it('should preserve status on ok result', () => {
            const result = ok({ name: 'test' }, 201);
            const mapped = map(result, data => ({ ...data, extra: true }));
            expect(mapped.status).toBe(201);
            expect(mapped.data.extra).toBe(true);
        });
    });

    describe('flatMap', () => {
        it('should chain ok results', () => {
            const result = ok(5);
            const chained = flatMap(result, x => ok(x * 3, 201));
            expect(chained).toEqual({ ok: true, status: 201, data: 15 });
        });

        it('should pass through a fail result', () => {
            const result = fail(500, 'err', 'Error');
            const chained = flatMap(result, x => ok(x));
            expect(chained).toEqual(result);
        });

        it('should allow chaining into a fail', () => {
            const result = ok(10);
            const chained = flatMap(result, () =>
                fail(400, 'bad', 'Bad value'),
            );
            expect(chained.ok).toBe(false);
            expect(chained.status).toBe(400);
        });
    });

    describe('tryCatch', () => {
        it('should wrap a successful sync function', () => {
            const result = tryCatch(
                () => 42,
                () => ({}),
            );
            expect(result).toEqual({ ok: true, status: 200, data: 42 });
        });

        it('should catch and map an error', () => {
            const result = tryCatch(
                () => {
                    throw new Error('boom');
                },
                err => ({
                    status: 500,
                    code: 'explosion',
                    message: err.message,
                }),
            );
            expect(result.ok).toBe(false);
            expect(result.status).toBe(500);
            expect(result.error.code).toBe('explosion');
            expect(result.error.message).toBe('boom');
        });

        it('should use defaults when errorMapper returns partial', () => {
            const result = tryCatch(
                () => {
                    throw new Error('oops');
                },
                () => ({}),
            );
            expect(result.status).toBe(500);
            expect(result.error.code).toBe('unexpected_error');
        });
    });

    describe('fromPromise', () => {
        it('should wrap a resolved promise', async () => {
            const result = await fromPromise(
                Promise.resolve('hello'),
                () => ({}),
            );
            expect(result).toEqual({
                ok: true,
                status: 200,
                data: 'hello',
            });
        });

        it('should wrap a rejected promise', async () => {
            const result = await fromPromise(
                Promise.reject(new Error('fail')),
                err => ({
                    status: 503,
                    code: 'service_down',
                    message: err.message,
                }),
            );
            expect(result.ok).toBe(false);
            expect(result.status).toBe(503);
            expect(result.error.code).toBe('service_down');
        });

        it('should use defaults for partial error mapping', async () => {
            const result = await fromPromise(
                Promise.reject(new Error('x')),
                () => ({}),
            );
            expect(result.status).toBe(500);
            expect(result.error.code).toBe('unexpected_error');
        });
    });

    describe('mapToResponse', () => {
        const makeMockRes = () => ({
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
            end: jest.fn().mockReturnThis(),
        });

        it('should handle successful 200 response', () => {
            const mockRes = makeMockRes();
            mapToResponse(ok({ message: 'Success' }), mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Success' });
        });

        it('should handle successful 201 response', () => {
            const mockRes = makeMockRes();
            mapToResponse(ok({ id: 1 }, 201), mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith({ id: 1 });
        });

        it('should handle successful 204 response (no content)', () => {
            const mockRes = makeMockRes();
            mapToResponse(ok(null, 204), mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(204);
            expect(mockRes.end).toHaveBeenCalled();
            expect(mockRes.json).not.toHaveBeenCalled();
        });

        it('should handle failure response', () => {
            const mockRes = makeMockRes();
            mapToResponse(fail(404, 'not_found', 'Not Found'), mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: {
                    code: 'not_found',
                    message: 'Not Found',
                    details: null,
                },
            });
        });

        it('should handle invalid result object', () => {
            const mockRes = makeMockRes();
            mapToResponse(null, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    error: expect.objectContaining({
                        code: 'invalid_result',
                    }),
                }),
            );
        });

        it('should handle result with missing status/error (defaults)', () => {
            const mockRes = makeMockRes();
            mapToResponse({ ok: false }, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                error: {
                    code: 'internal_error',
                    message: 'Unknown error',
                },
            });
        });
    });
});

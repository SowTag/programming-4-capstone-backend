import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fail, mapToResponse, ok } from '../utils/result.js';

/* eslint-disable sort-keys */

describe('Result pattern', () => {
    describe('ok', () => {
        it('should return a success result with default status 200', () => {
            const data = { id: 1 };
            const result = ok(data);
            expect(result).toEqual({
                ok: true,
                status: 200,
                data,
            });
        });

        it('should return a success result with custom status', () => {
            const data = { id: 1 };
            const result = ok(data, 201);
            expect(result).toEqual({
                ok: true,
                status: 201,
                data,
            });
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

    describe('mapToResponse', () => {
        // eslint-disable-next-line init-declarations
        let mockRes;

        beforeEach(() => {
            mockRes = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn().mockReturnThis(),
                end: jest.fn().mockReturnThis(),
            };
        });

        it('should handle successful 200 response', () => {
            const result = ok({ message: 'Success' });
            mapToResponse(result, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Success' });
        });

        it('should handle successful 201 response', () => {
            const result = ok({ id: 1 }, 201);
            mapToResponse(result, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith({ id: 1 });
        });

        it('should handle successful 204 response (no content)', () => {
            const result = ok(null, 204);
            mapToResponse(result, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(204);
            expect(mockRes.end).toHaveBeenCalled();
            expect(mockRes.json).not.toHaveBeenCalled();
        });

        it('should handle failure response', () => {
            const result = fail(404, 'not_found', 'Not Found');
            mapToResponse(result, mockRes);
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
            mapToResponse(null, mockRes);
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    error: expect.objectContaining({ code: 'invalid_result' }),
                }),
            );
        });

        it('should handle result with missing status/error (defaults)', () => {
            const result = { ok: false };
            mapToResponse(result, mockRes);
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

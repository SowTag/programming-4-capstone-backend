import { describe, expect, it } from '@jest/globals';
import { isValidUuid } from '../utils/uuid-validator.js';

describe('isValidUuid', () => {
    it('should return true for a valid lower-case UUID', () => {
        expect(isValidUuid('3b47e69f-788d-4b19-b81b-0b4a2fd92799')).toBe(true);
    });

    it('should return true for a valid upper-case UUID', () => {
        expect(isValidUuid('3B47E69F-788D-4B19-B81B-0B4A2FD92799')).toBe(true);
    });

    it('should return false for an invalid format', () => {
        expect(isValidUuid('invalid-uuid')).toBe(false);
    });

    it('should return false if parts are missing', () => {
        expect(isValidUuid('3b47e69f-788d-4b19-b81b')).toBe(false);
    });

    it('should return false if part lengths are incorrect', () => {
        expect(isValidUuid('3b47e69-788d-4b19-b81b-0b4a2fd92799')).toBe(false);
    });

    it('should return false if containing non-hex characters', () => {
        expect(isValidUuid('3b47e69z-788d-4b19-b81b-0b4a2fd92799')).toBe(false);
    });

    it('should return false for types other than string', () => {
        expect(isValidUuid(12345)).toBe(false);
        expect(isValidUuid(null)).toBe(false);
        expect(isValidUuid(undefined)).toBe(false);
        expect(isValidUuid({})).toBe(false);
    });
});

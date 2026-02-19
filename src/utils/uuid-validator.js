const isValidUuid = (id) => {
    if (typeof id !== 'string') {
        return false;
    }

    const parts = id.split('-');
    if (parts.length !== 5) {
        return false;
    }

    const lengths = [8, 4, 4, 4, 12];
    const regex = /^[0-9a-fA-F]+$/;

    const validateParts = (uuidParts, expectedLengths, index = 0) => {
        if (index === uuidParts.length) {
            return true;
        }

        const part = uuidParts[index];
        const expectedLength = expectedLengths[index];

        if (part.length !== expectedLength || !regex.test(part)) {
            return false;
        }

        return validateParts(uuidParts, expectedLengths, index + 1);
    };

    return validateParts(parts, lengths);
};

export { isValidUuid };

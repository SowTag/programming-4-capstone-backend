/* eslint-disable max-params, sort-keys */
// Sort keys and max-params ignored to make the result API friendlier
const ok = (data, status = 200) => ({ ok: true, status, data });
const fail = (status, code, message, details = null) => ({
    error: { code, details, message },
    ok: false,
    status,
});

function mapToResponse(result, response) {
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
}

export { ok, fail, mapToResponse };

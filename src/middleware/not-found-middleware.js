/* eslint-disable no-unused-vars */
const notFoundMiddleware = (req, res, next) =>
    res.status(404).json({
        error: {
            code: 'not_found',
            message: 'Resource not found',
        },
    });

export default notFoundMiddleware;

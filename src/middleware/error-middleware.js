export default function errorMiddleware(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const status = err.status || 500;
    const message =
        req.app.get('env') === 'development'
            ? err.message
            : 'Internal server error';

    return res.status(status).json({
        error: {
            code: 'server_error',
            message,
        },
    });
}

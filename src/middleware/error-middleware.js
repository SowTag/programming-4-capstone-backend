// eslint-disable-next-line consistent-return,max-params
export default function (err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (res.locals) {
        res.locals.message = err?.message || null;
        res.locals.error = req.app.get('env') === 'development' ? err : {};
    }

    res.status(err.status || 500);
    res.render('error');
}

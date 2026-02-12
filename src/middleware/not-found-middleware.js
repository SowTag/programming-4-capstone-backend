// eslint-disable-next-line no-unused-vars
export default function notFoundMiddleware(req, res, next) {
    res.status(404).send();
}

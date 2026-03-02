import debugLib from 'debug';

const debug = debugLib('app:validation-middleware');

const validate = (key, schema, req) => {
    if (schema === null) {
        return null;
    }

    const result = schema.safeParse(req[key]);

    debug(
        `validating ${key}`,
        req[key],
        result.success ? '[success]' : '[failure]',
    );

    if (result.success) {
        Object.defineProperty(req, key, {
            configurable: true,
            enumerable: true,
            value: result.data,
            writable: true,
        });
        return null;
    }

    return { [key]: result.error?.issues };
};

const validationMiddleware =
    (bodySchema = null, paramsSchema = null, querySchema = null) =>
    (req, res, next) => {
        const errors = {
            ...validate('body', bodySchema, req),
            ...validate('params', paramsSchema, req),
            ...validate('query', querySchema, req),
        };

        if (Object.keys(errors).length > 0) {
            return res.status(400).json(errors);
        }

        return next();
    };

export default validationMiddleware;

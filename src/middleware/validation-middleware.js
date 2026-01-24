import debugLib from 'debug';

const debug = debugLib('app:validation-middleware');

function validate(key, schema, req) {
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
        req[key] = result.data;
        return null;
    }

    return result.success ? null : { [key]: result.error?.issues };
}

export default function (
    bodySchema = null,
    paramsSchema = null,
    querySchema = null,
) {
    // eslint-disable-next-line consistent-return
    return (req, res, next) => {
        const errors = {
            ...validate('body', bodySchema, req),
            ...validate('params', paramsSchema, req),
            ...validate('query', querySchema, req),
        };

        if (Object.keys(errors).length > 0) {
            return res.status(400).json(errors);
        }

        next();
    };
}

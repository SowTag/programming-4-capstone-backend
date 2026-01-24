import debugLib from 'debug';

const debug = debugLib('app:validation-middleware');

function validate(key, schema, value) {
    if (schema === null) {
        return null;
    }

    const result = schema.safeParse(value);

    debug(
        `validating ${key}`,
        value,
        result.success ? '[success]' : '[failure]',
    );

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
            ...validate('body', bodySchema, req.body),
            ...validate('params', paramsSchema, req.params),
            ...validate('query', querySchema, req.query),
        };

        if (Object.keys(errors).length > 0) {
            return res.status(400).json(errors);
        }

        next();
    };
}

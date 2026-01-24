import debugLib from 'debug';

const debug = debugLib('app:validation-middleware');

export default function (schema) {
    // eslint-disable-next-line consistent-return
    return (req, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
        });

        debug(
            'validating',
            req.body,
            result.success ? '[success]' : '[failed]',
        );

        if (!result.success) {
            return res.status(400).json({
                errors: result.error.issues,
            });
        }

        next();
    };
}

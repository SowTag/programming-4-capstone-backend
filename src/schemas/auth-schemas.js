/* eslint-disable sort-keys */
import { z } from 'zod';

const LoginBody = z
    .object({
        username: z.string().nonempty(),
        password: z.string().nonempty(),
    })
    .strict();

export { LoginBody };

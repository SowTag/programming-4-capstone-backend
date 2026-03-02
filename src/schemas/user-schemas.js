import { z } from 'zod';

/* eslint-disable sort-keys */
const CreateUserBody = z
    .object({
        username: z.string().nonempty(),
        password: z.string().nonempty(),
    })
    .strict();

const UpdateUserBody = z
    .object({
        username: z.string().nonempty(),
    })
    .strict();

const UserIdParam = z.object({
    id: z.uuid(),
});
/* eslint-enable sort-keys */

export { CreateUserBody, UpdateUserBody, UserIdParam };

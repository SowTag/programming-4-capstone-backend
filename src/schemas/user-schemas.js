import { z } from 'zod';

/* eslint-disable sort-keys */
const CreateUpdateUserBody = z
    .object({
        username: z.string().nonempty(),
        email: z.email(),
    })
    .strict();

const UserIdParam = z.object({
    id: z.coerce.number().int().positive(),
});
/* eslint-enable sort-keys */

export { CreateUpdateUserBody, UserIdParam };

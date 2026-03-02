import { z } from 'zod';

const UpdateObstaclesBody = z
    .object({
        obstacles: z.string().nonempty(),
    })
    .strict();

export { UpdateObstaclesBody };

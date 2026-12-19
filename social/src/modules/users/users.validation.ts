import { z } from "zod";
import { Gender } from "../../common/types.ts";

export const updateProfileSchema = z.object({
    userName: z
        .string()
        .min(2, "Username must be at least 2 characters")
        .max(50)
        .optional(),
    phone: z.string().optional(),
    gender: z.enum(Gender).optional(),
    DOB: z.coerce.date().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;


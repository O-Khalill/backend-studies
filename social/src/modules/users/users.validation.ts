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
	isPrivate: z.boolean().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const privacySchema = z.object({
	isPrivate: z.boolean(),
});

export type PrivacyInput = z.infer<typeof privacySchema>;

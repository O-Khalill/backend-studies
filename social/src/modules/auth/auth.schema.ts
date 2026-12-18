import { z } from "zod";
import { Gender } from "../../common/types.ts";

export const registerSchema = z
	.object({
		userName: z.string().min(2, "Username must be at least 2 characters").max(50),
		email: z.email("Invalid email address"),
		password: z.string().min(6, "Password must be at least 6 characters"),
		confirmPassword: z.string(),
		phone: z.string().optional(),
		gender: z.enum(Gender).optional(),
		DOB: z.coerce.date().optional(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});

export type RegisterInput = z.infer<typeof registerSchema>;

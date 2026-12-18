import { Router, type Request, type Response } from "express";
import { validateSchema } from "../../common/middleware/validate.middleware.ts";
import { registerSchema, type RegisterInput } from "./auth.schema.ts";
import { registerUser } from "./auth.service.ts";

export const authRouter = Router();

authRouter.post(
	"/register",
	validateSchema(registerSchema),
	async (req: Request, res: Response): Promise<void> => {
		const user = await registerUser(req.body as RegisterInput);
		res.status(201).json({
			message:
				"User registered successfully. Please check your email for the OTP.",
			user,
		});
	},
);

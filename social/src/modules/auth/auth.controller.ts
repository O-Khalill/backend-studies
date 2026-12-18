import { Router, type Request, type Response } from "express";
import { validateSchema } from "../../common/middleware/validate.middleware.ts";
import {
	confirmEmailSchema,
	registerSchema,
	resendOtpSchema,
	type ConfirmEmailInput,
	type RegisterInput,
	type ResendOtpInput,
} from "./auth.schema.ts";
import {
	confirmEmail,
	registerUser,
	resendConfirmOtp,
} from "./auth.service.ts";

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

authRouter.post(
	"/confirm-email",
	validateSchema(confirmEmailSchema),
	async (req: Request, res: Response): Promise<void> => {
		await confirmEmail(req.body as ConfirmEmailInput);
		res.status(200).json({
			message: "Email confirmed successfully",
		});
	},
);

authRouter.post(
	"/resend-otp",
	validateSchema(resendOtpSchema),
	async (req: Request, res: Response): Promise<void> => {
		await resendConfirmOtp(req.body as ResendOtpInput);
		res.status(200).json({
			message: "OTP resent successfully",
		});
	},
);

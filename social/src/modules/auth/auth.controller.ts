import { Router, type Request, type Response } from "express";
import { authenticate } from "../../common/middleware/auth.middleware.ts";
import { rateLimit } from "../../common/middleware/ratelimit.middleware.ts";
import { validateSchema } from "../../common/middleware/validate.middleware.ts";
import {
	confirmEmailSchema,
	forgotPasswordSchema,
	googleAuthSchema,
	loginSchema,
	logoutSchema,
	refreshTokenSchema,
	registerSchema,
	resendOtpSchema,
	resetPasswordSchema,
	toggleTwoFactorSchema,
	verifyTwoFactorSchema,
	type ConfirmEmailInput,
	type ForgotPasswordInput,
	type GoogleAuthInput,
	type LoginInput,
	type LogoutInput,
	type RefreshTokenInput,
	type RegisterInput,
	type ResendOtpInput,
	type ResetPasswordInput,
	type ToggleTwoFactorInput,
	type VerifyTwoFactorInput,
} from "./auth.schema.ts";
import {
	confirmEmail,
	forgotPassword,
	loginUser,
	loginWithGoogle,
	logoutUser,
	refreshAccessToken,
	registerUser,
	resendConfirmOtp,
	resetPassword,
	toggleTwoFactor,
	verifyTwoFactor,
} from "./auth.service.ts";

export const authRouter = Router();

const loginLimiter = rateLimit({ name: "login", max: 5, windowSec: 5 * 60 });
const twoStepLimiter = rateLimit({ name: "2fa", max: 5, windowSec: 5 * 60 });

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

authRouter.post(
	"/login",
	loginLimiter,
	validateSchema(loginSchema),
	async (req: Request, res: Response): Promise<void> => {
		const result = await loginUser(req.body as LoginInput);
		if ("twoFactorRequired" in result) {
			res.status(200).json({
				message: "2FA OTP sent to your email",
				...result,
			});
			return;
		}
		res.status(200).json({
			message: "Logged in successfully",
			...result,
		});
	},
);

authRouter.post(
	"/verify-2fa",
	twoStepLimiter,
	validateSchema(verifyTwoFactorSchema),
	async (req: Request, res: Response): Promise<void> => {
		const result = await verifyTwoFactor(req.body as VerifyTwoFactorInput);
		res.status(200).json({
			message: "Logged in successfully",
			...result,
		});
	},
);

authRouter.patch(
	"/2fa",
	authenticate,
	validateSchema(toggleTwoFactorSchema),
	async (req: Request, res: Response): Promise<void> => {
		const result = await toggleTwoFactor(
			req.user!.sub,
			req.body as ToggleTwoFactorInput,
		);
		res.status(200).json({
			message: "2FA setting updated successfully",
			...result,
		});
	},
);

authRouter.post(
	"/refresh-token",
	validateSchema(refreshTokenSchema),
	async (req: Request, res: Response): Promise<void> => {
		const tokens = await refreshAccessToken(req.body as RefreshTokenInput);
		res.status(200).json({
			message: "Token refreshed successfully",
			...tokens,
		});
	},
);

authRouter.post(
	"/logout",
	authenticate,
	validateSchema(logoutSchema),
	async (req: Request, res: Response): Promise<void> => {
		await logoutUser(req.user!, req.body as LogoutInput);
		res.status(200).json({
			message: "Logged out successfully",
		});
	},
);

authRouter.post(
	"/forgot-password",
	validateSchema(forgotPasswordSchema),
	async (req: Request, res: Response): Promise<void> => {
		await forgotPassword(req.body as ForgotPasswordInput);
		res.status(200).json({
			message: "Password reset OTP sent to your email",
		});
	},
);

authRouter.post(
	"/reset-password",
	validateSchema(resetPasswordSchema),
	async (req: Request, res: Response): Promise<void> => {
		await resetPassword(req.body as ResetPasswordInput);
		res.status(200).json({
			message: "Password reset successfully",
		});
	},
);

authRouter.post(
	"/google",
	validateSchema(googleAuthSchema),
	async (req: Request, res: Response): Promise<void> => {
		const result = await loginWithGoogle(req.body as GoogleAuthInput);
		res.status(200).json({
			message: "Logged in with Google successfully",
			...result,
		});
	},
);

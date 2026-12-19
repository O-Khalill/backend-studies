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

export const confirmEmailSchema = z.object({
	email: z.email("Invalid email address"),
	otp: z.string().length(6, "OTP must be 6 digits"),
});

export type ConfirmEmailInput = z.infer<typeof confirmEmailSchema>;

export const resendOtpSchema = z.object({
	email: z.email("Invalid email address"),
});

export type ResendOtpInput = z.infer<typeof resendOtpSchema>;

export const loginSchema = z.object({
	email: z.email("Invalid email address"),
	password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const refreshTokenSchema = z.object({
	refreshToken: z.string().min(1, "Refresh token is required"),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

export const logoutSchema = z.object({
	refreshToken: z.string().optional(),
});

export type LogoutInput = z.infer<typeof logoutSchema>;

export const forgotPasswordSchema = z.object({
	email: z.email("Invalid email address"),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
	.object({
		email: z.email("Invalid email address"),
		otp: z.string().length(6, "OTP must be 6 digits"),
		password: z.string().min(6, "Password must be at least 6 characters"),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const googleAuthSchema = z.object({
	idToken: z.string().min(1, "Google ID token is required"),
});

export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;

export const verifyTwoFactorSchema = z.object({
	email: z.email("Invalid email address"),
	otp: z.string().length(6, "OTP must be 6 digits"),
});

export type VerifyTwoFactorInput = z.infer<typeof verifyTwoFactorSchema>;

export const toggleTwoFactorSchema = z.object({
	enabled: z.boolean(),
});

export type ToggleTwoFactorInput = z.infer<typeof toggleTwoFactorSchema>;

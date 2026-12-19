import { randomUUID } from "crypto";
import { OAuth2Client } from "google-auth-library";
import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	NotFoundException,
	UnauthorizedException,
} from "../../common/exceptions/http.exceptions.ts";
import {
	comparePassword,
	hashPassword,
	hashPhone,
} from "../../common/security/hash.ts";
import { generateOtp, hashOtp, verifyOtp } from "../../common/security/otp.ts";
import {
	signAccessToken,
	signRefreshToken,
	verifyRefreshToken,
	type AccessTokenPayload,
	type RefreshTokenPayload,
} from "../../common/security/tokens.ts";
import { Provider } from "../../common/types.ts";
import { sendEmail } from "../../common/utils/email.ts";
import { env } from "../../config/env.ts";
import { del, exists, get, set } from "../../db/redis.helpers.ts";
import { userRepository } from "../users/users.repository.ts";
import type {
	ConfirmEmailInput,
	ForgotPasswordInput,
	GoogleAuthInput,
	LoginInput,
	LogoutInput,
	RefreshTokenInput,
	RegisterInput,
	ResendOtpInput,
	ResetPasswordInput,
	ToggleTwoFactorInput,
	VerifyTwoFactorInput,
} from "./auth.schema.ts";

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export async function registerUser(data: RegisterInput) {
	const existingUser = await userRepository.findByEmail(data.email);
	if (existingUser) {
		throw new ConflictException("Email already exists");
	}

	const hashedPassword = await hashPassword(data.password);
	const hashedPhone = data.phone ? hashPhone(data.phone) : undefined;

	const user = await userRepository.create({
		userName: data.userName,
		email: data.email,
		password: hashedPassword,
		...(hashedPhone !== undefined ? { phone: hashedPhone } : {}),
		...(data.gender !== undefined ? { gender: data.gender } : {}),
		...(data.DOB !== undefined ? { DOB: data.DOB } : {}),
	});

	const otp = generateOtp();
	await set({
		key: `otp:confirm:${user.email}`,
		value: hashOtp(otp),
		ttl: 600,
	});

	await sendEmail(
		user.email,
		"Confirm your email",
		`<p>Hi ${user.userName},</p><p>Your verification code is: <b>${otp}</b></p><p>This code expires in 10 minutes.</p>`,
	);

	return {
		id: user._id,
		userName: user.userName,
		email: user.email,
		role: user.role,
	};
}

export async function confirmEmail(data: ConfirmEmailInput): Promise<void> {
	const user = await userRepository.findByEmail(data.email);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	if (user.isConfirmed) {
		throw new BadRequestException("Email is already confirmed");
	}

	const savedOtp = await get({ key: `otp:confirm:${user.email}` });
	if (!savedOtp || !verifyOtp(data.otp, savedOtp)) {
		throw new BadRequestException("Invalid or expired OTP");
	}

	await userRepository.updateOne({ _id: user._id }, { isConfirmed: true });

	await del({ key: `otp:confirm:${user.email}` });
}

export async function resendConfirmOtp(data: ResendOtpInput): Promise<void> {
	const user = await userRepository.findByEmail(data.email);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	if (user.isConfirmed) {
		throw new BadRequestException("Email is already confirmed");
	}

	const otp = generateOtp();
	await set({
		key: `otp:confirm:${user.email}`,
		value: hashOtp(otp),
		ttl: 600,
	});

	await sendEmail(
		user.email,
		"Confirm your email",
		`<p>Hi ${user.userName},</p><p>Your new verification code is: <b>${otp}</b></p><p>This code expires in 10 minutes.</p>`,
	);
}

export async function loginUser(data: LoginInput) {
	const user = await userRepository.findByEmail(data.email);
	if (!user || !user.password) {
		throw new UnauthorizedException("Invalid email or password");
	}

	const isPasswordValid = await comparePassword(data.password, user.password);
	if (!isPasswordValid) {
		throw new UnauthorizedException("Invalid email or password");
	}

	if (!user.isConfirmed) {
		throw new ForbiddenException("Please confirm your email first");
	}

	if (user.twoFactorEnabled) {
		const otp = generateOtp();
		await set({
			key: `otp:2fa:${user.email}`,
			value: hashOtp(otp),
			ttl: 300,
		});

		await sendEmail(
			user.email,
			"Your 2FA login code",
			`<p>Hi ${user.userName},</p><p>Your login verification code is: <b>${otp}</b></p><p>This code expires in 5 minutes.</p>`,
		);

		return {
			twoFactorRequired: true,
			email: user.email,
		};
	}

	const accessToken = signAccessToken({
		sub: user._id.toString(),
		role: user.role,
	});

	const refreshJti = randomUUID();
	const refreshToken = signRefreshToken({
		sub: user._id.toString(),
		jti: refreshJti,
	});

	await set({
		key: `refresh:${user._id.toString()}:${refreshJti}`,
		value: "1",
		ttl: 7 * 24 * 60 * 60,
	});

	return {
		accessToken,
		refreshToken,
		user: {
			id: user._id,
			userName: user.userName,
			email: user.email,
			role: user.role,
		},
	};
}

export async function refreshAccessToken(data: RefreshTokenInput) {
	let payload: RefreshTokenPayload;
	try {
		payload = verifyRefreshToken(data.refreshToken);
	} catch {
		throw new UnauthorizedException("Invalid or expired refresh token");
	}

	const key = `refresh:${payload.sub}:${payload.jti}`;
	const isValid = await exists({ key });
	if (!isValid) {
		throw new UnauthorizedException("Refresh token has been revoked");
	}

	const user = await userRepository.findById(payload.sub);
	if (!user) {
		throw new UnauthorizedException("User not found");
	}

	await del({ key });

	const accessToken = signAccessToken({
		sub: user._id.toString(),
		role: user.role,
	});

	const newRefreshJti = randomUUID();
	const refreshToken = signRefreshToken({
		sub: user._id.toString(),
		jti: newRefreshJti,
	});

	await set({
		key: `refresh:${user._id.toString()}:${newRefreshJti}`,
		value: "1",
		ttl: 7 * 24 * 60 * 60,
	});

	return { accessToken, refreshToken };
}

export async function logoutUser(
	accessPayload: AccessTokenPayload,
	data: LogoutInput,
): Promise<void> {
	const ttl = accessPayload.exp - Math.floor(Date.now() / 1000);
	if (ttl > 0) {
		await set({
			key: `blacklist:${accessPayload.jti}`,
			value: "1",
			ttl,
		});
	}

	if (data.refreshToken) {
		try {
			const refreshPayload = verifyRefreshToken(data.refreshToken);
			await del({ key: `refresh:${refreshPayload.sub}:${refreshPayload.jti}` });
		} catch {
			// ignore invalid/expired refresh token on logout
		}
	}
}

export async function forgotPassword(data: ForgotPasswordInput): Promise<void> {
	const user = await userRepository.findByEmail(data.email);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	const otp = generateOtp();
	await set({
		key: `otp:reset:${user.email}`,
		value: hashOtp(otp),
		ttl: 600,
	});

	await sendEmail(
		user.email,
		"Reset your password",
		`<p>Hi ${user.userName},</p><p>Your password reset code is: <b>${otp}</b></p><p>This code expires in 10 minutes.</p>`,
	);
}

export async function resetPassword(data: ResetPasswordInput): Promise<void> {
	const user = await userRepository.findByEmail(data.email);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	const savedOtp = await get({ key: `otp:reset:${user.email}` });
	if (!savedOtp || !verifyOtp(data.otp, savedOtp)) {
		throw new BadRequestException("Invalid or expired OTP");
	}

	const hashedPassword = await hashPassword(data.password);
	await userRepository.updateOne(
		{ _id: user._id },
		{ password: hashedPassword },
	);
	await del({ key: `otp:reset:${user.email}` });
}

export async function loginWithGoogle(data: GoogleAuthInput) {
	let payload;
	try {
		const ticket = await googleClient.verifyIdToken({
			idToken: data.idToken,
			audience: env.GOOGLE_CLIENT_ID,
		});
		payload = ticket.getPayload();
	} catch {
		throw new UnauthorizedException("Invalid Google ID token");
	}

	if (!payload || !payload.email) {
		throw new UnauthorizedException("Invalid Google token payload");
	}

	let user = await userRepository.findByEmail(payload.email);

	if (!user) {
		user = await userRepository.create({
			userName: payload.name || payload.email.split("@")[0] || "User",
			email: payload.email,
			provider: Provider.GOOGLE,
			isConfirmed: true,
			...(payload.picture ? { profilePic: payload.picture } : {}),
		});
	}

	const accessToken = signAccessToken({
		sub: user._id.toString(),
		role: user.role,
	});

	const refreshJti = randomUUID();
	const refreshToken = signRefreshToken({
		sub: user._id.toString(),
		jti: refreshJti,
	});

	await set({
		key: `refresh:${user._id.toString()}:${refreshJti}`,
		value: "1",
		ttl: 7 * 24 * 60 * 60,
	});

	return {
		accessToken,
		refreshToken,
		user: {
			id: user._id,
			userName: user.userName,
			email: user.email,
			role: user.role,
			profilePic: user.profilePic,
		},
	};
}

export async function toggleTwoFactor(
	userId: string,
	data: ToggleTwoFactorInput,
) {
	const user = await userRepository.findByIdAndUpdate(userId, {
		twoFactorEnabled: data.enabled,
	});
	if (!user) {
		throw new NotFoundException("User not found");
	}

	return { twoFactorEnabled: user.twoFactorEnabled };
}

export async function verifyTwoFactor(data: VerifyTwoFactorInput) {
	const user = await userRepository.findByEmail(data.email);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	const savedOtp = await get({ key: `otp:2fa:${user.email}` });
	if (!savedOtp || !verifyOtp(data.otp, savedOtp)) {
		throw new BadRequestException("Invalid or expired OTP");
	}

	await del({ key: `otp:2fa:${user.email}` });

	const accessToken = signAccessToken({
		sub: user._id.toString(),
		role: user.role,
	});

	const refreshJti = randomUUID();
	const refreshToken = signRefreshToken({
		sub: user._id.toString(),
		jti: refreshJti,
	});

	await set({
		key: `refresh:${user._id.toString()}:${refreshJti}`,
		value: "1",
		ttl: 7 * 24 * 60 * 60,
	});

	return {
		accessToken,
		refreshToken,
		user: {
			id: user._id,
			userName: user.userName,
			email: user.email,
			role: user.role,
		},
	};
}

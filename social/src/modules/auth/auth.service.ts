import {
	BadRequestException,
	ConflictException,
	NotFoundException,
} from "../../common/exceptions/http.exceptions.ts";
import { hashPassword, hashPhone } from "../../common/security/hash.ts";
import { generateOtp, hashOtp, verifyOtp } from "../../common/security/otp.ts";
import { sendEmail } from "../../common/utils/email.ts";
import { del, get, set } from "../../db/redis.helpers.ts";
import { UserModel } from "../users/users.schema.ts";
import type {
	ConfirmEmailInput,
	RegisterInput,
	ResendOtpInput,
} from "./auth.schema.ts";

export async function registerUser(data: RegisterInput) {
	const existingUser = await UserModel.findOne({ email: data.email });
	if (existingUser) {
		throw new ConflictException("Email already exists");
	}

	const hashedPassword = await hashPassword(data.password);
	const hashedPhone = data.phone ? hashPhone(data.phone) : undefined;

	const user = await UserModel.create({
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
	const user = await UserModel.findOne({ email: data.email });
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

	await UserModel.updateOne({ _id: user._id }, { isConfirmed: true });

	await del({ key: `otp:confirm:${user.email}` });
}

export async function resendConfirmOtp(data: ResendOtpInput): Promise<void> {
	const user = await UserModel.findOne({ email: data.email });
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

import { ConflictException } from "../../common/exceptions/http.exceptions.ts";
import { hashPassword, hashPhone } from "../../common/security/hash.ts";
import { generateOtp, hashOtp } from "../../common/security/otp.ts";
import { sendEmail } from "../../common/utils/email.ts";
import { set } from "../../db/redis.helpers.ts";
import { UserModel } from "../users/users.schema.ts";
import type { RegisterInput } from "./auth.schema.ts";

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

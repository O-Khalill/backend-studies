import { createHmac, randomInt } from "crypto";
import { env } from "../../config/env.ts";

export function generateOtp(): string {
	return randomInt(100000, 999999).toString();
}

export function hashOtp(otp: string): string {
	return createHmac("sha256", env.OTP_SECRET).update(otp).digest("hex");
}

export function verifyOtp(plainOtp: string, hashedOtp: string): boolean {
	return hashOtp(plainOtp) === hashedOtp;
}

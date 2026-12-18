import bcrypt from "bcrypt";
import { createHmac } from "crypto";
import { env } from "../../config/env.ts";

export function hashPassword(password: string): Promise<string> {
	return bcrypt.hash(password, env.SALT_ROUNDS);
}

export function comparePassword(
	plainPassword: string,
	hashedPassword: string,
): Promise<boolean> {
	return bcrypt.compare(plainPassword, hashedPassword);
}

export function hashPhone(phone: string): string {
	return createHmac("sha256", env.PHONE_SECRET).update(phone).digest("hex");
}

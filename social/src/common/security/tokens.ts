import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import type { JwtPayload, Secret, SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.ts";
import { Role } from "../types.ts";

export interface AccessTokenPayload {
	sub: string;
	jti: string;
	role: Role;
	exp: number;
}
export interface RefreshTokenPayload {
	sub: string;
	jti: string;
	exp: number;
}

export function signAccessToken(
	payload: Omit<AccessTokenPayload, "jti" | "exp">,
	expiresIn: SignOptions["expiresIn"] = "30m", //30 minutes to make testing easier
): string {
	return jwt.sign({ ...payload, jti: randomUUID() }, env.ACCESS_SECRET, {
		expiresIn,
	});
}

export function signRefreshToken(
	payload: Omit<RefreshTokenPayload, "exp">,
	expiresIn: SignOptions["expiresIn"] = "7d",
): string {
	return jwt.sign({ ...payload }, env.REFRESH_SECRET, {
		expiresIn,
	});
}

export function verifyAccessToken(accessToken: string): AccessTokenPayload {
	const decodedAccessToken = jwt.verify(accessToken, env.ACCESS_SECRET);

	if (
		typeof decodedAccessToken === "string" ||
		!decodedAccessToken.sub ||
		!decodedAccessToken.jti
	) {
		throw new Error("Invalid Access Token");
	} else {
		return decodedAccessToken as AccessTokenPayload;
	}
}

export function verifyRefreshToken(refreshToken: string): RefreshTokenPayload {
	const decodedRefreshToken = jwt.verify(refreshToken, env.REFRESH_SECRET);

	if (
		typeof decodedRefreshToken === "string" ||
		!decodedRefreshToken.sub ||
		!decodedRefreshToken.jti
	) {
		throw new Error("Invalid refresh oken");
	} else {
		return decodedRefreshToken as RefreshTokenPayload;
	}
}

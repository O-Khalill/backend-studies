import type { AccessTokenPayload } from "./security/tokens.ts";

export enum Role {
	USER = "user",
	ADMIN = "admin",
}

export enum Gender {
	MALE = "male",
	FEMALE = "female",
}

export enum Provider {
	SYSTEM = "system",
	GOOGLE = "google",
}

declare global {
	namespace Express {
		interface Request {
			user?: AccessTokenPayload;
		}
	}
}

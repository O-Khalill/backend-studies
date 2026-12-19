import type { NextFunction, Request, Response } from "express";
import { expire, getTtl, incr } from "../../db/redis.helpers.ts";
import { TooManyRequestsException } from "../exceptions/http.exceptions.ts";

interface RateLimitOptions {
	name: string;
	max: number;
	windowSec: number;
}

export function rateLimit({ name, max, windowSec }: RateLimitOptions) {
	return async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		const key = `ratelimit:${name}:${req.ip}`;

		const count = await incr({ key });
		let remaining = await getTtl({ key });

		if (remaining < 0) {
			await expire({ key, ttl: windowSec });
			remaining = windowSec;
		}

		if (count > max) {
			res.set("Retry-After", String(remaining));
			next(
				new TooManyRequestsException(
					`Too many attempts. Try again in ${remaining} seconds.`,
				),
			);
			return;
		}

		next();
	};
}

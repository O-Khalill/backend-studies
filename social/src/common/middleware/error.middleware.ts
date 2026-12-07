import type { Request, Response, NextFunction } from "express";
import { AppError } from "../exceptions/app.error.ts";
import { env } from "../../config/env.ts";

export function globalErrorHandler(
	err: unknown,
	_req: Request,
	res: Response,
	_next: NextFunction,
): void {
	const isDev = env.NODE_ENV === "development";
	if (err instanceof AppError) {
		res.status(err.statusCode).json({
			error: err.message,
			errors: err.errors,
			stack: isDev ? err.stack : undefined,
		});
		return;
	}

	const message =
		isDev && err instanceof Error ? err.message : "internal server error";
	const stack = isDev && err instanceof Error ? err.stack : undefined;

	res.status(500).json({ error: message, stack });
}

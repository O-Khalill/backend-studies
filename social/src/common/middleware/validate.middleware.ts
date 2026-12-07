import type { z } from "zod";
import type { Request, Response, NextFunction } from "express";
import { BadRequestException } from "../exceptions/http.exceptions.ts";

export function validateSchema(schema: z.ZodType) {
	return (req: Request, _res: Response, next: NextFunction): void => {
		const result = schema.safeParse(req.body);

		if (!result.success) {
			const formattedErrors = result.error.issues.map((issue) => ({
				field: issue.path.join("."),
				message: issue.message,
			}));
			throw new BadRequestException("Validation failed", formattedErrors);
		}
		req.body = result.data;
		next();
	};
}

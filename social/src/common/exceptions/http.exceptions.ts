import { AppError } from "./app.error.ts";

export class NotFoundException extends AppError {
	constructor(message = "Not Found", errors?: unknown) {
		super(message, 404, errors);
	}
}
export class UnauthorizedException extends AppError {
	constructor(message = "Not authorised to do this task", errors?: unknown) {
		super(message, 401, errors);
	}
}
export class BadRequestException extends AppError {
	constructor(message = "Bad request", errors?: unknown) {
		super(message, 400, errors);
	}
}
export class ForbiddenException extends AppError {
	constructor(message = "Forbidden Request", errors?: unknown) {
		super(message, 403, errors);
	}
}

export class ConflictException extends AppError {
	constructor(message = "Conflict", errors?: unknown) {
		super(message, 409, errors);
	}
}

export class TooManyRequestsException extends AppError {
	constructor(message = "Too many requests", errors?: unknown) {
		super(message, 429, errors);
	}
}

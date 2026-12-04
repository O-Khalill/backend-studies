import express, { json } from "express";
import { NotFoundException } from "./common/exceptions/httpExceptions.ts";
import { globalErrorHandler } from "./common/middleware/error.middleware.ts";
import { env } from "./config/env.ts";
import { connectDB } from "./db/index.ts";

async function bootStrap(): Promise<void> {
	const app = express();
	app.use(json());
	connectDB();
	app.get("/test", () => {
		throw new NotFoundException();
	});
	app.use(globalErrorHandler);
	app.listen(env.PORT, () => {
		console.log("app running on port " + env.PORT);
	});
}

bootStrap();

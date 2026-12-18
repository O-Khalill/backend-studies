import express, { json } from "express";
import { NotFoundException } from "./common/exceptions/http.exceptions.ts";
import { globalErrorHandler } from "./common/middleware/error.middleware.ts";
import { env } from "./config/env.ts";
import { connectDB } from "./db/db.connection.ts";
import { redisConnect } from "./db/redis.connect.ts";

async function bootStrap(): Promise<void> {
	const app = express();
	app.use(json());
	await connectDB();
	await redisConnect();
	app.get("/test", () => {
		throw new NotFoundException();
	});
	app.use(globalErrorHandler);
	app.listen(env.PORT, () => {
		console.log("app running on port " + env.PORT);
	});
}

bootStrap();

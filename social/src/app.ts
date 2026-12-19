import cors from "cors";
import express, { json } from "express";
import helmet from "helmet";
import { NotFoundException } from "./common/exceptions/http.exceptions.ts";
import { globalErrorHandler } from "./common/middleware/error.middleware.ts";
import { env } from "./config/env.ts";
import { connectDB } from "./db/db.connection.ts";
import { redisConnect } from "./db/redis.connect.ts";
import { authRouter } from "./modules/auth/auth.controller.ts";
import { usersRouter } from "./modules/users/users.controller.ts";

async function bootStrap(): Promise<void> {
	const app = express();
	app.use(helmet());
	app.use(cors());
	app.use(json());

	await connectDB();
	await redisConnect();

	app.use("/auth", authRouter);
	app.use("/users", usersRouter);

	app.use(() => {
		throw new NotFoundException("Route not found");
	});
	app.use(globalErrorHandler);

	app.listen(env.PORT, () => {
		console.log("app running on port " + env.PORT);
	});
}

bootStrap();

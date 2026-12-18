import { createClient } from "redis";
import { env } from "../config/env.ts";

export const redisClient = createClient({
	url: env.REDIS_URL,
});

redisClient.on("error", (err) => {
	console.error("REDIS CLIENT ERROR:", err);
});

export async function redisConnect(): Promise<void> {
	try {
		await redisClient.connect();
		console.log("REDIS CONNECTED SUCCESSFULLY");
	} catch (error) {
		console.error("REDIS COULDN'T CONNECT:", error);
		process.exit(1);
	}
}

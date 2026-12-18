import "dotenv/config";

export const env = {
	NODE_ENV: process.env.NODE_ENV || "development",
	PORT: Number(process.env.PORT) || 3000,
	MONGO_URI: String(process.env.MONGO_URI),
	ACCESS_SECRET: String(process.env.ACCESS_SECRET),
	REFRESH_SECRET: String(process.env.REFRESH_SECRET),
	REDIS_URL: String(process.env.REDIS_URL),
};

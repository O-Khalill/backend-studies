import "dotenv/config";

export const env = {
	NODE_ENV: process.env.NODE_ENV || "development",
	PORT: Number(process.env.PORT) || 3000,
	MONGO_URI: String(process.env.MONGO_URI),
	SALT_ROUNDS: Number(process.env.SALT_ROUNDS) || 10,
	ACCESS_SECRET: String(process.env.ACCESS_SECRET),
	REFRESH_SECRET: String(process.env.REFRESH_SECRET),
	PHONE_SECRET: String(process.env.PHONE_SECRET),
	GOOGLE_CLIENT_ID: String(process.env.GOOGLE_CLIENT_ID),
	REDIS_URL: String(process.env.REDIS_URL),
	EMAIL_HOST: String(process.env.EMAIL_HOST),
	EMAIL_PORT: Number(process.env.EMAIL_PORT) || 587,
	EMAIL_USER: String(process.env.EMAIL_USER),
	EMAIL_PASS: String(process.env.EMAIL_PASS),
	OTP_SECRET: String(process.env.OTP_SECRET),
	AWS_REGION: String(process.env.AWS_REGION || "auto"),
	AWS_ENDPOINT: String(process.env.AWS_ENDPOINT || ""),
	AWS_ACCESS_KEY_ID: String(process.env.AWS_ACCESS_KEY_ID || ""),
	AWS_SECRET_ACCESS_KEY: String(process.env.AWS_SECRET_ACCESS_KEY || ""),
	AWS_BUCKET_NAME: String(process.env.AWS_BUCKET_NAME || ""),
};

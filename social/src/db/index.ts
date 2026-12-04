import mongoose from "mongoose";
import { env } from "../config/env.ts";
export async function connectDB() {
	try {
		await mongoose.connect(env.MONGO_URI);
		console.log("MONGODB CONNECTED SUCCESSFULLY");
	} catch (error) {
		console.log("MONGODB CONNECTION FAILED: " + error);
		process.exit(1);
	}
}

import nodemailer from "nodemailer";
import { env } from "../../config/env.ts";

const transporter = nodemailer.createTransport({
	host: env.EMAIL_HOST,
	port: env.EMAIL_PORT,
	secure: env.EMAIL_PORT === 465,
	auth: {
		user: env.EMAIL_USER,
		pass: env.EMAIL_PASS,
	},
});

export async function sendEmail(
	to: string,
	subject: string,
	html: string,
): Promise<void> {
	await transporter.sendMail({
		from: env.EMAIL_USER,
		to,
		subject,
		html,
	});
}

import {
	DeleteObjectCommand,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import path from "path";
import { env } from "../../config/env.ts";

const s3Client = new S3Client({
	region: env.AWS_REGION,
	...(env.AWS_ENDPOINT ? { endpoint: env.AWS_ENDPOINT } : {}),
	credentials: {
		accessKeyId: env.AWS_ACCESS_KEY_ID,
		secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
	},
});

export async function uploadFileToS3(
	file: Express.Multer.File,
	folder: string,
): Promise<string> {
	const ext = path.extname(file.originalname);
	const key = `${folder}/${randomUUID()}${ext}`;

	await s3Client.send(
		new PutObjectCommand({
			Bucket: env.AWS_BUCKET_NAME,
			Key: key,
			Body: file.buffer,
			ContentType: file.mimetype,
		}),
	);

	return key;
}

export async function deleteFileFromS3(key: string): Promise<void> {
	await s3Client.send(
		new DeleteObjectCommand({
			Bucket: env.AWS_BUCKET_NAME,
			Key: key,
		}),
	);
}

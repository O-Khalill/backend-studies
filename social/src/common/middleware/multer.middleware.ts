import multer from "multer";
import { BadRequestException } from "../exceptions/http.exceptions.ts";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const uploadImage = multer({
	storage: multer.memoryStorage(),
	limits: {
		fileSize: 5 * 1024 * 1024, // 5MB
	},
	fileFilter: (_req, file, cb) => {
		if (!ALLOWED_TYPES.includes(file.mimetype)) {
			cb(new BadRequestException("Only JPEG, PNG, and WebP images are allowed"));
			return;
		}
		cb(null, true);
	},
});

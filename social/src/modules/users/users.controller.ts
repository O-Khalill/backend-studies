import { Router, type Request, type Response } from "express";
import { authenticate } from "../../common/middleware/auth.middleware.ts";
import { uploadImage } from "../../common/middleware/multer.middleware.ts";
import { validateSchema } from "../../common/middleware/validate.middleware.ts";
import {
	followUser,
	getProfile,
	getPublicProfile,
	getSuggestions,
	searchUsers,
	unfollowUser,
	updateCoverPic,
	updatePrivacy,
	updateProfile,
	updateProfilePic,
} from "./users.service.ts";
import {
	privacySchema,
	updateProfileSchema,
	type PrivacyInput,
	type UpdateProfileInput,
} from "./users.validation.ts";

export const usersRouter = Router();

usersRouter.get(
	"/profile",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		const user = await getProfile(req.user!.sub);
		res.status(200).json({ user });
	},
);

usersRouter.patch(
	"/profile",
	authenticate,
	validateSchema(updateProfileSchema),
	async (req: Request, res: Response): Promise<void> => {
		const user = await updateProfile(
			req.user!.sub,
			req.body as UpdateProfileInput,
		);
		res.status(200).json({
			message: "Profile updated successfully",
			user,
		});
	},
);

usersRouter.patch(
	"/privacy",
	authenticate,
	validateSchema(privacySchema),
	async (req: Request, res: Response): Promise<void> => {
		const result = await updatePrivacy(
			req.user!.sub,
			req.body as PrivacyInput,
		);
		res.status(200).json({
			message: "Privacy setting updated successfully",
			...result,
		});
	},
);

usersRouter.patch(
	"/profile-pic",
	authenticate,
	uploadImage.single("image"),
	async (req: Request, res: Response): Promise<void> => {
		const result = await updateProfilePic(req.user!.sub, req.file);
		res.status(200).json({
			message: "Profile picture updated successfully",
			...result,
		});
	},
);

usersRouter.patch(
	"/cover-pic",
	authenticate,
	uploadImage.single("image"),
	async (req: Request, res: Response): Promise<void> => {
		const result = await updateCoverPic(req.user!.sub, req.file);
		res.status(200).json({
			message: "Cover picture updated successfully",
			...result,
		});
	},
);

usersRouter.get(
	"/search",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		const query = String(req.query.q ?? "").trim();
		const page = Math.max(1, Number(req.query.page) || 1);
		const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 10));
		const result = await searchUsers(req.user!.sub, query, page, limit);
		res.status(200).json(result);
	},
);

usersRouter.get(
	"/suggestions",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		const page = Math.max(1, Number(req.query.page) || 1);
		const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 10));
		const result = await getSuggestions(req.user!.sub, page, limit);
		res.status(200).json(result);
	},
);

usersRouter.get(
	"/:id",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		const user = await getPublicProfile(
			req.user!.sub,
			String(req.params.id),
		);
		res.status(200).json({ user });
	},
);

usersRouter.post(
	"/:id/follow",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		await followUser(req.user!.sub, String(req.params.id));
		res.status(200).json({ message: "User followed successfully" });
	},
);

usersRouter.delete(
	"/:id/follow",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		await unfollowUser(req.user!.sub, String(req.params.id));
		res.status(200).json({ message: "User unfollowed successfully" });
	},
);

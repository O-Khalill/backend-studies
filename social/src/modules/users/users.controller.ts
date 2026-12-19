import { Router, type Request, type Response } from "express";
import { authenticate } from "../../common/middleware/auth.middleware.ts";
import { validateSchema } from "../../common/middleware/validate.middleware.ts";
import {
	followUser,
	getProfile,
	getPublicProfile,
	unfollowUser,
	updateProfile,
} from "./users.service.ts";
import {
	updateProfileSchema,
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

usersRouter.get(
	"/:id",
	authenticate,
	async (req: Request, res: Response): Promise<void> => {
		const user = await getPublicProfile(String(req.params.id));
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

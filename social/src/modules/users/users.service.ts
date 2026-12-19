import {
	BadRequestException,
	NotFoundException,
} from "../../common/exceptions/http.exceptions.ts";
import { hashPhone } from "../../common/security/hash.ts";
import { deleteFileFromS3, uploadFileToS3 } from "../../common/utils/s3.ts";
import { userRepository } from "./users.repository.ts";
import type {
	PrivacyInput,
	UpdateProfileInput,
} from "./users.validation.ts";

export async function getProfile(userId: string) {
	const user = await userRepository.findById(userId);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	return {
		id: user._id,
		userName: user.userName,
		email: user.email,
		gender: user.gender,
		DOB: user.DOB,
		role: user.role,
		profilePic: user.profilePic,
		coverPic: user.coverPic,
		isConfirmed: user.isConfirmed,
		isPrivate: user.isPrivate,
		followersCount: user.followers.length,
		followingCount: user.following.length,
	};
}

export async function getPublicProfile(
	currentUserId: string,
	targetUserId: string,
) {
	const user = await userRepository.findById(targetUserId);
	if (!user || user.isDeleted) {
		throw new NotFoundException("User not found");
	}

	const isOwner = currentUserId === targetUserId;
	const isFollower = user.followers.some(
		(id) => id.toString() === currentUserId,
	);

	if (user.isPrivate && !isOwner && !isFollower) {
		return {
			id: user._id,
			userName: user.userName,
			profilePic: user.profilePic,
			isPrivate: true,
		};
	}

	return {
		id: user._id,
		userName: user.userName,
		gender: user.gender,
		profilePic: user.profilePic,
		coverPic: user.coverPic,
		isPrivate: user.isPrivate,
		followersCount: user.followers.length,
		followingCount: user.following.length,
	};
}

export async function updateProfile(userId: string, data: UpdateProfileInput) {
	const updateData: Record<string, unknown> = {};
	if (data.userName !== undefined) updateData.userName = data.userName;
	if (data.phone !== undefined) updateData.phone = hashPhone(data.phone);
	if (data.gender !== undefined) updateData.gender = data.gender;
	if (data.DOB !== undefined) updateData.DOB = data.DOB;
	if (data.isPrivate !== undefined) updateData.isPrivate = data.isPrivate;

	const user = await userRepository.findByIdAndUpdate(userId, updateData);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	return {
		id: user._id,
		userName: user.userName,
		email: user.email,
		gender: user.gender,
		DOB: user.DOB,
		role: user.role,
		profilePic: user.profilePic,
		coverPic: user.coverPic,
		isPrivate: user.isPrivate,
	};
}

export async function updatePrivacy(userId: string, data: PrivacyInput) {
	const user = await userRepository.findByIdAndUpdate(userId, {
		isPrivate: data.isPrivate,
	});
	if (!user) {
		throw new NotFoundException("User not found");
	}

	return { isPrivate: user.isPrivate };
}

export async function updateProfilePic(
	userId: string,
	file: Express.Multer.File | undefined,
) {
	if (!file) {
		throw new BadRequestException("Image file is required");
	}

	const user = await userRepository.findById(userId);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	const key = await uploadFileToS3(file, "users/profile");

	if (user.profilePic && !user.profilePic.startsWith("http")) {
		await deleteFileFromS3(user.profilePic);
	}

	await userRepository.updateOne({ _id: user._id }, { profilePic: key });
	return { profilePic: key };
}

export async function updateCoverPic(
	userId: string,
	file: Express.Multer.File | undefined,
) {
	if (!file) {
		throw new BadRequestException("Image file is required");
	}

	const user = await userRepository.findById(userId);
	if (!user) {
		throw new NotFoundException("User not found");
	}

	const key = await uploadFileToS3(file, "users/cover");

	if (user.coverPic && !user.coverPic.startsWith("http")) {
		await deleteFileFromS3(user.coverPic);
	}

	await userRepository.updateOne({ _id: user._id }, { coverPic: key });
	return { coverPic: key };
}

export async function searchUsers(
	currentUserId: string,
	query: string,
	page = 1,
	limit = 10,
) {
	const result = await userRepository.findPaginated(
		{
			_id: { $ne: currentUserId },
			isDeleted: { $ne: true },
			userName: { $regex: query, $options: "i" },
		},
		page,
		limit,
	);

	return {
		users: result.items.map((user) => ({
			id: user._id,
			userName: user.userName,
			profilePic: user.profilePic,
			isPrivate: user.isPrivate,
		})),
		page: result.page,
		limit: result.limit,
		total: result.total,
		totalPages: result.totalPages,
	};
}

export async function getSuggestions(
	currentUserId: string,
	page = 1,
	limit = 10,
) {
	const currentUser = await userRepository.findById(currentUserId);
	if (!currentUser) {
		throw new NotFoundException("User not found");
	}

	const excludedIds = [currentUser._id, ...currentUser.following];
	const result = await userRepository.findPaginated(
		{
			_id: { $nin: excludedIds },
			isDeleted: { $ne: true },
			userName: { $exists: true, $ne: "" },
		},
		page,
		limit,
	);

	return {
		users: result.items.map((user) => ({
			id: user._id,
			userName: user.userName,
			profilePic: user.profilePic,
			isPrivate: user.isPrivate,
		})),
		page: result.page,
		limit: result.limit,
		total: result.total,
		totalPages: result.totalPages,
	};
}

export async function followUser(
	currentUserId: string,
	targetUserId: string,
): Promise<void> {
	if (currentUserId === targetUserId) {
		throw new BadRequestException("You cannot follow yourself");
	}

	const targetUser = await userRepository.findById(targetUserId);
	if (!targetUser || targetUser.isDeleted) {
		throw new NotFoundException("User not found");
	}

	await userRepository.updateOne(
		{ _id: currentUserId },
		{ $addToSet: { following: targetUserId } },
	);

	await userRepository.updateOne(
		{ _id: targetUserId },
		{ $addToSet: { followers: currentUserId } },
	);
}

export async function unfollowUser(
	currentUserId: string,
	targetUserId: string,
): Promise<void> {
	if (currentUserId === targetUserId) {
		throw new BadRequestException("You cannot unfollow yourself");
	}

	const targetUser = await userRepository.findById(targetUserId);
	if (!targetUser || targetUser.isDeleted) {
		throw new NotFoundException("User not found");
	}

	await userRepository.updateOne(
		{ _id: currentUserId },
		{ $pull: { following: targetUserId } },
	);

	await userRepository.updateOne(
		{ _id: targetUserId },
		{ $pull: { followers: currentUserId } },
	);
}

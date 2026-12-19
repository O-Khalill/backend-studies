import {
	BadRequestException,
	NotFoundException,
} from "../../common/exceptions/http.exceptions.ts";
import { hashPhone } from "../../common/security/hash.ts";
import { userRepository } from "./users.repository.ts";
import type { UpdateProfileInput } from "./users.validation.ts";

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
	};
}

export async function getPublicProfile(userId: string) {
	const user = await userRepository.findById(userId);
	if (!user || user.isDeleted) {
		throw new NotFoundException("User not found");
	}

	return {
		id: user._id,
		userName: user.userName,
		gender: user.gender,
		profilePic: user.profilePic,
		coverPic: user.coverPic,
	};
}

export async function updateProfile(userId: string, data: UpdateProfileInput) {
	const updateData: Record<string, unknown> = {};
	if (data.userName !== undefined) updateData.userName = data.userName;
	if (data.phone !== undefined) updateData.phone = hashPhone(data.phone);
	if (data.gender !== undefined) updateData.gender = data.gender;
	if (data.DOB !== undefined) updateData.DOB = data.DOB;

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

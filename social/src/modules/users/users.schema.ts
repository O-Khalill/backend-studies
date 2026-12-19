import mongoose, { Schema, type Document, type Types } from "mongoose";
import { Gender, Provider, Role } from "../../common/types.ts";

export interface IUser extends Document {
	userName: string;
	email: string;
	password?: string;
	phone?: string;
	gender: Gender;
	DOB?: Date;
	role: Role;
	provider: Provider;
	isConfirmed: boolean;
	isDeleted: boolean;
	isPrivate: boolean;
	twoFactorEnabled: boolean;
	profilePic?: string;
	coverPic?: string;
	followers: Types.ObjectId[];
	following: Types.ObjectId[];
	createdAt: Date;
	updatedAt: Date;
}

const userSchema = new Schema<IUser>(
	{
		userName: {
			type: String,
			required: true,
			minlength: 2,
			maxlength: 50,
			trim: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		password: {
			type: String,
		},
		phone: {
			type: String,
			unique: true,
			sparse: true,
		},
		gender: {
			type: String,
			enum: Object.values(Gender),
			default: Gender.MALE,
		},
		DOB: {
			type: Date,
		},
		role: {
			type: String,
			enum: Object.values(Role),
			default: Role.USER,
		},
		provider: {
			type: String,
			enum: Object.values(Provider),
			default: Provider.SYSTEM,
		},
		isConfirmed: {
			type: Boolean,
			default: false,
		},
		isDeleted: {
			type: Boolean,
			default: false,
		},
		isPrivate: {
			type: Boolean,
			default: false,
		},
		twoFactorEnabled: {
			type: Boolean,
			default: false,
		},
		profilePic: {
			type: String,
		},
		coverPic: {
			type: String,
		},
		followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
		following: [{ type: Schema.Types.ObjectId, ref: "User" }],
	},
	{ timestamps: true },
);

export const UserModel = mongoose.model<IUser>("User", userSchema);

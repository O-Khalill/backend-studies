import { DBRepository } from "../../db/db.repository.ts";
import { UserModel, type IUser } from "./users.schema.ts";

class UserRepository extends DBRepository<IUser> {
	constructor() {
		super(UserModel);
	}

	async findByEmail(email: string) {
		return this.findOne({ email });
	}
}

export const userRepository = new UserRepository();

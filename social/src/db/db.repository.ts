import type {
	Model,
	QueryFilter,
	UpdateQuery,
	UpdateResult,
} from "mongoose";

export class DBRepository<T> {
	protected readonly model: Model<T>;

	constructor(model: Model<T>) {
		this.model = model;
	}

	async create(data: Partial<T>) {
		return this.model.create(data);
	}

	async findOne(filter: QueryFilter<T>) {
		return this.model.findOne(filter);
	}

	async findById(id: string) {
		return this.model.findById(id);
	}

	async find(filter: QueryFilter<T> = {}) {
		return this.model.find(filter);
	}

	async updateOne(
		filter: QueryFilter<T>,
		update: UpdateQuery<T>,
	): Promise<UpdateResult> {
		return this.model.updateOne(filter, update);
	}

	async findByIdAndUpdate(id: string, update: UpdateQuery<T>) {
		return this.model.findByIdAndUpdate(id, update, { new: true });
	}

	async deleteOne(filter: QueryFilter<T>) {
		return this.model.deleteOne(filter);
	}
}

import { redisClient } from "./redis.connect.ts";

interface SetParams {
	key: string;
	value: string;
	ttl?: number | undefined;
}

interface KeyParam {
	key: string;
}

interface ExpireParams {
	key: string;
	ttl: number;
}

export async function set(setObj: SetParams): Promise<void> {
	await redisClient.set(
		setObj.key,
		setObj.value,
		setObj.ttl !== undefined
			? { expiration: { type: "EX", value: setObj.ttl } }
			: {},
	);
}
export async function get(keyObj: KeyParam) {
	return redisClient.get(keyObj.key);
}


export function getDel(keyObj: KeyParam) {
	return redisClient.getDel(keyObj.key);
}

export function del(keyObj: KeyParam) {
	return redisClient.del(keyObj.key);
}

export async function exists(keyObj: KeyParam): Promise<boolean> {
	return (await redisClient.exists(keyObj.key)) === 1;
}

export function incr(keyObj: KeyParam) {
	return redisClient.incr(keyObj.key);
}

export function expire(expireObj: ExpireParams) {
	return redisClient.expire(expireObj.key, expireObj.ttl);
}

export function getTtl(keyObj: KeyParam) {
	return redisClient.ttl(keyObj.key);
}
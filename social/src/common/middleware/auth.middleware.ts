import type { NextFunction, Request, Response } from "express";
import { exists } from "../../db/redis.helpers.ts";
import { UnauthorizedException } from "../exceptions/http.exceptions.ts";
import type { AccessTokenPayload } from "../security/tokens.ts";
import { verifyAccessToken } from "../security/tokens.ts";

export async function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        throw new UnauthorizedException("Missing or invalid authorization header");
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
        throw new UnauthorizedException("Missing access token");
    }

    let payload: AccessTokenPayload;
    try {
        payload = verifyAccessToken(token);
    } catch {
        throw new UnauthorizedException("Invalid or expired access token");
    }

    const isBlacklisted = await exists({ key: `blacklist:${payload.jti}` });
    if (isBlacklisted) {
        throw new UnauthorizedException("Token has been revoked");
    }

    req.user = payload;
    next();
}
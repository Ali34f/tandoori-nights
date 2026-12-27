import type { NextFunction, Request, Response } from "express";
import { ENV } from "../config/env.js";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  verifySessionToken,
  type SessionTokenPayload,
} from "../lib/jwt.js";
import {
  findUserById,
  isTokenJtiRevoked,
  sanitizeUser,
  type UserAccount,
} from "../lib/store.js";

export interface AuthenticatedRequest extends Request {
  user?: UserAccount;
  tokenPayload?: SessionTokenPayload;
}

export function extractRawToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = req.cookies as Record<string, string> | undefined;
  const cookieToken = cookies?.[SESSION_COOKIE_NAME];
  return cookieToken || null;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const rawToken = extractRawToken(req);
  if (!rawToken) {
    res.status(401).json({
      error: "Unauthorized. Provide a valid session cookie or Bearer token.",
    });
    return;
  }

  const payload = verifySessionToken(rawToken);
  if (!payload || isTokenJtiRevoked(payload.jti)) {
    res.status(401).json({
      error: "Unauthorized. Session expired, revoked, or invalid.",
    });
    return;
  }

  const userRecord = findUserById(payload.sub);
  if (!userRecord) {
    res.status(401).json({ error: "Unauthorized. Account no longer exists." });
    return;
  }

  req.user = sanitizeUser(userRecord);
  req.tokenPayload = payload;
  next();
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: ENV.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.cookie(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: ENV.NODE_ENV === "production",
    maxAge: 0,
  });
}

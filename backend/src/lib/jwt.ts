import { createHmac, timingSafeEqual } from "node:crypto";
import { ENV } from "../config/env.js";

export const SESSION_COOKIE_NAME = "tn_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionTokenPayload {
  sub: string;
  email: string;
  role: "customer";
  jti: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(input: string): Buffer {
  const padded =
    input.replace(/-/g, "+").replace(/_/g, "/") +
    "===".slice((input.length + 3) % 4);
  return Buffer.from(padded, "base64");
}

export function signSessionToken(
  userId: string,
  email: string,
  jti: string
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload: SessionTokenPayload = {
    sub: userId,
    email,
    role: "customer",
    jti,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };

  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(payload))}`;
  const sig = createHmac("sha256", ENV.AUTH_SECRET)
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(sig)}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, sigB64] = parts;
    const signingInput = `${headerB64}.${payloadB64}`;

    const expectedSig = createHmac("sha256", ENV.AUTH_SECRET)
      .update(signingInput)
      .digest();
    const actualSig = base64UrlDecode(sigB64);

    if (expectedSig.length !== actualSig.length) return null;
    if (!timingSafeEqual(expectedSig, actualSig)) return null;

    const payload = JSON.parse(
      base64UrlDecode(payloadB64).toString("utf8")
    ) as SessionTokenPayload;

    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.email || !payload.exp || payload.exp < now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

import jsonwebtoken from "jsonwebtoken";
import { env } from "../env.js";

// jsonwebtoken is CommonJS; under ESM the callable API can sit on `.default`.
const jwt = (jsonwebtoken as unknown as { default?: typeof jsonwebtoken }).default ?? jsonwebtoken;

export interface TokenPayload {
  sub: string; // user id
  email: string;
}

const ACCESS_TTL = "15m";
const REFRESH_TTL = "7d";

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.accessSecret, { expiresIn: ACCESS_TTL });
}

export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.refreshSecret, { expiresIn: REFRESH_TTL });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.accessSecret) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.refreshSecret) as TokenPayload;
}

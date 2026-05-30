import { Router } from "express";
import { prisma } from "../prisma.js";
import { createAuthService, AuthError } from "../services/authService.js";
import { registerSchema, loginSchema } from "../validators.js";
import { verifyRefreshToken, signAccessToken } from "../auth/tokens.js";
import { env } from "../env.js";

const auth = createAuthService(prisma);
export const authRouter = Router();

const REFRESH_COOKIE = "refreshToken";
const cookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/auth",
};

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: parsed.error.issues[0].message });
  }
  try {
    const { email, password, name } = parsed.data;
    const result = await auth.register(email, password, name);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOptions);
    return res.status(201).json({ user: result.user, accessToken: result.accessToken });
  } catch (err) {
    if (err instanceof AuthError) return res.status(err.status).json({ error: err.message });
    throw err;
  }
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({ error: parsed.error.issues[0].message });
  }
  try {
    const { email, password } = parsed.data;
    const result = await auth.login(email, password);
    res.cookie(REFRESH_COOKIE, result.refreshToken, cookieOptions);
    return res.json({ user: result.user, accessToken: result.accessToken });
  } catch (err) {
    if (err instanceof AuthError) return res.status(err.status).json({ error: err.message });
    throw err;
  }
});

authRouter.post("/refresh", (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) return res.status(401).json({ error: "Sem refresh token" });
  try {
    const payload = verifyRefreshToken(token);
    const accessToken = signAccessToken({ sub: payload.sub, email: payload.email });
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: "Refresh token inválido" });
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(REFRESH_COOKIE, { path: "/auth" });
  return res.status(204).end();
});

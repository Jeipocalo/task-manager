import type { PrismaClient } from "@prisma/client";
import { hashPassword, verifyPassword } from "../auth/password.js";
import { signAccessToken, signRefreshToken } from "../auth/tokens.js";

export class AuthError extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

/**
 * Auth use-cases. The Prisma client is injected so the service can be
 * unit-tested with a mock (see tests/authService.test.ts).
 */
export function createAuthService(prisma: PrismaClient) {
  async function register(email: string, password: string, name?: string) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AuthError("Email já cadastrado", 409);

    const user = await prisma.user.create({
      data: { email, password: await hashPassword(password), name },
    });
    return issueTokens(user.id, user.email);
  }

  async function login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AuthError("Credenciais inválidas", 401);

    const ok = await verifyPassword(password, user.password);
    if (!ok) throw new AuthError("Credenciais inválidas", 401);

    return issueTokens(user.id, user.email);
  }

  function issueTokens(id: string, email: string) {
    const payload = { sub: id, email };
    return {
      user: { id, email },
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    };
  }

  return { register, login };
}

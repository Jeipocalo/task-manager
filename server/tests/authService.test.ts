import { describe, it, expect, vi, beforeEach } from "vitest";
import { createAuthService, AuthError } from "../src/services/authService.js";
import { hashPassword } from "../src/auth/password.js";

/** Minimal in-memory mock of the Prisma user delegate. */
function mockPrisma(seed: { id: string; email: string; password: string }[] = []) {
  const users = [...seed];
  return {
    user: {
      findUnique: vi.fn(async ({ where }: { where: { email: string } }) =>
        users.find((u) => u.email === where.email) ?? null
      ),
      create: vi.fn(async ({ data }: { data: { email: string; password: string } }) => {
        const user = { id: `id-${users.length + 1}`, ...data };
        users.push(user);
        return user;
      }),
    },
  } as never;
}

describe("authService.register", () => {
  let prisma: ReturnType<typeof mockPrisma>;

  beforeEach(() => {
    prisma = mockPrisma();
  });

  it("creates a user and returns tokens", async () => {
    const auth = createAuthService(prisma);
    const result = await auth.register("new@user.com", "secret123");
    expect(result.user.email).toBe("new@user.com");
    expect(result.accessToken).toBeTypeOf("string");
    expect(result.refreshToken).toBeTypeOf("string");
  });

  it("rejects a duplicate email", async () => {
    const auth = createAuthService(prisma);
    await auth.register("dup@user.com", "secret123");
    await expect(auth.register("dup@user.com", "secret123")).rejects.toBeInstanceOf(
      AuthError
    );
  });
});

describe("authService.login", () => {
  it("logs in with valid credentials", async () => {
    const hash = await hashPassword("secret123");
    const prisma = mockPrisma([{ id: "id-1", email: "me@user.com", password: hash }]);
    const auth = createAuthService(prisma);
    const result = await auth.login("me@user.com", "secret123");
    expect(result.user.id).toBe("id-1");
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("secret123");
    const prisma = mockPrisma([{ id: "id-1", email: "me@user.com", password: hash }]);
    const auth = createAuthService(prisma);
    await expect(auth.login("me@user.com", "wrong")).rejects.toMatchObject({
      status: 401,
    });
  });

  it("rejects an unknown user", async () => {
    const auth = createAuthService(mockPrisma());
    await expect(auth.login("ghost@user.com", "x")).rejects.toBeInstanceOf(AuthError);
  });
});

import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../src/auth/password.js";

describe("password hashing", () => {
  it("hashes a password to something different from the plaintext", async () => {
    const hash = await hashPassword("supersecret");
    expect(hash).not.toBe("supersecret");
    expect(hash.length).toBeGreaterThan(20);
  });

  it("verifies a correct password", async () => {
    const hash = await hashPassword("supersecret");
    expect(await verifyPassword("supersecret", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("supersecret");
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
});

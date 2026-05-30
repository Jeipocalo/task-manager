import { describe, it, expect } from "vitest";
import {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../src/auth/tokens.js";

describe("jwt tokens", () => {
  const payload = { sub: "user-1", email: "a@b.com" };

  it("signs and verifies an access token round-trip", () => {
    const token = signAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe("user-1");
    expect(decoded.email).toBe("a@b.com");
  });

  it("signs and verifies a refresh token round-trip", () => {
    const token = signRefreshToken(payload);
    const decoded = verifyRefreshToken(token);
    expect(decoded.sub).toBe("user-1");
  });

  it("rejects an access token verified with the refresh verifier", () => {
    const token = signAccessToken(payload);
    expect(() => verifyRefreshToken(token)).toThrow();
  });
});

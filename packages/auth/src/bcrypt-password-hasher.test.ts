import { describe, expect, it } from "vitest";
import { BcryptPasswordHasher } from "./bcrypt-password-hasher";

describe("BcryptPasswordHasher", () => {
  it("hashes a password and verifies the correct plain text against it", async () => {
    const hasher = new BcryptPasswordHasher();

    const hash = await hasher.hash("pikachu123");

    expect(hash).not.toBe("pikachu123");
    await expect(hasher.verify("pikachu123", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hasher = new BcryptPasswordHasher();

    const hash = await hasher.hash("pikachu123");

    await expect(hasher.verify("wrong-password", hash)).resolves.toBe(false);
  });
});

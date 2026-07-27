// Pulls in the next-auth module augmentation without an `import` statement, which webpack
// tries (and fails) to resolve as a runtime module since the file has no JS emit.
// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="./types.d.ts" />
export { BcryptPasswordHasher } from "./bcrypt-password-hasher";
export { CryptoTokenGenerator } from "./crypto-token-generator";
export { createAuthConfig, type AuthConfigDependencies } from "./auth-config";
export { EmailNotVerifiedSignin } from "./errors";
export { requireUserId } from "./require-user-id";

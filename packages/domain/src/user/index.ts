export type { User, PublicUser } from "./entities/user";
export { toPublicUser, isEmailVerified } from "./entities/user";
export type { AccountToken } from "./entities/account-token";
export { isConsumed, isExpired, isUsable } from "./entities/account-token";

export type { AccountTokenPurpose } from "./value-objects/account-token-purpose";
export {
  ACCOUNT_TOKEN_PURPOSES,
  isAccountTokenPurpose,
} from "./value-objects/account-token-purpose";
export { emailSchema, passwordSchema, nameSchema } from "./value-objects/credentials-schema";

export type { UserRepository, CreateUserData } from "./ports/user-repository";
export type { PasswordHasher } from "./ports/password-hasher";
export type {
  AccountTokenRepository,
  CreateAccountTokenData,
} from "./ports/account-token-repository";
export type { TokenGenerator } from "./ports/token-generator";
export type { AccountNotifier, AccountNotification } from "./ports/account-notifier";

export {
  AccountTokenIssuer,
  EMAIL_VERIFICATION_TTL_MS,
  PASSWORD_RESET_TTL_MS,
  ISSUE_COOLDOWN_MS,
} from "./services/account-token-issuer";

export { GetCurrentUser } from "./use-cases/get-current-user";
export {
  RegisterUser,
  registerUserInputSchema,
  type RegisterUserInput,
} from "./use-cases/register-user";
export {
  VerifyEmail,
  verifyEmailInputSchema,
  type VerifyEmailInput,
} from "./use-cases/verify-email";
export {
  ResendEmailVerification,
  resendEmailVerificationInputSchema,
  type ResendEmailVerificationInput,
} from "./use-cases/resend-email-verification";
export {
  RequestPasswordReset,
  requestPasswordResetInputSchema,
  type RequestPasswordResetInput,
} from "./use-cases/request-password-reset";
export {
  ResetPassword,
  resetPasswordInputSchema,
  type ResetPasswordInput,
} from "./use-cases/reset-password";

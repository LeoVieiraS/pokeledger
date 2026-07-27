import { graphqlClient } from "@/lib/graphql-client";

const VERIFY_EMAIL_MUTATION = /* GraphQL */ `
  mutation VerifyEmail($token: String!) {
    verifyEmail(token: $token) {
      id
      email
      emailVerifiedAt
    }
  }
`;

const RESEND_VERIFICATION_MUTATION = /* GraphQL */ `
  mutation ResendVerificationEmail($email: String!) {
    resendVerificationEmail(email: $email)
  }
`;

const REQUEST_PASSWORD_RESET_MUTATION = /* GraphQL */ `
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email)
  }
`;

const RESET_PASSWORD_MUTATION = /* GraphQL */ `
  mutation ResetPassword($input: ResetPasswordInput!) {
    resetPassword(input: $input) {
      id
      email
    }
  }
`;

export interface VerifyEmailResponse {
  verifyEmail: { id: string; email: string; emailVerifiedAt: string | null };
}

export async function verifyEmail(token: string): Promise<VerifyEmailResponse> {
  return graphqlClient.request<VerifyEmailResponse, { token: string }>(VERIFY_EMAIL_MUTATION, {
    token,
  });
}

/**
 * As duas funções abaixo sempre resolvem quando a requisição chega ao servidor, mesmo que o e-mail
 * não tenha conta. A interface precisa mostrar a mesma confirmação genérica nos dois casos — é o
 * que impede o formulário de revelar quem está cadastrado.
 */
export async function resendVerificationEmail(email: string): Promise<void> {
  await graphqlClient.request<{ resendVerificationEmail: boolean }, { email: string }>(
    RESEND_VERIFICATION_MUTATION,
    { email },
  );
}

export async function requestPasswordReset(email: string): Promise<void> {
  await graphqlClient.request<{ requestPasswordReset: boolean }, { email: string }>(
    REQUEST_PASSWORD_RESET_MUTATION,
    { email },
  );
}

export interface ResetPasswordResponse {
  resetPassword: { id: string; email: string };
}

export async function resetPassword(input: {
  token: string;
  password: string;
}): Promise<ResetPasswordResponse> {
  return graphqlClient.request<ResetPasswordResponse, { input: typeof input }>(
    RESET_PASSWORD_MUTATION,
    { input },
  );
}

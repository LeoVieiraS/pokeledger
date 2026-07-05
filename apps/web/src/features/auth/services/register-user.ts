import type { RegisterUserInput } from "@pokemanager/domain";
import { graphqlClient } from "@/lib/graphql-client";

const REGISTER_MUTATION = /* GraphQL */ `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      user {
        id
        email
        name
      }
    }
  }
`;

export interface RegisterUserResponse {
  register: {
    user: { id: string; email: string; name: string };
  };
}

export async function registerUser(input: RegisterUserInput): Promise<RegisterUserResponse> {
  return graphqlClient.request<RegisterUserResponse, { input: RegisterUserInput }>(
    REGISTER_MUTATION,
    { input },
  );
}

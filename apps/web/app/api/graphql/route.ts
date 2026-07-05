import type { GraphQLContext } from "@pokemanager/graphql";
import { maskError, schema } from "@pokemanager/graphql";
import { createYoga } from "graphql-yoga";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { useCases } from "@/lib/composition-root";

const { handleRequest } = createYoga<Record<string, never>, GraphQLContext>({
  schema,
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response },
  maskedErrors: { maskError },
  context: async (): Promise<GraphQLContext> => {
    const session = await auth();

    return {
      userId: session?.user?.id ?? null,
      userEmail: session?.user?.email ?? null,
      userName: session?.user?.name ?? null,
      useCases,
    };
  },
});

export function GET(request: NextRequest) {
  return handleRequest(request, {});
}

export function POST(request: NextRequest) {
  return handleRequest(request, {});
}

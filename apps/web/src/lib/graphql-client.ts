import { GraphQLClient } from "graphql-request";

const baseUrl =
  typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");

const endpoint = new URL("/api/graphql", baseUrl).toString();

export const graphqlClient = new GraphQLClient(endpoint, {
  credentials: "same-origin",
});

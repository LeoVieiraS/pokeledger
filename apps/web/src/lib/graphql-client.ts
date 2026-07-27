import { GraphQLClient } from "graphql-request";
import { getServerAppUrl } from "./app-url";

const baseUrl = typeof window !== "undefined" ? window.location.origin : getServerAppUrl();

const endpoint = new URL("/api/graphql", baseUrl).toString();

export const graphqlClient = new GraphQLClient(endpoint, {
  credentials: "same-origin",
});

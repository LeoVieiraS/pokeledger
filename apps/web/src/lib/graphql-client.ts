import { GraphQLClient } from "graphql-request";

// No servidor, cada preview deployment tem uma URL própria: VERCEL_URL cobre esse
// caso sem precisar de env por deployment. NEXT_PUBLIC_APP_URL continua tendo
// prioridade para quando há um domínio fixo configurado.
const serverBaseUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

const baseUrl =
  typeof window !== "undefined" ? window.location.origin : serverBaseUrl;

const endpoint = new URL("/api/graphql", baseUrl).toString();

export const graphqlClient = new GraphQLClient(endpoint, {
  credentials: "same-origin",
});

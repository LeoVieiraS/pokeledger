import { useQuery } from "@tanstack/react-query";
import { fetchCollections } from "../services/portfolio-queries";

export function useCollections() {
  return useQuery({
    queryKey: ["collections"],
    queryFn: async () => (await fetchCollections()).collections,
  });
}

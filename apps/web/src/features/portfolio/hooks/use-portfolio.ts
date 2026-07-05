import { useQuery } from "@tanstack/react-query";
import { fetchPortfolio } from "../services/portfolio-queries";

export function usePortfolio(setId: string) {
  return useQuery({
    queryKey: ["portfolio", setId],
    queryFn: async () => (await fetchPortfolio(setId)).portfolio,
  });
}

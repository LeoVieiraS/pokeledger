import { useQuery } from "@tanstack/react-query";
import { fetchDashboard } from "../services/dashboard-queries";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await fetchDashboard()).dashboard,
  });
}

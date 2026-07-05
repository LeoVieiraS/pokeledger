import { graphqlClient } from "@/lib/graphql-client";
import type { CardSetDTO } from "@/features/portfolio/services/portfolio-queries";

export interface CollectionProgressDTO {
  set: CardSetDTO;
  ownedCount: number;
  totalCount: number;
  missingCount: number;
}

export interface DashboardStatsDTO {
  totalCardsOwned: number;
  totalCardsAvailable: number;
  collectionsInProgress: CollectionProgressDTO[];
}

const DASHBOARD_QUERY = /* GraphQL */ `
  query Dashboard {
    dashboard {
      totalCardsOwned
      totalCardsAvailable
      collectionsInProgress {
        ownedCount
        totalCount
        missingCount
        set {
          id
          name
          series
          releaseDate
          printedTotal
          logoUrl
          symbolUrl
        }
      }
    }
  }
`;

export async function fetchDashboard(): Promise<{ dashboard: DashboardStatsDTO }> {
  return graphqlClient.request(DASHBOARD_QUERY);
}

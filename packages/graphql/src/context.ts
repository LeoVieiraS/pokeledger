import type {
  DecrementCollectionItem,
  GetDashboardStats,
  GetPortfolioSet,
  IncrementCollectionItem,
  ListCollectionProgress,
  RegisterUser,
} from "@pokemanager/domain";

export interface GraphQLUseCases {
  readonly registerUser: RegisterUser;
  readonly incrementCollectionItem: IncrementCollectionItem;
  readonly decrementCollectionItem: DecrementCollectionItem;
  readonly getDashboardStats: GetDashboardStats;
  readonly getPortfolioSet: GetPortfolioSet;
  readonly listCollectionProgress: ListCollectionProgress;
}

export interface GraphQLContext {
  readonly userId: string | null;
  readonly userEmail: string | null;
  readonly userName: string | null;
  readonly useCases: GraphQLUseCases;
}

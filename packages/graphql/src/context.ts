import type {
  DecrementCollectionItem,
  GetCurrentUser,
  GetDashboardStats,
  GetPortfolioSet,
  IncrementCollectionItem,
  ListCollectionProgress,
  RegisterUser,
  RequestPasswordReset,
  ResendEmailVerification,
  ResetPassword,
  VerifyEmail,
} from "@pokeledger/domain";

export interface GraphQLUseCases {
  readonly getCurrentUser: GetCurrentUser;
  readonly registerUser: RegisterUser;
  readonly verifyEmail: VerifyEmail;
  readonly resendEmailVerification: ResendEmailVerification;
  readonly requestPasswordReset: RequestPasswordReset;
  readonly resetPassword: ResetPassword;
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

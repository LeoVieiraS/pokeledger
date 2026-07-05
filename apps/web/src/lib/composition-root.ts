import { BcryptPasswordHasher } from "@pokemanager/auth";
import {
  PrismaCardCatalogRepository,
  PrismaCollectionRepository,
  PrismaUserRepository,
  prisma,
} from "@pokemanager/database";
import {
  DecrementCollectionItem,
  ExportCollection,
  GetDashboardStats,
  GetPortfolioSet,
  IncrementCollectionItem,
  ListCollectionProgress,
  RegisterUser,
} from "@pokemanager/domain";

export const userRepository = new PrismaUserRepository(prisma);
export const cardCatalogRepository = new PrismaCardCatalogRepository(prisma);
export const collectionRepository = new PrismaCollectionRepository(prisma);
export const passwordHasher = new BcryptPasswordHasher();

export const useCases = {
  registerUser: new RegisterUser(userRepository, passwordHasher),
  incrementCollectionItem: new IncrementCollectionItem(collectionRepository, cardCatalogRepository),
  decrementCollectionItem: new DecrementCollectionItem(collectionRepository, cardCatalogRepository),
  getDashboardStats: new GetDashboardStats(cardCatalogRepository, collectionRepository),
  getPortfolioSet: new GetPortfolioSet(cardCatalogRepository, collectionRepository),
  listCollectionProgress: new ListCollectionProgress(cardCatalogRepository, collectionRepository),
  exportCollection: new ExportCollection(cardCatalogRepository, collectionRepository),
};

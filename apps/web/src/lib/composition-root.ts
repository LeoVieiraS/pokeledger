import { BcryptPasswordHasher, CryptoTokenGenerator } from "@pokeledger/auth";
import {
  PrismaAccountTokenRepository,
  PrismaCardCatalogRepository,
  PrismaCollectionRepository,
  PrismaUserRepository,
  prisma,
} from "@pokeledger/database";
import {
  AccountTokenIssuer,
  DecrementCollectionItem,
  ExportCollection,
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
import type { AccountNotification, AccountNotifier } from "@pokeledger/domain";
import { ConsoleAccountNotifier, ResendAccountNotifier } from "@pokeledger/email";
import { getServerAppUrl } from "./app-url";

export const userRepository = new PrismaUserRepository(prisma);
export const accountTokenRepository = new PrismaAccountTokenRepository(prisma);
export const cardCatalogRepository = new PrismaCardCatalogRepository(prisma);
export const collectionRepository = new PrismaCollectionRepository(prisma);
export const passwordHasher = new BcryptPasswordHasher();
export const tokenGenerator = new CryptoTokenGenerator();

/**
 * Escolhe como os e-mails de conta são entregues.
 *
 * Em produção a chave da Resend é obrigatória: sem ela ninguém confirma cadastro nem recupera
 * senha. Fora de produção o adapter de console imprime o link no stdout, o que permite exercitar o
 * fluxo inteiro em dev e nos testes sem chave nem domínio verificado.
 */
function createAccountNotifier(): AccountNotifier {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const appUrl = getServerAppUrl();

  if (apiKey && from) {
    return new ResendAccountNotifier({ apiKey, from, appUrl });
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "RESEND_API_KEY e EMAIL_FROM são obrigatórias em produção: sem elas nenhum e-mail de confirmação ou de redefinição de senha é enviado.",
    );
  }

  return new ConsoleAccountNotifier(appUrl);
}

/**
 * Adia a escolha do adapter até o primeiro envio.
 *
 * Sem isso, a checagem de configuração rodaria durante o `next build` — que define
 * NODE_ENV=production mesmo só coletando dados de página, sem nunca enviar e-mail — e derrubaria o
 * build. A construção preguiçosa separa "estou compilando" de "estou atendendo requisições".
 *
 * O preço é que uma configuração faltando em produção aparece na primeira tentativa de envio, e
 * não no deploy. Em compensação, a mensagem de erro diz exatamente o que falta.
 */
class LazyAccountNotifier implements AccountNotifier {
  private delegate: AccountNotifier | null = null;

  private resolve(): AccountNotifier {
    this.delegate ??= createAccountNotifier();
    return this.delegate;
  }

  sendEmailVerification(notification: AccountNotification): Promise<void> {
    return this.resolve().sendEmailVerification(notification);
  }

  sendPasswordReset(notification: AccountNotification): Promise<void> {
    return this.resolve().sendPasswordReset(notification);
  }
}

export const accountNotifier: AccountNotifier = new LazyAccountNotifier();

const accountTokenIssuer = new AccountTokenIssuer(
  accountTokenRepository,
  tokenGenerator,
  accountNotifier,
);

export const useCases = {
  getCurrentUser: new GetCurrentUser(userRepository),
  registerUser: new RegisterUser(userRepository, passwordHasher, accountTokenIssuer),
  verifyEmail: new VerifyEmail(userRepository, accountTokenRepository, tokenGenerator),
  resendEmailVerification: new ResendEmailVerification(userRepository, accountTokenIssuer),
  requestPasswordReset: new RequestPasswordReset(userRepository, accountTokenIssuer),
  resetPassword: new ResetPassword(
    userRepository,
    accountTokenRepository,
    tokenGenerator,
    passwordHasher,
  ),
  incrementCollectionItem: new IncrementCollectionItem(collectionRepository, cardCatalogRepository),
  decrementCollectionItem: new DecrementCollectionItem(collectionRepository, cardCatalogRepository),
  getDashboardStats: new GetDashboardStats(cardCatalogRepository, collectionRepository),
  getPortfolioSet: new GetPortfolioSet(cardCatalogRepository, collectionRepository),
  listCollectionProgress: new ListCollectionProgress(cardCatalogRepository, collectionRepository),
  exportCollection: new ExportCollection(cardCatalogRepository, collectionRepository),
};

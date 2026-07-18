import { prisma } from "../client";
import { syncCatalog } from "./sync-catalog";

const SET_COUNT = Number(process.env.SEED_SET_COUNT ?? 8);
const ALL_SETS = process.env.SEED_ALL_SETS === "true";

async function main() {
  // SEED_ALL_SETS=true: importa TODAS as coleções disponíveis (backfill histórico), sem re-baixar as
  // que já existem. Padrão: re-sincroniza os N sets mais recentes (útil para backfills de schema).
  await syncCatalog({
    allSets: ALL_SETS,
    setCount: SET_COUNT,
    resyncExisting: !ALL_SETS,
    log: (message) => console.log(message),
  });

  console.log("Seed concluído.");
}

main()
  .catch((error) => {
    console.error("Falha ao executar o seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

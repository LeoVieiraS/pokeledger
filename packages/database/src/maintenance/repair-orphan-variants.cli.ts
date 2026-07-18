import { prisma } from "../client";
import { repairOrphanVariants } from "./repair-orphan-variants";

async function main() {
  const result = await repairOrphanVariants((message) => console.log(message));
  console.log(
    `Reparo concluído: ${result.scanned} verificados, ${result.remapped} remapeados, ${result.merged} mesclados.`,
  );
}

main()
  .catch((error) => {
    console.error("Falha ao reparar variants órfãs:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

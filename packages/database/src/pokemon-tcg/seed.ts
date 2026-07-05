import { prisma } from "../client";
import { normalizeCard, normalizeSet } from "./normalize";
import { PokemonTcgApiClient } from "./pokemon-tcg-client";

const SET_COUNT = Number(process.env.SEED_SET_COUNT ?? 8);

async function main() {
  const client = new PokemonTcgApiClient(process.env.POKEMON_TCG_API_KEY);

  console.log(`Buscando os ${SET_COUNT} sets mais recentes na Pokémon TCG API...`);
  const rawSets = await client.fetchLatestSets(SET_COUNT);

  for (const rawSet of rawSets) {
    const setRecord = normalizeSet(rawSet);

    await prisma.cardSet.upsert({
      where: { id: setRecord.id },
      create: setRecord,
      update: setRecord,
    });

    console.log(`Coleção "${setRecord.name}" (${setRecord.id}) sincronizada.`);

    const rawCards = await client.fetchCardsForSet(setRecord.id);
    const cardRecords = rawCards.map((rawCard) => normalizeCard(rawCard, setRecord.id));

    for (const cardRecord of cardRecords) {
      await prisma.card.upsert({
        where: { id: cardRecord.id },
        create: cardRecord,
        update: cardRecord,
      });
    }

    console.log(`  -> ${cardRecords.length} cartas sincronizadas.`);
  }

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

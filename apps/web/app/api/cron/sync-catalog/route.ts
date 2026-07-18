import { syncCatalog } from "@pokeledger/database";

// Prisma precisa do runtime Node; o job não pode ser cacheado.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Sincroniza o catálogo com a Pokémon TCG API, importando sets recém-lançados.
 *
 * Disparado pelo Vercel Cron (ver apps/web/vercel.json), que envia
 * `Authorization: Bearer ${CRON_SECRET}` automaticamente quando a env CRON_SECRET existe.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const setCount = Number(process.env.SEED_SET_COUNT ?? 8);
  const result = await syncCatalog({ setCount });

  return Response.json({ ok: true, ...result });
}

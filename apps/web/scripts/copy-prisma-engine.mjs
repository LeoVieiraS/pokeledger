// O Prisma Client é gerado em packages/database/prisma/generated, e o caminho que ele grava no
// bundle é o absoluto da máquina de build (/vercel/path0/...), que não existe na lambda. Em runtime
// ele procura o engine em caminhos relativos ao diretório da app — entre eles ./prisma/generated.
// Este script copia os binários para lá, e o outputFileTracingIncludes do next.config garante que
// entrem no bundle da função.
import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.resolve(appDir, "../../packages/database/prisma/generated");
const targetDir = path.join(appDir, "prisma/generated");

const entries = await readdir(sourceDir);
const engines = entries.filter(
  (entry) => entry.startsWith("libquery_engine-") || entry === "schema.prisma",
);

if (engines.length === 0) {
  throw new Error(
    `Nenhum query engine encontrado em ${sourceDir}. Rode \`prisma generate\` antes do build.`,
  );
}

await mkdir(targetDir, { recursive: true });

for (const engine of engines) {
  await copyFile(path.join(sourceDir, engine), path.join(targetDir, engine));
  console.log(`copiado: ${engine}`);
}

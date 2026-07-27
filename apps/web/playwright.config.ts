import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

// O Playwright não carrega arquivos .env sozinho, e o helper que semeia usuários confirmados fala
// direto com o Prisma — sem DATABASE_URL aqui, os testes que dependem dele falham com erro de
// validação do schema, e não com uma mensagem sobre o que realmente falta.
//
// `__dirname` e não `import.meta.url`: o Playwright carrega este arquivo como CommonJS.
const envFile = resolve(__dirname, "../../.env");

if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});

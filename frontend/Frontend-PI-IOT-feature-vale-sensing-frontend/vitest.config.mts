import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/** Testes de componentes e de lógica de interface (*.spec.ts/tsx). Os testes puros de `lib/*.test.ts` continuam no runner nativo do Node (`npm run test:unit`). */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    env: { NEXT_PUBLIC_DATA_SOURCE: 'mock', NEXT_PUBLIC_ENABLE_AI: 'false' },
    environment: "jsdom",
    include: ["**/*.spec.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
    setupFiles: ["./vitest.setup.ts"],
    css: false,
  },
});

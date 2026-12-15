import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      "server-only": `${import.meta.dirname}/tests/mocks/server-only.ts`
    }
  }
});

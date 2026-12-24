import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  test: { environment: "jsdom", setupFiles: "./tests/setup.tsx", server: { deps: { inline: ["next-intl"] } } },
});

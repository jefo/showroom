import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";

// Отдельный домен шоурума. Пока домен не подключён — сайт живёт в корне.
// Когда домен появится, укажите его в site:
// site: "https://example.com",
export default defineConfig({
  base: "/",
  trailingSlash: "always",
  outDir: "./dist",
  integrations: [svelte()],
  devToolbar: { enabled: false },
  build: { format: "directory", inlineStylesheets: "never" },
});

import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";

// Временный адрес на GitHub Pages: https://jefo.github.io/showroom/
// Когда подключится отдельный домен — поменяйте site на него, а base на "/".
export default defineConfig({
  site: "https://jefo.github.io",
  base: "/showroom/",
  trailingSlash: "always",
  outDir: "./docs",
  integrations: [svelte()],
  devToolbar: { enabled: false },
  build: { format: "directory", inlineStylesheets: "never" },
});

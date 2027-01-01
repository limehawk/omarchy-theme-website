import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLiveThemes } from "./src/lib/themes.js";
import { themeRecord, OPENAPI, API_CATALOG } from "./src/lib/agents.js";

function writeApi() {
  return {
    name: "write-api",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const write = (rel, body) => {
          const file = path.join(fileURLToPath(dir), rel);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, JSON.stringify(body));
        };
        const themes = loadLiveThemes().sort((a, b) => b.stars - a.stars).map(themeRecord);
        write("openapi.json", OPENAPI);
        write(".well-known/api-catalog", API_CATALOG);
        write("api/v1/themes.json", { count: themes.length, themes });
        for (const t of themes) write(`api/v1/themes/${t.slug}.json`, t);
      },
    },
  };
}

export default defineConfig({
  site: "https://omarchytheme.com",
  trailingSlash: "always",
  outDir: "out",
  output: "static",
  compressHTML: true,
  build: {
    format: "directory",
    inlineStylesheets: "never",
  },
  integrations: [writeApi()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      assetsInlineLimit: 0,
    },
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { customModelManifestPlugin } from "./scripts/customModelManifest";
import { mkdirSync, writeFileSync } from "node:fs";

const sitesWorker = () => ({
  name: "sites-worker",
  closeBundle() {
    mkdirSync("dist/server", { recursive: true });
    writeFileSync(
      "dist/server/index.js",
      `export default { async fetch(request, env) {
  const response = await env.ASSETS.fetch(request);
  if (response.status !== 404 || request.method !== "GET" || !request.headers.get("accept")?.includes("text/html")) return response;
  return env.ASSETS.fetch(new Request(new URL("/index.html", request.url), { headers: request.headers }));
} };\n`,
    );
  },
});

export default defineConfig({
  build: { outDir: "dist/client" },
  plugins: [customModelManifestPlugin(), react(), sitesWorker()],
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { customModelManifestPlugin } from "./scripts/customModelManifest";

export default defineConfig({
  plugins: [customModelManifestPlugin(), react()],
});

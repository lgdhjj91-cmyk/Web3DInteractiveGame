import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import type { Plugin } from "vite";

export type GeneratedCustomModelAsset = { name: string; url: string };

export function scanCustomModels(directory: string): GeneratedCustomModelAsset[] {
  if (!existsSync(directory)) return [];
  return walkGlbFiles(directory)
    .map((file) => {
      const relativePath = relative(directory, file);
      const urlPath = relativePath.split(sep).map(encodeURIComponent).join("/");
      return { name: humanizeFilename(basename(file)), url: `/models/custom/${urlPath}` };
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.url.localeCompare(b.url));
}

export function writeCustomModelManifest(directory: string) {
  mkdirSync(directory, { recursive: true });
  const manifestPath = join(directory, "manifest.json");
  const contents = `${JSON.stringify({ assets: scanCustomModels(directory) }, null, 2)}\n`;
  if (!existsSync(manifestPath) || readFileSync(manifestPath, "utf8") !== contents) {
    writeFileSync(manifestPath, contents, "utf8");
  }
  return manifestPath;
}

export function customModelManifestPlugin(): Plugin {
  let customDirectory = resolve(process.cwd(), "public/models/custom");
  const sync = () => writeCustomModelManifest(customDirectory);

  return {
    name: "pastel-plaza-custom-model-manifest",
    configResolved(config) {
      customDirectory = resolve(config.root, "public/models/custom");
      sync();
    },
    buildStart() {
      sync();
    },
    configureServer(server) {
      server.watcher.add(customDirectory);
      const refresh = (file: string) => {
        if (!file.toLowerCase().endsWith(".glb") || !resolve(file).startsWith(customDirectory)) return;
        sync();
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", refresh);
      server.watcher.on("unlink", refresh);
    },
  };
}

function walkGlbFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) return walkGlbFiles(fullPath);
    return entry.isFile() && entry.name.toLowerCase().endsWith(".glb") ? [fullPath] : [];
  });
}

function humanizeFilename(filename: string) {
  return filename
    .replace(/\.glb$/i, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d)/g, "$1 $2")
    .replace(/floor rest/i, "Floor Cushion")
    .replace(/relaxchair/i, "Lounge Chair")
    .replace(/longchair/i, "Long Chair")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Custom Model";
}

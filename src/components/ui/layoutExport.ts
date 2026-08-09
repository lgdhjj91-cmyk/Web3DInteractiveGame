import type { DefaultBuildObject } from "../../data/defaultBuildLayout.ts";
import type { AdminLayoutContent } from "../../store/adminLayoutStore.ts";

export function createLayoutExportJson(
  userObjects: readonly DefaultBuildObject[],
  adminOverrides: AdminLayoutContent["overrides"]
) {
  return JSON.stringify({ userObjects, adminOverrides }, null, 2);
}

export function downloadLayoutExport(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `pastel-plaza-layout-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

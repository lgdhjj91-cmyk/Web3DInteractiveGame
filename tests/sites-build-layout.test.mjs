import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("Sites build emits the app entry under dist/client", () => {
  const build = spawnSync("npm", ["run", "build"], {
    cwd: process.cwd(),
    encoding: "utf8",
    shell: process.platform === "win32",
  });

  assert.equal(build.status, 0, build.stdout + build.stderr);
  assert.equal(existsSync("dist/client/index.html"), true);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

import { defaultDirs, readEnv } from "../src/config.js";

test("readEnv: unset, blank and unfilled bundle placeholders all count as unset", () => {
  const env = { A: "  value ", B: "", C: "   ", D: "${user_config.output_dir}", E: " ${HOME} ", F: "${x}/images" };
  assert.equal(readEnv("A", env), "value");
  assert.equal(readEnv("B", env), null);
  assert.equal(readEnv("C", env), null);
  assert.equal(readEnv("D", env), null, "Claude Desktop passes a blank optional setting as its placeholder");
  assert.equal(readEnv("E", env), null);
  assert.equal(readEnv("F", env), "${x}/images", "only a value that is nothing but a placeholder is dropped");
  assert.equal(readEnv("MISSING", env), null);
});

test("defaultDirs: a git checkout keeps the project folders; an installed copy uses per-user folders", () => {
  const root = path.resolve("/opt/pixmith");
  const home = path.resolve("/home/me");
  const only =
    (...paths) =>
    (p) =>
      paths.includes(p);

  assert.deepEqual(defaultDirs({ root, home, exists: only(path.join(root, ".git")) }), {
    images: path.join(root, "images"),
    state: path.join(root, ".pixmith"),
    installed: false,
  });

  const pictures = only(path.join(home, "Pictures"));
  assert.deepEqual(defaultDirs({ root, home, platform: "darwin", exists: pictures }), {
    images: path.join(home, "Pictures", "Pixmith"),
    state: path.join(home, "Library", "Application Support", "Pixmith"),
    installed: true,
  });
  assert.equal(
    defaultDirs({ root, home, platform: "linux", env: {}, exists: pictures }).state,
    path.join(home, ".local", "state", "pixmith"),
  );
  assert.equal(
    defaultDirs({ root, home, platform: "linux", env: { XDG_STATE_HOME: path.resolve("/xdg") }, exists: pictures })
      .state,
    path.join(path.resolve("/xdg"), "pixmith"),
  );
  assert.equal(
    defaultDirs({ root, home, platform: "win32", env: { LOCALAPPDATA: path.resolve("/appdata") }, exists: pictures })
      .state,
    path.join(path.resolve("/appdata"), "Pixmith"),
  );
  // No Pictures folder: straight into the home folder.
  assert.equal(
    defaultDirs({ root, home, platform: "linux", env: {}, exists: only() }).images,
    path.join(home, "Pixmith"),
  );
});

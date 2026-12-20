const fs = require("node:fs"),
  assert = require("node:assert/strict");
new Function("fs","assert",
  ["engine", "projects", "png"]
    .map((k) => fs.readFileSync("dist/" + k + ".js", "utf8"))
    .join("\n") + fs.readFileSync("checks.js", "utf8"),
)(fs,assert);

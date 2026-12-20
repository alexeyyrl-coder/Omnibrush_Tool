const fs = require("node:fs");
let html = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => "<style>" + fs.readFileSync("dist/style.css", "utf8") + "</style>",
  )
  .replace(
    /<script src="(.*?)"><\/script>/g,
    (_, name) =>
      "<script>" + fs.readFileSync("dist/" + name, "utf8") + "</script>",
  );
fs.writeFileSync("../Omnibrush.html", html);

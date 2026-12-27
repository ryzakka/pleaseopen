// Optional packaging step: inline resources so the game can be opened offline.
const fs = require("node:fs");
const path = require("node:path");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const mime = {
  webp: "image/webp",
  svg: "image/svg+xml",
  woff: "font/woff",
  woff2: "font/woff2",
};
function data(name) {
  const ext = name.split(".").at(-1);
  return (
    "data:" +
    mime[ext] +
    ";base64," +
    fs.readFileSync(path.join(__dirname, name)).toString("base64")
  );
}
const css = read("style.css").replace(
  /url\(["']?(assets\/[\w.\-]+)["']?\)/g,
  (_, name) => name === "assets/cover.webp" ? "var(--cover)" : "url(" + data(name) + ")",
);
const images = Object.fromEntries(
  [
    "lift",
    "cover",
    "placesA",
    "placesB",
    "last",
    "lastBus",
    "city",
    "coach",
    "nightA",
    "nightB",
    "ridersA",
    "ridersB",
    "rising",
    "pursuit",
    "straps",
    "road",
    "interiors",
    "people",
    "residents",
    "ghosts",
    "visitors",
    "scares",
    "drowned",
    "sprint",
    "snare",
    "panic",
    "grin",
    "trip",
    "struggle",
    "blocks",
    "refuge",
    "escape",
    "annex",
    "infirmary",
    "east",
    "wards",
    "void",
    "cast0",
    "cast1",
    "cast2",
    "cast3",
    "cast4",
    "cast5",
    "masks",
    "factory",
    "yard",
    "rush",
    "seat2",
    "seat3",
    "seat4",
    "seat5",
    "shades",
    "chairs",
  ].map((k) => [k, data("assets/" + k + ".webp")]),
);
const licenses = ["anton", "mincho", "ibm-plex-mono"]
  .map((name) => read("assets/" + name + "-LICENSE.txt"))
  .join("\n");
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" href="style.css"\s*\/?>/,
    () => "<style>" + css + "</style>",
  )
  .replace("assets/icon.svg", data("assets/icon.svg"))
  .replace(
    /<script src="(\w+\.js)"><\/script>/g,
    (_, name) =>
      "<script>" +
      read(name).replace(
        /img.src\s*=\s*["']assets\/["']\s*\+\s*key\s*\+\s*["']\.webp["'];/,
        // The cover texture is also used on the title screen. Embed it once.
        () => "img.src=" + JSON.stringify(images) + "[key];" +
          'if(key==="cover")document.querySelector(".art").style.setProperty("--cover","url("+img.src+")");',
      ) +
      "</script>",
  )
  .replace("</body>", () => "<template>" + licenses + "</template></body>");
if (html.includes("assets/")) throw Error("Some assets were not bundled");
fs.writeFileSync(process.argv[2] || "Please-Open.html", html);

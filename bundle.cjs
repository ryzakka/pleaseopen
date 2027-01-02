// Optional packaging step: inline resources so the game can be opened offline.
const fs = require("node:fs");
const path = require("node:path");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const mime = {
  png: "image/png",
  mp4: "video/mp4",
  wav: "audio/wav",
  mp3: "audio/mpeg",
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
const output = process.argv[2] || "Please-Open.html";
const pages = path.resolve(output) === path.join(__dirname, "build/web/index.html");
const poses = ["mine","visit20","still20","naoCab","naoReturn","naoBelow","naoMirror","naoThread","naoPanes","naoTow","naoFather","naoGrip","naoKnocks","naoClutch","naoOffice","naoWatch","naoGuests","naoForce","naoEvac","naoRabbit","naoHall","naoFire","homecoming","daybreak","nao","sakura",...require("./lastcall.js").sheets,...require("./office.js").sheets,...require("./metro.js").sheets,"inn","innHaunts",...require("./rope.js").sheets,...require("./shrine.js").sheets,"ghosts","shinkansen","shinkCast","shinkSteel","shinkGuests","shinkEscape","shinkDead","shinkFaces","shinkCab","shinkRiders","shinkVisitors","shinkAmbush","shinkZero","shinkAttack","shinkClash","shinkObjects","ventGrip","ventCrawler","ventWard","ventAmbush","ventRise","ventBreach","ventFrame","ventCast","ventFear","ventRooms","ventFilm","afterhours","lastReach","pitReach","betrayal","pitBetrayal","ankle","scramble","shiftFall","cabinTurn","hallRun","breakRun","threshold","latches","absence","reunion","snapshots","keepsakes",...require("./dolls.js").sheets, ...require("./leap.js").sheets, "grip3", "grip5", "grip7", "grip9", "grip10"];
const releaseNao = read("cinema.js").includes("const naoInDevelopment = false;");
if (releaseNao) poses.push("halls");
const images = Object.fromEntries(
  [
    ...poses,
    "miners", "mineFaces",
    "huntSwing", "huntScuttle", "huntLimp", "huntFaces", "turn0", "turn1", "turn2", "omen3", "omen4", "omen5", "omenFaces", "aisles", "stock", "shopWall", "shopMall", "shopFaces", "shopMasks", "shopCast", "shopStaff", "shopProps", "crawl0", "crawl1", "crawl2", "crawl3", "crawl4", "crawl5",
    "climbers", "site", "cast9", "siteFaces", "kasumi", "kasumiFaces", "minatoShift", "kuroganeShift", "minatoFaces", "kuroganeFaces", "rescue", "rescueFaces", "twins", "tower",
    "lift",
    "cover",
    "placesA",
    "placesB",
    "last",
    "lastBus",
    "city",
    "coach",
    "platforms", "carriage", "villagers", "railGhosts", "aoneRush", "aoneFaces", "railLine", "lostPlatform", "lostSpirits", "lostFaces",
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
const licenses = ["anton", "mincho", "ibm-plex-mono", "mei"]
  .map((name) => read("assets/" + name + "-LICENSE.txt"))
  .join("\n");
// Keep the Pages files under its 25 MiB limit. Classic scripts also work
// offline when the two files are opened from the same directory.
const pageFile = (name) => path.join(path.dirname(output), name);
if (pages) {
  // Keep these full-pose atlases independently cacheable and out of
  // the two nearly full Pages bundles. Standalone HTML still embeds them.
  for (const key of poses) {
    const file = key + ".webp";
    fs.copyFileSync(path.join(__dirname, "assets", file), pageFile(file));
    images[key] = file;
  }
  const bank = { foley: data("assets/foley.wav") };
  for (const k of ["climbers", "site", "cast9", "siteFaces", "kasumi", "kasumiFaces", "minatoShift", "kuroganeShift", "minatoFaces", "kuroganeFaces", "rescue", "rescueFaces", "twins", "tower", "huntSwing", "huntScuttle", "huntLimp", "huntFaces", "turn0", "turn1", "turn2", "omen3", "omen4", "omen5", "omenFaces", "aisles", "stock", "shopWall", "shopMall", "shopFaces", "shopMasks", "shopCast", "shopStaff", "shopProps", "crawl0", "crawl1", "crawl2", "crawl3", "crawl4", "crawl5", "platforms", "carriage", "villagers", "railGhosts", "aoneRush", "aoneFaces", "railLine", "lostPlatform", "lostSpirits", "lostFaces", "placesA", "placesB"]) {
    bank[k] = images[k];
    delete images[k];
  }
  const js = "const textureBank=" + JSON.stringify(bank) + ";";
  if (Buffer.byteLength(js) > 25 * 1024 ** 2) throw Error("Pages texture limit");
  fs.writeFileSync(pageFile("textures.js"), js);

  // Publish the social image as a real, independently fetchable JPEG.
  fs.copyFileSync(path.join(__dirname, "assets/please-open.jpg"), pageFile("please-open.jpg"));
  fs.writeFileSync(pageFile("style.css"), css);
}

// Keep the metadata page small for link crawlers, preserving script order.
const scripts = [];
let html = read("index.html")
  // Keep the unreleased campaign out of public and offline packages entirely.
  .replace(/ *<!-- nao-workshop -->[\s\S]*?<!-- \/nao-workshop -->\r?\n?/, block =>
    releaseNao ? block : "")
  .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, (tag) =>
    pages ? tag : "<style>" + css + "</style>",
  )
  .replace(/<link rel="(?:apple-touch-)?icon" href="assets\/([\w.-]+)"[^>]*>/g, (tag, name) => {
    if (!pages) return name === "icon.svg" ? tag.replace("assets/icon.svg", data("assets/icon.svg")) : "";
    fs.copyFileSync(path.join(__dirname, "assets", name), pageFile(name));
    return tag.replace("assets/", "");
  })
  .replace(/assets\/ryzakka(?:-credit(?:-dim)?|-icon)?\.png/g, name => {
    if (!pages) return data(name);
    const file = path.basename(name);
    fs.copyFileSync(path.join(__dirname, name), pageFile(file));
    return file;
  })
  .replace(/assets\/([\w-]+\.mp4)/g, (file, name) => {
    if (!pages) return data(file);
    fs.copyFileSync(path.join(__dirname,file), pageFile(name));
    return name;
  })
  .replace(/ *<script src="(\w+\.js)"><\/script>\r?\n?/g, (_, name) => {
    const script = read(name)
      .replace(/assets\/[\w-]+\.mp3/g, file => {
        if (!pages) return data(file);
        const track = path.basename(file);
        fs.copyFileSync(path.join(__dirname, file), pageFile(track));
        return track;
      })
      .replace('"assets/foley.wav"', () =>
        pages ? "textureBank.foley" : JSON.stringify(data("assets/foley.wav"))
      ).replace(
        /img.src\s*=\s*["']assets\/["']\s*\+\s*key\s*\+\s*["']\.webp["'];/,
        // The cover texture is also used on the title screen. Embed it once.
        () => "img.src=" + (pages ? "textureBank[key] || " : "") + JSON.stringify(images) + "[key];" +
          'if(key==="cover")document.querySelector(".art").style.setProperty("--cover","url("+img.src+")");',
      );
    if (!pages) return "<script>" + script + "</script>\n";
    // Load the chat client after the game, outside the nearly full Pages bundle.
    if (name === "realtime.js" || name === "chat.js") {
      fs.writeFileSync(pageFile(name), script);
      return "";
    }
    scripts.push(script);
    return "";
  })
  .replace("</head>", (tag) => pages
    ? '  <script defer src="textures.js"></script>\n    <script defer src="game.js"></script>\n    <script defer src="realtime.js"></script>\n    <script defer src="chat.js"></script>\n    <script defer src="update.js"></script>\n  </head>'
    : tag)
  .replace("</body>", () => "<template>" + licenses + "</template></body>");
if (html.includes("assets/") || scripts.some(code => code.includes("assets/")))
  throw Error("Some assets were not bundled");
if (pages) {
  if (Buffer.byteLength(html) > 128 * 1024) throw Error("Link preview page too large");
  const game = scripts.join("\n;\n");
  if (Buffer.byteLength(game) > 25 * 1024 ** 2) throw Error("Pages game limit");
  fs.writeFileSync(pageFile("game.js"), game);
  fs.copyFileSync(path.join(__dirname,"update.js"), pageFile("update.js"));

  // Only changed files get a new cache key. Keep the revision stable on rebuilds.
  const { createHash } = require("node:crypto");
  const digest = data => createHash("sha256").update(data).digest("hex").slice(0,16);
  const files = fs.readdirSync(path.dirname(output)).sort()
    .filter(name => !["index.html","version.json"].includes(name) && fs.statSync(pageFile(name)).isFile());
  const hashes = new Map(files.map(name => [name,digest(fs.readFileSync(pageFile(name)))]));
  html = html.replace(/(src|href)="([\w.-]+)"/g, (tag,attr,file) =>
    hashes.has(file) ? attr+'="'+file+'?v='+hashes.get(file)+'"' : tag);
  const version = html.match(/class="release">v(\d+\.\d+\.\d+)</)[1];
  const fingerprint = digest(html+JSON.stringify([...hashes]));
  const manifest = pageFile("version.json");
  const previous = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest,"utf8")) : {build:0};
  const build = previous.build + Number(previous.fingerprint !== fingerprint);
  html = html.replace('<html ', '<html data-build="'+build+'" ');
  fs.writeFileSync(manifest,JSON.stringify({version,build,fingerprint})+"\n");
}
fs.writeFileSync(output, html);

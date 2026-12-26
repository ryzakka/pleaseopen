// Each shot uses the landing and passengers recorded at the moment of
// departure. No invented victims, even after a completely clean rescue.
function memorialShots(chapter, missedFloors, ending) {
  const site = chapters[chapter];
  const voices = [
    "“Masih ada tempat untuk satu orang lagi?”",
    "“Tunggu… aku sudah sampai.”",
    "“Aku dengar lift itu turun.”",
    "“Tadi pintunya terbuka sebentar.”",
    "“Kupikir kita pulang bersama.”",
  ];
  const found = [
    "Di saku tas Sora, ada kunci rumah lama kita. Nomor 1204.",
    "Struk itu bertanggal besok. Sora masih memakai ukuran sepatu yang sama.",
    "Gelang pasien itu terselip di sepatu kiri. Ranjang 03.",
    "Pada daftar hadir kelas 2-B, satu nama belum dicoret.",
  ];
  const shots = missedFloors.map(({ level, people }, i) => ({
    level,
    people,
    tag:
      site.site +
      "   /   LT " +
      digits(level.floor) +
      "   ·   TERTINGGAL " +
      digits(people.length),
    line: voices[(i + chapter) % voices.length],
    duration: missedFloors.length > 3 ? 2.15 : 3.45,
  }));
  if (!shots.length)
    shots.push({
      tile: 7,
      tag: site.site + "   /   LOBI",
      line:
        chapter === 4
          ? "Untuk pertama kalinya, tak ada yang memanggil dari atas."
          : "“Kak, semuanya sudah turun.”",
      duration: 3.5,
    });
  if (!ending)
    shots.push({
      tile: chapter,
      tag: site.hour + "   /   " + chapters[chapter + 1].site,
      line: found[chapter],
      duration: 4.6,
    });
  else {
    shots.push({
      tile: 3,
      tag: "KELAS 2-B   /   DAFTAR HADIR",
      line: "Kubaca nama terakhir sekali lagi. “Sora?”",
      duration: 3.4,
    });
    shots.push({
      tile: ending.tile,
      tag: ending.time + "   /   " + ending.title,
      line: ending.voice,
      duration: 4.4,
    });
    shots.push({
      tile: ending.tile,
      tag: digits(ending.total) + " / 65    ·    SELAMAT",
      line: ending.last,
      duration: 4.8,
    });
  }
  return shots;
}
let montage, shotIndex;
function playMemory(ending, replay = false) {
  montage = memorialShots(chapter, missedFloors, ending);
  if (replay) montage = montage.slice(-3);
  state = "memory";
  closeButton.disabled = true;
  el("cab").hidden = true;
  el("reel").hidden = false;
  el("skip").focus({ preventScroll: true });
  shotIndex = 0;
  t = 0;
  beginShot();
}
function beginShot() {
  const shot = montage[shotIndex];
  el("reelSite").textContent = shot.tag;
  el("subtitle").textContent = shot.line;
  fx.memory(shot.people?.length ?? 0, shot.tile);
}
function advanceMemory(dt) {
  t += dt;
  while (t >= montage[shotIndex].duration) {
    t -= montage[shotIndex].duration;
    if (++shotIndex === montage.length) return endMemory();
    beginShot();
  }
}
function endMemory() {
  if (state !== "memory") return;
  el("reel").hidden = true;
  el("cab").hidden = false;
  state = "result";
  el("result").showModal();
}
function memoryScene() {
  const shot = montage[shotIndex],
    film = el("film"),
    g = film.getContext("2d");
  const u = Math.min(1, t / shot.duration);
  const fade = smooth(t / 0.44) * smooth((shot.duration - t) / 0.57);
  const move = reduced ? 0 : smooth(u);
  const { level, people } = shot;
  el("still").style.opacity = String(fade);
  el("subtitle").style.opacity = String(
    smooth((t - 0.14) / 0.34) * smooth((shot.duration - t) / 0.39),
  );
  g.fillStyle = "#040407";
  g.fillRect(0, 0, 960, 480);
  if (level) {
    const [sheet, tile] = locationTile(chapter, level.hall);
    const img = art[sheet];
    g.drawImage(img, ...tileRect(img, sheet, tile), 0, -153, 960, 864);
    g.fillStyle = "#08091163";
    g.fillRect(0, 0, 960, 480);
    const shade = g.createRadialGradient(480, 200, 0, 480, 200, 390);
    shade.addColorStop(0, "#07070ad9");
    shade.addColorStop(1, "#04050a08");
    g.fillStyle = shade;
    g.fillRect(0, 0, 960, 480);
    people.forEach((a, i) => {
      const frame = a.role == null ? human(a.skin, 0, false) : castFrame(a, 0);
      const [src, x, y, w, h] = frame;
      const height =
        (364 - i * 40) *
        (a.role == null ? 1 : chapters[chapter].height[a.role]);
      const feet = 448 - i * 28,
        mid = 480 + (i - (people.length - 1) / 2) * 163;
      const width = (height * w) / h;
      g.fillStyle = "#050509bb";
      g.beginPath();
      g.ellipse(mid, feet - 7, width * 0.51, 12, 0, 0, 2 * Math.PI);
      g.fill();
      g.drawImage(
        src,
        x,
        y,
        w,
        h,
        mid - width / 2,
        feet - height,
        width,
        height,
      );
    });
    // The last strip of light narrows as the lift closes.
    const edge = 121 + 360 * smooth((move - 0.28) / 0.72);
    for (const side of [-1, 1]) {
      const x = side < 0 ? edge : 960 - edge;
      const fill = g.createLinearGradient(x, 0, x + side * 74, 0);
      fill.addColorStop(0, "#020203");
      fill.addColorStop(0.07, "#473c31");
      fill.addColorStop(0.16, "#1e1b1a");
      fill.addColorStop(1, "#050408");
      g.fillStyle = fill;
      g.fillRect(x, 0, side * 490, 480);
    }
  } else {
    const img = art.memories,
      w = img.width / 2,
      h = img.height / 4;
    const tile = shot.tile;
    g.drawImage(
      img,
      w * (tile % 2) + 3,
      h * Math.floor(tile / 2) + 3,
      w - 6,
      h - 6,
      0,
      0,
      960,
      480,
    );
    // Slow dust in the light, with rain on the receipt and the empty gate.
    if (!reduced) {
      const wet = tile === 1 || tile === 5;
      g.fillStyle = wet ? "#c5d5ea3b" : "#fbe9be70";
      for (let i = 0; i < (wet ? 87 : 32); i++) {
        const y =
          (grainAt(i, 1) * 480 + t * (wet ? 256 : 8) * (1 + grainAt(i, 2))) %
          480;
        const x =
          grainAt(i, 3) * 960 + (wet ? -y * 0.04 : 9 * Math.sin(i + t * 0.81));
        g.fillRect(x, y, 1.4, wet ? 11 : 1.4);
      }
    }
  }
  const vignette = g.createRadialGradient(480, 207, 97, 480, 207, 535);
  vignette.addColorStop(0, "#02040700");
  vignette.addColorStop(1, "#020207bd");
  g.fillStyle = vignette;
  g.fillRect(0, 0, 960, 480);
}

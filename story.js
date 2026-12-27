// Each destination has its own cast. The service elevator is the one
// constant: its counter rolls back to 50 even in a low-rise school.
const chapters = [
  {
    name: "Apartemen Tua",
    site: "Paviliun Kuroda",
    hour: "23.46",
    intro:
      "Di antara kotak surat berkarat ada tas biru milik adikmu, Sora. Sudah tujuh tahun ia hilang. Dari interkom lift 03 terdengar suaranya. “Kak, antar mereka turun dulu.”",
    clue: "Di saku tas ada kunci unit 1204. Nomornya sama dengan rumah lama kalian, tetapi alamatnya di seberang rel.",
    warning:
      "Perhatikan wajah mereka. Mata putih dan kepala yang terkulai menandakan hantu.",
    roles: [
      "Ibu penghuni",
      "Pemilik penginapan",
      "Anak bertopi kuning",
      "Satpam malam",
    ],
    height: [0.94, 1, 0.71, 1],
    rate: 0.72,
    tone: "#542006",
  },
  {
    name: "Apartemen Baru",
    site: "Menara Asahi",
    hour: "00.13",
    intro:
      "Kunci itu membuka unit 1204. Air menetes dari plafon. Di dinding yang mengelupas, seseorang menandai tinggi badan Sora setiap tahun sejak ia hilang.",
    clue: "Di bawah tanda terakhir ada struk pembelian sepatu sekolah. Waktunya besok pagi. Tokonya sudah bertahun-tahun tutup.",
    warning:
      "Kurir dan penghuni bisa tampak wajar sampai mereka berhenti di depan lift.",
    roles: ["Pegawai kantor", "Kurir", "Teknisi gedung", "Mahasiswi"],
    height: [0.97, 1.01, 1.04, 0.96],
    rate: 0.76,
    tone: "#18303b",
  },
  {
    name: "Pusat Perbelanjaan",
    site: "Pasaraya Mikado",
    hour: "00.51",
    intro:
      "Mesin kasir masih mencetak struk. Di antara gulungan kertas, suara Sora memanggil dari pengeras suara. “Sepatuku tertinggal di ruang ganti.”",
    clue: "Di dalam sepatu kiri ada gelang pasien atas nama Sora. Di baliknya tertulis nomor ranjang 03.",
    warning:
      "Di antara pegawai dan pembeli, ada yang pura-pura ikut menyelamatkan diri. Jika ada yang duduk membelakangimu, perhatikan wajahnya saat menoleh.",
    roles: ["Pramuniaga", "Kasir", "Pembeli", "Petugas keamanan"],
    height: [0.96, 1, 0.95, 1.04],
    rate: 0.8,
    tone: "#492739",
  },
  {
    name: "Rumah Sakit",
    site: "Bangsal Minato",
    hour: "01.27",
    intro:
      "Ranjang 03 kosong. Rekaman terakhir di meja perawat menyebutkan kecelakaan bus sekolah. Sora sempat sadar dan meminta seseorang menjemput teman-temannya.",
    clue: "Seorang perawat meninggalkan daftar hadir kelas 2-B. Ada satu baris yang belum ditandai pulang.",
    warning:
      "Dengarkan roda kursi pasien. Periksa wajah di balik masker sebelum menutup pintu.",
    roles: [
      "Dokter jaga",
      "Perawat",
      "Korban kecelakaan",
      "Pasien operasi",
      "Kakek berkursi roda",
      "Nenek berkursi roda",
    ],
    height: [1.02, 0.96, 0.96, 0.92, 0.73, 0.71],
    rate: 0.84,
    tone: "#123a33",
  },
  {
    name: "Sekolah",
    site: "SMP Hoshikawa",
    hour: "02.03",
    intro:
      "Sekolah ini hanya tiga lantai. Angka di lift tetap 50. Dari kelas 2-B terdengar suara Sora memanggil nama satu per satu. Sekarang giliranmu menjawab.",
    clue: "Bel terakhir berbunyi. Sora menyahut dari balik pintu gerbang. “Hadir, Kak.” Angka 50 padam. Saat fajar, untuk pertama kalinya, lift 03 berhenti di lantai satu.",
    warning:
      "Waspadai murid yang merayap. Mereka mendekat paling cepat di sini.",
    roles: ["Siswi", "Siswa", "Guru kelas", "Penjaga sekolah"],
    height: [0.9, 0.94, 0.98, 1],
    rate: 0.88,
    tone: "#272430",
  },
];

// Left and right door corners, in inward-facing wall coordinates.
const doorways = [
  [
    [78, 144, 66, 119, 536, 441],
    [3, 68, 20, 86, 536, 454],
  ],
  [
    [43, 133, 23, 104, 527, 445],
    [19, 94, 20, 79, 524, 444],
  ],
  [
    [9, 122, 117, 167, 498, 418],
    [4, 82, 88, 139, 519, 435],
  ],
  [
    [74, 137, 74, 126, 449, 399],
    [96, 130, 86, 128, 445, 400],
  ],
  [
    [31, 119, 26, 92, 534, 454],
    [124, 158, 129, 153, 428, 391],
  ],
];

// The second set of usable doors is on the east wing sheet. Coordinates
// stay in landing space regardless of the source texture's resolution.
const eastDoors = [
  [
    [48, 185, 73, 161, 534, 458],
    [15, 122, 65, 162, 538, 452],
  ],
  [
    [50, 153, 65, 146, 537, 471],
    [23, 120, 76, 147, 535, 477],
  ],
  [
    [26, 149, 99, 173, 529, 417],
    [34, 150, 99, 174, 530, 418],
  ],
  [
    [36, 138, 80, 145, 535, 469],
    [26, 117, 86, 149, 535, 471],
  ],
  [
    [17, 164, 6, 105, 531, 417],
    [19, 144, 9, 116, 530, 428],
  ],
];
function locationTile(chapter, hall) {
  if (hall === 3)
    return [
      ["infirmary", 6],
      ["infirmary", 7],
      ["wards", 7],
      ["wards", 8],
      ["infirmary", 8],
    ][chapter];
  if (hall >= 7) return ["east", chapter + 5 * (hall - 7)];
  const sheet =
    hall >= 4
      ? chapter < 3
        ? "annex"
        : "infirmary"
      : chapter < 3
        ? "blocks"
        : "wards";
  return [sheet, (chapter % 3) * 3 + (hall >= 4 ? hall - 4 : hall)];
}
function tileRect(image, sheet, tile) {
  const east = sheet === "east",
    cols = east ? 5 : 3;
  const edges = east ? [0, 250, 485, 722, 961, 1200] : [0, 400, 800, 1200];
  const x = tile % cols,
    step = image.width / 1200,
    h = image.height / (east ? 2 : 3);
  return [
    edges[x] * step + 3,
    Math.floor(tile / cols) * h + 3,
    (edges[x + 1] - edges[x]) * step - 6,
    h - 6,
  ];
}

// Ambient sound for each corridor, skipping the lobby at index 3.
const wings = [
  [
    "pipe",
    "timber",
    "laundry",
    null,
    "bath",
    "rain",
    "laundry",
    "timber",
    "boiler",
  ],
  [
    "vent",
    "timber",
    "pipe",
    null,
    "relay",
    "garage",
    "rain",
    "relay",
    "cooler",
  ],
  ["shutter", "neon", "till", null, "toy", "kitchen", "arcade", "vent", "neon"],
  [
    "wheel",
    "vent",
    "relay",
    null,
    "theatre",
    "wheel",
    "xray",
    "vent",
    "cooler",
  ],
  [
    "timber",
    "locker",
    "glass",
    null,
    "locker",
    "glass",
    "gym",
    "timber",
    "paper",
  ],
];
function planLandings(stops, chapter, shuffle, random = Math.random) {
  const floors = stops.slice(0, -1);
  const hasDoor = (s) => s.actors.some((a) => a.entry?.start != null);
  const open = floors.filter((s) => !hasDoor(s));
  // A usable door does not guarantee somebody will come out of it.
  const ordinary = shuffle(open.slice(1)).slice(0, 1);
  let hinged = random() < 0.5 ? 0 : 7,
    bag = [],
    colors = [];
  const recent = [];
  for (const [i, s] of floors.entries()) {
    if (i === 0 || hasDoor(s) || ordinary.includes(s)) {
      s.hall = hinged;
      hinged = 7 - hinged;
    } else {
      if (!bag.length) bag = shuffle([1, 2, 4, 5, 6, 8]);
      const pick = bag.findIndex((n) => !recent.includes(n));
      s.hall = bag.splice(Math.max(0, pick), 1)[0];
    }
    recent.push(s.hall);
    if (recent.length > 3) recent.shift();
    if (!colors.length)
      colors = shuffle(["moon", "amber", "jade", "red", "ash"]);
    if (colors.at(-1) === floors[i - 1]?.light) colors.unshift(colors.pop());
    s.light = colors.pop();
    s.ambience = wings[chapter][s.hall];
    s.side = random() < 0.5 ? -1 : 1;
    delete s.incident;
  }
  // One lottery per descent. Leave two stops between anomalies, and
  // avoid the tutorial, scripted scares, rescue stunts and other light dips.
  const eligible = shuffle(
    floors
      .slice(2)
      .filter(
        (s) =>
          s.dimAt == null &&
          !s.actors.some((a) => a.trail || a.seat || a.entry || a.trip || a.panic || a.grab),
      ),
  );
  const outage = random() < 0.44 + chapter * 0.05 ? eligible.shift() : null;
  if (outage)
    outage.incident = { kind: "blackout", at: 1.09 + random() * 0.27 };
  const odd = eligible.find(
    (s) => !outage || Math.abs(floors.indexOf(s) - floors.indexOf(outage)) >= 3,
  );
  if (odd && random() < 0.85)
    odd.incident = {
      kind: shuffle(["shadow", "signal", "knock"])[0],
      at: 1.18 + random() * 0.53,
    };
}

// Shuffle whole sets before drawing repeats. Do not give a wheelchair
// to a runner, or let a changed costume interrupt an existing stunt.
function dressRoute(stops, chapter, shuffle, random = Math.random) {
  const deck = () => {
    let cards = [];
    return (exclude) => {
      if (!cards.length) cards = shuffle([0, 1, 2, 3]);
      const i = cards.findIndex((n) => n !== exclude);
      if (i === -1) {
        const spare = shuffle([0, 1, 2, 3].filter((n) => n !== exclude))[0];
        return spare;
      }
      return cards.splice(i, 1)[0];
    };
  };
  const resident = deck(),
    spirit = deck();
  let doll = false;
  const patients = chapter === 3 ? shuffle([4, 5]) : [];
  planLandings(stops, chapter, shuffle, random);
  for (const [i, s] of stops.entries()) {
    s.chapter = chapter;
    const entry = s.actors.find((a) => a.entry?.start != null)?.entry;
    if (entry) {
      const [sheet, tile] = locationTile(chapter, s.hall);
      entry.bounds = (s.hall === 7 ? eastDoors : doorways)[chapter][
        Number(entry.side > 0)
      ];
      entry.tile = tile;
      entry.sheet = sheet;
    }
    let previous;
    for (const a of s.actors) {
      // The same cashier, patient or student can be either identity.
      if (a.seat) {
        a.role = chapter === 3 ? 3 : 1;
        continue;
      }
      if (a.trail || a.panic || a.grab || a.entry?.type === "ceiling") continue;
      if (a.kind === "H") {
        const seated =
          patients.length &&
          !a.entry &&
          s.actors.length === 2 &&
          s.actors.every((n) => n.kind === "H");
        a.role = seated ? patients.pop() : resident(previous);
        a.chair = !!seated;
        if (seated) a.slow = 0.8;
      } else {
        if (a.form === "teke" && chapter === 4) continue;
        if (a.form === "doll" && chapter <= 2 && !doll && i > 1) {
          doll = true;
          continue;
        }
        if (
          chapter === 0 &&
          a.kind === "M" &&
          ["guard", "neck"].includes(a.form)
        )
          continue;
        a.role = spirit(previous);
        // Floor crawlers without a special entrance use the local walk.
        if (a.crawl) {
          a.crawl = false;
          a.form = "resident";
        }
      }
      previous = a.role;
    }
  }
  // Later buildings have more false arrivals. Keep the original order
  // and the exact arrival time of each pursuing spirit.
  const candidates = stops
    .slice(4, -1)
    .map((s) => {
      if (s.actors.some((n) => n.panic)) return null;
      return s.actors.find((n) => n.kind !== "H");
    })
    .filter((a) => {
      return (
        a?.role != null &&
        a.kind === "G" &&
        !a.entry &&
        !a.watchAt &&
        a.rushAt == null &&
        !a.grab
      );
    });
  for (const a of shuffle(candidates).slice(0, [0, 0, 1, 2, 3][chapter])) {
    a.kind = "M";
    a.form = "mimic";
    a.reveal = a.at - 1.65;
  }
  return stops;
}

if (typeof module !== "undefined")
  module.exports = {
    chapters,
    dressRoute,
    locationTile,
    doorways,
    tileRect,
    planLandings,
  };

// Only completed descents unlock a chapter. Retrying never overwrites
// a better rescue total. Offline browsers can refuse persistent storage.
function progressLog() {
  const key = "pleaseopen.chapters.1";
  let best = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      Array.isArray(saved) &&
      saved.length <= chapters.length &&
      saved.every((n) => Number.isInteger(n) && n >= 0 && n <= 15)
    )
      best = saved;
  } catch {}
  // Older saves only recorded bests. Use them once as a migration baseline.
  let latest = best.map((n) => Math.min(13, n));
  try {
    const last = JSON.parse(localStorage.getItem(key + ".latest"));
    if (
      Array.isArray(last) &&
      last.length === best.length &&
      last.every((n) => Number.isInteger(n) && n >= 0 && n <= 13)
    )
      latest = last;
  } catch {}
  return {
    best,
    latest,
    unlocked: () => Math.min(chapters.length - 1, best.length),
    complete(i, n) {
      if (i > best.length || i >= chapters.length) return;
      best[i] = Math.max(n, best[i] ?? 0);
      latest[i] = n;
      try {
        localStorage.setItem(key, JSON.stringify(best));
        localStorage.setItem(key + ".latest", JSON.stringify(latest));
      } catch {}
    },
  };
}
if (typeof module !== "undefined") module.exports.progressLog = progressLog;

function storyEnding(counts) {
  if (counts.length !== 5) return null;
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (total === 65)
    return {
      title: "True Ending",
      time: "05.14",
      tile: 6,
      total,
      voice: "“Hadir, Kak.” Di balik gerbang, Sora melambaikan tangan.",
      last: "Tujuh tahun aku menjaga tempatnya di meja makan. Pagi ini, Sora menarik kursinya sendiri.",
    };
  if (total >= 33)
    return {
      title: "Normal Ending",
      time: "05.13",
      tile: 5,
      total,
      voice:
        "Di gerbang hanya ada tas biru. Dari interkom terdengar suara Sora.",
      last: "“Kak, pulanglah dulu. Aku masih menunggu mereka.”",
    };
  return {
    title: "Bad Ending",
    time: "23.46",
    tile: 4,
    total,
    voice:
      "Dari dalam tas terdengar suara adikku. “Kak, mereka masih di atas.”",
    last: "Saat pintu terbuka, aku berdiri di lorong. Dari dalam lift, seseorang menekan tombol tutup.",
  };
}
if (typeof module !== "undefined") module.exports.storyEnding = storyEnding;

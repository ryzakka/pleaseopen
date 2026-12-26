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
      "Di antara pegawai dan pembeli, ada yang pura-pura ikut menyelamatkan diri.",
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
      "Waspadai murid yang merayap. Waktu menutup pintu paling singkat di sini.",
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

function locationTile(chapter, hall) {
  if (hall === 3) return ["wards", 6 + [0, 0, 1, 2, 0][chapter]];
  return [chapter < 3 ? "blocks" : "wards", (chapter % 3) * 3 + hall];
}

// Shuffle whole sets before drawing repeats. Do not give a wheelchair
// to a runner, or let a changed costume interrupt an existing stunt.
function dressRoute(stops, chapter, shuffle) {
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
  // At least one view of each corridor even when several doors open.
  const wings = shuffle([1, 2]);
  for (const [i, s] of stops.entries()) {
    s.chapter = chapter;
    const entry = s.actors.find((a) => a.entry?.start != null)?.entry;
    if (entry) {
      s.hall = 0;
      entry.bounds = doorways[chapter][Number(entry.side > 0)];
      entry.tile = locationTile(chapter, 0)[1];
    } else if (i && s.hall !== 3) {
      if (wings.length) s.hall = wings.pop();
      else if (s.hall === stops[i - 1].hall)
        s.hall = (s.hall + 1 + (i % 2)) % 3;
    }
    let previous;
    for (const a of s.actors) {
      if (a.panic || a.grab || a.entry?.type === "ceiling") continue;
      if (a.kind === "H") {
        const seated =
          patients.length &&
          !a.entry &&
          s.actors.length === 2 &&
          s.actors.every((n) => n.kind === "H");
        a.role = seated ? patients.pop() : resident(previous);
        a.chair = !!seated;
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
  for (const a of shuffle(candidates).slice(0, Math.floor(chapter / 2))) {
    a.kind = "M";
    a.form = "mimic";
    a.reveal = a.at - 1.65;
  }
  return stops;
}

if (typeof module !== "undefined")
  module.exports = { chapters, dressRoute, locationTile, doorways };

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
  return {
    best,
    unlocked: () => Math.min(chapters.length - 1, best.length),
    complete(i, n) {
      if (i > best.length || i >= chapters.length) return;
      best[i] = Math.max(n, best[i] ?? 0);
      try {
        localStorage.setItem(key, JSON.stringify(best));
      } catch {}
    },
  };
}
if (typeof module !== "undefined") module.exports.progressLog = progressLog;

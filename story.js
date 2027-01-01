// Each destination has its own cast. The service elevator is the one
// constant: its counter rolls back to 50 even in a low-rise school.
const liftTargets = typeof module === "undefined" ? rescueTargets : require("./route.js").rescueTargets;
// Scene IDs are stable keys into art, NPC, audio and legacy save tables.
// Only the campaign determines the chapter numbers on screen.
const shopId = 8;
const siteId = 9;
const mineId = 10;
const dollId = 11;
const ventId = 12;
const shinkId = 13;
const shrineId = 14;
const ropeId = 15;
const metroId = 17;
const officeId = 18;
const isRail = id => id === 7 || id === metroId;
const railProfile = id => id === metroId ? 7 : id === officeId ? 1 : id;
const innId = 16;
const singleSwitch = id => id===ropeId || id===innId;
// The first three lessons teach the shared controls, then each needs its own chapter.
const lessonChapters = [null, null, null, shopId, 6, 7, ventId, shinkId, dollId, shrineId, ropeId, metroId, innId, officeId];
const isLift = id => id === officeId || id < 6 || id === siteId || id === mineId || id === dollId;
// Published leap sheets and film reels keep their original row numbers.
const reelOrder = [0, 1, shopId, 2, 6, 4, 7, 3, 5, siteId, mineId, dollId, ventId, shinkId, shrineId, ropeId, innId, metroId, officeId];
const previousCampaign = [0, 1, shopId, 2, 6, 4, 7, 3, ventId, shinkId, 5, siteId, mineId, dollId, shrineId, ropeId, metroId, innId, officeId];
const campaign = [0, 1, 2, shopId, 6, 4, 7, 3, ventId, shinkId, 5, siteId, mineId, dollId, metroId, officeId, shrineId, ropeId, innId];
// Lesson IDs also address art and translations. Sort only their presentation.
const lessonOrder = lessonChapters.map((_, i) => i).sort((a,b) =>
  campaign.indexOf(lessonChapters[a]) - campaign.indexOf(lessonChapters[b]));
const chapterNumber = id => campaign.indexOf(id) + 1;
// Keep the four industrial challenges on their established profiles.
const challengeNumber = id => {
  const n = chapterNumber(id);
  return n >= 11 && n <= 14 ? n - 1 : n;
};
const following = id => campaign[chapterNumber(id)];
const milestones = { 6: 25, 7: 32 };
const previousMilestones = { 6: 20, 7: 25 };
// Preserve saved slots independently of campaign order. Rail and shop
// have their own records. New lift scores go at the end.
const scoreSlot = id => id === officeId ? 16 : id === metroId ? 15 : id === innId ? 14 : id === ropeId ? 13 : id === shrineId ? 12 : id === shinkId ? 11 : id === ventId ? 10 : id === dollId ? 9 : id === mineId ? 8 : id === siteId ? 7 : id < 7 ? id : -1;
const targets = [...liftTargets, 24, 26, 28, 25, 18, 44, 18, 30, 20, 35, 30];
const rescueTotal = targets.reduce((sum, n) => sum+n, 0);
const chapterSettings = [
  { hour: "23.46", height: [0.94, 1, 0.71, 1], rate: 0.72, tone: "#542006" },
  { hour: "00.13", height: [0.97, 1.01, 1.04, 0.96], rate: 0.76, tone: "#18303b" },
  { hour: "23.51", height: [0.96, 1, 0.95, 1.04], rate: 0.78, tone: "#492739" },
  { hour: "01.27", height: [1.02, 0.96, 0.96, 0.92, 0.73, 0.71], rate: 0.84, tone: "#123a33" },
  { hour: "02.03", height: [0.9, 0.94, 0.98, 1], rate: 0.88, tone: "#272430" },
  { hour: "02.44", height: [1.03, 0.95, 1.01, 0.99], rate: 0.91, tone: "#493014" },
  { hour: "03.17", height: [0.96, 0.97, 1, 0.98, 1.03, 0.91, 0.94, 1.02], rate: 1, tone: "#211919" },
  { hour: "04.12", height: [0.96, 0.94, 1.03, 0.95], rate: 1 },
  { hour: "00.00", height: [1,1,1,1,1,1], rate: 1 },
  { hour: "04.53", height: [1.01,.95,1.04,.98], rate: 1.08, tone: "#68351e" },
  { hour: "05.02", height: [1,.96,1.04], rate: 1.12, tone: "#183832" },
  { hour: "05.09", height: [1,.96,1,1.02,.95,1,.99,.98,.96], rate: 1, tone: "#344235" },
  { hour: "01.58", height:[1,1,1,1], rate:1, tone:"#33463e" },
  { hour:"02.19", height:[1,.96,1,.96,.98,.93,.96,1.02,.94,.94,.99,.94,.97,.95,1.04,.96,.91], rate:1, tone:"#303649" },
  { height:[1.04,.96,.93,.97,1,.92,1.05,.96], rate:1, tone:"#582414" },
  { hour:"01.00", height:[1,1,.98,.98,1,1,1,.96], rate:1, tone:"#345064" },
  { hour:"06.12", height:[1,1,.96,.94,.96,1,.92,.98], rate:1, tone:"#693c24" },
  { hour:"00.47", height:[.95,1.02,.94,1], rate:1, tone:"#32252a" },
  { hour:"02.46", height:[1,.94,.98,.91,1.01,1.02,1.03,.92,.99,.96,.97,.95], rate:1, tone:"#193938" },
];
const storyPacks = typeof module === "undefined" ? languages : require("./languages.js");
function chapterList(pack) {
  return chapterSettings.map((settings, i) => ({ ...settings, ...(i===shrineId ? {hour:pack.shrine.hours[0]} : {}), target:targets[scoreSlot(i)], ...pack.chapters[i] }));
}
let chapters = chapterList(storyPacks.id);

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
    [8, 108, 83, 150, 510, 426],
  ],
  [
    [74, 137, 74, 126, 449, 399],
    [91, 120, 93, 122, 438, 414],
  ],
  [
    [111, 184, 106, 166, 483, 396],
    [124, 158, 129, 153, 428, 391],
  ],
  [
    [34, 136, 55, 133, 539, 480],
    [32, 99, 64, 126, 533, 468],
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
  [
    [36, 119, 60, 128, 538, 478],
    [28, 110, 60, 131, 539, 476],
  ],
];
function locationTile(chapter, hall) {
  if (chapter===officeId) return ["shinjoRooms",hall];
  if (chapter === dollId && hall === 5) return ["velvetHall",0];
  if (chapter === dollId) return hall === 4 ? ["shirogane",1] : ["warehouse",hall];
  if (chapter === mineId) return ["mine", hall];
  if (chapter === siteId) return ["site", hall];
  if (chapter === metroId) return hall<9 ? ["metroStops", hall] : ["metroLandmarks", hall-9];
  if (chapter === 7) return ["platforms", hall];
  if (chapter === 6) return ["city", hall];
  if (chapter === 5) return ["factory", hall];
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
  if (sheet === "velvetHall") return [0,0,image.width,image.height];
  if (["mine","warehouse","shirogane"].includes(sheet)) {
    const w=image.width/2, h=image.height/2;
    return [tile%2*w+2,(tile>>1)*h+2,w-4,h-4];
  }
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
  ["relay", "furnace", "lathe", null, "steam", "garage", "locker", "pipe", "press"],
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

function fitRoomDoor(entry, chapter, hall) {
  const east = hall === 7;
  // On the main wing one side may be occupied by a trolley, wheelchair
  // or windows. Keep the landing art and send the actor through a real door.
  if (!east && (chapter === 2 || chapter === 3)) entry.side = 1;
  if (!east && chapter === 4) entry.side = -1;
  const [sheet, tile] = locationTile(chapter, hall);
  entry.sheet = sheet;
  entry.tile = tile;
  entry.bounds = (east ? eastDoors : doorways)[chapter][Number(entry.side > 0)];
  entry.shutter = chapter === 2 && !east;
  entry.knob = chapter === 0;
  entry.wood = chapter === 1 || chapter === 4 || (chapter === 0 && east);
  entry.hinged = !entry.shutter && chapter !== 4 && !(chapter === 0 && east);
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
      fitRoomDoor(entry, chapter, s.hall);
      // Choose once for the landing. A hand can belong to a survivor too.
      entry.reach = entry.type === "hand" || random() < 0.46;
      entry.sleeve = chapter === 3 || chapter === 5 ? 2 : entry.type === "hand" ? 1 : 0;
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
  for (const a of shuffle(candidates).slice(0, [0, 1, 2, 3, 5, 6][chapter])) {
    a.kind = "M";
    a.form = "mimic";
    a.reveal = a.at - 1.65;
  }
  return stops;
}

if (typeof module !== "undefined")
  module.exports = {
    chapters, targets, scoreSlot, campaign, chapterNumber, challengeNumber, following, milestones, reelOrder, lessonOrder, lessonChapters,
    fitRoomDoor,
    dressRoute,
    locationTile,
    doorways,
    tileRect,
    planLandings,
  };

// Store only the total for each earned cut. The footage, captions and voices
// are resolved at replay time. Never infer a different ending from best scores.
function endingArchive(storage) {
  const key = "pleaseopen.endings.1";
  let saved;
  try { saved = JSON.parse(storage?.getItem(key)); } catch {}
  const totals = [0,1,2].map(index => {
    const n = saved?.[index];
    return Number.isInteger(n) && n >= 0 && n <= rescueTotal && endingIndex(n) === index ? n : null;
  });
  return {
    remember(ending) {
      if (!ending || totals[ending.index] === ending.total) return;
      totals[ending.index] = ending.total;
      try { storage?.setItem(key,JSON.stringify(totals)); } catch {}
    },
    read(pack) { return totals.map(n => n == null ? null : endingForTotal(n,pack)); },
  };
}

// A bus record can qualify mid-circuit. Only terminal results feed the epilogue.
function progressLog(bus = { best: 0 }, rail = { best: 0 }, testing = false) {
  const key = "pleaseopen.chapters.2";
  const old = "pleaseopen.chapters.1";
  const read = k => {
    if (testing) return null;
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  };
  const valid = (n, cap) => Number.isInteger(n) && n >= 0 && n <= cap;
  const saved = read(key);
  // Slots can now be completed out of numeric order. Empty slots stay null,
  // distinct from an evacuation that saved zero people.
  const best = targets.map(() => null), latest = best.slice();
  let store = null;
  if (saved && Array.isArray(saved.best)) {
    for (const [i, cap] of targets.entries()) {
      if (!valid(saved.best[i], cap)) continue;
      best[i] = saved.best[i];
      latest[i] = valid(saved.latest?.[i], best[i]) ? saved.latest[i] : best[i];
    }
    if (valid(saved.store, 18)) store = saved.store;
  } else {
    const scores = read(old), last = read(old + ".latest");
    if (Array.isArray(scores) && scores.length <= 7 &&
        scores.every((n,i) => valid(n, Math.max(15, targets[i])))) {
      scores.forEach((n, i) => {
        best[i] = Math.min(n, targets[i]);
        latest[i] = last?.length === scores.length && valid(last[i], best[i]) ? last[i] : best[i];
      });
    }
  }
  function record(id) {
    if (id === 6) return Math.max(bus.best, best[6] ?? 0);
    if (id === 7) return rail.best;
    return id === shopId ? store : best[scoreSlot(id)];
  }
  const priorUnlocks = Array.isArray(saved?.priorUnlocks)
    ? [6, 7].filter(id => saved.priorUnlocks.includes(id)) : [];
  function cleared(id) {
    return milestones[id] ? priorUnlocks.includes(id) || record(id) >= milestones[id] : record(id) != null;
  }
  // Resolve historic transport thresholds before reconstructing the old menu.
  const hasProgress = store != null || best.some(n => n != null);
  const importMarks = hasProgress && !Array.isArray(saved?.priorUnlocks);
  if (importMarks) {
    for (const id of [6, 7]) {
      if (record(id) >= previousMilestones[id]) priorUnlocks.push(id);
    }
  }
  // v1.36 offered the entire prefix through the first unfinished scene.
  // Preserve access by scene ID, even to an unplayed chapter. An empty list
  // marks a new save so a reload never grants access using the old order.
  const retainedAccess = Array.isArray(saved?.retainedAccess)
    ? campaign.filter(id => saved.retainedAccess.includes(id)) : [];
  if (hasProgress && !Array.isArray(saved?.retainedAccess)) {
    for (const id of previousCampaign) {
      retainedAccess.push(id);
      if (!cleared(id)) break;
    }
  }
  if (importMarks) save();
  let storage;
  if (!testing) try { storage = localStorage; } catch {}
  const endings = endingArchive(storage);
  // An old score array can have an inn result while a later insertion or
  // a survival milestone is still missing. Gate every entry point alike.
  function ending(pack) {
    if (!campaign.every(cleared)) return null;
    const result = storyEnding(latest,pack);
    endings.remember(result);
    return result;
  }
  ending(); // restore the one verifiable main ending from a pre-1.38 save

  // Follow campaign order, never the historical IDs or the score array order.
  function firstMissing() {
    return campaign.findIndex(id => !cleared(id));
  }
  function prerequisite(id) {
    if (testing || retainedAccess.includes(id)) return null;
    const index = campaign.indexOf(id);
    const gap = firstMissing();
    if (gap < 0 || gap >= index) return null;
    // For an interrupted save point to the first gap. Normal previews keep
    // naming the adjacent chapter so players can see its specific goal.
    return campaign.slice(gap + 1).some(cleared) ? campaign[gap] : campaign[index - 1];
  }
  function available(id) {
    return campaign.includes(id) && prerequisite(id) == null;
  }
  function nextAfter(id) {
    const next = following(id);
    const gap = campaign[firstMissing()];
    // A retained chapter may be ahead of a gap, or lead into a cleared run.
    if (!testing && gap != null && (!available(next) || cleared(next))) return gap;
    return next;
  }
  function lessonAvailable(page) {
    const id = lessonChapters[page];
    return id === null || available(id);
  }
  function nextLesson(page, direction = 1) {
    for (let i = lessonOrder.indexOf(page) + direction; i >= 0 && i < lessonOrder.length; i += direction) {
      if (lessonAvailable(lessonOrder[i])) return lessonOrder[i];
    }
    return null;
  }
  function save() {
    if (testing) return;
    try { localStorage.setItem(key, JSON.stringify({ best, latest, store, priorUnlocks, retainedAccess })); } catch {}
  }
  return {
    testing, bus, rail, best, latest, record, cleared, available, prerequisite,
    lessonAvailable, nextLesson, nextAfter, ending, endings,
    unlocked: () => campaign[firstMissing()] ?? campaign.at(-1),
    complete(id, n) {
      const i = scoreSlot(id);
      if (!available(id) || !valid(n, id === shopId ? 18 : targets[i])) return;
      if (id === shopId) store = Math.max(n, store ?? 0);
      else {
        best[i] = Math.max(n, best[i] ?? 0);
        latest[i] = n;
      }
      save();
      ending();
    },
  };
}
if (typeof module !== "undefined") module.exports.progressLog = progressLog;

function storyEnding(counts, pack = storyPacks.en) {
  if (counts.length !== targets.length || counts.includes(null)) return null;
  return endingForTotal(counts.reduce((sum,n)=>sum+n,0),pack);
}
function endingIndex(total) {
  return total === rescueTotal ? 2 : total >= rescueTotal/2 ? 1 : 0;
}
function endingForTotal(total, pack) {
  const index = endingIndex(total);
  return {
    ...pack.endings[index],
    time: ["23.46", "06.31", "06.32"][index],
    index,
    total,
  };
}
if (typeof module !== "undefined") module.exports.storyEnding = storyEnding;

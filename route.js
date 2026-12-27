// The doors and motor use real seconds. Actor cues, motion and deadlines
// share one clock from the instant the doors begin opening.
let npcRate = 0.8;
const opening = 0.94;
const closing = 0.78;
const seal = 0.56; // The gap has become too narrow to enter.
function shuffled(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
// A resident and the impostor share the same approach and sprint timing.
function startPanic(actor) {
  const notice = actor.at - 1.9 - Math.random() * 0.15;
  actor.panic = {
    notice,
    runAt: notice + 0.62,
    walkAt: actor.at,
    side: -actor.lane,
    arrival: actor.at - 0.26,
  };
  actor.at = actor.panic.arrival;
}

// One roll for the entire ride. Replace only the existing mimic in MG,
// keeping the ghost behind it at the same safe separation.
function feignPanic(actors, roll, chance = 0.2) {
  if (roll >= chance) return;
  const [actor, pursuer] = actors;
  const gap = pursuer.at - actor.at;
  actor.form = "grin";
  startPanic(actor);
  actor.reveal = actor.panic.arrival - 0.31;
  actor.at = actor.reveal + seal + 0.96;
  pursuer.at = actor.at + gap;
}

function stumbleAt(stop, runner) {
  const start = runner.panic.runAt + 0.37 + Math.random() * 0.043;
  runner.trip = { start, land: start + 0.28, end: start + 1.24 };
  stop.dimAt = start + 0.04;
}

// One shared lottery keeps falls rare, even when several people panic.
// A real runner can fall on 25% of trips. A further 35% of rolls can
// trigger the imitation only if this trip already has a panic mimic.
function planTrip(stop, roll, mimicStop) {
  if (roll >= 0.25) {
    const fake = mimicStop?.actors[0];
    if (roll >= 0.6 || fake?.form !== "grin") return;
    const pursuer = mimicStop.actors[1];
    const gap = pursuer.at - fake.at;
    stumbleAt(mimicStop, fake);
    // Break the disguise when the actor looks up from the tiles.
    fake.reveal = fake.trip.land + 0.255;
    fake.at = fake.trip.end + 0.77;
    pursuer.at = fake.at + gap;
    return;
  }
  const runner = stop?.actors.at(-2);
  if (runner?.kind !== "H" || !runner.panic) return;
  const ghost = stop.actors.at(-1);
  if (ghost.kind !== "G") return;
  stumbleAt(stop, runner);
  // The slide and the push-off cover 0.24 seconds of the normal stride.
  runner.at += 1;
  // The pursuer closes the gap. Preserve a fair CLOSE window, and
  // never launch an ambush while the last resident is still outside.
  const delay = Math.max(
    0,
    runner.at + seal + 0.76 - ghost.at,
    runner.at - (ghost.rushAt ?? Infinity),
  );
  ghost.at += delay;
  if (ghost.rushAt != null) ghost.rushAt += delay;
  if (ghost.watchAt != null) ghost.watchAt += delay;
}

// Only a real, fallen runner with a crawling schoolgirl behind them.
// The whole sequence is decided here, before the player can press CLOSE.
function planGrab(stop, length = Math.random(), margin = Math.random()) {
  const runner = stop?.actors.at(-2);
  const ghost = stop?.actors.at(-1);
  if (
    runner?.kind !== "H" ||
    !runner.trip ||
    runner.trip.grab ||
    ghost?.form !== "teke" ||
    ghost.kind !== "G"
  )
    return;
  const start = runner.trip.land + 0.11;
  const duration = 1.42 + 0.54 * length;
  const release = start + duration - 0.26;
  const grab = { start, duration, release };
  runner.trip.grab = ghost.grab = grab;
  runner.trip.end += duration;
  runner.at += duration;
  ghost.lane = -runner.lane;
  // Leave a reaction window in real seconds *after* boarding, even
  // with a short struggle. Deeper floors give the pursuer less recoil.
  const windowSeconds = 1.02 + (0.32 * (stop.floor - 1)) / 49 + 0.12 * margin;
  ghost.at = runner.at + (seal + windowSeconds) * npcRate;
  if (ghost.rushAt != null) ghost.rushAt = runner.at;
}

// Reserve a solo encounter after the introductory sequence.
// Pick the identity first so room entrances cannot skew the coin toss.
function planSeat(chapter, random = Math.random) {
  const chance = [0, 0, 0.25, 0.45, 0.65, 0.72][chapter];
  if (!chance || random() >= chance) return null;
  const kind = random() < 0.5 ? "H" : "M";
  const attack = kind === "H" ? null : random() < 0.5 ? "leap" : "crawl";
  const turn = opening + 1.5 + random() * 2.5;
  const face = turn + 1.1;
  // Plan in real seconds. Only the final approach is a sprint or jump.
  const decision = [1.3, 1, 0.8, 0.76][chapter - 2];
  const at = face + (attack ? decision + seal : 2.2);
  const launch = at - (attack === "crawl" ? 0.95 : attack ? 0.68 : 1.05);
  return {
    kind,
    lane: 0,
    skin: 0,
    at,
    seat: { attack, turn, face, launch },
    crawl: attack === "crawl",
    reveal: attack ? face : 0,
    rushAt: attack ? launch : undefined,
  };
}

// One approach clock drives the wet marks, their sound and the actual
// crossing. The last contact is just outside the sill.
function footprintGhost(chapter, random = Math.random) {
  const chance = [0.2, 0.25, 0.3, 0.35, 0.4, 0.46][chapter];
  if (!chance || random() >= chance) return null;
  let side = random() < 0.5 ? -1 : 1;
  let at = opening + 0.12;
  const trail = [];
  for (let i = 0; i < 8; i++) {
    const distance = (8 - i) * 0.46;
    const depth = 1 / (1 + (7 - i) * 0.33);
    trail.push({
      at, side, distance,
      y: 248 + 251 * depth,
      size: 0.14 + 1.03 * depth,
    });
    side *= -1;
    // Preserve enough warning after the fifth print on the fastest floors.
    at += 0.46 - 0.02 * i + (chapter === 5 ? 0.045 : 0);
  }
  return { kind: "G", form: "footprints", lane: 0, trail, at };
}

const rescueTargets = [13, 13, 15, 17, 20, 22];

// Keep the first four calls familiar until the factory. Split groups before dealing rooms
// and timing their arrivals. Leave space for an optional unlisted floor
// between the ranges of successive chapters.
function laterCalls(chapter) {
  const calls = ["M", "HHG", "H", "HG", "HM", "GG", "HH", "MG", "HHG"];
  if (chapter >= 2) {
    const extra = rescueTargets[chapter] - rescueTargets[0];
    for (let i = 0; i < extra; i++)
      calls.push(i === 0 || Math.random() < 0.73 ? "HG" : "H");
    if (chapter >= 3) calls.push("G");
    if (chapter === 5) calls.push("G", "G");
    const split = Math.floor(Math.random() * (chapter >= 4 ? 3 : 2));
    for (let i = 0; i < split; i++) {
      const group = calls.indexOf(i === 0 ? "HHG" : "HH");
      calls[group] = calls[group].slice(1);
      calls.push("H");
    }
  }
  return shuffled(calls);
}

function route(chapter) {
  // H = human, G = apparition, M = disguised apparition.
  const encounters = [
    "H",
    ...(chapter === 5 ? shuffled(["G", "HH", "HG"]) : ["G", "HH", "HG"]),
    ...laterCalls(chapter),
  ];
  if (chapter != null) {
    // Keep one of the last two stops a mixed encounter or a disguise.
    const hard = (p) => p.includes("M") || p.includes("HG");
    if (!encounters.slice(-2).some(hard)) {
      const j = encounters.findIndex((p, i) => i >= 4 && hard(p));
      const k = encounters.length - 1;
      [encounters[j], encounters[k]] = [encounters[k], encounters[j]];
    }
  }
  const seat = planSeat(chapter);
  let seatIndex = seat
    ? shuffled(encounters.flatMap((pattern, i) =>
        i >= 4 && pattern === seat.kind ? [i] : [],
      ))[0]
    : -1;
  // Reserve a gap between a seated figure and possible wet footsteps.
  const wet = encounters.indexOf("GG");
  if (seat && Math.abs(seatIndex - wet) === 1) {
    const other = encounters.findIndex((p,i) => i >= 4 && Math.abs(i-wet)>1 && p==="HG");
    if(other >= 0) {
      [encounters[other],encounters[seatIndex]] = [encounters[seatIndex],encounters[other]];
      seatIndex=other;
    }
  }
  // Deal each new visitor into a lead position so it cannot be hidden
  // behind another ghost. Keep an ordinary mimic in the mixed encounter.
  // Reserve the neck spirit as a possible watcher if both dolls are unavailable.
  const disguises = seat?.kind === "M" ? ["neck"] : shuffled(["neck", "guard"]);
  const visitors = shuffled([
    "doll",
    "teke",
    "doll",
    "teke",
    "wraith",
    "crawler",
  ]);
  const leads = encounters.map((pattern, i) => {
    if (i === seatIndex) return;
    if (pattern === "MG") return "mimic";
    if (pattern.includes("M")) return disguises.pop();
    if (pattern.includes("G")) return visitors.pop() ?? "resident";
  });
  // The guard always charges. Pick one to three additional ambushes.
  const candidates = leads.flatMap((form, i) =>
    ["teke", "crawler", "wraith"].includes(form) ? [i] : [],
  );
  const rushStops = new Set(
    shuffled(candidates).slice(0, 1 + Math.floor(Math.random() * 3)),
  );
  const stops = shuffled(Array.from({ length: 48 }, (_, i) => i + 2))
    .slice(0, encounters.length - 1)
    .sort((a, b) => b - a);
  stops.unshift(50);
  // Stage one of each entrance per trip. The second doll and the
  // accompanying ghosts still approach normally down the corridor.
  const roomDoll =
    Math.random() < 0.5 ? leads.indexOf("doll") : leads.lastIndexOf("doll");
  // Pick a resident on two or three landings. Keep the tutorial clear
  // and reserve the entrance for the ghost on staged room encounters.
  const eligible = encounters.flatMap((pattern, i) =>
    i && i !== seatIndex && pattern.includes("H") && !pattern.includes("G")
      ? [i]
      : [],
  );
  const residents = new Map();
  const doors = shuffled([true, false]);
  doors.push(Math.random() < 0.5);
  shuffled(eligible)
    .slice(0, Math.random() < 0.5 ? 2 : 3)
    .forEach((i, n) => {
      const count = encounters[i].lastIndexOf("H") + 1;
      residents.set(i, {
        actor: Math.floor(Math.random() * count),
        wood: doors[n],
      });
    });
  // On one mixed landing the second passenger trails farther behind.
  // Plan this before the pursuer so the last passenger is still savable.
  const staggered =
    Math.random() < 0.5
      ? encounters.indexOf("HHG")
      : encounters.lastIndexOf("HHG");
  const halls = [0, 2, 1];
  const journey = encounters
    .map((pattern, i) => {
      if (i >= 3)
        halls.push((halls[i - 1] + 1 + Math.floor(Math.random() * 2)) % 3);
      // The double-ghost floor is always after the introduction and has
      // no passengers, seated actors or rescue stunts to displace.
      if (pattern === "GG") {
        const ghost = footprintGhost(chapter);
        if (ghost) return { floor: stops[i], hall: halls[i], actors: [ghost] };
      }
      if (i === seatIndex)
        return { floor: stops[i], hall: halls[i], actors: [seat] };
      const difficulty = i / (encounters.length - 1);
      const skins = shuffled([0, 1, 2, 3]);
      const lead = leads[i];
      const entrance =
        i === roomDoll
          ? "door"
          : lead === "wraith"
            ? "hand"
            : lead === "crawler"
              ? "ceiling"
              : undefined;
      const resident = residents.get(i);
      if (resident) halls[i] = resident.wood ? 2 : 0;
      if (entrance === "door") halls[i] = 0;
      if (entrance === "hand") halls[i] = 2;
      const disguise = lead === "neck" ? 1 : lead === "guard" ? 3 : null;
      if (disguise != null) {
        const slot = pattern.indexOf("M");
        const other = skins.indexOf(disguise);
        [skins[slot], skins[other]] = [skins[other], skins[slot]];
      }
      const side = Math.random() < 0.5 ? -1 : 1;
      let at = 4.5 + Math.random() - 1.15 * difficulty;
      const actors = [...pattern].map((kind, k) => {
        const previous = at;
        if (k)
          at +=
            kind === "H"
              ? i === staggered
                ? 1.32 + Math.random() * 0.32
                : 0.85
              : seal + 1.62 - difficulty * 0.92 + Math.random() * 0.26;
        const first = k === pattern.search(/[MG]/);
        const form = first
          ? lead
          : kind === "G"
            ? lead === "crawler"
              ? "wraith"
              : "crawler"
            : undefined;
        let reveal = kind === "M" ? at - seal - 1.38 + difficulty * 0.48 : 0;
        let rushAt, pauseAt;
        if (form === "guard") {
          pauseAt = Math.max(k ? previous - 0.2 : opening + 1.1, at - 2.35);
          reveal = pauseAt + 0.46;
          rushAt = reveal + 0.26;
          at = rushAt + 1.32;
        } else if (form === "neck") {
          reveal = Math.max(k ? previous : opening + 1.15, at - 2.06);
          at = reveal + 1.62;
        } else if (rushStops.has(i) && first) {
          const duration = 1.28 + Math.random() * 0.37;
          // Never start before the final human boards. Leave at least
          // 0.70 s to react in addition to the time needed to seal the gap.
          rushAt = Math.max(
            k ? previous : opening + 0.95,
            at - duration - 0.38 - Math.random() * 0.62,
          );
          at = Math.min(at, rushAt + duration);
        }
        const lane =
          pattern.length === 1 ? 0 : k === 2 ? 0 : k === 0 ? side : -side;
        let entry;
        const type =
          resident?.actor === k ? "door" : first ? entrance : undefined;
        if (type) {
          entry = { type, side: lane || side };
          if (type !== "ceiling") {
            // The latch moves only once the lift doors are fully open.
            entry.wood = halls[i] === 2;
            const delay = entry.wood ? 1.06 : 0.87;
            const duration = delay + 2.46;
            const shift = Math.max(0, opening + 0.14 + duration - at);
            at += shift;
            entry.start = at - duration;
            entry.emerge = entry.start + delay;
            if (rushAt != null)
              rushAt = Math.max(rushAt + shift, entry.emerge + 0.8);
          }
        }
        return {
          entry,
          kind,
          form,
          pauseAt,
          at,
          lane,
          rushAt,
          skin: skins[k],
          crawl: form === "teke" || form === "crawler",
          reveal,
        };
      });
      return { floor: stops[i], hall: halls[i], actors };
    })
    .concat({ floor: 1, hall: 3, actors: [] });
  // A lone, upright apparition can stop outside the lift indefinitely.
  // Keep the introductory encounter and every scheduled charge intact.
  const candidatesToWatch = journey
    .slice(2, -1)
    .map((s) => s.actors.at(-1))
    .filter((a) => a.form === "doll" || a.form === "neck");
  const watcher = shuffled(candidatesToWatch)[0];
  watcher.watchAt = watcher.at - (watcher.form === "doll" ? 0.9 : 0.78);
  watcher.lane ||= watcher.entry?.side || (Math.random() < 0.5 ? -1 : 1);

  // Only the last resident can see a pursuer directly behind them.
  // A closed room or an unrevealed disguise must not give the game away.
  const visible = journey.filter(({ actors }) => {
    const ghost = actors.at(-1);
    return (
      actors.at(-2)?.kind === "H" &&
      ghost.kind === "G" &&
      ghost.entry?.emerge == null
    );
  });
  const tripRoll = Math.random();
  shuffled(visible);
  // Reserve part of the existing fall lottery. Never add a new pursuer
  // just to stage a grab if neither schoolgirl is chasing a resident.
  if (tripRoll < 0.08) {
    const i = visible.findIndex((s) => s.actors.at(-1).form === "teke");
    if (i > 0) [visible[0], visible[i]] = [visible[i], visible[0]];
  }
  const runners = visible.slice(0, Math.random() < 0.5 ? 1 : 2);
  for (const { actors } of runners) startPanic(actors.at(-2));
  const mimicStop = journey[encounters.indexOf("MG")];
  feignPanic(
    mimicStop.actors,
    Math.random(),
    chapter == null ? 0.2 : 0.12 + 0.04 * chapter,
  );
  planTrip(runners[0], tripRoll, mimicStop);
  if (tripRoll < 0.08) planGrab(runners[0]);
  // Light failures are also possible on unremarkable landings.
  const lamps = journey.slice(1, -1).filter(
    (s) => s.dimAt == null && !s.actors[0].seat && !s.actors[0].trail,
  );
  for (const stop of shuffled(lamps).slice(0, 2))
    stop.dimAt = 1.06 + Math.random() * 1.08;
  return journey;
}
if (typeof module !== "undefined")
  module.exports = {
    route,
    rescueTargets,
    planSeat,
    footprintGhost,
    npcRate,
    opening,
    seal,
    closing,
    feignPanic,
    planTrip,
    planGrab,
    startPanic,
  };

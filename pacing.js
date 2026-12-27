// Real seconds to decide after the lights are fully back. The time the
// motor takes to seal the doorway is added separately.
const reaction = [2.5, 2.2, 1.9, 1.6, 1.3];
function floorPace(chapter, floor) {
  const tier =
    floor >= 40 ? 0 : floor >= 30 ? 1 : floor >= 20 ? 2 : floor >= 10 ? 3 : 4;
  return {
    tier,
    rate: [0.67, 0.72, 0.77, 0.82, 0.87][chapter] + tier * 0.032,
    margin: reaction[chapter] + (4 - tier) * 0.09,
  };
}

function cutOutcome(roll) {
  return roll < 0.4
    ? "quiet"
    : roll < 0.7
      ? "charge"
      : roll < 0.9
        ? "runner"
        : "stare";
}

// Reserve an approach for a special action. Positions and footfalls use
// the same distance curve. Jumps in depth happen only out of sight.
function stageCut(s, chapter, outcome, seal) {
  const e = s.incident,
    a = s.actors[0];
  const start = e.at * s.rate;
  const human = outcome === "runner";
  const remaining = (human ? 1.48 : s.margin + seal + 0.1) * s.rate;
  const old = a.at;
  const at = start + remaining;
  a.act = {
    kind: outcome,
    start,
    far: Math.max(3.4, old - start),
    near: human ? 1.64 : outcome === "stare" ? 0.76 : 1.61 + 0.12 * chapter,
  };
  a.at = at;
  if (human) {
    // Leave the rest of the queue untouched if the runner gets in earlier.
    if (s.actors.length > 1) a.at = Math.min(old, at);
  } else {
    a.role ??= a.skin % 4;
    a.kind = "M";
    a.form = "mimic";
    a.reveal = start;
    a.crawl = false;
    delete a.pauseAt;
    delete a.rushAt;
    delete a.watchAt;
    if (outcome === "stare") a.watchAt = start + 0.015;
    if (s.actors[1]) s.actors[1].at = Math.max(s.actors[1].at, a.at + 1.15);
  }
  e.outcome = outcome;
}

function prepareSpirit(a) {
  a.form = "resident";
  a.kind = "G";
  a.crawl = false;
  a.reveal = 0;
  a.role ??= a.skin % 4;
  delete a.pauseAt;
  a.rushAt = a.act.launch;
}

// The decision clock starts when the view clears. The passenger curves
// past the camera after crossing, so allow extra time behind their shoulder.
function stagePursuit(s, kind, chapter, seal) {
  const a = s.actors.at(-1);
  const lead = s.actors.at(-2);
  const rate = s.rate;
  const windowSeconds = 1.32 - 0.14 * chapter + (4 - s.tier) * 0.055;
  const crossing = lead?.at ?? 0;
  let start, launch;
  if (kind === "shadow") {
    lead.lane = 0;
    a.lane = 0;
    start = crossing;
    launch = start + 0.52 * rate;
  } else if (kind === "chase") {
    a.lane = -lead.lane * 0.62;
    start = lead.panic.runAt - 0.19 * rate;
    launch = crossing;
  } else {
    start = Math.max(1.94 * rate, crossing - 0.25 * rate);
    launch = start + 1.48 * rate;
    a.lane = -(lead?.lane || s.side || 1) * 0.52;
  }
  a.act = { kind, start, launch, near: kind === "vanish" ? 0.64 : 0.83 };
  if (kind === "chase") a.act.runner = lead;
  a.at = launch + (seal + windowSeconds) * rate;
  prepareSpirit(a);
  if (kind === "chase") a.rushAt = start;
}

function stageTrick(s, a, kind, seal) {
  const rate = s.rate;
  const first = s.actors.indexOf(a);
  const previous = first ? s.actors[first - 1].at : 0;
  const start = Math.max(1.46 * rate, previous + 0.15 * rate);
  const delay =
    { brake: 1.24, backward: 0.86, blink: 0.58, late: 0.94 }[kind] * rate;
  const launch = start + delay;
  const until = Math.max(1.15, s.margin - 0.51);
  a.at = launch + (seal + until) * rate;
  a.act = { kind, start, launch, near: 2.35, far: 3.65 };
  prepareSpirit(a);
  if (kind === "late") {
    // At first the lift appears to have collected everyone.
    a.act.start = previous + 0.28 * rate;
  }
}

// Keep a close pursuit separate from staged scares. The last passenger
// still arrives on their original clock, even when they break into a run.
function tightenQueues(rooms, chapter, seal, pick) {
  const windowSeconds = [0, 0, 0.8, 0.68, 0.56][chapter];
  let options = rooms.filter((s, i) => {
    const a = s.actors.at(-1);
    const lead = s.actors.at(-2);
    return (
      i >= 3 &&
      !s.incident &&
      lead?.kind === "H" &&
      !lead.entry &&
      a.kind !== "H" &&
      !a.entry &&
      !a.panic &&
      a.watchAt == null &&
      !s.actors.some(
        (n) => n.act || n.seat || n.trail || n.trip || n.grab || n.chair,
      )
    );
  });
  const limit = chapter === 2 ? 1 : 2;
  for (let n = 0; n < limit && options.length; n++) {
    const s = pick(options);
    const a = s.actors.at(-1);
    const lead = s.actors.at(-2);
    delete s.dimAt;
    delete a.pauseAt;
    a.tail = { lead, rate: s.rate };
    a.lane = -(Math.sign(lead.lane) || -1) * 0.74;
    a.rushAt = lead.at;
    a.at = lead.at + (seal + windowSeconds) * s.rate;
    if (a.kind === "M") {
      a.form = "mimic";
      a.reveal = lead.at - 0.24 * s.rate;
    }
    options = options.filter(
      (other) => Math.abs(rooms.indexOf(other) - rooms.indexOf(s)) > 1,
    );
  }
}

// Apply this after assigning costumes. An incident never takes a person
// away, changes the order of a queue, or interrupts a fall or room entrance.
function directRoute(stops, chapter, seal, reduced, random = Math.random) {
  const rooms = stops.slice(0, -1);
  const pick = (xs) => xs[Math.floor(random() * xs.length)];
  for (const s of stops) {
    Object.assign(s, floorPace(chapter, s.floor));
    if (s.actors[0]?.seat) {
      // Convert the close encounter to the NPC clock without shortening
      // the reaction window or the real time required to seal the doors.
      const a = s.actors[0];
      a.at *= s.rate;
      a.seat.turn *= s.rate;
      a.seat.face *= s.rate;
      a.seat.launch *= s.rate;
      if (a.kind !== "H") {
        a.reveal = a.seat.face;
        a.rushAt = a.seat.launch;
      }
      continue;
    }
    const urgent = s.actors.find((a) => a.panic);
    if (urgent && !urgent.trip && (urgent.form === "grin" || random() < 0.34))
      urgent.plea = true;
    if (chapter === 3)
      for (const person of s.actors)
        if (person.chair) {
          const delay = 0.46;
          for (const follower of s.actors.slice(s.actors.indexOf(person)))
            follower.at += delay;
        }
    const a = s.actors.find((a) => a.kind !== "H");
    const h = s.actors.findLast((a) => a.kind === "H");
    if (
      !a ||
      s.actors.some((n) => n.trip || n.grab || n.panic || n.entry) ||
      a.watchAt != null
    )
      continue;
    if (h && a.form !== "guard" && a.form !== "neck" && a.rushAt == null) {
      // The clear gap after the last passenger shrinks down the building.
      a.at =
        h.at +
        (seal + 1.98 - 0.176 * chapter - 0.125 * s.tier + random() * 0.21) *
          s.rate;
    }
    if (a.form === "mimic") {
      a.reveal = Math.max(
        0.94 * s.rate,
        a.at - (seal + 2.03 - 0.17 * chapter - 0.105 * s.tier) * s.rate,
      );
    }
  }
  const cut = rooms.find((s) => s.incident?.kind === "blackout");
  if (cut) {
    const outcome = reduced ? "quiet" : cutOutcome(random());
    cut.incident.outcome = "quiet";
    if (outcome !== "quiet") {
      // Match the outcome to a suitable landing, never turn a human into a ghost.
      const matches = rooms.filter(
        (s, i) =>
          i >= 2 &&
          !s.actors.some(
            (a) => a.trail || a.seat || a.entry || a.panic || a.grab || a.chair || a.trip,
          ) &&
          (outcome === "runner"
            ? s.actors[0].kind === "H"
            : s.actors[0].kind !== "H" &&
              (outcome !== "stare" || s.actors.length === 1)),
      );
      const clear = (s) =>
        rooms.every(
          (other, j) =>
            !other.incident ||
            other === cut ||
            Math.abs(rooms.indexOf(s) - j) >= 3,
        );
      const eligible = matches.filter((s) => s.dimAt == null && clear(s));
      const next =
        pick(eligible.filter((s) => s.tier >= 2)) ||
        pick(eligible) ||
        pick(matches);
      if (next) {
        // A blackout takes precedence over an incidental dip or corridor
        // noise. Drop conflicting effects instead of stacking them.
        const e = cut.incident;
        delete cut.incident;
        delete next.dimAt;
        for (const [i, other] of rooms.entries())
          if (Math.abs(i - rooms.indexOf(next)) < 3) delete other.incident;
        next.incident = e;
        stageCut(next, chapter, outcome, seal);
      }
    }
  }
  // Only one extra scare per journey, and never in consecutive encounters
  // with another incident. A failed lottery simply leaves an ordinary hall.
  const seated = rooms.some((s) => s.actors[0].seat);
  if (!seated && random() < 0.69 + chapter * 0.07) {
    const candidates = rooms.filter((s, i) => {
      const a = s.actors.at(-1);
      return (
        i >= 3 &&
        s.tier >= 1 &&
        a.kind !== "H" &&
        a.watchAt == null &&
        s.actors.filter((n) => n.kind !== "H").length === 1 &&
        !s.actors.some(
          (n) => n.trail || n.trip || n.grab || n.entry || n.act || n.chair,
        ) &&
        rooms.every((other, j) => !other.incident || Math.abs(i - j) > 1)
      );
    });
    const quiet = candidates.filter((s) => !s.actors.some((a) => a.panic));
    const options = {
      classic: quiet.filter((s) => s.dimAt == null),
      shadow: quiet.filter((s) => {
        const h = s.actors.at(-2);
        return h && !(chapter === 0 && h.role === 2);
      }),
      chase: candidates.filter((s) => s.actors.at(-2)?.panic),
    };
    if (!reduced) options.vanish = quiet;
    const kind = pick(Object.keys(options).filter((k) => options[k].length));
    if (kind) {
      const pool = options[kind];
      const s = pick(pool.filter((s) => s.tier >= 2)) || pick(pool);
      delete s.dimAt;
      if (kind === "classic") {
        const classics = ["brake", "backward"];
        if (!reduced) classics.push("blink");
        if (s.actors.length > 1) classics.push("late");
        stageTrick(s, s.actors.at(-1), pick(classics), seal);
      } else stagePursuit(s, kind, chapter, seal);
    }
  }
  // On the upper difficulty settings a room visitor can keep a normal
  // appearance past the threshold. Never mask the claw or ceiling cue.
  if (chapter >= 3) {
    const doors = rooms.filter(
      (s) =>
        s.tier > 0 &&
        !s.incident &&
        s.actors.some(
          (a) =>
            a.kind === "G" &&
            a.role != null &&
            a.entry?.type === "door" &&
            a.watchAt == null &&
            !a.rushAt,
        ),
    );
    const s = pick(doors);
    if (s && random() < (chapter === 4 ? 0.85 : 0.45)) {
      const actor = s.actors.find(
        (a) => a.kind === "G" && a.entry?.type === "door",
      );
      actor.kind = "M";
      actor.form = "mimic";
      actor.reveal = actor.at - (seal + 1.34 - 0.09 * s.tier) * s.rate;
    }
  }
  if (chapter >= 2) tightenQueues(rooms, chapter, seal, pick);
  return stops;
}
if (typeof module !== "undefined")
  module.exports = {
    reaction,
    cutOutcome,
    floorPace,
    directRoute,
    stageTrick,
    stagePursuit,
    stageCut,
  };

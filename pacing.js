// Real seconds to decide after the lights are fully back. The time the
// motor takes to seal the doorway is added separately.
const reaction = [2.5, 2.2, 1.9, 1.6, 1.3, 1.16];
function floorPace(chapter, floor) {
  const tier =
    floor >= 40 ? 0 : floor >= 30 ? 1 : floor >= 20 ? 2 : floor >= 10 ? 3 : 4;
  return {
    tier,
    rate: [0.67, 0.72, 0.77, 0.82, 0.87, 1.06][chapter] + tier * 0.032,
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
  const windowSeconds =
    Math.max(0.76, 1.32 - 0.14 * chapter) + (4 - s.tier) * 0.055;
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

// The passenger keeps the original arrival time. The seal delay is in
// real seconds even on the fastest floors.
function stageTail(s, chapter, seal) {
  const a = s.actors.at(-1);
  const lead = s.actors.at(-2);
  const windowSeconds = [0, 0, 0.8, 0.68, 0.56, 0.56][chapter];
  delete a.pauseAt;
  a.tail = { lead, rate: s.rate };
  a.lane = -(Math.sign(lead.lane) || -1) * 0.74;
  a.rushAt = lead.at;
  a.at = lead.at + (seal + windowSeconds) * s.rate;
  if (a.kind === "M") {
    a.form = "mimic";
    a.reveal = lead.at - 0.24 * s.rate;
  }
}

// Roll once per ride, before the other scares take the quiet solo stops.
// Only the reflection lies. Leave the ordinary walk and footfalls intact.
function planReflection(rooms, chapter, seal, reduced, random) {
  if (random() >= 0.12 + 0.02 * chapter) return;
  const eligible = rooms.filter((s, i) => {
    if (i < 4 || s.incident || s.scare || s.actors.length !== 1) return false;
    const [a] = s.actors;
    return (
      (a.kind === "M" || (a.kind === "G" && a.role != null)) &&
      !a.entry &&
      !a.seat &&
      !a.trail &&
      !a.panic &&
      !a.act &&
      !a.crawl &&
      a.watchAt == null
    );
  });
  if (!eligible.length) return;
  const s = eligible[Math.floor(random() * eligible.length)];
  const [a] = s.actors;
  delete s.dimAt;
  delete a.pauseAt;
  delete a.rushAt;
  a.kind = "M";
  a.form = "mimic";
  a.role ??= a.skin;
  a.falseReflection = true;
  // Keep the reflected head above the sill for a couple of seconds
  // after opening, then allow a full reaction even if the clue was missed.
  a.at = Math.max(a.at, 3.1 + 2.85 * s.rate);
  a.reveal = a.at - (seal + s.margin + (reduced ? 0.28 : 0)) * s.rate;
}

// The two disappearances share a cooldown.
function scareFamily(kind) {
  return kind === "blink" ? "vanish" : kind;
}

function scheduleScares(rooms, chapter, seal, reduced, random, previous) {
  const roll = random();
  const target = [
    roll < 0.24 ? 0 : 1,
    roll < 0.6 ? 1 : 2,
    roll < 0.7 ? 2 : 3,
    roll < 0.6 ? 3 : 4,
    roll < 0.5 ? 4 : 5,
    roll < 0.44 ? 5 : 6,
  ][chapter];
  if (!target) return;

  const busy = (s) =>
    s &&
    (s.incident?.kind === "blackout" ||
      s.actors.some(
        (n) => n.seat || n.trail || n.trip || n.grab || n.falseReflection,
      ));
  const slots = [];
  for (const [i, s] of rooms.entries()) {
    if (
      i < 3 ||
      !s.tier ||
      s.incident ||
      busy(s) ||
      busy(rooms[i - 1]) ||
      busy(rooms[i + 1]) ||
      s.actors.some((n) => n.act || n.entry || n.chair || n.watchAt != null)
    )
      continue;
    const a = s.actors.find((n) => n.kind !== "H");
    if (!a || a.panic) continue;
    const lead = s.actors.at(-2);
    const kinds = [];
    if (lead?.panic) kinds.push("chase");
    else {
      kinds.push("brake", "backward");
      // A second visible ghost would give the disappearance away.
      if (a === s.actors.at(-1)) {
        if (!reduced) kinds.push("vanish", "blink");
        if (lead) {
          kinds.push("late");
          if (!(chapter === 0 && lead.role === 2)) kinds.push("shadow");
        }
      }
    }
    if (chapter >= 2 && lead?.kind === "H") kinds.push("tail");
    slots.push({ i, s, a, kinds });
  }

  // Try the most promising combinations first. A quieter layout is fine
  // when another scare would repeat a cue or crowd a scripted rescue.
  const pursuit = ["shadow", "vanish", "chase"];
  const weight = (k) =>
    pursuit.includes(k) ? 3 : k === "tail" ? 2.35 + (chapter - 2) * 0.28 : 1;
  const shoulder = (k) => k === "tail" || k === "shadow";
  const choices = slots
    .flatMap((slot) =>
      slot.kinds.map((kind) => ({
        ...slot,
        kind,
        family: scareFamily(kind),
        priority: random() * weight(kind),
      })),
    )
    .sort((x, y) => y.priority - x.priority);
  let best = [];
  function plan(path, from) {
    if (path.length > best.length) best = path;
    if (best.length === target) return;
    for (let j = from; j < choices.length; j++) {
      const next = choices[j];
      if (
        path.some((p) => Math.abs(p.i - next.i) < 2 || p.family === next.family)
      )
        continue;
      if (
        shoulder(next.kind) &&
        path.some((p) => shoulder(p.kind) && Math.abs(p.i - next.i) < 4)
      )
        continue;
      if (
        (next.family === scareFamily(previous) ||
          (shoulder(next.kind) && shoulder(previous))) &&
        !path.some((p) => p.i < next.i)
      )
        continue;
      plan([...path, next], j + 1);
      if (best.length === target) return;
    }
  }
  plan([], 0);
  for (const { s, a, kind } of best) {
    delete s.dimAt;
    s.scare = kind;
    if (kind === "tail") stageTail(s, chapter, seal);
    else if (pursuit.includes(kind)) stagePursuit(s, kind, chapter, seal);
    else {
      stageTrick(s, a, kind, seal);
      const follower = s.actors.at(-1);
      if (a !== follower) follower.at = Math.max(follower.at, a.at + 1.15);
    }
  }
}

// Body language belongs to both identities. Pick it separately from the
// reveal, so a pause, a sidestep or a plea is never proof of a haunting.
function stageApproach(s, actor, gesture, chapter, seal, reduced, random) {
  const rate = s.rate;
  const fake = actor.kind !== "H";
  if (fake) {
    // Give the last passenger room to board. In a pair of ghosts,
    // shift the pursuer by exactly the same delay as its decoy.
    const lead = s.actors.findLast((a) => a.kind === "H");
    const follower = s.actors[s.actors.indexOf(actor) + 1];
    const clearance = lead ? lead.at + 0.46 * rate : 1.85 * rate;
    const margin =
      [1.38, 1.21, 1.08, 0.95, 0.86, 0.8][chapter] +
      random() * 0.32 +
      (reduced ? 0.28 : 0);
    const window = (seal + margin) * rate;
    const delay = Math.max(0, clearance + window - actor.at);
    actor.at += delay;
    if (follower) follower.at += delay;
    actor.kind = "M";
    actor.form = "mimic";
    actor.reveal = actor.at - window;
    delete actor.pauseAt;
    delete actor.rushAt;
  }

  const start = Math.max(
    1.14 * rate,
    actor.at - (3.16 + random() * 0.42) * rate,
  );
  const duration = Math.min(
    (0.8 + random() * 0.34) * rate,
    (actor.at - start) * 0.45,
  );
  const approach = {
    gesture,
    start,
    duration,
    rate,
    side: actor.lane ? -Math.sign(actor.lane) : random() < 0.5 ? -1 : 1,
  };
  if (gesture === "plead") approach.call = start + 0.09 * rate;
  actor.approach = approach;
  if (!fake) return;

  // An occasional early slip, followed by a convincing recovery. The
  // full warning is always permanent and ample even if this cue is missed.
  if (
    !reduced &&
    chapter >= 2 &&
    actor.reveal - start > 1.12 * rate &&
    random() < 0.34
  ) {
    approach.slip = actor.reveal - (0.88 + 0.18 * random()) * rate;
  }
  if (gesture !== "plead" && random() < 0.58)
    actor.rushAt = actor.reveal + 0.23 * rate;
}

function planApproaches(rooms, chapter, seal, reduced, random) {
  const people = [],
    spirits = [],
    pursuits = [];
  const gestures = ["plead", "recoil", "sidestep"];
  const pick = (list) => list.splice(Math.floor(random() * list.length), 1)[0];
  for (let i = 3; i < rooms.length; i++) {
    const s = rooms[i];
    if (s.scare === "chase") pursuits.push(s);
    if (
      s.scare ||
      s.incident ||
      s.actors.some(
        (a) =>
          a.falseReflection ||
          a.seat ||
          a.grab ||
          a.trail ||
          a.trip ||
          a.panic ||
          a.act ||
          a.tail ||
          a.chair ||
          a.entry ||
          a.watchAt != null,
      )
    )
      continue;
    const a = s.actors.find((n) => n.kind !== "H") ?? s.actors.at(-1);
    if (!a || a.role == null) continue;
    if (a.kind === "H") people.push({ s, a, i });
    else if (!a.crawl && (a.kind === "M" || a.rushAt == null))
      spirits.push({ s, a, i });
  }

  // Draw separate quotas. A real passenger can make the same
  // gesture earlier OR later, and some journeys contain only one identity.
  const chosen = [];
  let echo,
    slipped = false;
  function deal(pool, count) {
    const available = gestures.slice();
    while (pool.length && available.length && count > 0) {
      const { s, a, i } = pick(pool);
      if (chosen.some((j) => Math.abs(j - i) < 2)) continue;
      const match =
        echo && i < echo.index && a.kind === "H"
          ? available.indexOf(echo.gesture)
          : -1;
      const gesture =
        match >= 0 ? available.splice(match, 1)[0] : pick(available);
      stageApproach(s, a, gesture, chapter, seal, reduced, random);
      if (slipped) delete a.approach.slip;
      else if (a.approach.slip != null) slipped = true;
      if (!echo && a.kind === "M" && chapter >= 2 && random() < 0.48) {
        a.approach.borrow = true;
        echo = { index: i, gesture };
      }
      delete s.dimAt;
      chosen.push(i);
      count--;
    }
  }
  const budget = [0.48, 0.76, 1.24, 1.68, 2.14, 2.6][chapter];
  deal(spirits, Math.floor(budget + random()));
  deal(people, 1 + Number(random() < 0.32 + chapter * 0.08));

  // A pursuit can look like two people fleeing together. Keep the
  // existing pursuit deadline and expose the pursuer before boarding.
  if (pursuits.length && chapter >= 2 && random() < 0.14 + 0.1 * chapter) {
    const s = pursuits[0];
    const a = s.actors.at(-1);
    a.kind = "M";
    a.form = "mimic";
    a.reveal = a.act.launch - (0.22 + random() * 0.3) * s.rate;
  }
}

// Keep all boarding and seal deadlines. On later nights the last strides
// accelerate more sharply, even when there is no scripted chase.
function planFinalStrides(rooms, chapter, seal, reduced, random) {
  const tells = ["smile", "milky", "seam", "tears", "crooked", "extra"];
  let deck = [], last;
  for (const s of rooms) {
    for (const a of s.actors) {
      if (chapter === 5) {
        // The seated woman and the kneeling runner use the machinist poses.
        if (a.trip) a.role = 1;
        if (a.grab) a.role = 0;
        if (a.role == null) {
          const free = [0, 1, 2, 3].filter(
            (role) => !s.actors.some((n) => n.role === role),
          );
          a.role = free[Math.floor(random() * free.length)];
        }
      }
      if (a.kind === "H") continue;
      // Teach players to wait for a face even during a pursuit. In the
      // first five buildings the full silhouette still changes in the hall.
      if (
        chapter > 0 && chapter < 5 && a.kind === "G" && a.role != null &&
        (a.act?.launch != null || a.tail) && random() < 0.19 * chapter
      ) {
        a.kind = "M";
        a.form = "mimic";
        a.reveal = a.tail
          ? a.tail.lead.at - 0.24 * s.rate
          : Math.min(a.act.start, a.act.launch - 0.26 * s.rate);
      }
      if (chapter === 5) {
        // No silhouette, ceiling crawl or claw can identify a shift worker.
        if (a.entry?.type === "ceiling") delete a.entry;
        if (a.entry?.type === "hand") a.entry.type = "door";
        a.crawl = false;
        if (!a.panic) a.form = "worker";
        if (!deck.length) deck = tells.slice();
        let i = Math.floor(random() * deck.length);
        if (deck[i] === last) i = (i + 1) % deck.length;
        last = deck.splice(i, 1)[0];

        // The expression persists through boarding. A watcher freezes with
        // the clue already visible. Short pursuits show it before the sprint.
        const warning = 1.46 - s.tier * 0.09 + random() * 0.45;
        let cue = a.at - (seal + warning + (reduced ? 0.22 : 0)) * s.rate;
        if (a.act) cue = a.act.launch == null
          ? a.act.start
          : a.act.launch - 0.24 * s.rate;
        if (a.tail) cue = a.tail.lead.at - 0.28 * s.rate;
        if (a.kind === "M") cue = Math.min(cue, a.reveal);
        if (a.seat || a.panic || a.falseReflection) cue = a.reveal;
        if (a.watchAt != null && a.act?.kind !== "stare")
          cue = Math.min(cue, a.watchAt - 0.48 * s.rate);
        a.mask = { tell: last, cue, rate: s.rate };
      }
      if (
        !chapter || a.role == null || a.act || a.approach || a.tail ||
        a.seat || a.trail || a.entry || a.grab || a.panic || a.watchAt != null ||
        (!a.mask && (a.rushAt != null || a.form === "neck"))
      ) continue;
      const start = a.mask?.cue ?? Math.max(a.reveal || 0, a.at - 2 * s.rate);
      a.stride = {
        start,
        boost: (0.13 * chapter + (a.rushAt != null ? 0.36 : 0)) * (reduced ? 0.72 : 1),
      };
    }
  }
}

// A worker seen on the stairs will make their real boarding attempt below.
// Keep that existing passenger in the manifest exactly once.
function planOvertake(rooms, reduced, random) {
  const pairs = [];
  for (const [i, s] of rooms.entries()) {
    const [a] = s.actors;
    if (i < 1 || s.actors.length !== 1 || !a?.stride || s.incident ||
        a.falseReflection || s.dimAt != null) continue;
    const available = (n) => n.kind === "H" && n.role !== a.role &&
      !n.approach && !n.seat && !n.trip && !n.panic;
    const later = rooms.slice(i + 2).find(({ actors }) => actors.some(available));
    if (later) pairs.push([s, later.actors.find(available)]);
  }
  if (!pairs.length || random() >= 0.82) return;
  const [s, worker] = pairs[Math.floor(random() * pairs.length)];
  const [a] = s.actors;
  const side = random() < 0.5 ? -1 : 1;
  const cross = 2.76 + 0.24 * random();
  const lead = 2.15;
  const launch = cross - 1.18;
  s.bait = { worker, lane: side, cross, lead };
  a.pass = { cross, launch, lead };
  a.lane = -side;
  a.at = cross + s.rate * (reduced ? 2.04 : 1.74);
  a.rushAt = launch;
  a.mask.cue = cross - 0.26 * s.rate;
  a.reveal = a.mask.cue;
  delete a.stride;
}

// Resolve an echo on arrival, using only people who actually boarded.
// A costume shared by two people at the current stop would spoil the trick.
function borrowFace(stop, passengers) {
  const a = stop.actors.find((n) => n.approach?.borrow);
  if (!a) return;
  const candidates = passengers
    .slice(-6)
    .reverse()
    .filter(
      (p) =>
        p.role != null &&
        !p.chair &&
        !stop.actors.some((n) => n !== a && n.role === p.role),
    );
  const source =
    candidates.find((p) => p.approach?.gesture === a.approach.gesture) ??
    candidates[0];
  if (source) {
    a.role = source.role;
    a.skin = source.skin;
  }
}

// Apply this after assigning costumes. An incident never takes a person
// away, changes the order of a queue, or interrupts a fall or room entrance.
function directRoute(
  stops,
  chapter,
  seal,
  reduced,
  random = Math.random,
  previous,
) {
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
    // Faster factory time still leaves a reaction window after the fake fall.
    if (chapter === 5 && urgent?.kind === "M") {
      const delay = Math.max(0, urgent.reveal + (seal + 0.79) * s.rate - urgent.at);
      for (const n of s.actors) n.at += delay;
    }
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
    if (chapter === 5 && h && a && a.watchAt == null)
      a.at = Math.max(a.at, h.at + (seal + 0.56) * s.rate);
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
            (a) =>
              a.trail ||
              a.seat ||
              a.entry ||
              a.panic ||
              a.grab ||
              a.chair ||
              a.trip,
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
  planReflection(rooms, chapter, seal, reduced, random);
  scheduleScares(rooms, chapter, seal, reduced, random, previous);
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
    if (s && random() < (chapter >= 4 ? 0.85 : 0.45)) {
      const actor = s.actors.find(
        (a) => a.kind === "G" && a.entry?.type === "door",
      );
      actor.kind = "M";
      actor.form = "mimic";
      actor.reveal = actor.at - (seal + 1.34 - 0.09 * s.tier) * s.rate;
    }
  }
  planApproaches(rooms, chapter, seal, reduced, random);
  planFinalStrides(rooms, chapter, seal, reduced, random);
  if (chapter === 5) planOvertake(rooms, reduced, random);
  return stops;
}
if (typeof module !== "undefined")
  module.exports = {
    reaction,
    cutOutcome,
    floorPace,
    directRoute,
    scareFamily,
    stageTail,
    stageApproach,
    borrowFace,
    stageTrick,
    stagePursuit,
    stageCut,
  };

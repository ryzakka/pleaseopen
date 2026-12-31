const strideModel = typeof module === "undefined" ? Stride : require("./stride.js");
// Rows use challenge profiles, never the internal scene IDs. Times are real
// seconds. The margin is the target at full pressure, after the last input.
// min/max stages, spare, pulse, green, release
// prettier-ignore
const doorLevels = [
  null,
  [2, 2, 2.50, 1.08, .83, .65],
  [2, 3, 2.20, 1.04, .79, .65],
  [2, 3, 1.90, 1.00, .75, .65],
  [3, 3, 1.70,  .98, .71, .50],
  [3, 4, 1.50,  .95, .68, .50],
  [3, 4, 1.30,  .92, .65, .50],
  [4, 5, 1.15,  .90, .64, .50],
  [4, 5,  .95,  .76, .52, .38],
  [4, 5,  .80,  .71, .46, .38],
  [5, 6,  .65,  .66, .40, .38],
  [5, 6,  .45,  .56, .34, .30],
  [5, 7,  .35,  .52, .30, .30],
  [5, 7,  .35,  .52, .30, .30],
  [5, 7,  .35,  .52, .30, .30],
  [5, 7,  .42,  .58, .36, .34], // transfer platform, two buttons
  [6, 8,  .36,  .53, .32, .31], // Shinjō luggage
  [5, 7,  .33,  .52, .30, .30],
  [5, 7,  .31,  .50, .30, .29], // gondola
  [6, 8,  .28,  .48, .28, .26], // final rooms
];

function doorPace(bab, progress = 1, reduced = false) {
  const [min, max, spare, pulse, green, band] = doorLevels[bab];
  const heat = Math.max(0, Math.min(1, progress));
  const pressure = 0.8 + 0.2 * heat;
  const ease = reduced ? 1.35 : 1;
  const tier = bab <= 3 ? 0 : bab <= 7 ? 1 : bab <= 10 ? 2 : 3;
  return {
    pressure,
    min,
    max,
    heat,
    ease,
    tier,
    margin: (spare * ease) / pressure,
    read: 0.3 * ease,
    interval: 0.19 * ease,
    switchDelay: 0.2 * ease,
    tempo: (pulse + 0.02 * (1 - heat)) * ease,
    tolerance: ((green + 0.01 * (1 - heat)) * ease) / 2,
    band: band * ease,
    maxTaps: [4, 5, 7, 9][tier],
    misses: [2, 1, 1, 0][tier],
    // Penalties are measured in sixteenths even on a four-step shutter.
    lunge: ([0.5, 1, 1.25, 1.75][tier] * pressure) / ease,
    penalty: ([0.022, 0.032, 0.057, 0.076][tier] * pressure) / ease,
    maxLoss: ([0.25, 0.45, 0.52, 0.6][tier] * pressure) / ease,
    chargeAt: [4, 3, 3, 2][tier],
  };
}

function challengePattern(bab, event, mode, reduced, random = Math.random, progress = 1, previous = "") {
  const kind = event.fault || event.kind || mode;
  // Compare what a player actually presses, ignoring tiny changes in timing.
  // Bound retries even with a deterministic random source.
  let p;
  for (let i = 0; i < 8; i++) {
    p = doorPattern(bab, kind, reduced, random, progress);
    p.signature = p.stages.map((s) => (s.open ? "L" : "R") + s.type + s.n).join("/");
    if (p.signature !== previous) break;
  }
  return p;
}

function openContact(kind, i, count) {
  return kind === "power"
    ? i === 0
    : kind === "rebound"
      ? i === 1
      : kind === "relay" && (count - i) % 2 === 0;
}

function patternTypes(bab, kind, random, min, max, heat) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  // Rotate all three actions in each block of a tower jam, including
  // the transition to the next block. The four jams use 6/7/7/8 stages.
  if (bab === 16 && kind === "office") {
    const length = heat < .3 ? min : heat < .8 ? min+1 : max;
    const stages = [];
    let pool = [];
    while (stages.length < length) {
      if (!pool.length) pool = ["tap", "hold", "beat"];
      const type = pick(pool.filter(action => action !== stages.at(-1)));
      stages.push(type);
      pool.splice(pool.indexOf(type), 1);
    }
    return stages;
  }
  let count = min;
  for (let extra = min; extra < max; extra++) if (random() < 0.22 + 0.4 * heat) count++;
  const emphasis = [
    null,
    "tap",
    "tap",
    "hold",
    "beat",
    "tap",
    "beat",
    "beat",
    "beat",
    "hold",
    "hold",
    "beat",
    "tap",
    "tap",
    "hold",
    "tap",
    "beat",
    "tap",
    "hold",
    "beat",
  ];
  const lesson = bab === 1 && kind === "cart";
  const focus = lesson ? "tap" : random() < 0.65 ? emphasis[bab] : pick(["beat", "tap", "hold"]);
  const types = ["tap", focus];
  if (count >= 4) {
    for (const type of ["beat", "hold"]) if (!types.includes(type)) types.push(type);
  }
  while (types.length < count) types.push(pick(["tap", "tap", "beat", "hold"]));
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  if (["power", "rebound", "relay"].includes(kind)) {
    const n = types.indexOf("tap");
    [types[n], types[count - 1]] = [types[count - 1], types[n]];
  }
  return types;
}

function doorPattern(bab, kind, reduced, random = Math.random, progress = 1) {
  const pace = doorPace(bab, progress, reduced);
  const { min, max, heat, tier, margin, ease, tolerance, band } = pace;
  const steady = bab <= 7 && kind !== "signal";
  const { interval } = pace;
  const stages = [];
  const brace = kind === "barricade";
  const types = brace
    ? Array(3 + Number(random() < .32 + .46 * heat)).fill("tap")
    : patternTypes(bab, kind, random, min, max, heat);
  const count = types.length;
  // Calibrate against the same reference hands throughout the campaign:
  // 300 ms to read, 190 ms between taps, 200 ms after the release light.
  // Red pauses and every required beat are always paid for in full.
  let budget = margin;
  const beatOffset = steady ? 0.26 * ease - tolerance : 0.12 * ease;
  for (const [i, type] of types.entries()) {
    const open = openContact(kind, i, count);
    const switching = i > 0 && open !== stages[i - 1].open;
    const minTaps = tier === 0 ? 2 : 3;
    const maxTaps = brace ? (heat > .55 ? 7 : 6) : pace.maxTaps;
    let n =
      type === "hold"
        ? 1
        : type === "beat"
          ? 2 + Math.floor(random() * 2)
          : minTaps + Math.floor(random() * (maxTaps - minTaps + 1));
    // A new burst should never ask for exactly the same count.
    if (brace && stages[i-1]?.n === n) n = n === maxTaps ? minTaps : n+1;
    const pause = i ? (0.25 + random() * 0.36) * ease : 0;
    const duration = (0.46 + random() * 0.48) * ease;
    const tempo = pace.tempo + (steady ? 0 : (random() - 0.5) * 0.04 * ease);
    const swap = switching ? pace.switchDelay : 0;
    const lead = type === "beat" ? (steady ? 0.45 * ease + swap : 0.24 * ease) : 0;
    const read = pace.read + swap;
    const cost =
      pause +
      (type === "beat"
        ? lead + tempo * n + beatOffset
        : read + (type === "hold" ? duration + 0.2 * ease : (n - 1) * interval));
    stages.push({ type, n, pause, band, duration, tempo, lead, open, cost });
    budget += cost;
  }
  return {
    stages,
    tolerance,
    reduced,
    steady,
    missedBeatAt: -Infinity,
    replayUntil: -Infinity,
    freeBeats: pace.misses,
    beatOffset,
    pressure: pace.pressure,
    total: stages.reduce((n, s) => n + s.n, 0),
    interval,
    margin,
    budget,
    time: 0,
    index: 0,
    hits: 0,
    start: 0,
    beat: stages[0].tempo + stages[0].lead,
    held: null,
    mistakes: 0,
    speed: 1,
    surge: 0,
    errorAt: -Infinity,
    done: false,
    penalty: pace.penalty,
    maxLoss: pace.maxLoss,
    lunge: pace.lunge,
    chargeAt: pace.chargeAt,
  };
}

// Fast hands can make up a mistake but cannot bank seconds at the sill.
// Never undo a lunge, shorten a pause or move the displayed target.
function finalApproach(p, remaining, scale) {
  if (p.done || p.index !== p.stages.length - 1) return scale;
  const s = p.stages[p.index];
  const cost = !p.hits
    ? s.cost
    : s.type === "beat"
      ? p.beat - p.time + s.tempo * (s.n - p.hits - 1) + p.beatOffset
      : (s.n - p.hits) * p.interval;
  return Math.max(scale, remaining / ((cost + p.margin) * p.speed));
}

function doorFault(p) {
  p.held = null;
  if (p.time - p.errorAt < 0.14) return false;
  p.errorAt = p.time;
  p.mistakes++;
  if (p.mistakes < p.chargeAt) p.surge += p.lunge * p.mistakes;
  p.speed = Math.min(2.8, p.speed + p.penalty * (p.mistakes === 1 ? 0.5 : 1));
  return false;
}

// On steady beats, sound the cue as the green band opens so players reacting
// by ear have the same window as players watching the button.
function crossedBeat(p, previous) {
  if (p.stages[p.index]?.type !== "beat") return false;
  const cue = p.steady ? p.beat - p.tolerance : p.beat;
  return previous < cue && p.time >= cue;
}

// A miss costs a beat, not the entire phrase. No tap can be banked
// during a red interval, and a hold scores only on release.
function advancePattern(p, dt, drill) {
  const replay = Math.max(0, Math.min(dt, p.replayUntil - p.time));
  p.time += dt;
  const s = p.stages[p.index];
  if (s?.type === "beat" && p.time > p.beat + p.tolerance) {
    p.beat += s.tempo;
    if (p.freeBeats > 0) {
      p.freeBeats--;
      // Keep the pursuer moving, with a little relief for the replay.
      p.replayUntil = p.time + s.tempo;
    } else doorFault(p);
    p.missedBeatAt = p.time;
  }
  if (p.held != null && p.time > p.held + s.duration + s.band) doorFault(p);
  const chase = dt - 0.25 * replay;
  return drill ? strideModel.advance(drill, chase) : chase * p.speed;
}

function patternPress(p, open, release = false) {
  if (p.done || (release && p.held == null)) return false;
  const s = p.stages[p.index];
  // A late touch belongs to the missed pulse, not to the next one.
  if (s.type === "beat" && p.time - p.missedBeatAt < 0.14 && p.time < p.beat - p.tolerance) return false;
  if (p.time < p.start || open !== s.open) return doorFault(p);
  if (s.type === "hold") {
    if (!release) {
      if (p.held != null) return doorFault(p);
      p.held = p.time;
      return false;
    }
    const elapsed = p.time - p.held;
    p.held = null;
    if (elapsed < s.duration || elapsed > s.duration + s.band) return doorFault(p);
  }
  if (s.type === "beat") {
    if (Math.abs(p.time - p.beat) > p.tolerance) return doorFault(p);
    p.beat += s.tempo;
  }
  if (++p.hits === s.n) {
    p.hits = 0;
    const next = p.stages[++p.index];
    if (!next) p.done = true;
    else {
      p.start = p.time + next.pause;
      p.beat = p.start + next.tempo + next.lead;
    }
  }
  return true;
}

// The guided lesson replaces the generated stages, so its deadline must
// include its own pauses, hold and three slower pulses.
function practicePattern(bab, kind, guided, reduced, random = Math.random) {
  const p = doorPattern(bab, kind, reduced, random, 1);
  if (!guided) return p;
  const ease = reduced ? 1.35 : 1;
  p.tolerance = (p.steady ? 0.42 : 0.25) * ease;
  p.stages = ["tap", "hold", "beat", "tap"].map((type, i, order) => ({
    type,
    n: [3, 1, 3, 2][i],
    open: openContact(kind, i, order.length),
    pause: i ? 1.1 * ease : 0,
    band: 0.65 * ease,
    duration: 0.9 * ease,
    lead: type === "beat" ? 0.8 * ease : 0,
    tempo: (p.steady ? 1.15 : 0.95) * ease,
  }));
  p.interval = .25 * ease;
  p.margin = 2.5 * ease;
  p.chargeAt = 4;
  p.freeBeats = 1;
  p.budget = p.margin;
  for (const s of p.stages) {
    const read = .45 * ease;
    s.cost = s.pause + (s.type === "beat" ? s.lead + s.n*s.tempo :
      s.type === "hold" ? read + s.duration + .2*ease : read + (s.n-1)*p.interval);
    p.budget += s.cost;
  }
  p.total = p.stages.reduce((n, s) => n + s.n, 0);
  p.beat = p.stages[0].tempo;
  return p;
}

// The template stays pristine across retries. Only the scalar counters
// change during play, never the stage order, contacts or beat durations.
function practiceChase(template, chapter, kind) {
  const p = {...template};
  const deadline = p.budget;
  const path = strideModel.challenge({},kind,0,deadline,deadline,chapter);
  return {p, event:{path}, now:0, deadline, scale:1};
}

function advancePractice(d, dt) {
  if (d.p.done || d.now >= d.deadline) return;
  d.now = Math.min(d.deadline, d.now + advancePattern(d.p,dt,d));
}

if (typeof module !== "undefined")
  module.exports = {
    doorPace,
    crossedBeat,
    practicePattern,
    practiceChase,
    advancePractice,
    finalApproach,
    challengePattern,
    doorPattern,
    doorFault,
    advancePattern,
    patternPress,
  };

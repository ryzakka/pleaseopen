const advanceThreat = (typeof module === "undefined" ? Stride : require("./stride.js")).advance;
// Each sequence uses real seconds for the hands and a separate clock for
// the approaching figure. A mistake advances the latter, never the cue.
// Scope the extra reaction time to unlisted stops and hoist failures.
// A hook, a normal KRL arrow sequence or a thrown tool keeps its own pace.
function challengePattern(bab, event, mode, reduced, random = Math.random) {
  const anomaly = mode === "odd" || mode === "forest" || mode === "cage" ||
    event.kind === "phantom" || event.kind === "winch" || event.kind === "plastic";
  return doorPattern(bab, event.fault || event.kind || mode, reduced, random, anomaly);
}

function openContact(kind, i, count) {
  return kind === "power" ? i === 0 : kind === "rebound" ? i === 1 :
    kind === "relay" && (count-i)%2 === 0;
}

function doorPattern(bab, kind, reduced, random = Math.random, anomaly = false) {
  const difficulty = (bab - 1) / 9;
  const pick = list => list[Math.floor(random() * list.length)];
  const ease = reduced ? 1.35 : 1;
  const count = (bab <= 3 ? 2 : bab <= 6 ? 3 : bab < 10 ? 4 : 5) +
    (random() < .34 ? 1 : 0) + (!anomaly && bab >= 10 && random() < .25 ? 1 : 0);
  // The first seven chapters use a predictable pulse. Aone's separate
  // arrow-only signal has its own clock and never consumes a beat.
  const steady = bab <= 7 && kind !== "signal";
  const pulse = (bab <= 3 ? 1 : bab <= 6 ? .95 : .90) * ease;
  const beats = (anomaly ? .61 - .11*difficulty : .49 - .18*difficulty) * ease;
  const tolerance = steady ? (pulse - .26*ease)/2 :
    (anomaly ? .204 - .033*difficulty : .15 - .069*difficulty) * ease;
  const interval = (anomaly ? .24 - .025*difficulty : .202 - .052*difficulty) * ease;
  const stages = [];
  const reactionTime = (anomaly ? .49 - .05*difficulty : .37 - .11*difficulty) * ease;
  let budget = 0;
  const emphasis = [null, "tap", "tap", "hold", "beat", "tap", "beat", "beat", "beat", "hold", "hold", "beat", "tap"];
  // The first cart teaches the brake. Later encounters mix in the relays.
  const lesson = bab === 1 && kind === "cart";
  const focus = lesson ? "tap" : random() < .65 ? emphasis[bab] : pick(["beat","tap","hold"]);
  const types = ["tap", focus];
  if (count >= 4) {
    for (const type of ["beat", "hold"]) if (!types.includes(type)) types.push(type);
  }
  while (types.length < count) types.push(lesson ? "tap" : pick(["tap", "tap", "beat", "hold"]));
  // Keep an orange motor stroke at the end of every two-brake reset.
  const relay = ["power", "rebound", "relay"].includes(kind);
  if (relay && !types.includes("hold")) types[0] = "hold";
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i+1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  if (relay) {
    const n = types.indexOf("tap");
    [types[n], types[count-1]] = [types[count-1], types[n]];
  }
  for (const [i, type] of types.entries()) {
    const open = openContact(kind, i, count);
    const n = type === "hold" ? 1 : type === "beat" ? 2 + Math.floor(random()*2) :
      bab >= 8 && !relay ? pick(anomaly ? [2, 3, 4, 5, 5, 6, 7] : [1, 3, 4, 5, 5, 6, 7, 9]) :
      3 + Math.floor(random() * (bab < 4 ? 3 : 4));
    const pause = i ? (.25 + random() * .36) * ease : 0;
    const band = (anomaly ? .44 - .076*difficulty : .29 - .14*difficulty) * ease;
    const duration = (.46 + random() * .48) * ease;
    const steadyBeat = steady && type === "beat";
    const tempo = steadyBeat ? pulse : beats * (.95 + random() * .17);
    const switching = i > 0 && open !== stages[i-1].open;
    const lead = steadyBeat ? (switching ? .65 : .45)*ease :
      anomaly && type === "beat" ? .24*ease : 0;
    const cost = pause + (type === "beat" ? lead + tempo*n : reactionTime +
      (type === "hold" ? duration + band*.5 : (n-1)*interval));
    const retry = steadyBeat ? tempo :
      anomaly ? (type === "hold" ? duration + band + reactionTime : tempo) : 0;
    stages.push({type, n, pause, band, duration, tempo, lead, open, cost, retry});
    budget += cost;
  }
  // Give long, late-chapter approaches more room for the first lunge.
  const margin = (anomaly ? .95 - .18*difficulty : .46 - .34*difficulty) * ease;
  // Reserve one retry through the final cue. A hold needs its entire
  // duration again after a miss, whereas a lost beat costs one pulse.
  // One missed pulse can be replayed. Include it in the pursuit clock
  // even on ordinary doors, without stacking it on the anomaly reserve.
  budget += Math.max(...stages.map(s => s.retry));
  if (anomaly) budget += .59*difficulty*ease;
  return {
    stages, tolerance, reduced, anomaly, steady, missedBeatAt: -Infinity, total: stages.reduce((n,s)=>n+s.n,0),
    interval, margin, budget: budget + margin,
    time: 0, index: 0, hits: 0, start: 0, beat: stages[0].tempo + stages[0].lead, held: null,
    mistakes: 0, speed: 1, surge: 0, errorAt: -Infinity, done: false,
    penalty: (.115 + .095*difficulty) / ease,
  };
}

// Fast hands can save time for recovery, but cannot bank whole seconds
// before the last cue. Tighten the approach rate, never jump the clock.
// Leave the final red pause intact and never undo a previous penalty.
function finalApproach(p, remaining, scale) {
  if (p.done || p.index !== p.stages.length - 1) return scale;
  const s = p.stages[p.index];
  const cost = !p.hits ? s.cost : s.type === "beat"
    ? p.beat - p.time + s.tempo * (s.n - p.hits - 1)
    : (s.n - p.hits) * p.interval;
  const retryUsed = p.mistakes || (s.type === "beat" && isFinite(p.missedBeatAt));
  const reserve = retryUsed ? 0 : s.retry;
  return Math.max(scale, remaining / (cost*p.speed + p.margin + reserve));
}

function doorFault(p) {
  // A late finger can land just after the missed pulse was charged.
  // Reject that tap without charging the same miss a second time.
  if (p.anomaly && p.time - p.errorAt < .14) return false;
  p.mistakes++;
  p.errorAt = p.time;
  // Spend the first two lunges in floor intervals. The third is a charge.
  if (p.mistakes <= 2) p.surge += p.mistakes + (p.anomaly ? 0 : 1);
  const penalty = p.anomaly ? p.penalty * (p.mistakes === 1 ? .15 : .6) : p.penalty;
  p.speed = Math.min(2.8, p.speed + penalty);
  p.held = null;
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
  p.time += dt;
  const s = p.stages[p.index];
  if (s?.type === "beat" && p.time > p.beat + p.tolerance) {
    p.beat += s.tempo;
    if (!p.steady || isFinite(p.missedBeatAt)) doorFault(p);
    p.missedBeatAt = p.time;
  }
  if (p.held != null && p.time > p.held + s.duration + s.band) doorFault(p);
  return drill ? advanceThreat(drill, dt) : dt * p.speed;
}

function patternPress(p, open, release = false) {
  if (p.done || (release && p.held == null)) return false;
  const s = p.stages[p.index];
  // A late touch belongs to the missed pulse, not to the next one.
  if (p.steady && s.type === "beat" && p.time - p.missedBeatAt < .14) return false;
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

// Practice has no pursuer or deadline. Both drills use the live input rules.
function practicePattern(bab, kind, guided, reduced, random = Math.random) {
  const p = doorPattern(bab, kind, reduced, random, true);
  if (!guided) return p;
  const ease = reduced ? 1.35 : 1;
  p.tolerance = (p.steady ? .42 : .25)*ease;
  p.stages = ["tap","hold","beat","tap"].map((type,i,order) => ({
    type, n: [3,1,3,2][i], open:openContact(kind,i,order.length),
    pause:i ? 1.1*ease : 0, band:.65*ease, duration:.9*ease,
    lead:type==="beat" ? .8*ease : 0, tempo:(p.steady ? 1.15 : .95)*ease
  }));
  p.total = p.stages.reduce((n,s)=>n+s.n,0);
  p.beat = p.stages[0].tempo;
  return p;
}

if (typeof module !== "undefined")
  module.exports = {crossedBeat, practicePattern, finalApproach, challengePattern, doorPattern, doorFault, advancePattern, patternPress};

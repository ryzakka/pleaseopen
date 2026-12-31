// Kisaragi 07. Route time is measured in real seconds, including the
// footsteps, the climb onto the step and the pneumatic door clearance.
const busNames = [
  "SHINMACHI",
  "KASUGA",
  "MIDORI",
  "HONGO",
  "SAKURADA",
  "AZUMA",
  "KUROSAWA",
  "KANDA",
  "NISHIKI",
  "HIGASHI",
  "MATSUBA",
  "SENDA",
  "KOMAE",
  "UCHIDA",
  "SUMIDA",
  "YAYOI",
  "OHASHI",
  "SAKAE",
  "ISHIDA",
  "KAWASE",
  "MOTOMACHI",
  "OGAWA",
  "SUGI",
  "HONCHO",
  "FUJIMI",
  "KITA",
  "INARI",
  "ARAKI",
  "BENTEN",
  "SAKAMOTO",
  "KASUMI",
  "YAMATE",
  "ASAHI",
  "SHIRO",
  "TOMOE",
  "YOKOCHO",
  "HIKARI",
  "MIZUNO",
  "AKIBA",
  "TOKIWA",
];
// All eight riders have a waiting, sitting and apparition variant.
function commuter(role) {
  return { cast: 6, role, skin: role };
}

// The first terminal still records the 24 story opportunities. Later
// circuits draw fresh crowds and have no quota. Only one circuit is live.
function busCalls(count, offset, random, take) {
  if (offset) {
    const calls = [];
    for (let i = 0; i < count; i++) {
      const heat = busHeat(offset + i);
      const roll = random();
      calls.push(roll < 0.14 && calls.at(-1) !== 0 ? 0
        : roll < 0.14 + 0.18 * heat ? 3 : roll < 0.33 + 0.48 * heat ? 2 : 1);
    }
    return calls;
  }
  const pairs = 4 + Math.floor(random() * 4);
  const pickups = Array(pairs)
    .fill(2)
    .concat(Array(23 - pairs * 2).fill(1));
  const calls = [1, 0];
  while (calls.length < count) {
    const left = count - calls.length;
    // Keep enough people in reserve to separate the last ghost-only stops.
    const forced = left === pickups.length || (!calls.at(-1) && !calls.at(-2));
    const room = left - pickups.length <= 2 * pickups.length;
    const pickup = forced || (room && random() < pickups.length / left);
    calls.push(pickup ? take(pickups) : 0);
  }
  return calls;
}

// Saturate gradually: no hard last stop and no impossible reaction times.
function busHeat(n) {
  return n / (n + 32);
}

const nightFaces = ["smile", "tears", "blank", "hollow"];
function busRoute(reduced, previous, random = Math.random, offset = 0, history = {}) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const take = (list) => list.splice(Math.floor(random() * list.length), 1)[0];
  const sign = () => (random() < 0.5 ? -1 : 1);
  const count = offset ? 19 + Math.floor(random() * 8) : 28 + Math.floor(4 * random());
  const calls = busCalls(count, offset, random, take);
  // Draw without replacement, and avoid a repeat where two bags meet.
  let faces = [], tricks = [], lastFeint = 0;
  function drawFace() {
    if (!faces.length) faces = [...nightFaces, "crooked"];
    const face = pick(faces.filter(f => f !== history.face));
    faces.splice(faces.indexOf(face), 1);
    history.face = face;
    return face;
  }
  const names = busNames.slice();
  const route = [];
  let tiles = [],
    rides = [],
    lastRide = -5;
  for (const [i, humans] of calls.entries()) {
    const progress = busHeat(offset + i);
    if (!tiles.length) tiles = [0, 1, 2, 3, 4, 5, 6, 7];
    const candidates = tiles.filter((n) => n !== route.at(-1)?.hall);
    const hall = pick(candidates);
    tiles.splice(tiles.indexOf(hall), 1);
    const actors = [];
    const roles = Array.from({ length: 8 }, (_, n) => n);
    const haunted = !humans || (offset + i > 1 && random() < 0.27 + 0.63 * progress);
    const pair = offset > 0 && haunted && humans <= 2 && random() < 0.32 * progress;
    const ghosts = pair ? 2 : Number(haunted);
    let trick;
    if (haunted && i - lastFeint >= 4 && random() < 0.16 + 0.22 * progress) {
      if (!tricks.length) tricks = ["relapse", "double", "vanish", "swerve"];
      trick = pick(tricks.filter(k => k !== history.trick));
      tricks.splice(tricks.indexOf(trick), 1);
      history.trick = trick;
      lastFeint = i;
    }
    const side = sign();
    let at = 4.86 - progress * 1.72 + random() * 0.81;
    const seated = hall < 3 && (!(offset + i) || random() < 0.72);
    const closeChase = haunted && humans > 0 && random() < 0.36 + 0.59 * progress;
    for (let j = 0; j < humans + ghosts; j++) {
      const ghost = j >= humans;
      const deception = j === humans ? trick : null;
      const seat = seated && !j;
      const role = deception === "double" && humans ? actors[j - 1].role : take(roles);
      if (j)
        at += j > humans ? 0.23 + 0.24 * random()
          : ghost
            ? (closeChase ? 1.68 - 0.65 * progress : 2.14 - 0.69 * progress)
              + random() * 0.14 + (reduced ? 0.42 : 0)
            : 1.34 + 0.36 * random() - 0.5 * progress;
      const lane = (j % 2 ? -1 : 1) * side;
      const umbrella = !seat && random() < 0.29;
      const approach = seat
        ? "bench"
        : hall >= 6 && !j
          ? "crosswalk"
          : hall === 5 && !j
            ? "shop"
            : hall === 4 && !j
              ? "alley"
              : i && random() < 0.52
                ? "side"
                : "front";
      const start = seat ? 1.91 + 0.24 * random()
        : 1.03 + j * (0.68 - 0.23 * progress) + 0.31 * random();
      // Getting up must not consume the time needed to see a face and seal the door.
      at = Math.max(at, start + (deception ? 2.74 : 2.45) - 0.42 * progress);
      const warning = (deception ? 1.94 : 2.38) - 0.66 * progress + (reduced ? 0.42 : 0);
      const reveal = Math.max(start + (deception ? 0.92 : 0.26), at - warning);
      const run = ghost
        ? closeChase || !!deception || random() < 0.36 + 0.6 * progress
        : closeChase || random() < 0.19 + 0.36 * progress;
      actors.push({
        ...commuter(role),
        kind: ghost ? "G" : "H",
        lane,
        at,
        approach,
        umbrella,
        face: ghost ? drawFace() : null,
        trick: deception,
        heat: progress,
        flank: j > 0 ? lane : 0,
        reveal: ghost ? reveal : Infinity,
        liftAt: deception === "relapse" ? reveal - 0.7 : reveal,
        runAt: run ? Math.max(start + 0.2, reveal - 0.33) : Infinity,
        seat: seat ? { rise: start - 0.84 } : null,
        start,
      });
    }
    // Keep a second seated stranger still until the queue starts moving.
    if (seated && humans === 2 && haunted && !trick && !pair) {
      const start = actors[1].at - 1.1;
      Object.assign(actors[2], {
        approach: "bench",
        umbrella: false,
        start,
        seat: { rise: start - 0.84 },
        reveal: start + 0.28,
        runAt: start + 0.28,
      });
      actors[1].approach = "front";
    }
    // Space companions along the kerb so silhouettes don't stack up.
    const bench = [23, -17, -11][hall];
    for (const [j, a] of actors.entries()) {
      if (a.seat) {
        a.offset = bench + (actors[2]?.seat ? (j ? 1 : -1) * (hall === 2 ? 25 : 37) : 0);
      } else if (a.approach === "side") a.offset = 210 * a.lane;
      else if (a.approach === "shop") a.offset = -93;
      else if (a.approach === "crosswalk" || a.approach === "alley")
        a.offset = a.lane * 10;
      else if (actors[2]?.seat) a.offset = 95 * side;
      else if (seated) a.offset = 90 * a.lane;
      else a.offset = (j === 2 ? -9 : 63 * a.lane);
    }
    if (actors.length > 2) {
      // Keep companions on distinct patches of pavement until the chase.
      const slots = [0, 74, -74, 185, -185];
      for (const a of actors.filter(a => a.seat || a === actors[0])) {
        const nearest = slots.reduce((x, y) =>
          Math.abs(y - a.offset) < Math.abs(x - a.offset) ? y : x);
        slots.splice(slots.indexOf(nearest), 1);
      }
      for (const a of actors.slice(1).filter(a => !a.seat)) {
        const slot = slots.find(x => Math.sign(x) === a.lane) ?? slots[0];
        a.offset = slots.splice(slots.indexOf(slot), 1)[0];
      }
    }
    let ride;
    if (i > 1 && i - lastRide > 2 && random() < 0.5) {
      if (!rides.length) rides = ["runner", "mirror", "cough", "knock", "bag"];
      ride = take(rides);
      lastRide = i;
    }
    route.push({
      name: take(names),
      chapter: 6,
      actors,
      hall,
      ride,
      side,
      hand: haunted && random() < 0.17,
      road: Math.floor(random() * 3),
      duration: 3.65 + random() * 1.12 - 1.48 * progress,
      echo: trick === "double" && !humans,
      rideFace: pick(nightFaces),
    });
  }
  const create =
    typeof module === "undefined" ? oddEvent : require("./odd.js").oddEvent;
  const odd = create(6, reduced, random, previous);
  Object.assign(odd.figure, commuter(Math.floor(random() * 8)), { face: pick(nightFaces) });
  const k = 7 + Math.floor(random() * (count - 11));
  route[k - 1].road = 2;
  route[k - 1].ride = "tunnel";
  route.splice(k, 0, {
    name: "KISARAGI",
    chapter: 6,
    hall: 2,
    odd,
    actors: [],
    side: sign(),
    road: 2,
    duration: 4.35,
  });
  route.push({
    name: "TERMINAL",
    chapter: 6,
    hall: 8,
    terminal: true,
    duration: 3.42,
    actors: [],
    road: 1,
  });
  route.forEach((stop, i) => stop.number = offset + i + 1);
  return route;
}

function busWalk(a, time) {
  const elapsed = Math.max(0, time - a.start);
  const run = Math.max(0, time - a.runAt);
  const boost = 0.86 + a.heat * 0.64;
  const stride = elapsed + run * boost;
  const total = a.at - a.start + boost * Math.max(0, a.at - a.runAt);
  const since = time - a.reveal;
  const path = a.track?.sample(time);
  const walked = path?.u ?? Math.min(1, stride / total);
  let u = walked;
  // The gap hides a burst of movement, never the last warning.
  const blink = a.trick === "vanish";
  if (blink && since >= 0)
    u += (1 - u) * Math.min(1, since / 0.27) * 0.29;
  const falseStart = a.trick === "relapse" && since > -0.65 && since < -0.41;
  // Distance controls the light for everyone, regardless of what they are.
  const lit = Math.max(0, Math.min(1, (walked - 0.035) / (0.54 - 0.22 * a.heat)));
  return {
    u,
    light: lit * lit * (3 - 2 * lit),
    waiting: time <= a.start,
    phase: path ? path.contacts * 2 : elapsed * (5.6 + a.heat) + run * (3.2 + a.heat * 1.5),
    running: path ? path.speed >= 2 : run > 0,
    ghost: since >= 0 || falseStart,
    hidden: blink && since > -0.4 && since < 0,
    feint: falseStart,
  };
}
// Survival counts every boarding once, across terminals. Leaving a stop
// empty never earns points. Storage and the story save are independent.
function busRecord(key = "pleaseopen.survival.1") {
  let best = 0;
  if (key !== null) try {
    const n = Number(localStorage.getItem(key));
    if (Number.isSafeInteger(n) && n > 0) best = n;
  } catch {}
  return {
    get best() { return best; },
    note(n) {
      if (!Number.isSafeInteger(n) || n <= best) return;
      best = n;
      if (key !== null) try { localStorage.setItem(key, String(n)); } catch {}
    },
  };
}
if (typeof module !== "undefined") module.exports = { busRoute, busWalk, busHeat, busRecord };

const busScore = busRecord();
const railScore = busRecord("pleaseopen.rail.1");
let busRun;
function nextCircuit(offset) {
  const circuit = scheduleCircuit(offset);
  Leap.plan(circuit,chapterNumber(chapter),reduced,1,null);
  if (chapter===7) Struggle.plan(circuit,7,1,reduced);
  return circuit;
}
function scheduleCircuit(offset) {
  if (chapter !== 7) return busRoute(reduced, previousOdd(6), Math.random, offset, busRun.history);
  const villages = railRoute(reduced, offset, Math.random, busRun.history);
  planRailSignals(villages, busRun.history, reduced);
  return forestCalls(villages, busRun.history, reduced);
}
function startBus() {
  const score = chapter === 7 ? logbook.rail : logbook.bus;
  busRun = { clock: 0, total: 0, laps: 0, first: null, score, previous: score.best, history: {} };
  const next = following(chapter);
  el("journeyChapter").textContent = words.chapter(digits(chapterNumber(next)));
  el("journeyName").textContent = chapters[next].name;
  showJourneyCount();
  return nextCircuit(0);
}

function showJourneyCount() {
  const total = busRun.total, goal = milestones[chapter];
  const next = following(chapter), open = logbook.available(next);
  el("journey").classList.toggle("open", open);
  showCount(total, total <= goal ? goal : null, ". " +
    (open ? words.reached(chapters[next].name) : journeyGoal(chapter)));
}

function exitSpacing() {
  return Math.min(0.36, 5.4 / Math.max(1, passengers.length));
}

function terminalUpdate(prev) {
  const exit = lobbyTime(t);
  const last = Math.max(0, passengers.length - 1) * exitSpacing();
  if (passengers.length && exit > 0 && exit <= last + 1.1 &&
      Math.floor(exit * 4) !== Math.floor(lobbyTime(prev) * 4))
    fx.step(1.8, 0);
  if (isRail(chapter) && !isFinite(shut)) {
    if (railTerminalReady()) {
      closeButton.disabled = false;
      el("hint").textContent = chapter === metroId ? words.rail.close : words.rail.onward(busRun.laps + 1);
    }
    return;
  }
  if (!isFinite(shut) && exit >= (passengers.length ? last + 3.4 : 1.5)) {
    shut = t;
    fx.door(false);
  }
  if (t < shut + closing) return;
  if (chapter === metroId) return finish(false);

  el("endRun").hidden = true;
  if (busRun.laps===1) {
    const terminalTime=t;
    return playMemory(null,busRun.first,()=>{
      t=terminalTime;
      fx.building(chapter);
      continueCircuit();
    });
  }
  continueCircuit();
}

function continueCircuit() {
  passengers = [];
  missedFloors = [];
  stops = [stop, ...nextCircuit(stop.number)];
  index = 0;
  el("hint").textContent = "";
  leaveLanding();
}

function busArrive() {
  if (stop.echo) {
    const model = missedFloors.at(-1)?.people[0] ?? passengers.at(-1);
    if (model) Object.assign(stop.actors[0], commuter(model.role));
  }
  el("hint").textContent = "";
  el("floor").textContent = stop.name;
  if (chapter === metroId) {
    el("endRun").hidden = true;
    if (!stop.forest) fx.arrival(stop.terminal);
    return;
  }
  if (stop.terminal) {
    if (!busRun.laps) {
      if (chapter===6) {
        logbook.complete(6, passengers.length);
        menuLabel();
      }
      busRun.first=recordChapter(chapter,passengers,missedFloors.flatMap(s=>s.people));
    }
    busRun.laps++;
    el("endRun").textContent = words.bus.end;
    el("endRun").hidden = chapter === 7;
    el("hint").textContent = words.bus.onward(busRun.laps + 1);
  }
  if (stop.odd) fx.busStall();
  else if (!stop.forest) fx.arrival(stop.terminal);
}

function busUpdate(prev) {
  if (state === "exit") return terminalUpdate(prev);
  if (stop.pursuer) updateRailChase(stop.pursuer, prev);
  if (state === "travel") {
    if (prev < travel * 0.37 && t >= travel * 0.37 && stop.ride) {
      if (isRail(chapter)) fx.railSign(stop.ride);
      else fx.busInside(stop.ride, stop.side);
    }
    if (t >= travel) {
      index++;
      arrive();
    }
    return;
  }
  if (chapter===metroId && prev < stop.depart && t >= stop.depart) fx.metroTrain("depart",stop.side);
  if (stop.forest) return updateForest(stop.forest, prev, t);
  if (stop.odd) return updateOdd(stop.odd, prev, t);
  if (activeSignal()) updateSignal(stop.pursuer, prev);
  else if (t >= opening && !isFinite(shut)) closeButton.disabled = false;
  for (const a of stop.actors) {
    if (t < a.start || prev >= a.at) continue;
    if (a.leap) leapAudio(a.leap,prev,Math.min(t,shut+seal));
    else if (!a.paired && t < shut + seal) {
      const walk = a.chase ? chaseMotion : busWalk;
      const m = walk(a, t);
      if (prev < a.reveal && t >= a.reveal) {
        if (isRail(chapter) || a.face === "crooked") fx.unmask(a.lane);
        else if (a.trick === "vanish") fx.busInside("tap", a.lane);
      }
      if (!a.chase && prev < a.runAt && t >= a.runAt) fx.gasp(a.lane);
      if (
        Math.floor(m.phase / 2) !== Math.floor(walk(a, prev).phase / 2)
      )
        fx.step((1 - m.u) * 4, a.lane * (1 - m.u), m.running);
    }
    if (t < a.at || blocked(a)) continue;
    if (a.kind !== "H") return catchPlayer(a);
    passengers.push(a);
    fx.board(a.lane, false, t >= a.runAt);
    if (chapter === metroId) showCount(passengers.length);
    else {
      busRun.score.note(++busRun.total);
      if (busRun.total === milestones[chapter]) menuLabel();
      showJourneyCount();
    }
  }
  if (stop.grip && prev < shut + 0.44 && t >= shut + 0.44)
    fx.busInside("knock", stop.side);
  if (t >= shut + closing) return leaveLanding();
  if (stop.number === 1 && !isFinite(shut))
    el("hint").textContent =
      t < stop.actors[0].at ? words.wait : words.bus.depart;
}

function busStats() {
  const pack = chapter === 7 ? words.rail : words.bus;
  const status = " · " + (logbook.available(following(chapter))
    ? words.reached(chapters[following(chapter)].name) : journeyGoal(chapter));
  const best = logbook.record(chapter);
  return pack.stats(busRun.total, stop.number, missed) + " " + words.bus.record(best) + status;
}

function endBus(lost) {
  el("endRun").hidden = true;
  resetDrill();
  fx.stopEffects();
  state = "result";
  if (chapter === 7) clearSignal();
  else delete cab.dataset.signal;
  prepareResult(lost, stop.forest ? words.rail.unknown : stop.odd ? words.bus.odd : stop.name);
  el("summary").textContent = busStats();
  const record = busRun.total > busRun.previous;
  el("clue").hidden = !lost && !record;
  el("clue").textContent = [lost && (chapter === 7 ? words.rail : words.bus).breach(passengers.length), record && words.bus.newBest]
    .filter(Boolean).join(" ");
  el("next").hidden = !logbook.available(following(chapter));
  el("epilogue").hidden = chapter!==6 || !busRun.first || !storyEnding(logbook.latest, words);
  el("retry").classList.add("primary");
  el("retry").textContent = words.retry;
  showResult();
}

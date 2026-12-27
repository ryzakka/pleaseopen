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

function busRoute(reduced, previous, random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const take = (list) => list.splice(Math.floor(random() * list.length), 1)[0];
  const sign = () => (random() < 0.5 ? -1 : 1);
  const count = 28 + Math.floor(4 * random());
  // Deal single and paired pickups first, then interleave empty traps.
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
  const names = busNames.slice();
  const route = [];
  let tiles = [],
    rides = [],
    lastRide = -5;
  for (const [i, humans] of calls.entries()) {
    const progress = i / count;
    if (!tiles.length) tiles = [0, 1, 2, 3, 4, 5, 6, 7];
    const candidates = tiles.filter((n) => n !== route.at(-1)?.hall);
    const hall = pick(candidates);
    tiles.splice(tiles.indexOf(hall), 1);
    const actors = [];
    const roles = Array.from({ length: 8 }, (_, n) => n);
    const haunted = !humans || (i > 1 && random() < 0.32 + 0.35 * progress);
    const side = sign();
    let at = 4.8 - progress * 1.3 + random() * 0.88;
    const seated = hall < 3 && (!i || random() < 0.72);
    const closeChase = haunted && humans > 0 && random() < 0.54;
    for (let j = 0; j < humans + Number(haunted); j++) {
      const ghost = j === humans;
      const seat = seated && !j;
      const role = take(roles);
      if (j)
        at += ghost
          ? (closeChase ? 1.32 : 2.03) + (reduced ? 0.42 : 0)
          : 1.28 + 0.45 * random();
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
        : 1.03 + j * 0.68 + 0.35 * random();
      // Getting up must not consume the time needed to see a face and seal the door.
      at = Math.max(at, start + 2.42);
      const reveal = at - (2.32 - 0.46 * progress + (reduced ? 0.48 : 0));
      const run = ghost
        ? closeChase || random() < 0.58
        : closeChase || random() < 0.24;
      actors.push({
        ...commuter(role),
        kind: ghost ? "G" : "H",
        lane,
        at,
        approach,
        umbrella,
        reveal: ghost ? Math.max(start + 0.24, reveal) : Infinity,
        liftAt: reveal,
        runAt: run ? Math.max(start + 0.2, reveal - 0.33) : Infinity,
        seat: seat ? { rise: start - 0.84 } : null,
        start,
      });
    }
    // Keep a second seated stranger still until the queue starts moving.
    if (seated && humans === 2 && haunted) {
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
      duration: 3.65 + random() * 1.12,
    });
  }
  // Occasionally let a missed passenger's likeness return at a later trap.
  const echo = pick(
    route.filter(
      (s, i) =>
        i >= 7 &&
        s.actors.length === 1 &&
        s.actors[0].kind === "G" &&
        !s.actors[0].seat,
    ),
  );
  if (echo) echo.echo = true;
  const create =
    typeof module === "undefined" ? oddEvent : require("./odd.js").oddEvent;
  const odd = create(6, reduced, random, previous);
  Object.assign(odd.figure, commuter(Math.floor(random() * 8)));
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
    actors: [],
    road: 1,
  });
  return route;
}

function busWalk(a, time) {
  const elapsed = Math.max(0, time - a.start);
  const run = Math.max(0, time - a.runAt);
  const stride = elapsed + run * 0.86;
  const total = a.at - a.start + 0.86 * Math.max(0, a.at - a.runAt);
  const u = Math.min(1, stride / total);
  // Distance controls the light for everyone, regardless of what they are.
  const lit = Math.max(0, Math.min(1, (u - 0.035) / 0.56));
  return {
    u,
    light: lit * lit * (3 - 2 * lit),
    waiting: time <= a.start,
    phase: elapsed * 5.6 + run * 3.2,
    running: run > 0,
    ghost: time >= a.reveal,
  };
}
if (typeof module !== "undefined") module.exports = { busRoute, busWalk };

function busArrive() {
  if (stop.echo && missedFloors.length) {
    Object.assign(stop.actors[0], commuter(missedFloors[0].people[0].role));
  }
  el("hint").textContent = "";
  el("floor").textContent = stop.name;
  if (stop.odd) fx.busStall();
}

function busUpdate(prev) {
  if (state === "travel") {
    if (prev < travel * 0.37 && t >= travel * 0.37 && stop.ride)
      fx.busInside(stop.ride, stop.side);
    if (t >= travel) {
      index++;
      arrive();
    }
    return;
  }
  if (stop.odd) return updateOdd(stop.odd, prev, t);
  if (t >= opening && !isFinite(shut)) closeButton.disabled = false;
  for (const a of stop.actors) {
    if (t < a.start || prev >= a.at) continue;
    if (t < shut + seal) {
      const m = busWalk(a, t);
      if (prev < a.reveal && t >= a.reveal) fx.unmask(a.lane);
      if (prev < a.runAt && t >= a.runAt) fx.gasp(a.lane);
      if (
        Math.floor(m.phase / 2) !== Math.floor(busWalk(a, prev).phase / 2)
      )
        fx.step((1 - m.u) * 4, a.lane * (1 - m.u), m.running);
    }
    if (t < a.at || blocked(a)) continue;
    if (a.kind !== "H") return catchPlayer(a);
    passengers.push(a);
    fx.board(a.lane, false, t >= a.runAt);
    el("aboard").textContent = digits(passengers.length);
  }
  if (stop.grip && prev < shut + 0.44 && t >= shut + 0.44)
    fx.busInside("knock", stop.side);
  if (t >= shut + closing) return leaveLanding();
  if (!index && !isFinite(shut))
    el("hint").textContent =
      t < stop.actors[0].at ? words.wait : words.bus.depart;
}

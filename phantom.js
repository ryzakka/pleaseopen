// A single unlisted stop between two real calls. Use a physical floor for
// shaft geometry only. The mall and factory stop at -- instead of the usual 00.
const makeOddStop = typeof module === "undefined" ? oddEvent : require("./odd.js").oddEvent;
function insertPhantom(stops, chapter, reduced, random = Math.random, previous) {
  const jam = chapter === 5 || chapter === 2;
  if (!jam && (chapter < 3 || reduced || random() >= (chapter === 3 ? 0.19 : 0.24)))
    return;
  const clear = (s) =>
    !s.incident &&
    !s.actors.some(
      (a) => a.falseReflection || a.tail || a.act || a.seat || a.trail || a.trip || a.grab,
    );
  const gaps = [], spare = [];
  for (let i = 3; i < stops.length - 2; i++) {
    const from = stops[i], to = stops[i + 1];
    if (jam) {
      if (from.floor - to.floor < 2) continue;
      spare.push(i);
      if (i < 5 || i >= stops.length - 4 || from.bait || to.bait) continue;
    } else if (from.floor - to.floor < 4) continue;
    if (!clear(from) || !clear(to)) continue;
    gaps.push(i);
  }
  if (!gaps.length) gaps.push(...spare);
  // Even a packed run with all its gaps near the ends needs one unlisted stop.
  if (jam && !gaps.length) {
    for (let i = 0; i < stops.length - 1; i++)
      if (stops[i].floor - stops[i + 1].floor >= 2) gaps.push(i);
  }
  if (!gaps.length) return;
  const i = gaps[Math.floor(random() * gaps.length)];
  const high = stops[i].floor - (jam ? 1 : 3), low = stops[i + 1].floor + 1;
  const floor = low + Math.floor(random() * (high - low + 1));
  const odd = jam ? makeOddStop(chapter, reduced, random, previous) : null;
  stops.splice(i + 1, 0, {
    floor,
    chapter,
    hall: odd?.hall ?? stops[0].hall,
    odd,
    phantom: true,
    actors: [],
  });
}

function travelNumber(floor, destination) {
  if (destination.odd) return floor === destination.floor ? "--" : floor;
  return destination.phantom ? Math.max(floor, destination.floor + 2) : floor;
}

function phantomHall(level) {
  const tile = art.void.width / 3;
  const col = level.chapter - 2, row = Number(level.hall === 7);
  const zoom = Math.min(1 / layout.aspect, 1.32);
  ctx.save();
  ctx.translate(480, 0);
  ctx.scale(zoom, 1);
  ctx.drawImage(
    art.void, tile * col + 2, tile * row + 2,
    tile - 4, tile - 4, -300, 0, 600, 540,
  );
  ctx.restore();
  // Place the silhouette on the reflected pool of light in each corridor.
  const x = 480 + zoom * [[33, 7, 16, 0], [2, 7, 24]][row][col];
  ctx.save();
  actorSpace();
  const pose = castFrame({ role: [1, 3, 1][col] }, 0, true);
  sprite(pose, 480 + (x - 480) * layout.aspect, 313, 102, 0.38);
  ctx.restore();
}

if (typeof module !== "undefined") module.exports = { insertPhantom, travelNumber };

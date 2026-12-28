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

// Floor 00 in the school and hospital has no passenger to sacrifice.
function awakenPhantom(level) {
  if (level.snare) return;
  const role = level.chapter === 3 ? 1 : 0;
  const release = 1.85 + Math.random() * .6;
  const deadline = release + 4.3;
  level.actors.push({kind:"G", cast:level.chapter, role, skin:role, lane:0, at:deadline});
  level.rate = 1;
  level.snare = {kind:"phantom", contact:release, release, deadline, required:12,
    taps:0, lastTap:-Infinity, end:Infinity, strokes:[]};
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
  const jam = level.snare;
  const age = level !== stop || !jam ? 0 : state === "travel" ? jam.lastTap : t;
  const u = jam ? clamp((age - jam.release) / (jam.deadline - jam.release)) : 0;
  const run = reduced ? u : u - Math.sin(6*Math.PI*u) * .042;
  const depth = run / (2.6 - 1.6*run);
  const pose = castFrame({role:chapter === 3 ? 1 : 0}, run*44, true);
  const sway = reduced ? 0 : Math.sin(run * 11) * 53;
  const c = counterPose(jam);
  const reach = depth + (1-depth)*counterDepth(c,.56);
  const cx = 480 + (zoom * [[33,7,16,0],[12,11,10,9]][row][col] + sway)*(1-reach);
  const h = 102 + reach*393, feet = 313 + reach*256;
  const light = .38 + run*.65 + (1-run)*.34*counterDepth(c,1);
  if (c?.move === "crawl" || (c?.move === "drop" && c.age>.32))
    counterCrawl(c,cx,feet,h,light);
  else if (c?.active) {
    const diving = c.move === "drop";
    const frame = diving ? [art.huntSwing,...huntFrames[0][(chapter-2)*5+(c.age < .14 ? 2 : 4)]]
      : castFrame({role:1},c.step*2,true);
    ctx.translate(cx+c.dx*h*.69,feet+c.dy*h-.5*h);
    ctx.rotate(c.roll*.62);
    sprite(frame,0,.5*h,diving ? h*.82 : h,light);
  } else sprite(pose,cx,feet,h,light);
  ctx.restore();
}

if (typeof module !== "undefined") module.exports = { insertPhantom, travelNumber };

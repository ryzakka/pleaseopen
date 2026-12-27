// A single unlisted stop between two real calls. Use a physical floor for
// shaft geometry only. The cab repeats one number for three rail joints.
function insertPhantom(stops, chapter, reduced, random = Math.random) {
  if (chapter < 2 || reduced || random() >= [0, 0, 0.14, 0.19, 0.24, 0.32][chapter])
    return;
  const clear = (s) =>
    !s.incident &&
    !s.actors.some(
      (a) => a.falseReflection || a.tail || a.act || a.seat || a.trail || a.trip || a.grab,
    );
  const gaps = [];
  for (let i = 3; i < stops.length - 2; i++) {
    const from = stops[i], to = stops[i + 1];
    if (from.floor - to.floor < 4 || !clear(from) || !clear(to)) continue;
    gaps.push(i);
  }
  if (!gaps.length) return;
  const i = gaps[Math.floor(random() * gaps.length)];
  const high = stops[i].floor - 3, low = stops[i + 1].floor + 1;
  const floor = low + Math.floor(random() * (high - low + 1));
  stops.splice(i + 1, 0, {
    floor,
    chapter,
    hall: stops[0].hall,
    phantom: true,
    actors: [],
  });
}

function travelNumber(floor, destination) {
  return destination.phantom ? Math.max(floor, destination.floor + 2) : floor;
}

function phantomHall(level) {
  const tile = art.void.width / 3;
  const col = level.chapter - 2, row = Number(level.hall === 7);
  const zoom = Math.min(1 / layout.aspect, 1.32);
  ctx.save();
  ctx.translate(480, 0);
  ctx.scale(zoom, 1);
  // On floor 00 the same foundry door opens onto a dead, mirrored line.
  if (level.chapter === 5) {
    ctx.scale(-1, 1);
    ctx.filter = "grayscale(1) brightness(.48) contrast(1.3)";
    ctx.drawImage(art.factory, ...tileRect(art.factory, "factory", level.hall),
      -300, 0, 600, 540);
  } else ctx.drawImage(
    art.void, tile * col + 2, tile * row + 2,
    tile - 4, tile - 4, -300, 0, 600, 540,
  );
  ctx.restore();
  // Place the silhouette on the reflected pool of light in each corridor.
  const x = 480 + zoom * [[33, 7, 16, 0], [2, 7, 24, 0]][row][col];
  ctx.save();
  actorSpace();
  const pose = castFrame({ role: [1, 3, 1, 2][col] }, 0, level.chapter !== 5);
  sprite(pose, 480 + (x - 480) * layout.aspect, 313, 102, 0.38);
  ctx.restore();
}

if (typeof module !== "undefined") module.exports = { insertPhantom, travelNumber };

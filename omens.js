// Give an existing pursuer a local performance after the other incidents
// have been dealt. No rescue slots or door deadlines are moved.
const localSpirits = {
  3: [
    { name: "mask", role: 1 },
    { name: "walker", role: 2 },
  ],
  4: [
    { name: "register", role: 2 },
    { name: "bow", role: 1 },
  ],
  5: [
    { name: "visor", role: 2 },
    { name: "oil", role: 0 },
  ],
};

function planOmens(stops, chapter, seal, reduced, haunting, random = Math.random) {
  const pair = localSpirits[chapter];
  if (!pair) return;
  const candidates = [];
  for (let i = 2; i < stops.length - 1; i++) {
    const s = stops[i];
    if (
      s.odd ||
      s.phantom ||
      s.mutant || s.snare ||
      s.scare ||
      s.bait ||
      s.incident ||
      (haunting && (i === haunting.index || i === haunting.echo))
    )
      continue;
    if (
      s.actors.some(
        (a) =>
          a.act ||
          a.panic ||
          a.grab ||
          a.tail ||
          a.trail ||
          a.seat ||
          a.approach ||
          a.falseReflection ||
          a.watchAt != null,
      )
    )
      continue;
    const actor = s.actors.find((a) => a.kind !== "H");
    if (!actor || actor.entry || actor.role == null) continue;
    const last = s.actors.findLast((a) => a.kind === "H");
    const rate = s.rate;
    const warning = seal + [1.44, 1.31, 1.19][chapter - 3] + (reduced ? 0.34 : 0) + 0.055 * (4 - s.tier);
    const cue = actor.at - warning * rate;
    if (cue < 1.53 * rate || (last && actor.at - last.at < (seal + 0.8) * rate)) continue;
    candidates.push({ i, actor, rate, cue });
  }
  let row = random() < 0.5 ? 0 : 1;
  const count = random() < 0.65 ? 2 : 1;
  for (let n = 0; n < count && candidates.length; n++) {
    const { i, actor, rate, cue } = candidates[Math.floor(random() * candidates.length)];
    const spirit = pair[row];
    const windup = (0.49 + random() * 0.23) * rate;
    const launch = cue + windup;
    actor.omen = { ...spirit, chapter, row, cue, pause: cue - 0.47 * rate, launch, rate };
    actor.role = spirit.role;
    actor.kind = "M";
    actor.reveal = cue;
    actor.rushAt = launch;
    actor.form = "mimic";
    actor.crawl = false;
    if (actor.mask) actor.mask.cue = cue;
    delete actor.stride;
    row = 1 - row;
    for (let k = candidates.length - 1; k >= 0; k--)
      if (Math.abs(candidates[k].i - i) < 3) candidates.splice(k, 1);
  }
}
if (typeof module !== "undefined") module.exports = { planOmens };

const omenFrames = [
  [
    [175, 3, 119, 390],
    [547, 2, 135, 391],
    [913, 2, 149, 391],
    [1295, 2, 178, 392],
    [1645, 2, 251, 392],
    [139, 410, 178, 377],
    [517, 406, 182, 378],
    [861, 404, 252, 386],
    [1222, 413, 285, 373],
    [1605, 408, 335, 378],
  ],
  [
    [184, 7, 123, 398],
    [560, 9, 133, 396],
    [930, 8, 137, 399],
    [1274, 20, 177, 389],
    [1674, 18, 173, 393],
    [186, 411, 116, 376],
    [558, 476, 130, 310],
    [922, 456, 142, 332],
    [1266, 450, 183, 337],
    [1642, 447, 237, 341],
  ],
  [
    [85, 11, 197, 495],
    [381, 8, 200, 497],
    [655, 5, 203, 497],
    [917, 25, 263, 481],
    [1242, 22, 242, 485],
    [84, 524, 194, 489],
    [378, 539, 189, 475],
    [649, 536, 197, 477],
    [899, 555, 243, 459],
    [1219, 548, 267, 470],
  ],
];
// Sill contact is at the feet even when a figure bows or drops its walker.
// The last two columns alternate on the same beat as the running sounds.
function omenFrame(omen, frame) {
  return [art["omen" + omen.chapter], ...omenFrames[omen.chapter - 3][5 * omen.row + frame]];
}
function drawOmen(g, actor, clock, motion, peek) {
  const o = actor.omen;
  const { height, feet } = standingProjection(motion.left, null);
  const size = height * chapters[o.chapter].height[actor.role];
  const windup = smooth((clock - o.pause) / (o.cue - o.pause));
  const launch = smooth((clock - o.launch) / (o.rate * 0.18));
  const run = Math.max(0, (clock - o.launch) / o.rate);
  const beat = Math.floor(motion.phase / 2) % 2;
  const frame = motion.running
    ? 3 + beat
    : clock >= o.cue
      ? 2
      : windup > 0.37 || (o.name === "walker" && !motion.still && beat)
        ? 1
        : 0;
  const low = o.name === "bow" && frame > 0;
  const ratio = low ? [1, 0.79, 0.86, 0.9, 0.92][frame] : frame >= 3 ? 0.965 : 1;
  const foot = Math.sin((Math.PI * motion.phase) / 2);
  const step = motion.still ? 0 : foot * (motion.running ? 0.018 : 0.009);
  const lean = o.name === "oil" ? -0.08 * windup : o.name === "bow" ? 0 : 0.016 * foot;
  const u = clamp((clock - o.launch) / (actor.at - o.launch));
  const skid = o.name === "oil" && !reduced ? 0.137 * Math.sin(u * Math.PI * 3) * Math.sin(u * Math.PI) : 0;
  const x = 480 + height * (actor.lane * 0.235 + step + skid) + peek;
  const light = 0.46 + 0.64 * clamp(height / 340);
  g.save();
  g.translate(x, feet);
  if (o.name === "register" && clock >= o.cue && u < 0.66) {
    // Two classmates stand up in the spill of light behind the teacher.
    for (const side of [-1, 1]) {
      g.save();
      const rise = smooth((clock - o.cue) / (0.28 * o.rate));
      g.globalAlpha *= 0.72 * rise * (1 - smooth(u / 0.66));
      sprite(
        castFrame({ role: side < 0 ? 0 : 1 }, 0, true),
        side * size * 0.34,
        -size * 0.13,
        size * (0.42 + 0.32 * rise),
        0.49,
        g,
      );
      g.restore();
    }
  }
  if (!reduced) g.rotate(lean + launch * 0.027 * Math.sin(run * 13));
  if (clock >= o.cue && !reduced) {
    // A fault local to the figure. Never obscure another passenger.
    const flash = (clock - o.cue) / o.rate;
    if (flash < 0.32) {
      const glow = g.createRadialGradient(0, -size * 0.7, 0, 0, -size * 0.7, size * 0.71);
      const color = o.chapter === 3 ? "#a1d3d2" : o.chapter === 4 ? "#bbaa84" : "#f67336";
      glow.addColorStop(0, color + "64");
      glow.addColorStop(1, color + "00");
      g.fillStyle = glow;
      g.globalAlpha *= 1 - smooth(flash / 0.32);
      g.fillRect(-size, -size * 1.5, 2 * size, size * 1.5);
      g.globalAlpha = 1;
    }
  }
  // The walker shuffles slowly
  // between contacts instead of changing to the unassisted patient art.
  const walking = clock < o.pause && o.name !== "walker";
  const rect = walking ? castFrame(actor, motion.phase) : omenFrame(o, frame);
  const bob = motion.still ? 0 : 0.012 * Math.sin(motion.phase * Math.PI);
  sprite(rect, 0, 0, size * (ratio + bob), light * (clock < o.cue ? 1 : 1.24), g);
  if (o.name === "visor" && !reduced && clock >= o.cue && clock < o.launch) {
    const time = (clock - o.cue) / o.rate;
    g.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const p = (time - grainAt(31, i) * 0.2) / 0.41;
      if (p < 0 || p > 1) continue;
      const dx = (grainAt(47, i) - 0.5) * 0.94,
        dy = grainAt(13, i) * 0.41 - 0.26;
      g.strokeStyle = "rgba(255,170,69," + (1 - p) + ")";
      g.beginPath();
      for (const z of [p, p + 0.055]) g.lineTo(size * dx * z, size * (-0.82 + dy * z + 0.82 * z * z));
      g.stroke();
    }
  }
  g.restore();
}

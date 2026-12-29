// One skin for each movement and each location, indexed by the internal
// building IDs (mall, hospital, school, factory). The costume also supplies
// the ordinary stride before the factory worker gives itself away.
const huntRoles = {
  swing: [3, 0, 1, 3],
  scuttle: [0, 3, 0, 1],
  limp: [1, 2, 2, 0],
};
const huntKinds = Object.keys(huntRoles);

function stageHunt(stop, kind, seal, reduced, random = Math.random) {
  const { actors, chapter, rate, tier } = stop;
  const ghost = actors.at(-1);
  const lead = actors.at(-2);
  const role = huntRoles[kind][chapter - 2];
  const side = -(Math.sign(lead?.lane) || stop.side || 1);
  // Wait for the last passenger. Only the pursuer's deadline moves.
  const margin = [1.04, 0.87, 0.955, 0.785][chapter - 2] + (4 - tier) * 0.045 + (reduced ? 0.36 : 0);
  const crossing = lead?.at ?? ghost.at - (seal + margin) * rate;
  if (lead) ghost.at = crossing + (seal + margin) * rate;
  const launch = Math.max(1.58 * rate, crossing - (0.84 + random() * 0.5) * rate);
  const cue = Math.max(rate, launch - (kind === "limp" ? 1.17 : 0.83) * rate);
  ghost.hunt = {
    kind,
    row: huntKinds.indexOf(kind),
    chapter,
    side,
    rate,
    lead,
    launch,
    crossing,
    cue,
    reduced,
  };
  // Replace only the selected movement. Do not run two chase clocks or
  // trigger the older mimic and rush effects on top of this one.
  for (const field of ["tail", "act", "stride", "mask", "pauseAt"]) delete ghost[field];
  Object.assign(ghost, {
    kind: "M",
    role,
    form: "hunter",
    crawl: kind === "scuttle",
    lane: side * 0.84,
    rushAt: launch,
    reveal: cue,
  });
}

function planHunts(stops, chapter, seal, reduced, haunting, random = Math.random) {
  if (chapter < 2 || chapter > 5) return;
  const slots = [];
  for (let i = 2; i < stops.length - 1; i++) {
    const s = stops[i],
      a = s.actors.at(-1);
    if (
      !a ||
      a.kind === "H" ||
      a.panic ||
      s.mutant || s.snare ||
      s.phantom ||
      s.odd ||
      s.incident ||
      s.bait ||
      (haunting && [haunting.index, haunting.echo].includes(i))
    )
      continue;
    if (s.scare && !["tail", "chase"].includes(s.scare)) continue;
    if (
      s.actors.some(
        (n) =>
          n.hunt ||
          n.omen ||
          n.entry ||
          n.grab ||
          n.trip ||
          n.trail ||
          n.seat ||
          n.chair ||
          n.watchAt != null ||
          n.pass ||
          n.approach ||
          n.falseReflection ||
          (n.act && n.act.kind !== "chase"),
      )
    )
      continue;
    if (!s.actors.slice(0, -1).every((n) => n.kind === "H")) continue;
    const lead = s.actors.at(-2);
    if (lead && lead.at < 2.24 * s.rate) continue;
    if (!lead && (a.at / s.rate < 4.25 || !s.tier)) continue;
    // Prefer a visible chase over a solo charge. Draw once for the ride.
    slots.push({ i, score: random() + (lead ? 1 : 0) + (lead?.panic?.runAt ? 0.26 : 0) });
  }
  const deck = huntKinds.slice();
  const count = 1 + Number(random() < [0.22, 0.53, 0.42, 0.68][chapter - 2]);
  const used = [];
  for (const { i } of slots.sort((a, b) => b.score - a.score)) {
    if (used.some((j) => Math.abs(i - j) < 3)) continue;
    const [kind] = deck.splice(Math.floor(random() * deck.length), 1);
    stageHunt(stops[i], kind, seal, reduced, random);
    used.push(i);
    if (used.length === count) break;
  }
}
if (typeof module !== "undefined") module.exports = { stageHunt, planHunts };

// Alpha bounds in each costume sheet, five key poses per building.
const huntFrames = [
  [
    [41, 6, 120, 340],
    [225, 6, 156, 343],
    [426, 6, 148, 341],
    [638, 6, 158, 347],
    [862, 73, 208, 231],
    [31, 367, 129, 342],
    [216, 368, 171, 339],
    [421, 367, 153, 342],
    [631, 367, 176, 349],
    [849, 427, 225, 223],
    [35, 729, 129, 339],
    [231, 729, 158, 345],
    [425, 729, 148, 345],
    [630, 731, 175, 343],
    [846, 790, 233, 240],
    [28, 1093, 136, 343],
    [217, 1093, 161, 343],
    [423, 1093, 156, 348],
    [639, 1094, 163, 346],
    [853, 1146, 225, 232],
  ],
  [
    [14, 61, 274, 182],
    [330, 12, 261, 231],
    [636, 13, 256, 230],
    [928, 22, 297, 221],
    [1255, 6, 271, 237],
    [20, 306, 268, 192],
    [335, 264, 256, 236],
    [644, 264, 247, 236],
    [933, 278, 280, 222],
    [1259, 264, 267, 235],
    [13, 567, 278, 190],
    [331, 521, 260, 236],
    [632, 521, 260, 237],
    [927, 540, 293, 218],
    [1257, 519, 270, 239],
    [15, 819, 276, 189],
    [331, 779, 256, 230],
    [637, 778, 257, 231],
    [931, 798, 288, 212],
    [1253, 775, 273, 235],
  ],
  [
    [68, 12, 125, 312],
    [310, 23, 132, 301],
    [530, 12, 138, 308],
    [739, 12, 181, 312],
    [991, 36, 187, 288],
    [65, 338, 129, 310],
    [298, 351, 141, 297],
    [527, 339, 146, 300],
    [737, 342, 178, 306],
    [981, 361, 196, 291],
    [70, 664, 112, 312],
    [305, 677, 135, 301],
    [533, 665, 139, 310],
    [744, 666, 186, 290],
    [982, 688, 199, 289],
    [66, 990, 131, 314],
    [300, 1006, 140, 298],
    [529, 992, 142, 307],
    [741, 996, 178, 310],
    [979, 1012, 202, 295],
  ],
];
function drawHuntFace(g, actor, x, y, size, age) {
  const { row, chapter } = actor.hunt;
  const image = art.huntFaces,
    w = image.width / 4,
    h = image.height / 3;
  Fright.portrait(g,age,
    image,
    (chapter - 2) * w + 2,
    row * h + 2,
    w - 4,
    h - 4,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
}

// Project the pipe towards the same vanishing point used by the actor.
// The mounting brackets stay fixed as the hands travel underneath.
function railCenter(side) {
  return side * 0.216 * Math.min(1, layout.aspect * 1.42);
}
function overheadPipe(g, side) {
  const center = railCenter(side);
  g.save();
  g.translate(480, 281);
  for (const offset of [center - 0.09, center + 0.09]) {
    for (const [width, color] of [
      [0.043, "#110f0f"],
      [0.028, "#372f2c"],
      [0.013, "#675b4d"],
    ]) {
      g.fillStyle = color;
      g.beginPath();
      for (const [depth, k] of [
        [68, 0],
        [450, 0],
        [450, width],
        [68, width],
      ])
        g.lineTo(depth * (offset - 0.024 + k), -depth * 0.68);
      g.fill();
    }
  }
  for (const d of [92, 136, 211, 345]) {
    g.fillStyle = "#141214";
    g.fillRect((center - 0.129) * d, -0.698 * d, 0.258 * d, 0.037 * d);
    g.fillStyle = "#54493c";
    g.fillRect((center - 0.129) * d, -0.698 * d, 0.258 * d, 0.006 * d);
  }
  g.restore();
}

function drawHunt(g, a, m, peek) {
  const { chapter, kind, row, side, reduced } = a.hunt;
  const { height: h, feet } = standingProjection(m.left, null);
  const sway = Math.sin(m.beats * Math.PI),
    pulse = Math.sin(m.beats * 2 * Math.PI);
  const light = 0.43 + 0.81 * clamp(h / 320);
  const x = 480 + h * a.lane * 0.235 + peek;
  if (kind === "swing") overheadPipe(g, side);
  if (!m.ghost) {
    const step = Math.sin((m.phase * Math.PI) / 2);
    sprite(
      castFrame(a, m.phase),
      x + h * 0.014 * step,
      feet,
      h * (1 + 0.012 * Math.sin(m.phase * Math.PI)),
      light,
      g,
    );
    return;
  }
  const image = [art.huntSwing, art.huntScuttle, art.huntLimp][row];
  const pose = (i) => [image, ...huntFrames[row][(chapter - 2) * 5 + i]];
  const beat = Math.floor(m.beats * 2) % 4;
  const tilt = reduced ? 0 : 1;
  if (kind === "swing") {
    const lift = smooth(m.windup * 2);
    const dive = smooth((m.end - 0.38) / 0.54);
    const key = dive > 0.1 ? 4 : beat;
    const [img, sx, sy, sw, sh] = pose(key);
    const height = h * (key === 4 ? 0.675 : 0.97);
    const width = (height * sw) / sh;
    const top = feet - height - lift * (feet - height - 281 + 0.68 * h) + dive * h * 0.29;
    // Support changes hands on alternate half cycles. Anchor the upper
    // fist to the pipe even when the torso swings out to one side.
    const grip = [0.5, 0.21, 0.52, 0.79, 0.5][key];
    g.save();
    const anchor = 480 + h * (railCenter(side) + [0, -0.09, 0.015, 0.09, 0][key]);
    g.translate(anchor + (x - anchor) * dive, top);
    g.rotate(tilt * (0.12 * sway * (1 - dive) + 0.1 * side * dive));
    g.filter = "brightness(" + light.toFixed(2) + ")";
    g.drawImage(img, sx, sy, sw, sh, -grip * width, 0, width, height);
    g.restore();
  } else if (kind === "scuttle") {
    const low = smooth(m.windup * 2);
    const key = m.running ? [2, 1, 4, 3][beat] : m.windup < 0.59 ? 0 : 1;
    // Both palms touch the tile. Raise the head above the sill for the
    // last lunge, keeping the front hand below the camera's lower edge.
    const base = feet - h * low * (0.11 + 0.17 * m.end);
    const height = h * ([0.34, 0.437, 0.43, 0.405, 0.455][key] + 0.023 * pulse + 0.09 * m.end);
    if (low < 0.48) {
      sprite(castFrame(a, 0), x, feet, h * (1 - low), light, g);
      return;
    }
    sprite(pose(key), x + 0.035 * h * sway * tilt, base, height, light * 1.1, g);
  } else {
    const key = m.running ? [3, 2, 4, 2][beat] : [0, 1, 1, 0, 1, 2][Math.min(5, Math.floor(6 * m.windup))];
    const drag = m.running ? Math.max(0, -sway) : Math.sin(m.windup * 2 * Math.PI) ** 2;
    const height = h * ([1, 0.93, 0.96, 0.96, 0.914][key] - 0.054 * drag);
    g.save();
    g.translate(x, feet);
    g.rotate(tilt * (0.053 * sway - 0.052 * drag));
    sprite(pose(key), 0, 0, height, light, g);
    g.restore();
  }
}

// Eye line and tilt in each pair of source poses. The same anchor
// drives the tiny glints in the hall and the close-up through the glass.
const faceMarks = [
  [
    [147, 42, 407, 42],
    [674, 40, 942, 43],
    [145, 414, 402, 414],
    [678, 402, 941, 405],
  ],
  [
    [797, 40, 970, 48],
    [809, 398, 984, 403],
    [799, 762, 979, 766],
    [799, 1124, 977, 1129],
  ],
  [
    [805, 58, 980, 47],
    [818, 413, 993, 407],
    [799, 774, 987, 775],
    [811, 1132, 992, 1128],
  ],
  [
    [155, 765, 414, 765],
    [682, 768, 940, 770],
    [145, 1125, 407, 1125],
    [667, 1124, 927, 1126],
  ],
  [
    [803, 47, 984, 40],
    [801, 410, 982, 416],
    [794, 767, 979, 763],
    [797, 1133, 979, 1136],
  ],
];
function faceMark(actor, frame, phase) {
  const pair = faceMarks[chapter][actor.role],
    i = Math.floor(phase) & 2;
  return {
    x: (pair[i] - frame[1] - frame[3] / 2) / frame[4],
    y: (pair[i + 1] - frame[2]) / frame[4],
  };
}
// Trim the individual rows to the soles. Different sheets have four
// front and two rear poses, or three front poses plus an apparition pair.
function castFrame(actor, phase, ghost = false, rear = false) {
  const r = actor.role;
  const beat = Math.floor(phase) & 3;
  const split = chapter === 0 || chapter === 3;
  let img = art["cast" + chapter],
    cols = 6,
    row = r,
    col,
    ys;
  if (actor.chair) {
    img = art.chairs;
    cols = 4;
    row = r - 4;
    col = (rear ? 2 : 0) + (beat >> 1);
    ys = [0, 441, 887];
  } else if (ghost && split) {
    img = art.shades;
    cols = 4;
    row = (chapter === 3 ? 2 : 0) + (r >> 1);
    col = (r % 2) * 2 + (beat >> 1);
    ys = [0, 359, 722, 1085, 1448];
  } else {
    ys = [
      [0, 420, 847, 1198, 1536],
      [0, 367, 726, 1087, 1448],
      [0, 373, 734, 1088, 1448],
      [0, 385, 768, 1152, 1536],
      [0, 363, 725, 1088, 1448],
    ][chapter];
    col = ghost
      ? 4 + (beat >> 1)
      : rear
        ? split
          ? 4 + (beat >> 1)
          : 3
        : split
          ? beat
          : [0, 1, 2, 1][beat];
  }
  const x = Math.round((img.width * col) / cols);
  const width = Math.round((img.width * (col + 1)) / cols) - x;
  return [
    img,
    x,
    ys[row],
    width,
    ys[row + 1] - ys[row],
    rear && !split && !actor.chair && beat >= 2,
  ];
}

function drawLocal(actor, clock, motion, pose, pass, left, peek) {
  const ghost =
    actor.kind === "G" || (actor.kind === "M" && clock >= actor.reveal);
  const distance =
    motion.left ??
    (motion.distance != null ? motion.distance / Gait.speed : left);
  const { height, feet } = standingProjection(distance, pose);
  const scale = chapters[chapter].height[actor.role];
  const h = height * scale * (1 + pass * 0.48);
  const dir = actor.lane || 1;
  const phase = motion.still
    ? 0
    : motion.ghost && !motion.sprite
      ? motion.phase * 4
      : motion.phase;
  const shift = Math.sin((phase * Math.PI) / 2);
  const stride = actor.chair || motion.still ? 0 : 1;
  const x =
    480 +
    height * (actor.lane * (pose?.out ?? 1) * 0.235 + stride * shift * 0.014) +
    dir * smooth(pass) * 414 +
    peek;
  const y = feet + pass * height * 0.36;
  const step = 0.014 * stride * Math.sin(phase * Math.PI);
  const light = (0.38 + 0.68 * clamp(height / 340)) * (pose?.light ?? 1);
  const frame = castFrame(actor, phase, ghost);
  ctx.save();
  ctx.translate(x, y);
  const lurch = ghost ? 0.053 * dir + 0.017 * shift : 0.008 * stride * shift;
  ctx.rotate(lurch);
  sprite(frame, 0, 0, h * (1 + step), light * (ghost ? 1.18 : 1));
  if (ghost) {
    // Reflected pinpoints stay readable on the small retro grid.
    const eyes = faceMark(actor, frame, phase);
    ctx.fillStyle = "#fff4d6";
    ctx.shadowColor = "#ffedbb";
    ctx.shadowBlur = 4;
    for (const side of [-1, 1]) {
      const cx = h * (side * 0.021 + eyes.x);
      const cy = h * (eyes.y - 1 - step - 0.009 * side);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1.25, h * 0.006), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function castPortrait(g, actor, size) {
  const frame = castFrame(actor, 0, true);
  const [img, sx, sy, w, h] = frame;
  const { x, y } = faceMark(actor, frame, 0);
  const width = (w * size) / h;
  g.drawImage(img, sx, sy, w, h, -x * size - width / 2, -size * y, width, size);
}

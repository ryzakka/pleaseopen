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
  [
    [799, 49, 987, 44],
    [808, 402, 996, 401],
    [800, 770, 993, 769],
    [807, 1123, 1002, 1124],
  ],
];
function faceMark(actor, frame, phase) {
  const source = actor.cast ?? chapter;
  if (source === mineId) return minerHead(actor,frame);
  const pair = source === siteId ? [
    [828,49,1010,48], [813,403,1019,405],
    [827,769,1011,769], [811,1125,1015,1123],
  ][actor.role] : faceMarks[source][actor.role],
    i = Math.floor(phase) & 2;
  return {
    x: (pair[i] - frame[1] - frame[3] / 2) / frame[4],
    y: (pair[i + 1] - frame[2]) / frame[4],
  };
}
// Trim the individual rows to the soles. Different sheets have four
// front and two rear poses, or three front poses plus an apparition pair.
function travellerFrame(phase,rear=false) {
  const x = rear ? 1760 : (Math.floor(phase)&2) ? 1077 : 425;
  return [art.traveller,x-150,3,300,718,false];
}
function castFrame(actor, phase, ghost = false, rear = false) {
  if (!ghost && actor.bio?.traveller) return travellerFrame(phase,rear);
  const source = actor.cast ?? chapter;
  if (source===officeId) return officeFrame(actor.role,phase,ghost,rear);
  if (source === dollId) return carrierFrame(actor,phase,rear);
  if (source === mineId) return minerFrame(actor,phase,ghost,rear);
  if (source === 6) return riderFrame(actor, phase, ghost, rear);
  const r = actor.role;
  const beat = Math.floor(phase) & 3;
  if (source === siteId) {
    if (actor.crutch) return crutchFrame(phase,ghost,rear);
    if (actor.form==="runner") return runnerFrame(phase);
    const col = rear ? 3 : ghost ? 4 + (beat >> 1) : [0,1,2,1][beat];
    const x = [104,286,464,642,827,1004][col];
    const y = [6,366,720,1089][r];
    const sole = [355,716,1082,1443][r];
    return [art.cast9, x-81, y, 162, sole-y, rear && beat>=2];
  }
  const split = source === 0 || source === 3;
  let img = art["cast" + source],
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
    row = (source === 3 ? 2 : 0) + (r >> 1);
    col = (r % 2) * 2 + (beat >> 1);
    ys = [0, 359, 722, 1085, 1448];
  } else {
    ys = [
      [0, 420, 847, 1198, 1536],
      [0, 367, 726, 1087, 1448],
      [0, 373, 734, 1088, 1448],
      [0, 385, 768, 1152, 1536],
      [0, 363, 725, 1088, 1448],
      [0, 365, 722, 1085, 1448],
    ][source];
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

// Mirror the actual stride up to the collar. Only the face comes from
// the local apparition sheet, hanging sideways off the same shoulders.
function drawFalseReflection(g, actor, frame, h) {
  const [img, sx, sy, sw, sh] = frame;
  const w = (h * sw) / sh;
  const neck = 0.84;
  g.scale(1, -0.78);
  g.save();
  g.globalAlpha *= 0.33;
  g.drawImage(img, sx, sy + sh * (1 - neck), sw, sh * neck,
    -w / 2, -h * neck, w, h * neck);
  g.restore();

  g.translate(-0.012 * h, -neck * h);
  g.rotate(-0.87);
  g.translate(-0.04 * h, -0.083 * h);
  g.beginPath();
  g.ellipse(0, h * 0.02, h * 0.088, h * 0.119, -0.48, 0, Math.PI * 2);
  g.clip();
  g.globalAlpha *= 0.72;
  castPortrait(g, actor, h * 1.36);
  g.fillStyle = "#e2dcc7";
  for (const side of [-1, 1]) {
    g.beginPath();
    g.arc(h * 0.028 * side, -h * 0.012 * side, h * 0.009, 0, Math.PI * 2);
    g.fill();
  }
}

// Full-body charging poses. The paired sheets share costumes with the local
// walk cycle. The factory keeps its own masked faces and welder's visor.
function chaseFrame(building, role, phase) {
  const beat = Math.floor(phase) & 3;
  const raised = beat & 1;
  const split = building === 0 || building === 3;
  const pair = split ? role % 2 : [1, 2, 4].indexOf(building);
  const row = split ? (building === 3 ? 2 : 0) + (role >> 1) : role;
  const col = 2 * pair + (1 - raised);
  const xs = split ? [0, 277, 538, 815, 1086] : [0, 189, 362, 543, 729, 907, 1086];
  const ys = split ? [0, 366, 725, 1085, 1448] : [0, 362, 725, 1086, 1448];
  const rect = [xs[col], ys[row], xs[col+1] - xs[col], ys[row+1] - ys[row]];
  // Do not swap the hand holding keys, a briefcase or a book every step.
  const carrying = (building === 0 && role >= 2) || (building === 1 && role === 0)
    || (building === 4 && role === 2);
  return { sheet: split ? "breakRun" : "hallRun", rect, flip: !carrying && beat >= 2 };
}

// Two beats per foot, using the exact same clock as Gait.step. Lower the
// centre of gravity just after contact, and lift the whole sprite at toe-off.
function landingWeight(phase, running, still, soft) {
  if (still) return { shift: 0, rise: 0, lean: 0 };
  const t = phase * Math.PI / 2;
  const weight = Math.sin(t + 0.34);
  const push = (1 - Math.cos(2 * t - 0.36)) * 0.5;
  const strength = soft ? 0.42 : 1;
  return {
    shift: weight * (running ? 0.014 : 0.011) * strength,
    rise: (running ? 0.032 * push * push : 0.009 * push) * strength,
    lean: -weight * (running ? 0.023 : 0.011) * strength,
  };
}

function drawLocal(actor, clock, motion, pose, left, peek, g = ctx, shade = 1) {
  if (actor.hunt) return drawHunt(g, actor, motion, peek);
  if (actor.omen) return drawOmen(g, actor, clock, motion, peek);
  const ghost =
    !actor.mask && (actor.kind === "G" ||
      (actor.kind === "M" && (motion.ghost || clock >= actor.reveal)));
  const distance =
    motion.left ??
    (motion.distance != null ? motion.distance / Gait.speed : left);
  const { height, feet } = standingProjection(distance, pose);
  const scale = chapters[chapter].height[actor.role];
  const h = height * scale;
  const dir = actor.lane || 1;
  const phase = motion.still
    ? 0
    : motion.running && actor.panic && chapter === 5
      ? motion.phase + motion.strides * 2
      : motion.ghost && !motion.sprite && !actor.mask
      ? motion.phase * 4
      : motion.phase;
  const shift = Math.sin((phase * Math.PI) / 2);
  const stride = actor.chair || motion.still || motion.fall ? 0 : motion.running ? 1.75 : 1;
  const turn = doorStride(actor, pose);
  const footsteps = chapter < 6 && !turn && !motion.rear && !actor.chair &&
    !actor.mutation && !motion.fall && !motion.tilt;
  const weight = footsteps ? landingWeight(phase, motion.running, motion.still, reduced) : null;
  const sway = weight?.shift ?? stride * shift * 0.014;
  const x =
    480 +
    height * (actor.lane * (pose?.out ?? 1) * 0.235 + sway) +
    peek;
  const y = feet;
  const step = weight ? 0 : 0.014 * stride * Math.sin(phase * Math.PI);
  const light = (0.38 + 0.68 * clamp(height / 340)) * (pose?.light ?? 1);
  if (motion.hidden) return;
  if (actor.cast === mineId) return drawMiner(g,actor,motion,x,y,h,light*shade);
  if (actor.mutation) return drawMutation(g, actor, motion, x, y, h, light * shade);
  if (actor.cast===siteId && (actor.form==="breach" || actor.crutch || actor.portrait!=null))
    return drawCasualty(g,actor,clock,motion,x,y,h,light*shade);
  if (chapter === 5 && actor.grab && drawShiftGrab(actor, clock, x, feet, h, light)) return;
  if (chapter === 5 && motion.fall) return drawFall(actor, motion, x, feet, h, light);
  const sprint = footsteps && motion.running && !motion.still;
  const charge = sprint && ghost && chapter < 5 ? chaseFrame(chapter, actor.role, phase) : null;
  const body = charge ? [art[charge.sheet], ...charge.rect, charge.flip]
    : sprint ? escapeFrame(actor, (phase + 1) & 3)
    : castFrame(actor, phase, ghost && !motion.rear, motion.rear);
  const frame = turn ?? (chapter === 5 ? workerFrame(actor, clock, motion, body) : body);
  if (motion.rear && chapter !== 0 && chapter !== 3)
    frame[5] = Math.floor(phase / 2) % 2 === 1;
  g.save();
  if (motion.cover) g.globalAlpha *= 1 - 0.78 * motion.cover;
  g.translate(x, y);
  if (actor.cast === siteId && actor.role === 3 && ghost && !reduced) {
    // The snagged harness jerks taut, swings, then releases the worker.
    const age = Math.max(0,clock-actor.reveal);
    if (age < .92) {
      const load = Math.sin(Math.PI*age/.92);
      g.translate(h*.078*Math.sin(age*8)*load,-h*.31*load);
      g.rotate(-.17*load);
      g.save();
      g.globalAlpha *= Math.min(1,load*5);
      for (const side of [-1,1]) {
        g.beginPath();
        g.moveTo(side*h*.103,-h*.7);
        g.lineTo(side*h*.03,-h*1.07);
        g.lineTo(side*h*.03,-900);
        g.lineWidth=Math.max(1,h*.013);
        g.strokeStyle="#16100b";
        g.stroke();
        g.lineWidth=Math.max(.6,h*.005);
        g.strokeStyle="#997450";
        g.stroke();
      }
      g.restore();
    }
  }
  const lurch = motion.running
    ? 0.066 * dir + 0.038 * shift
    : ghost
      ? 0.053 * dir + 0.017 * shift
      : 0.008 * stride * shift;
  if (weight) {
    // Lean around the waist rather than the feet so the planted leg stays put.
    g.translate(0, -0.49 * h);
    g.rotate(weight.lean);
    g.translate(0, 0.49 * h);
  } else g.rotate(lurch);
  // A small transfer of weight through the knee during each side step.
  const size = h * (1 + step) * (turn ? 0.964 : sprint ? 0.94 : 1);
  const exposure = light * (charge ? 0.95 : ghost ? 1.18 : sprint ? 0.8 : 1);
  if (motion.tilt && !actor.mask) {
    // Pivot the head about the neck while the braced torso stays planted.
    const eyes = faceMark(actor, frame, phase);
    const neck = h * (eyes.y - 0.915);
    g.save();
    g.beginPath();
    g.rect(-h, neck, 2 * h, 2 * h);
    g.clip();
    sprite(frame, 0, 0, size, exposure * shade, g);
    g.restore();
    g.translate(eyes.x * h, neck);
    g.rotate(dir * 0.67 * motion.tilt);
    g.translate(-eyes.x * h, -neck);
    g.beginPath();
    g.rect(-h, -2 * h, 2 * h, 2 * h + neck + 2);
    g.clip();
  }
  const reflection = actor.falseReflection && clock < actor.reveal ? actor : null;
  sprite(frame, 0, 0, size, exposure * shade, g, reflection, (weight?.rise ?? 0) * h);
  if (motion.turnBack > 0 && motion.rear && !actor.mask) {
    const head = castFrame(actor, 0, true);
    const mark = faceMark(actor, head, 0);
    g.save();
    const headSize = h * 0.18;
    g.translate(dir * h * 0.053, -h * 0.895);
    g.rotate(dir * 0.43);
    g.scale(Math.max(0.02, motion.turnBack), 1);
    g.beginPath();
    g.ellipse(0, 0, headSize * 0.41, headSize * 0.56, 0, 0, Math.PI * 2);
    g.clip();
    const [img, sx, sy, w, sh] = head;
    g.drawImage(
      img,
      sx + w / 2 + mark.x * sh - sh * 0.09,
      sy + Math.max(0, mark.y - 0.087) * sh,
      0.18 * sh,
      0.18 * sh,
      -headSize / 2,
      -headSize / 2,
      headSize,
      headSize,
    );
    g.restore();
  }
  if (ghost && actor.cast === siteId && !motion.rear) {
    accidentTrace(g, actor, frame, phase, size, clock);
  } else if (ghost && !charge && !turn && !motion.rear && !motion.cover) {
    // Reflected pinpoints stay readable on the small retro grid.
    const eyes = faceMark(actor, frame, phase);
    g.fillStyle = "#fff4d6";
    g.shadowColor = "#ffedbb";
    g.shadowBlur = 4;
    for (const side of [-1, 1]) {
      const cx = h * (side * 0.021 + eyes.x);
      const cy = h * (eyes.y - 1 - step - 0.009 * side);
      g.beginPath();
      g.arc(cx, cy, Math.max(1.25, h * 0.006), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
function castPortrait(g, actor, size) {
  if (actor.form==="runner") {
    const [img,x,y,w,h] = runnerFrame(0);
    return g.drawImage(img,x,y,w,h,-size*.24,-size*.062,size*.48,size*.84);
  }
  if (actor.cast === 6) return riderPortrait(g, actor, size);
  const frame = castFrame(actor, 0, true);
  const [img, sx, sy, w, h] = frame;
  const { x, y } = faceMark(actor, frame, 0);
  const width = (w * size) / h;
  g.drawImage(img, sx, sy, w, h, -x * size - width / 2, -size * y, width, size);
}

if (typeof module !== "undefined") module.exports = { chaseFrame, landingWeight };

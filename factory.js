// Eye centres in the walking, sprinting and rising frames. Keep the
// expression on the moving face, including when the sprite is flipped.
const shiftWalk = [
  [94, 44, 269, 44, 452, 44],
  [93, 405, 271, 405, 453, 404],
  [93, 769, 269, 769, 453, 769],
  [93, 1125, 269, 1125, 452, 1125],
];
const shiftRun = [
  [267, 61, 659, 60],
  [1119, 57, 1519, 60],
  [262, 502, 662, 502],
  [1116, 503, 1520, 506],
];
const shiftRise = [186, 70, 499, 75, 779, 69, 1086, 58];

function workerFrame(a, clock, motion, frame) {
  if (motion.rear) return frame;
  const { cue = Infinity, tell, rate } = a.mask ?? {};
  const slip = a.approach?.slip;
  const glimpse = clock >= slip && clock < slip + 0.26 * rate;
  const visible = clock >= cue || glimpse;
  const visor = frame[0] === art.rush && a.role === 2;
  if (!visible && !visor) return frame;
  const [img, x, y, w, h, flip] = frame;
  const seated = img === art.seat5;
  const run = img === art.rush;
  const marks = seated ? shiftRise : run ? shiftRun[a.role] : shiftWalk[a.role];
  const i = 2 * (seated ? Math.round(x / 313.5) : run
    ? Number(x === runFrames[5][2 * a.role + 1][0]) : Math.round(x / 181));
  const g = brush;
  g.clearRect(0, 0, w, h);
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  g.save();
  g.translate(marks[i] - x, marks[i + 1] - (seated ? 0 : y));
  const scale = seated || run ? 1.52 : 1;
  g.scale(scale, scale);
  if (visor) {
    // The yard sprint art shows the welder after he has taken off his visor.
    g.drawImage(art.cast5, 62, 725, 62, 40, -30, -40, 60, 40);
  }
  if (visible) {
    const age = (clock - cue) / rate;
    const urgent = a.tail || a.seat || a.act || a.panic;
    const amount = reduced || glimpse ? 1 : urgent
      ? 0.82 + 0.18 * smooth(age / 0.14)
      : 0.4 + 0.6 * smooth(age / 0.42);
    workerExpression(g, tell, amount);
  }
  g.restore();
  return [visitorLayer, 0, 0, w, h, flip];
}

// The largest feature is still only a few pixels at corridor distance.
// Work in the native face crop, then let the hall light and dither act on it.
function workerExpression(g, tell, amount) {
  function oval(x, y, w, h, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fill();
  }
  const grin = tell === "smile" || tell === "crooked";
  const pale = tell === "milky";
  g.globalAlpha *= amount;
  for (const side of [-1, 1]) {
    const x = side * 7;
    // No universal white pupils. A smile can be the only warning.
    if (grin || tell === "seam") continue;
    oval(x, 0, 6, 3.6, "#191415bc");
    oval(x, 0, 4.8, 2.8, "#090708");
    if (tell === "tears") {
      g.fillStyle = "#201010";
      g.beginPath();
      g.moveTo(x - 2.6, 0);
      g.lineTo(x + side * 3, 6 + amount * (12 + side * 4));
      g.lineTo(x + 2.6, 0);
      g.fill();
    }
    if (tell === "extra") {
      oval(x + side * 2, 8, 5.7, 3.7, "#160e0c");
      oval(x + side * 2, 8, 3.1, 2.25, "#e5d9b7");
      oval(x + side * 2, 8, 1.1, 2.25, "#080703");
    }
    if (pale) oval(x, 0, 4.8, 2.7, "#dddacd");
    if (tell === "extra") oval(x, 0, 2, 1.5, "#b7b099");
  }
  if (grin) {
    // The corners pull apart, with the last row of teeth in shadow.
    const extent = 17 * (0.6 + 0.4 * amount);
    const left = tell === "crooked" ? 17 : 6;
    g.beginPath();
    g.moveTo(-extent, left);
    g.quadraticCurveTo(0, 19, extent, tell === "crooked" ? 1 : 6);
    g.quadraticCurveTo(0, 36, -extent, left);
    g.fillStyle = "#10090a";
    g.fill();
    g.save();
    g.clip();
    g.filter = "brightness(2.1)";
    g.drawImage(art.masks, 564, 722, 214, 86, -extent, 10, extent * 2, 10);
    g.filter = "none";
    for (let j = -4; j <= 4; j++) {
      const x = j * extent / 5;
      const y = 14 - 0.19 * j * j - (tell === "crooked" ? j * 0.85 : 0);
      g.fillStyle = j % 2 ? "#d3bf99" : "#bca98c";
      g.fillRect(x - 1.3, y, 2.6, 3.3);
    }
    g.restore();
  } else if (tell === "seam") {
    g.beginPath();
    g.moveTo(0, -9);
    g.lineTo(3.8 * amount, 12);
    g.lineTo(0, 27);
    g.lineTo(-3.8 * amount, 10);
    g.fillStyle = "#130b0a";
    g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = "#bbaa8b";
      g.fillRect(-3, 4 + i * 4, 2, 1.5);
    }
  }
}

// Four matching pairs of close-ups. Only the breach camera sees the second
// row. The same worker stays recognisable on a successful door closure.
function workerPortrait(g, role, changed, size) {
  const cell = art.masks.width / 4;
  g.drawImage(art.masks, role * cell + 2, (changed ? cell : 0) + 2,
    cell - 4, cell - 4, -size / 2, -size / 2, size, size);
}

function factoryScare(g, actor, age, shake) {
  const role = actor.role;
  const open = smooth((age - 0.16) / 0.34);
  const push = reduced ? 0.6 : smooth(age / 0.21) + 0.5 * open;
  const size = (layout.tall ? 462 : 540) + push * (layout.tall ? 59 : 106);
  g.save();
  g.translate(480 + shake * 0.53 * open, 270 - (role === 3 ? 30 * open : 0));
  g.scale(size / 440, size / 440);
  g.filter = "brightness(0.89) contrast(1.15)";
  workerPortrait(g, role, true, 440);
  if (reduced || role === 1) {
    // Her eyes go milky before the smile reaches the cheeks.
    g.globalAlpha = 1 - open;
    workerPortrait(g, role, false, 440);
    if (!reduced) {
      g.globalAlpha = smooth((age - 0.1) / 0.12) * (1 - open);
      for (const x of [-62, 74]) {
        g.save();
        g.beginPath();
        g.ellipse(x, -50, 36, 19, 0, 0, Math.PI * 2);
        g.clip();
        workerPortrait(g, role, true, 440);
        g.restore();
      }
    }
  } else if (role === 0 || role === 3) {
    // Part the cheek plates along the centre seam, or let the lower
    // jaw drop away while the second face peers through the opening.
    for (const side of [-1, 1]) {
      g.save();
      g.globalAlpha = 1 - smooth((open - 0.5) * 2);
      if (role === 0) {
        // Hinge under the hardhat so its brim remains in one piece.
        g.translate(0, -137);
        g.rotate(-side * open * 0.37);
        g.translate(0, 137);
      } else g.translate(0, (side === 1 ? 166 : -56) * open);
      g.beginPath();
      if (role === 0) {
        g.moveTo(side * 220, -220);
        g.lineTo(0, -220);
        g.lineTo(0, -130);
        g.bezierCurveTo(-6, -74, 13, 14, 4, 81);
        g.lineTo(1, 220);
        g.lineTo(side * 220, 220);
      } else {
        g.moveTo(-220, side * 220);
        g.lineTo(-220, 88);
        g.bezierCurveTo(-80, 127, -70, 93, 0, 100);
        g.bezierCurveTo(70, 93, 80, 127, 220, 88);
        g.lineTo(220, side * 220);
      }
      g.clip();
      workerPortrait(g, role, false, 440);
      g.restore();
    }
    if (role === 0) {
      g.save();
      g.beginPath();
      g.moveTo(-220, -220);
      g.lineTo(-220, -103);
      g.quadraticCurveTo(0, -151, 220, -103);
      g.lineTo(220, -220);
      g.clip();
      workerPortrait(g, role, false, 440);
      g.restore();
    }
  } else {
    // Each eye opens on its own beat underneath the visor.
    g.globalAlpha = 1 - smooth((open - 0.48) / 0.52);
    workerPortrait(g, role, false, 440);
    g.globalAlpha = 1;
    g.beginPath();
    const eyes = [[10,-92], [-77,-50], [91,-57], [-57,0], [68,-9], [107,21]];
    for (const [i, [x, y]] of eyes.entries()) {
      const slit = smooth((age - 0.12 - i * 0.035) / 0.12);
      g.moveTo(x + 28, y);
      g.ellipse(x, y, 28, 21 * slit, 0, 0, Math.PI * 2);
    }
    g.clip();
    workerPortrait(g, role, true, 440);
  }
  g.restore();

  // Fall off into the unlit cab at either side of the face.
  const edge = g.createRadialGradient(480, 263, size * 0.31, 480, 263, size * 0.5);
  edge.addColorStop(0, "#06030400");
  edge.addColorStop(1, "#060304");
  g.fillStyle = edge;
  g.fillRect(0, 0, 960, 540);
}

// A stumble drops the machinist onto one knee. Reverse the rising
// sequence on the way down and keep the same cap during the recovery.
function workerFall(a, clock, motion, x, feet, h, light) {
  const { stage, progress, struggle } = motion.fall;
  if (struggle != null) return drawStruggle(a, struggle, x, feet, h, light);
  const pose = [7, 6, 5, 4, 5, 6, 7][stage];
  const depth = [0.9, 0.8, 0.63, 0.57, 0.6, 0.68, 0.81, 0.94];
  const height = depth[stage] + smooth(progress) * (depth[stage + 1] - depth[stage]);
  const frame = workerFrame(a, clock, motion, seatedFrame(5, pose));
  sprite(frame, x, feet, h * height, light);
}

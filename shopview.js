// Source rectangles include the soles. Each row contains standing, left,
// right and pleading poses, anchored to the same point on the tiles.
const shopperFrames = [
  [
    [111, 7, 126, 403],
    [414, 6, 134, 406],
    [717, 7, 134, 404],
    [997, 96, 186, 302],
  ],
  [
    [105, 426, 138, 404],
    [404, 425, 144, 408],
    [713, 427, 138, 406],
    [990, 481, 223, 344],
  ],
  [
    [101, 845, 156, 401],
    [400, 842, 170, 410],
    [708, 844, 177, 405],
    [982, 916, 224, 326],
  ],
  [
    [89, 6, 148, 405],
    [390, 6, 170, 405],
    [689, 5, 165, 407],
    [995, 99, 203, 307],
  ],
  [
    [95, 424, 138, 405],
    [382, 423, 175, 408],
    [695, 423, 166, 408],
    [990, 482, 246, 347],
  ],
  [
    [91, 843, 172, 404],
    [387, 839, 185, 410],
    [690, 838, 183, 411],
    [979, 926, 245, 319],
  ],
];
function shopPhoto(g, inside) {
  const w = g.canvas.width,
    h = g.canvas.height;
  const img = inside ? art.shopWall : art.shopMall;
  const height = inside ? 941 : 620;
  const width = Math.min(img.width, (height * w) / h);
  g.drawImage(img, (img.width - width) / 2, inside ? 0 : 630, width, height, 0, 0, w, h);
}
function shopFace(g, role, ghost, x, y, size) {
  const img = role < 3 ? art.shopFaces : art.shopMasks;
  const n = img.width / 3;
  g.drawImage(
    img,
    n * (role % 3) + 4,
    (ghost ? n : 0) + n * 0.09,
    n - 8,
    n * 0.9,
    x - size / 2,
    y - size * 0.9,
    size,
    size * 0.9,
  );
}
const peering = new Map();
function shopPeek(g, role, ghost, x, y, size) {
  const id = role + 6 * Number(ghost);
  if (!peering.has(id)) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 360;
    const paint = canvas.getContext("2d");
    shopFace(paint, role, ghost, 180, 350, 360);
    const mask = paint.createLinearGradient(0, 0, 360, 0);
    for (const f of [0, 0.18, 0.82, 1]) mask.addColorStop(f, f === 0 || f === 1 ? "#0000" : "#000");
    paint.globalCompositeOperation = "destination-in";
    paint.fillStyle = mask;
    paint.fillRect(0, 0, 360, 360);
    peering.set(id, canvas);
  }
  g.drawImage(peering.get(id), x - size / 2, y - size, size, size);
}
function shopProp(g, n, x, y, w, h) {
  g.save();
  g.globalCompositeOperation = "screen";
  g.drawImage(art.shopFaces, n * 418 + 4, 840, 410, 410, x - w / 2, y, w, h);
  g.restore();
}
function shopPerson(g, id, pose, x, y, h) {
  const r = shopperFrames[id][pose],
    w = (h * r[2]) / r[3];
  g.drawImage(id < 3 ? art.shopCast : art.shopStaff, ...r, x - w / 2, y - h, w, h);
}
function shopResultPhoto(g, lost) {
  const w = g.canvas.width,
    h = g.canvas.height;
  if (lost) {
    g.fillStyle = "#090606";
    g.fillRect(0, 0, w, h);
    shopFace(g, visitor.role, true, w / 2, h * 1.18, w);
    return;
  }
  g.save();
  const scale = Math.max(w / 900, h / 600);
  const fw = 900 * scale,
    fh = 600 * scale;
  g.drawImage(art.shopMall, 160, 630, 934, 620, (w - fw) / 2, (h - fh) / 2, fw, fh);
  g.restore();
  if (shift.index !== shift.queue.length) return;
  if (shift.missed) {
    g.fillStyle = "#18203165";
    g.fillRect(0, 0, w, h);
    const id = shift.lastLeft;
    g.save();
    g.globalAlpha = 0.7;
    shopPerson(g, id, 3, w * 0.46, h * 0.86, Math.min(h * 0.5, w * 0.59));
    g.restore();
    return;
  }
  g.fillStyle = "#ffd39a25";
  g.fillRect(0, 0, w, h);
  const group = shift.queue.filter((v) => !v.ghost && v.entered).slice(-6);
  const step = state === "sunrise" ? smooth(t / 3.5) : 1;
  group.forEach((v, i) => {
    const size = Math.min(w * 0.54, h * (0.26 + 0.23 * step));
    shopPerson(
      g,
      v.role,
      1 + ((i + Math.floor(step * 8)) % 2),
      w * (0.5 + (i - (group.length - 1) / 2) * (0.08 + 0.069 * step)),
      h * (0.81 + 0.14 * step - 0.06 * (i % 2)),
      size,
    );
  });
}
function shopKeys() {
  for (const up of [false, true]) {
    const g = el(up ? "openKey" : "key").getContext("2d");
    g.clearRect(0, 0, 192, 192);
    for (const [r, colors] of [
      [95, ["#77746b", "#000", "#a6a297"]],
      [87, ["#151410", "#050403"]],
      [77, up ? ["#cccaac", "#605c46", "#494b3c"] : ["#c36041", "#712819", "#471b12"]],
      [67, up ? ["#646451", "#726e58", "#b5b69e"] : ["#62261b", "#8d3924", "#ac5133"]],
    ]) {
      const grad = g.createLinearGradient(80, 96 - r, 108, 96 + r);
      colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(96, 96, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = up ? "#17150f" : "#fff0ca";
    g.fill(new Path2D(up ? "M96 51L142 124H50Z" : "M96 141L142 68H50Z"));
    for (let i = 0; i < 5000; i++) {
      const x = grainAt(i, 51) * 192,
        y = grainAt(i, 52) * 192;
      if ((x - 96) ** 2 + (y - 96) ** 2 < 8700) {
        g.fillStyle = i % 2 ? "#190b0450" : "#fff0c51c";
        g.fillRect(x, y, (i % 4) + 1, 1);
      }
    }
  }
}
function shopPlate(g, x, y, w, h) {
  g.save();
  g.translate(x - w / 2, y - h / 2);
  const plate = g.createLinearGradient(0, 0, w, h);
  ["#3a3427", "#827967", "#433f34", "#25241e", "#454031"].forEach((c, i) => plate.addColorStop(i / 4, c));
  g.fillStyle = "#090604cc";
  g.fillRect(-2, -2, w + 5, h + 7);
  g.fillStyle = plate;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? "#130a0544" : "#cab99013";
    g.fillRect(grainAt(92, i) * (w - 4), grainAt(i, 94) * h, (i % 5) + 1, 1);
  }
  for (const a of [5, w - 5])
    for (const b of [5, h - 5]) {
      g.fillStyle = "#13110d";
      g.fillRect(a - 2, b - 2, 5, 5);
      g.fillStyle = "#a29881";
      g.fillRect(a - 1, b, 3, 1);
    }
  g.restore();
}
function shopClock(g, x, y, w, time) {
  shopPlate(g, x, y, w, w * 0.43);
  g.fillStyle = "#100c08";
  g.fillRect(x - w * 0.42, y - w * 0.154, w * 0.84, w * 0.308);
  g.save();
  g.translate(x - w * 0.34, y - w * 0.105);
  g.scale(w * 0.01, w * 0.01);
  g.shadowBlur = 7;
  g.shadowColor = "#ff4d00";
  for (const digit of time) {
    if (digit === ":") {
      g.fillStyle = "#ff9e4e";
      g.fillRect(2, 6, 2, 2);
      g.fillRect(2, 14, 2, 2);
      g.translate(7, 0);
      continue;
    }
    const mask = segmentMasks[+digit];
    [
      [1, 0, 9, 2],
      [10, 1, 2, 9],
      [10, 11, 2, 9],
      [1, 19, 9, 2],
      [0, 11, 2, 9],
      [0, 1, 2, 9],
      [1, 9.5, 9, 2],
    ].forEach((r, i) => {
      g.fillStyle = mask & (1 << i) ? "#ff9a46" : "#28160e";
      g.fillRect(...r);
    });
    g.translate(15, 0);
  }
  g.restore();
}

// Render at knee height before clipping against the bottom edge of the shutter.
function shopThreshold(g, v, W, H) {
  const age = v.age,
    u = age - v.phaseAt,
    e = v.exposure,
    side = v.side;
  const admit = v.phase === "admit";
  const walk = admit ? smooth((u - 0.54) / 1.46) : 0;
  const noticed = age - v.noticed;
  const bend = admit ? 0 : smooth(noticed / 0.58);
  const peek = admit ? 0 : smooth((noticed - 0.41) / 0.74);
  const sway = reduced ? 0 : Math.sin(age * 3.5);
  const zoom = 1 + 0.45 * smooth(v.position / 0.18) * (1 - smooth((v.position - 0.25) / 0.6));
  const h = H * (0.862 * zoom + walk * 0.6);
  const x = W * (0.5 + side * walk * 1.12) + sway * h * 0.004;
  const y = H * (0.978 + 0.31 * walk);
  const lift = v.clue === "float" ? h * (0.058 + sway * 0.009) : 0;
  const r = v.role;
  if (v.alarm || v.phase === "fight") {
    const count = v.alarm ? 3 : 1;
    for (let j = 0; j < count; j++) {
      const size = Math.min(H * 0.66, W * (count === 3 ? 0.38 : 0.65));
      const ax = W * (0.5 + (j - (count - 1) / 2) * 0.31) + sway * 5;
      shopPeek(g, (r + j) % 6, true, ax, H + size * (0.37 + Math.sin(age * 6 + j) * 0.035), size);
      shopProp(g, 2, ax, H - size * 0.46, size * 0.79, size * 0.56);
    }
    return;
  }
  if (v.trick === "cart" && e < 2.35 && !admit) {
    shopProp(g, 1, W * (0.52 + side * smooth((e - 1.05) / 1.3) * 1.2), H * 0.25, H * 0.85, H * 0.74);
    shopPeek(g, r, true, W * 0.5, H * 1.047, H * 0.32);
    return;
  }
  if (v.double && e < 2.65) {
    const dx = side * W * (0.13 + smooth((e - 1.4) / 1.25) * 0.7);
    shopPerson(g, (r + 1) % 6, e > 1.4 ? 1 + (Math.floor(e * 6) % 2) : 0, x + dx, y - H * 0.04, h * 0.83);
  }
  if (v.clue === "shadow") {
    // Two cast shadows belonging to a single stationary pair of feet.
    for (const d of [-1, 1]) {
      g.save();
      g.translate(x, y);
      g.transform(1, 0, d * 1.16, 0.33, 0, 0);
      g.globalAlpha = 0.59;
      g.filter = "brightness(0)";
      shopPerson(g, r, 0, 0, 0, h * 0.74);
      g.restore();
    }
  }
  const pose = bend > 0.55 ? 3 : walk > 0 ? [1, 0, 2, 0][Math.floor((u - 0.54) * 5) % 4] : 0;
  g.save();
  g.translate(x, y);
  g.scale(1, 0.13);
  const shadow = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.17);
  shadow.addColorStop(0, "#060303c0");
  shadow.addColorStop(1, "#06030300");
  g.fillStyle = shadow;
  g.fillRect(-h * 0.17, -h * 0.17, h * 0.34, h * 0.34);
  g.restore();
  // Reflected shoes can walk independently of their owner.
  g.save();
  g.translate(x, y + 1);
  g.scale(1, -0.66);
  g.globalAlpha = 0.37;
  shopPerson(
    g,
    r,
    v.clue === "mirror" ? 1 + (Math.floor(age * 3) % 2) : pose,
    v.clue === "mirror" ? side * h * 0.08 : 0,
    -lift,
    h,
  );
  g.restore();
  g.save();
  g.translate(x, y - lift);
  if (v.clue === "bend") {
    // The ankles twist inward below fixed knees.
    g.save();
    g.beginPath();
    g.rect(-h, -0.169 * h, 2 * h, 0.19 * h);
    g.clip();
    g.translate(0, -h * 0.166);
    g.transform(1, 0, -0.79, 0.9, 0, 0);
    g.translate(0, h * 0.166);
    shopPerson(g, r, pose, 0, 0, h * (1 - 0.44 * bend));
    g.restore();
    g.beginPath();
    g.rect(-h, -h * 1.06, h * 2, h * 0.895);
    g.clip();
  }
  shopPerson(g, r, pose, 0, 0, h * (1 - 0.44 * bend));
  g.restore();
  if (v.clue === "twin" || v.clue === "mirror") {
    g.save();
    g.globalAlpha = v.clue === "mirror" ? 0.7 : 1;
    g.translate(x - side * h * 0.164, y);
    if (v.clue === "mirror") g.scale(1, -1);
    shopPerson(
      g,
      (r + 3) % 6,
      1 + (Math.floor(age * 3) % 2),
      0,
      v.clue === "mirror" ? h * 0.19 : 0,
      h * 0.95,
    );
    g.restore();
  }
  if (v.clue === "blood" || v.stain) {
    const red = v.clue === "blood";
    for (let j = 0; j < 3; j++) {
      const phase = (age * 1.48 + j / 3) % 1;
      const dx = x + h * (0.135 + 0.018 * j) * side;
      g.fillStyle = red ? "#aa211a" : "#a3b3a9";
      g.fillRect(dx, y - h * 0.22 * (red ? phase : 1 - phase), h * 0.007, h * 0.019);
      g.fillStyle = red ? "#7f1715" : "#80959588";
      g.beginPath();
      g.ellipse(dx, y + 1, h * 0.023, h * 0.005, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (v.clue === "hair") {
    for (let i = 0; i < 94; i++) {
      const dx = x + h * (0.09 + 0.12 * grainAt(3, i)) * side;
      g.strokeStyle = i % 6 ? "#0b0607" : "#362726";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(dx, H * 0.53);
      g.quadraticCurveTo(dx + sway * 9, H * 0.83, dx + sway * 7, H * (0.908 + 0.09 * grainAt(i, 2)));
      g.stroke();
    }
  }
  if (v.clue === "hand" || v.clue === "blood")
    shopProp(g, 0, x - h * 0.186 * side, y - h * (0.292 + 0.011 * sway), h * 0.17, h * 0.284);
  if (peek > 0) {
    const size = Math.min(W * 0.76, H * 0.465) * peek;
    const cx = x + side * H * 0.081;
    g.save();
    g.translate(cx, y);
    g.rotate(v.ghost ? side * 0.085 * sway : 0);
    shopPeek(g, r, v.ghost, 0, size * (0.335 + 0.016 * sway), size);
    g.restore();
    shopProp(g, 2, cx, y - size * 0.27, size * 0.92, size * 0.4);
  }
  if (v.breach && u > 0.32) {
    const size = H * (0.33 + smooth((u - 0.32) / 0.54) * 0.87);
    shopPeek(g, r, true, W / 2, H * 0.55 + size * 0.42, size);
  }
}
function renderShop() {
  const g = busFrame.getContext("2d"),
    w = busFrame.width,
    h = busFrame.height;
  const v = visitor,
    tall = layout.tall,
    age = v.age,
    sunset = state === "sunrise";
  const shake = reduced ? 0 : Math.sin(age * 98) * Math.max(0, 1 - (age - v.moveAt) / 0.24) * 1.8;
  const light =
    !reduced && v.alarm && v.phase === "knock" && v.age > 1.3
      ? v.age > 2.3
        ? 0.14
        : Math.sin(age * 26) > 0
          ? 0.35
          : 1
      : 1;
  g.fillStyle = "#0a0908";
  g.fillRect(0, 0, w, h);
  if (state === "caught") {
    const size = Math.max(h * 1.19, w * 0.83) * (1 + 0.16 * smooth(t / 0.46));
    shopFace(g, v.role, true, w / 2 + (reduced ? 0 : Math.sin(t * 110) * 8), h / 2 + size * 0.47, size);
    if (t > 0.93) {
      g.fillStyle = "rgba(9,3,2," + smooth((t - 0.93) / 0.69) + ")";
      g.fillRect(0, 0, w, h);
    }
    return;
  }
  if (sunset) {
    shopResultPhoto(g, false);
    g.fillStyle = "rgba(251,196,120," + 0.13 * smooth(t / 2.5) + ")";
    g.fillRect(0, 0, w, h);
    shopClock(g, w * 0.5, h * 0.17, 145, "06:00");
    return;
  }
  const W = Math.round(w * (tall ? 0.924 : Math.max(0.565, Math.min(0.75, (0.99 * h) / w))));
  const H = Math.round(tall ? Math.min(w * 1.04, h * 0.57) : h * 0.704);
  const x = Math.round((w - W) / 2),
    y = Math.round(tall ? (h - H) * 0.43 : h * 0.172);
  // Stretch the wall separately from the slats. This keeps the jambs
  // vertical and preserves the opening on narrow phones.
  const img = art.shopWall;
  if (tall) {
    g.drawImage(img, 0, 0, 1672, 941, 0, 0, w, h);
    g.fillStyle = "#130f0b95";
    g.fillRect(0, 0, w, h);
    g.drawImage(img, 284, 0, 1104, 88, 0, 0, w, y - w * 0.124);
    g.drawImage(img, 284, 83, 1104, 79, 0, y - w * 0.124, w, w * 0.124);
    g.drawImage(img, 330, 159, 1010, 668, 0, y, w, H);
    g.drawImage(img, 0, 824, 1672, 117, 0, y + H, w, h - y - H);
    g.fillStyle = "#0a080977";
    g.fillRect(0, y + H, w, h - y - H);
  } else {
    g.drawImage(img, 0, 0, 366, 941, 0, 0, x, h);
    g.drawImage(img, 1306, 0, 366, 941, x + W, 0, w - x - W, h);
    g.drawImage(img, 366, 0, 940, 941, x, 0, W, h);
  }
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.rect(0, 0, W, H);
  g.clip();
  const gap = Math.max(0, Math.round(v.position * H + shake));
  if (gap) {
    const low = smooth(v.position / 0.12) * (1 - smooth((v.position - 0.25) / 0.55));
    const pan = reduced ? 0 : low * 56;
    g.drawImage(art.shopMall, 95 + pan, pan, 1064 - 2 * pan, 615 - pan, 0, 0, W, H);
    const spill = g.createLinearGradient(0, H * 0.64, 0, H);
    spill.addColorStop(0, "#dbe8d000");
    spill.addColorStop(1, "#dbe8d030");
    g.fillStyle = spill;
    g.fillRect(0, H * 0.64, W, H * 0.36);
    shopThreshold(g, v, W, H);
    const shade = g.createLinearGradient(0, H - gap, 0, H - gap + H * 0.036);
    shade.addColorStop(0, "#060303b8");
    shade.addColorStop(1, "#0000");
    g.fillStyle = shade;
    g.fillRect(0, H - gap, W, H * 0.036);
  }
  g.drawImage(img, 366, 162, 940, 663, 0, -gap, W, H);
  g.restore();
  g.fillStyle = "rgba(0,1,4," + (1 - light * 0.91) + ")";
  g.fillRect(0, 0, w, h);
  if (v.phase === "fight" && v.position > 0.05) {
    const p = 1 - v.taps / v.required;
    const size = Math.min(W * 0.35, H * 0.36);
    shopProp(
      g,
      2,
      x + W * (0.5 + v.side * 0.13),
      y + H - size * (0.34 + 0.08 * Math.sin(age * 7)),
      size,
      size * (0.35 + 0.23 * p),
    );
  }
  const px = tall ? w * 0.5 : (x + W + w) / 2;
  if (tall) {
    shopPlate(g, px, h * 0.889, w * 0.55, h * 0.137);
    shopClock(g, w * 0.81, h * 0.089, w * 0.305, shopTime(v));
  } else {
    shopPlate(g, px, h * 0.561, h * 0.172, h * 0.365);
    shopClock(g, px, h * 0.271, Math.min(x * 0.83, h * 0.25), shopTime(v));
  }
}

// Geometry of the near and far jambs in the 600 × 540 corridor.
// Both walls use local X increasing from the outer edge towards the lift axis.
function roomBounds(entry) {
  if (entry.bounds) return entry.bounds;
  const right = entry.side > 0;
  return entry.wood
    ? right
      ? [51, 102, 107, 146, 531, 470]
      : [100, 143, 137, 171, 476, 419]
    : right
      ? [5, 86, 69, 133, 505, 439]
      : [84, 154, 96, 155, 463, 402];
}
function easeEntry(t) {
  const u = Math.max(0, Math.min(t, 1));
  return u * u * (3 - 2 * u);
}
function entrancePose(a, time) {
  const e = a.entry;
  if (!e) return null;
  if (e.type === "ceiling") {
    const drift = 1 - easeEntry((time - 0.65) / (a.at - 0.86));
    return { lane: a.lane + (e.side * 2.2 - a.lane) * drift, ceiling: true };
  }
  const age = time - e.start;
  const elapsed = time - e.emerge;
  const [near, far, lintel, top, sill, bottom] = roomBounds(e);
  // Work in the time available between latch and first step. A change
  // of door style must never leave a visitor walking through a moving panel.
  const duration = e.emerge - e.start;
  const u = age / duration;
  const catchAt = e.wood ? 0.25 : 0.14;
  const open = catchAt * easeEntry((u - 0.045) / 0.3) + (1 - catchAt) * easeEntry((u - 0.35) / 0.65);
  const rebound = Math.sin(Math.PI * easeEntry((age - duration) / 0.31));
  const swing = open - 0.022 * rebound;
  // Traverse the sill once, turning on the second planted step. The lane
  // takes over gradually as the visitor faces the player.
  const progress = a.track?.sample(time).u;
  const across = Math.min(1, progress == null ? Math.max(0, elapsed / 1.56) : progress * 1.8);
  const out = across === 1 ? 1 : across * (1.15 + across * (0.7 - 0.85 * across));
  const local = near - 32;
  return {
    age,
    swing,
    elapsed,
    near,
    far,
    lintel,
    top,
    sill,
    bottom,
    out,
    visible: elapsed >= 0,
    offset: e.side * (300 - local) * (1 - out),
    lane: a.lane * out + e.side * (1 - out),
    light: 0.22 + 0.78 * easeEntry(elapsed / 0.97),
    // Project the actor from the midpoint of the room threshold.
    doorwayHeight: (sill - lintel + (bottom - top)) / 2,
    threshold: (sill + bottom) / 2,
    fraction: progress ?? Math.min(1, Math.max(0, elapsed / (a.at - e.emerge))),
  };
}

// All standing figures share one eye level and one scale at the lift.
// Interpolate inverse apparent height as the figure advances in depth.
// The first step is mostly sideways, across the threshold.
function standingProjection(left, pose, skin) {
  const stature = [0.97, 1.015, 0.945, 1.035][skin] ?? 1;
  const atLift = 552;
  let height = atLift / (1 + Math.max(left, 0) * 0.86);
  let feet = 281 + 0.76 * height;
  if (pose && !pose.ceiling) {
    const start = pose.doorwayHeight * 0.82;
    const u = pose.fraction;
    const travel = u * (0.13 + 0.87 * u);
    height = 1 / ((1 - travel) / start + travel / atLift);
    feet = 281 + 0.76 * height + (pose.threshold - 281 - 0.76 * start) * (1 - easeEntry(u));
  }
  return { height: height * stature, feet };
}

// The hinge stays at the far jamb. Rotate the leaf in plan, then project
// its free edge. The face passes edge-on and reveals its reverse side.
function hingedLeaf(entry, swing) {
  const [near, far, lintel, top, sill, bottom] = roomBounds(entry);
  const angle = swing * (entry.hinged ? 1.19 : 1.39);
  const depth = (sill - lintel) / (bottom - top);
  const scale = 1 / (1 - (1 - 1 / depth) * Math.cos(angle));
  const nearWeight = (scale - 1) / (depth - 1);
  return {
    x: far + (near - far) * nearWeight + (bottom - top) * 0.415 * Math.sin(angle) * scale,
    y: top + (lintel - top) * nearWeight,
    base: bottom + (sill - bottom) * nearWeight,
    scale,
    thickness: 3 + 5 * Math.cos(angle),
  };
}
// Continue toward the player on the same sight line after the threshold.
// Begin a curved turn only after the first step inside. Perspective, rather
// than a fixed horizontal offset, carries the shoulder past the camera.
function boardingPose(actor, age) {
  const duration = actor.chair ? 1.15 : actor.panic ? 0.67 : 0.98;
  if (actor.kind !== "H" || age < 0 || age >= duration) return null;
  const u = age / duration;
  const side = Math.sign(actor.lane) || -1;
  const turn = easeEntry((u - 0.16) / 0.84);
  const zoom = 1 / (1 - 0.89 * u);
  return {
    side,
    zoom,
    offset: side * turn * 260,
    yaw: 1 - 0.23 * turn,
    lean: actor.chair ? 0 : side * 0.085 * Math.sin(turn * Math.PI),
    light: 1 - 0.81 * easeEntry((u - 0.09) / 0.72),
    opacity: 1 - easeEntry((u - 0.85) / 0.15),
  };
}

if (typeof module !== "undefined")
  module.exports = {
    boardingPose,
    entrancePose,
    roomBounds,
    standingProjection,
    hingedLeaf,
  };

function polygon(g, fill, ...coords) {
  g.fillStyle = fill;
  g.beginPath();
  for (let k = 0; k < coords.length; k += 2) g.lineTo(coords[k], coords[k + 1]);
  g.closePath();
  g.fill();
}

// Map the door's original texture onto the moving quadrilateral. Sample
// perspective-correct vertical strips so the window, grille and number move
// with the panel, including when the back face becomes visible.
function panelFace(g, image, e, a, b, u0, u1, depthRatio) {
  const [near, far, lintel, top, sill, bottom] = roomBounds(e);
  const n = Math.ceil(Math.abs(b.x - a.x));
  const [tx, ty, tw, th] = tileRect(image, e.sheet, e.tile);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const q = t / (depthRatio + (1 - depthRatio) * t);
    const u = u0 + (u1 - u0) * q;
    const sx = near + (far - near) * u,
      sy = lintel + (top - lintel) * u;
    const x = a.x + (b.x - a.x) * t,
      y = a.y + (b.y - a.y) * t;
    const h = a.base + (b.base - a.base) * t - y;
    const sourceX = e.side > 0 ? 600 - sx : sx;
    const lift = a.raised ?? 0;
    g.drawImage(
      image,
      tx + (sourceX * tw) / 600,
      ty + ((sy + lift * (sill + (bottom - sill) * u - sy)) * th) / 540,
      1,
      ((sill + (bottom - sill) * u - sy) * th * (1 - lift)) / 540,
      Math.floor(x),
      y,
      1.35,
      h,
    );
  }
}
function swingingDoor(g, image, e, pose) {
  const [, far, , top, , bottom] = roomBounds(e);
  const end = hingedLeaf(e, pose.swing);
  const hinge = { x: far, y: top, base: bottom };
  const { x, y, base, thickness } = end;
  const span = x - far;
  // Shadow sweeps over the tiles before the figure steps into the light.
  polygon(
    g,
    "#06030490",
    far,
    bottom,
    x,
    base,
    x + 46 * pose.swing,
    base + 17 * pose.swing,
    far + 10,
    bottom + 7,
  );
  const dir = span > 0 ? 1 : -1;
  if (Math.abs(span) > 1) {
    // The reverse face has no number plate or painted handle.
    panelFace(g, image, e, hinge, end, span > 0 ? 0.68 : 1, span > 0 ? 0.34 : 0, end.scale);
    if (span > 0) {
      const shade = g.createLinearGradient(far, 0, x, 0);
      shade.addColorStop(0, "#090503c9");
      shade.addColorStop(1, "#28160f9c");
      polygon(g, shade, far, top, x, y, x, base, far, bottom);
      if (!e.wood) {
        polygon(g, "#12171a76", far, top, x, y, x, base, far, bottom);
        if (span > 16) {
          // The pressed steel grille follows the angle of the leaf.
          for (let i = 0; i < 6; i++) {
            const v = 0.76 + 0.016 * i;
            const left = top + (bottom - top) * v,
              right = y + (base - y) * v;
            const start = left + (right - left) * 0.22,
              end = left + (right - left) * 0.78;
            polygon(
              g,
              "#070807c9",
              far + span * 0.22,
              start,
              far + span * 0.78,
              end,
              far + span * 0.78,
              end + 2,
              far + span * 0.22,
              start + 2,
            );
          }
        }
      }
      // Recessed wood panels and the lit rim of the reverse face.
      for (const [v1, v2] of !e.wood
        ? []
        : [
            [0.075, 0.48],
            [0.62, 0.93],
          ]) {
        const pt = (u, v) => [
          far + span * u,
          top + (y - top) * u + ((bottom - top) * (1 - u) + (base - y) * u) * v,
        ];
        polygon(g, "#130b09a0", ...pt(0.12, v1), ...pt(0.88, v1), ...pt(0.88, v2), ...pt(0.12, v2));
        polygon(
          g,
          "#81533b66",
          ...pt(0.12, v2 - 0.009),
          ...pt(0.88, v2 - 0.009),
          ...pt(0.88, v2),
          ...pt(0.12, v2),
        );
      }
    }
  }
  g.fillStyle = "#100a08";
  g.fillRect(x - thickness * 0.5, y, thickness, base - y);
  g.fillStyle = "#745542";
  g.fillRect(x + dir * thickness * 0.35, y, 1.8, base - y);
  const mid = y + (base - y) * 0.55;
  g.fillStyle = "#685446";
  g.fillRect(x - 2, mid - 12, 4, 25);
  if (span > 0) {
    const kx = x - 0.12 * span;
    const brass = g.createRadialGradient(kx - 2, mid - 3, 0, kx, mid, 9);
    brass.addColorStop(0, "#d3b387");
    brass.addColorStop(0.4, "#664f37");
    brass.addColorStop(1, "#0a0806");
    g.fillStyle = brass;
    g.beginPath();
    g.arc(kx, mid, 7, 0, Math.PI * 2);
    g.fill();
  }
}
function slidingDoor(g, image, e, pose) {
  const [near, far, lintel, top, sill, bottom] = roomBounds(e);
  const point = (u) => ({
    x: near + (far - near) * u,
    y: lintel + (top - lintel) * u,
    base: sill + (bottom - sill) * u,
  });
  const seam = e.side > 0 ? 0.44 : 0.5;
  // Both halves slide into pockets. The heavier leaf lags slightly.
  for (const side of [-1, 1]) {
    const fixed = side < 0 ? 0 : 1;
    const slide = pose.swing * (side < 0 ? 0.94 : 0.9);
    const end = point(seam + (fixed - seam) * slide);
    panelFace(g, image, e, point(fixed), end, fixed + (seam - fixed) * slide, seam, 1);
    g.fillStyle = "#151411";
    g.fillRect(end.x - 2, end.y, 4, end.base - end.y);
    g.fillStyle = "#777167";
    g.fillRect(end.x + side, end.y, 1.4, end.base - end.y);
  }
}
function shopfrontDoor(g, image, e, pose) {
  const [near, far, lintel, top, sill, bottom] = roomBounds(e);
  const raised = 0.95 * pose.swing;
  const left = { x: near, y: lintel, base: sill - (sill - lintel) * raised, raised };
  const right = { x: far, y: top, base: bottom - (bottom - top) * raised };
  panelFace(g, image, e, left, right, 0, 1, 1);
  polygon(g, "#171518", near, left.base - 6, far, right.base - 5, far, right.base + 1, near, left.base + 2);
  polygon(g, "#796756", near, left.base - 6, far, right.base - 5, far, right.base - 4, near, left.base - 4);
}
function room(g, image, entry, pose) {
  if (pose.swing <= 0) return;
  const [near, far, lintel, top, sill, bottom] = roomBounds(entry);
  const width = far - near,
    right = entry.side > 0;
  g.save();
  g.translate(right ? 780 : 180, 0);
  if (right) g.scale(-1, 1);
  g.globalAlpha *= easeEntry(pose.swing / 0.08);
  g.save();
  polygon(g, "#060505", near, lintel, far, top, far, bottom, near, sill);
  g.clip();
  const inside = g.createLinearGradient(near, 0, far, 0);
  inside.addColorStop(0, "#080607");
  inside.addColorStop(0.52, entry.wood ? "#35221a" : "#222b2b");
  inside.addColorStop(1, "#070608");
  g.fillStyle = inside;
  g.fillRect(near, 0, width, 540);
  // A recessed return wall and a slice of the same building beyond
  // the opening. The threshold stays locked to the original tile seams.
  const depth = bottom - top;
  const [sx, sy, sw, sh] = tileRect(image, entry.sheet, entry.tile);
  g.save();
  g.globalAlpha *= 0.32;
  g.drawImage(
    image,
    sx + sw * 0.27,
    sy + sh * 0.16,
    sw * 0.25,
    sh * 0.82,
    near,
    top - depth * 0.11,
    width,
    depth * 1.17,
  );
  g.restore();
  const shade = g.createLinearGradient(near, 0, far, 0);
  shade.addColorStop(0, "#030207ee");
  shade.addColorStop(0.27, "#03020777");
  shade.addColorStop(0.92, "#0a0808a1");
  g.fillStyle = shade;
  g.fillRect(near, 0, width, 540);
  polygon(g, "#07060899", near, sill, near, bottom - 23, far, bottom - 18, far, bottom);
  g.fillStyle = "#120e0d";
  g.fillRect(near, 0, 5, 540);
  g.fillRect(far - 5, 0, 5, 540);
  g.restore();
  g.save();
  g.globalAlpha *= pose.swing;
  const spill = g.createRadialGradient(far, bottom, 0, far, bottom, 160);
  spill.addColorStop(0, entry.wood ? "#ab643447" : "#a4bcb73b");
  spill.addColorStop(1, "#00000000");
  polygon(g, spill, near, sill, far, bottom, far + 182, bottom + 18, near + 120, sill + 36);
  polygon(g, "#74655a", near, sill, far, bottom, far, bottom + 2, near, sill + 3);
  g.restore();
  if (entry.shutter) shopfrontDoor(g, image, entry, pose);
  else if (entry.hinged) swingingDoor(g, image, entry, pose);
  else slidingDoor(g, image, entry, pose);
  if (entry.type === "hand") {
    // Fingers can only reach through a clear opening.
    const progress = pose.age / (entry.emerge - entry.start);
    if (progress > 0.35 && progress < 1.2) {
      g.save();
      g.globalAlpha *= easeEntry((pose.swing - (entry.shutter ? 0.6 : 0.22)) / 0.25);
      reachFromRoom(
        g,
        near + width * 0.48,
        (progress - 0.35) * 1.2 + 0.24,
        (sill + bottom + lintel + top) / 4,
        (bottom - top) / 334,
      );
      g.restore();
    }
  }
  g.restore();
}

// A bent elbow pushes through the gap. Each finger hooks back in sequence.
function reachFromRoom(g, edge, age, middle, size) {
  const extend = smooth((age - 0.24) / 0.44) * (1 - smooth((age - 0.95) / 0.29));
  if (extend <= 0) return;
  g.save();
  g.translate(edge, middle);
  g.scale(size, size);
  g.beginPath();
  g.rect(-18, -90, 180, 200);
  g.clip();
  g.translate(-118 * (1 - extend), 5 * Math.sin(age * 8));
  g.rotate(0.14 * Math.sin(age * 7) - 0.12);
  const skin = g.createLinearGradient(0, -13, 0, 16);
  skin.addColorStop(0, "#c1b9a0");
  skin.addColorStop(0.28, "#8b8173");
  skin.addColorStop(0.67, "#63594e");
  skin.addColorStop(1, "#29201f");
  g.fillStyle = skin;
  g.strokeStyle = "#181213";
  g.lineWidth = 2;
  const arm = new Path2D("M-22 -9 Q10 -18 26 -11 L59 -5 Q74 -16 84 -10 L88 9 Q80 15 60 7 Q24 21 -22 20Z");
  g.stroke(arm);
  g.fill(arm);
  g.save();
  g.clip(arm);
  g.globalAlpha = 0.54;
  g.rotate(-Math.PI / 2);
  g.drawImage(art.ghosts, 84, 299, 22, 63, -20, -25, 40, 120);
  g.globalAlpha = 1;
  g.drawImage(art.ghosts, 109, 163, 32, 99, -24, -29, 44, 54);
  g.restore();
  g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4;
    let x = thumb ? 66 : 82,
      y = thumb ? -7 : i * 6 - 9;
    let angle = thumb ? -1.12 : (i - 1.5) * 0.23;
    const curl = smooth((age - 0.6 - i * 0.045) / 0.21);
    for (let joint = 0; joint < 3; joint++) {
      if (joint) angle += 0.23 + 0.71 * curl;
      const length = [14, 10, 8][joint] * (1 - Math.abs(1 - i) * 0.1);
      const nx = x + Math.cos(angle) * length,
        ny = y + Math.sin(angle) * length;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.lineWidth = 8 - joint * 1.55;
      g.strokeStyle = "#201617";
      g.stroke();
      g.lineWidth -= 2;
      g.strokeStyle = joint === 2 ? "#79645a" : "#aca08a";
      g.stroke();
      x = nx;
      y = ny;
    }
  }
  const shade = g.createLinearGradient(-15, 0, 65, 0);
  shade.addColorStop(0, "#050304fa");
  shade.addColorStop(0.64, "#0d09093b");
  shade.addColorStop(1, "#10090a00");
  g.fillStyle = shade;
  g.fill(arm);
  g.restore();
}

// Each pair advances from a profile planted foot to the opposite heel
// and a three-quarter view. The atlas faces right. Mirror only at the right jamb.
const roomSteps = [
  [
    [
      [29, 10, 216, 412],
      [321, 11, 155, 419],
    ],
    [
      [14, 441, 232, 393],
      [334, 443, 132, 390],
    ],
    [
      [20, 832, 194, 342],
      [315, 834, 145, 340],
    ],
    [
      [32, 1173, 177, 275],
      [306, 1174, 198, 274],
    ],
  ],
  [
    [
      [574, 14, 230, 412],
      [878, 15, 150, 415],
    ],
    [
      [570, 441, 226, 385],
      [864, 440, 146, 389],
    ],
    [
      [560, 823, 219, 359],
      [877, 827, 126, 356],
    ],
    [
      [600, 1176, 171, 272],
      [864, 1176, 129, 272],
    ],
  ],
  [
    [
      [41, 10, 213, 421],
      [333, 11, 174, 423],
    ],
    [
      [39, 442, 221, 392],
      [327, 443, 171, 391],
    ],
    [
      [31, 836, 208, 355],
      [315, 836, 187, 352],
    ],
    [
      [59, 1185, 163, 263],
      [306, 1188, 198, 260],
    ],
  ],
  [
    [
      [580, 12, 202, 423],
      [842, 12, 205, 423],
    ],
    [
      [577, 444, 207, 389],
      [860, 445, 183, 388],
    ],
    [
      [583, 838, 192, 352],
      [876, 836, 155, 355],
    ],
    [
      [599, 1186, 162, 262],
      [883, 1187, 140, 261],
    ],
  ],
  [
    [
      [49, 8, 202, 389],
      [332, 9, 139, 391],
    ],
    [
      [50, 405, 201, 385],
      [328, 405, 156, 387],
    ],
    [
      [68, 787, 177, 353],
      [343, 791, 121, 353],
    ],
    [
      [63, 1142, 187, 306],
      [323, 1143, 147, 305],
    ],
  ],
  [
    [
      [583, 6, 198, 392],
      [864, 6, 121, 395],
    ],
    [
      [580, 407, 201, 380],
      [870, 408, 122, 381],
    ],
    [
      [579, 787, 203, 357],
      [862, 787, 129, 356],
    ],
    [
      [594, 1142, 169, 306],
      [856, 1142, 135, 306],
    ],
  ],
];
function doorStride(actor, pose) {
  if (!pose || pose.ceiling || pose.elapsed >= 0.94 || actor.role == null) return null;
  const rect = roomSteps[chapter][actor.role][Number(pose.elapsed >= 0.57)];
  return [art["turn" + Math.floor(chapter / 2)], ...rect, actor.entry.side > 0];
}
function clipRoomStep(g, entry, pose) {
  // This is in landing space, before the aspect correction of the actor.
  // The near wall remains fixed as the back foot clears the threshold.
  const { near, far, lintel, top, sill, bottom, elapsed } = pose;
  const free = easeEntry((elapsed - 0.56) / 0.47);
  const edge = (near + 4) * (1 - free);
  const apron = easeEntry((elapsed - 0.08) / 0.58);
  const x = (local) => (entry.side > 0 ? 780 - local : 180 + local);
  g.beginPath();
  g.moveTo(x(edge), lintel * (1 - free));
  g.lineTo(x(far), top * (1 - free));
  g.lineTo(x(far + 1), 0);
  g.lineTo(x(600), 0);
  g.lineTo(x(600), 540);
  g.lineTo(x(far + 1), 540);
  g.lineTo(x(far), bottom + apron * (540 - bottom));
  g.lineTo(x(edge), sill + apron * (540 - sill));
  g.closePath();
  g.clip();
}

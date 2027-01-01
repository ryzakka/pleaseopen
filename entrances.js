// World contact is sampled before applying a character's stature, posture,
// step lift, or jump. Each backdrop has its own horizon and threshold.
const Perspective = (() => {
  const lift={height:552, horizon:281, slope:.76};
  const bus={height:338, horizon:327.56, slope:.38};
  const rail={height:335, horizon:327.95, slope:.43};
  function project(depth, lens=lift) {
    const height=lens.height/(1+Math.max(0,depth));
    return {height,feet:lens.horizon+lens.slope*height};
  }
  function atHeight(h,lens=lift) {
    return project(lens.height/h-1,lens);
  }
  function approach(u,far,lens=lift) {
    return project((lens.height/far-1)*(1-Math.min(1,Math.max(0,u))),lens);
  }
  function landing(left,pose) {
    if (!pose || pose.ceiling) return project(left*.86);
    const start=pose.doorwayHeight*.82, u=pose.fraction;
    const frame=approach(u*(.13+.87*u),start);
    // A side threshold can be raised relative to the main corridor.
    frame.feet+=(pose.threshold-lift.horizon-lift.slope*start)*(1-easeEntry(u));
    return frame;
  }
  function pavement(frame,hall) {
    // Even an alley runner passes through the same floor line as a
    // passenger leaving the bench. Both step up at the same threshold.
    const bench=hall===2 ? 111 : 139;
    const curb=[392,397,398][hall] ?? 390;
    const y=frame.height;
    const feet=y<bench ? 300+(curb-300)*(y-52)/(bench-52) :
      curb+(456-curb)*(y-bench)/(bus.height-bench);
    return {height:y,feet};
  }
  function transit(id,actor,hall,u) {
    const train=id===7, lens=train?rail:bus;
    const far=actor.approach==="crosswalk" || actor.approach==="alley";
    const start=train ? 133 : far ? 52 : hall===2 && actor.seat ? 111 : 139;
    const frame=approach(u,start,lens);
    const p=(frame.height-start)/(lens.height-start);
    return {...(train ? frame : pavement(frame,hall)),p};
  }
  // Relative gap in steps at the subject's depth. One, two and three
  // steps project at 88%, 78% and 70% of that subject's standing scale.
  const behind=(height,steps)=>height/(1+.14*steps);
  function layers() {
    const list=[];
    return {
      add(ground,paint) { list.push({ground,paint}); },
      draw() {
        // Stable ties preserve the existing overlap at contact. Never
        // reorder the underlying roster (boarding, triggers, memorial).
        list.sort((a,b)=>a.ground-b.ground);
        for(const item of list) item.paint();
      }
    };
  }
  return {lift,bus,rail,project,atHeight,approach,landing,pavement,transit,behind,layers};
})();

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
  const open = catchAt * easeEntry((u - 0.10) / 0.245) + (1 - catchAt) * easeEntry((u - 0.35) / 0.65);
  const rebound = Math.sin(Math.PI * easeEntry((age - duration) / 0.31));
  const swing = open - 0.022 * rebound;
  // Traverse the sill once, turning on the second planted step. The lane
  // takes over gradually as the visitor faces the player.
  const progress = a.track?.sample(time).u;
  // A short approach can include a pause in depth. The sideways weight
  // transfer still has to finish before the walker turns their shoulders.
  const hasPose = a.role != null && a.role < 4;
  const lateral = hasPose || progress == null ? elapsed / 1.56 : 0;
  const across = Math.min(1, Math.max(0, lateral, (progress ?? 0) * 1.8));
  const out = across === 1 ? 1 : across * (1.15 + across * (0.7 - 0.85 * across));
  const local = hasPose ? near + 2 : near - 32;
  const lean = hasPose ? easeEntry((u - (e.shutter ? 0.74 : 0.55)) / (e.shutter ? 0.26 : 0.45)) : 0;
  return {
    age, u,
    press: easeEntry(u / 0.12) * (1 - easeEntry((u - 0.18) / 0.21)),
    lean,
    step: hasPose ? easeEntry((elapsed - 0.075) / 0.085) : easeEntry(elapsed / 0.22),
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
    light: hasPose ? 0.63 + 0.37 * easeEntry(elapsed / 0.97) : 0.22 + 0.78 * easeEntry(elapsed / 0.97),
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
  const {height,feet}=Perspective.landing(left,pose);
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
    side, u,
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
    cabinStep,
    entrancePose,
    roomBounds,
    Perspective,
    standingProjection,
    hingedLeaf,
    roomContact,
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
}
// In jamb coordinates the latch, fingers and the visible opening all follow
// the same edge. The two sliding leaves move at slightly different speeds.
function slidingEdge(e, swing, side) {
  const seam = e.side > 0 ? 0.44 : 0.5;
  return side < 0 ? seam * (1 - 0.94 * swing) : seam + (1 - seam) * 0.9 * swing;
}
function roomContact(e, pose) {
  const [near, far, lintel, top, sill, bottom] = roomBounds(e);
  if (e.hinged) {
    const end = hingedLeaf(e, pose.swing);
    const height = end.base - end.y;
    return {
      x: end.x, y: end.y + height * 0.55, height,
      span: far - end.x, gap: end.x - near,
    };
  }
  const u = e.shutter ? 0.54 : slidingEdge(e, pose.swing, 1);
  const x = near + (far - near) * u;
  const head = lintel + (top - lintel) * u;
  const base = sill + (bottom - sill) * u;
  const height = base - head;
  const gap = e.shutter
    ? height * 0.95 * pose.swing
    : (u - slidingEdge(e, pose.swing, -1)) * (far - near);
  return { x, y: e.shutter ? base - gap : head + height * 0.55, height, span: far - x, gap };
}

// The lever rotates about its spindle. The pocket pull disappears into
// the wall with its panel, and the shutter handle travels on the bottom rail.
function roomHardware(g, entry, pose, contact) {
  const { x, y, span, height } = contact;
  const k = height / 365;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.filter = "brightness(0.72)";
  g.shadowColor = "#040304";
  g.shadowBlur = 2;
  g.shadowOffsetY = 2;
  if (entry.shutter) {
    g.drawImage(art.latches, 899, 1012, 345, 166, -16, -20, 32, 15);
  } else if (!entry.hinged) {
    g.beginPath();
    g.rect(0, -22, span / k, 44);
    g.clip();
    g.drawImage(art.latches, 715, 930, 106, 306, 3, -16, 10, 30);
  } else {
    const face = Math.min(1, Math.abs(span) / (115 * k));
    g.scale(Math.sign(span) * (0.35 + 0.65 * face), 1);
    g.translate(9, 0);
    g.rotate((pose.press ?? 0) * 0.49);
    if (entry.knob) g.drawImage(art.latches, 24, 952, 253, 273, -9, -10, 18, 20);
    else g.drawImage(art.latches, 305, 1003, 358, 170, -7, -7, 30, 14);
  }
  g.restore();
}

const fingerFrames = [
  [[16,83,303,164], [333,73,278,206], [637,53,257,214], [934,75,301,194]],
  [[14,382,305,179], [330,371,288,214], [636,354,260,215], [933,367,303,209]],
  [[15,656,303,225], [336,650,280,229], [637,636,256,248], [936,643,303,241]],
];
function roomGrip(g, entry, pose, contact) {
  const { x, y, height, gap } = contact;
  const u = pose.u;
  if (!entry.reach || u <= 0.16 || u >= 0.68 || gap < 2) return;
  const size = height / 365;
  const reach = easeEntry((u - 0.16) / 0.14) * (1 - easeEntry((u - 0.49) / 0.19));
  const frame = u < 0.26 ? 0 : u < 0.35 ? 1 : u < 0.51 ? 2 : 3;
  const [sx, sy, sw, sh] = fingerFrames[entry.sleeve][frame];
  g.save();
  // Once the door swings out of reach the hand withdraws into the
  // shadow of the near jamb. Never drag a severed wrist along the leaf.
  const depth = Math.min(gap / size, 26);
  const extension = entry.shutter ? 0 : (depth * reach * size - gap);
  g.translate(x + extension, y);
  // Rotate the same curled grip under the lip of a rolling shutter.
  if (entry.shutter) g.rotate(-Math.PI / 2);
  g.scale(size, size);
  const w = frame === 2 ? 35 : 43;
  const h = w * sh / sw;
  // Only the fingers wrap around the steel. Keep the cut end of the cuff
  // inside the room and mask the knuckles against the opening jamb.
  const visible = entry.shutter ? depth : depth * reach;
  g.beginPath();
  g.rect(-visible, -h, visible + 14, 2 * h);
  g.clip();
  g.globalAlpha *= reach;
  g.filter = "brightness(" + (0.64 + 0.16 * reach) + ")";
  g.shadowColor = "#070304";
  g.shadowOffsetY = 2;
  g.shadowBlur = 2;
  g.drawImage(art.latches, sx, sy, sw, sh, -w + 13 * reach, -h / 2, w, h);
  g.shadowColor = "transparent";
  const shadow = g.createLinearGradient(-visible, 0, 0, 0);
  shadow.addColorStop(0, "#070607db");
  shadow.addColorStop(1, "#07060700");
  g.fillStyle = shadow;
  g.fillRect(-visible, -h / 2, visible, h);
  g.restore();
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
    const end = point(slidingEdge(e, pose.swing, side));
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
  const contact = roomContact(entry, pose);
  const [near, far, lintel, top, sill, bottom] = roomBounds(entry);
  const width = far - near,
    right = entry.side > 0;
  g.save();
  g.translate(right ? 780 : 180, 0);
  if (right) g.scale(-1, 1);
  if (pose.swing <= 0) {
    roomHardware(g, entry, pose, contact);
    g.restore();
    return;
  }
  g.save();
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
  g.restore();
  roomHardware(g, entry, pose, contact);
  roomGrip(g, entry, pose, contact);
  g.restore();
}

// One leaning pose for each costumed role, in the same order as roomSteps.
// The head leads across the jamb while the back foot stays inside the room.
const thresholdFrames = [
  [[9,19,169,358],[188,27,171,354],[367,18,172,361],[547,17,172,362],[727,23,171,358],[908,18,167,361]],
  [[8,389,170,366],[184,384,175,371],[367,390,174,364],[546,389,168,367],[713,388,188,368],[907,386,172,369]],
  [[7,772,167,338],[186,758,172,352],[359,763,179,346],[548,760,171,351],[724,763,174,346],[906,757,172,354]],
  [[5,1113,169,335],[178,1120,181,328],[366,1121,173,327],[545,1128,168,320],[713,1116,188,332],[906,1115,172,333]],
];
function roomPeek(g, a, pose) {
  const rect = thresholdFrames[a.role][chapter];
  const h = 0.82 * pose.doorwayHeight * chapters[chapter].height[a.role];
  const w = h * rect[2] / rect[3];
  const shift = (1 - pose.lean) * w * 0.52 + pose.step * h * 0.065;
  const side = a.entry.side;
  const x = 480 + side * shift + h * pose.out * a.lane * 0.235;
  const size = h * (0.9 + 0.055 * easeEntry(pose.elapsed / 0.16));
  g.save();
  g.globalAlpha *= 1 - pose.step;
  sprite([art.threshold, ...rect, side > 0], x, pose.threshold, size, 0.27 + 0.34 * pose.lean, g);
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
// Each row preserves the coat, tie, scarf or uniform from the panic sheet.
// The last pose passes close enough that the shoes are below the cab canvas.
const panicTurns = [
  [[86,4,198,412], [391,0,235,413], [688,6,354,410]],
  [[81,420,206,394], [383,417,251,400], [675,422,380,396]],
  [[83,818,202,352], [391,821,258,349], [705,821,326,352]],
  [[88,1174,187,274], [387,1175,241,273], [711,1177,312,271]],
];

// Let the head lead before the shoulder crosses the player's line of sight.
// The same corridor profiles that exit a room now turn away in reverse order.
function cabinStep(actor, pose, building) {
  if (building >= 6 || actor.chair || actor.helper || actor.kind !== "H") return null;
  const flip = pose.side < 0;
  if (actor.role == null) {
    if (!actor.panic || pose.u < 0.075) return null;
    const i = pose.u < 0.21 ? 0 : pose.u < 0.395 ? 1 : 2;
    return { sheet: "cabinTurn", rect: panicTurns[actor.skin][i], flip, scale: 0.946 };
  }
  if (pose.u < 0.165) return null;
  if (actor.bio?.traveller)
    return {sheet:"traveller",rect:[1610,3,300,718],flip,scale:.964};
  const profile = pose.u >= 0.365;
  const rect = roomSteps[building][actor.role][profile ? 0 : 1];
  return { sheet: "turn" + Math.floor(building / 2), rect, flip, scale: 0.964 };
}

function drawCabinStep(g, actor, pose, frame, x) {
  const { height, feet } = standingProjection(0, null, actor.role == null ? actor.skin : undefined);
  const h = height * (actor.role == null ? 1 : chapters[chapter].height[actor.role]);
  const plant = Math.sin(Math.PI * easeEntry((pose.u - 0.14) / 0.31));
  // Bend slightly on the planted step, without stretching the image.
  sprite([art[frame.sheet], ...frame.rect, frame.flip], x, feet + 0.016 * h * plant,
    h * frame.scale, pose.light * (1 - 0.2 * plant), g);
}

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
  // Mask the leaning head in landing space, before phone aspect correction.
  // Follow the slope of the rail and the lagging leaf of sliding doors.
  if (elapsed < 0 && !entry.hinged) {
    const clear = 200 * easeEntry((pose.u - 0.87) / 0.13);
    g.beginPath();
    if (entry.shutter) {
      const raised = 0.95 * pose.swing;
      g.moveTo(x(near), sill - (sill - lintel) * raised + 1);
      g.lineTo(x(far), bottom - (bottom - top) * raised + 1);
      g.lineTo(x(far + clear), top);
      g.lineTo(x(far + clear), 540);
      g.lineTo(x(far), bottom);
      g.lineTo(x(near), sill);
    } else {
      const left = near + (far - near) * slidingEdge(entry, pose.swing, -1);
      const right = near + (far - near) * slidingEdge(entry, pose.swing, 1);
      g.rect(x(left - clear), 0, x(right + clear) - x(left - clear), 540);
    }
    g.clip();
  }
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

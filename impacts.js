// At the exact seal instant the gap is already too narrow. Allow for
// floating point drift between the animation clock and an NPC deadline.
function blockedByDoor(arrival, shut, seal) {
  return arrival >= shut + seal - 1e-9;
}
// Time is measured from the CLOSE press, on both sides of the transition
// from the sliding doors to the travel sequence. Never change who gets in.
function planImpact(actors, shut, seal, closing, random = Math.random) {
  const actor = actors.find((a) => a.kind !== "H");
  if (!actor || actor.watchAt != null || !blockedByDoor(actor.at, shut, seal))
    return null;
  const delay = actor.at - shut;
  const running = actor.rushAt != null;
  if (delay > (running ? 1.9 : 1.68)) return null;
  let type;
  if (actor.hunt?.kind === "swing" || actor.entry?.type === "ceiling") type = "roof";
  else if (actor.crawl || actor.form === "wraith") type = "claw";
  else if (actor.form === "guard" || running) type = "ram";
  else if (actor.form === "doll") type = "print";
  else type = random() < 0.5 ? "pound" : "ram";
  const side = actor.lane || actor.entry?.side || (actor.skin % 2 ? -1 : 1);
  const duration = {
    ram: 0.72,
    print: 1.04,
    claw: 0.89,
    roof: 0.84,
    pound: 1.06,
  }[type];
  return {
    actor,
    type,
    side,
    delay,
    hold: Math.max(0, delay + duration - closing),
    strength: (running ? 1.18 : 1) * (1 - 0.19 * (delay - seal)),
    seed: Math.floor(random() * 10000),
  };
}

// Choose once per CLOSE. An abandoned passenger takes priority, so a
// strike, a shaft fault and a capture can never overlap.
function planDeparture(
  actors,
  shut,
  seal,
  closing,
  history,
  random = Math.random,
) {
  const actor = actors.find((a) => a.kind !== "H");
  if (!actor) return { type: "leave", hold: 0 };
  if (actor.watchAt == null && !blockedByDoor(actor.at, shut, seal))
    return { type: "breach", hold: 0 };
  // A sealed doorway stops the invisible visitor without a visible strike.
  if (actor.trail || actor.leap) return { type: "leave", hold: 0 };
  const victim = actors.findLast(
    (a) => a.kind === "H" && blockedByDoor(a.at, shut, seal),
  );
  if (victim) {
    const side = victim.lane || victim.entry?.side || -actor.lane || 1;
    const closed = shut + closing;
    // If the doors close on the struggle, continue the same grip
    // through the window instead of making the ghost catch them twice.
    const grab = victim.trip?.grab;
    if (grab && closed >= victim.trip.start && closed < grab.release) {
      const start = Math.max(closed, grab.start);
      const delay = start - closed;
      return {
        type: "drag",
        actor,
        victim,
        side,
        start,
        ankle: true,
        hold: 1.52 + delay,
        soundAt: 0.21 + delay,
      };
    }
    // Keep the fallen resident on the tiles until they regain their feet.
    const wait =
      victim.trip && closed >= victim.trip.start
        ? Math.max(0, victim.trip.end - closed)
        : 0;
    return {
      type: "drag",
      actor,
      victim,
      side,
      start: closed + wait,
      hold: 1.72 + wait,
      soundAt: 0.58 + wait,
    };
  }
  const delay = actor.at - shut;
  if (actor.watchAt != null)
    return { type: "watch", actor, stopAt: actor.watchAt, hold: 0.34 };
  const chance = actor.rushAt != null ? 0.32 : 0.18;
  if (history.hits < 2 && !history.lastHit && random() < chance) {
    const hit = planImpact(actors, shut, seal, closing, random);
    if (hit) return { type: "strike", hit, hold: hit.hold };
  }
  if (delay <= 1.6) {
    const stopAt = Math.min(
      actor.at - 0.04,
      Math.max(shut + seal, actor.at - 0.58),
    );
    return {
      type: "watch",
      actor,
      stopAt,
      hold: Math.max(0, stopAt - shut - closing) + 0.33,
    };
  }
  return { type: "leave", hold: 0 };
}

// An occasional failing contact in the shaft, separate from a ghost strike.
function shaftFault(closing, random = Math.random) {
  if (random() >= 0.06) return null;
  return {
    type: "short",
    side: random() < 0.5 ? -1 : 1,
    delay: closing + 0.28 + random() * 0.22,
    hold: 0,
    strength: 0.48,
    seed: Math.floor(random() * 10000),
  };
}
function impactFrame(event, age, reduced) {
  if (!event || age < 0 || age > 2.25) return null;
  const { type, side, strength } = event;
  const wave = (time, rate) =>
    time > 0 ? Math.exp(-time * 7.5) * Math.sin(time * rate) : 0;
  const rebound =
    type === "pound"
      ? 0.76 * wave(age - 0.3, 42) + 0.5 * wave(age - 0.61, 54)
      : type === "roof"
        ? 0.6 * wave(age - 0.31, 41)
        : 0;
  const kick = reduced ? 0 : strength * (wave(age, 44) + rebound);
  const vertical = type === "roof" || type === "claw";
  const glow = reduced ? 0 : Math.exp(-age * 3) * strength;
  return {
    ...event,
    age,
    reduced,
    x: side * kick * (vertical ? 3 : 10),
    y: kick * (vertical ? 9 : 4),
    roll: side * kick * 0.009,
    flex: kick * 0.054,
    dim: glow * (type === "short" ? 0.95 : 0.44),
    fade: Math.min(1, (2.25 - age) / 0.45),
  };
}
if (typeof module !== "undefined")
  module.exports = {
    blockedByDoor,
    planImpact,
    planDeparture,
    shaftFault,
    impactFrame,
  };

// Repeatable details anchored in the local coordinates of a sliding panel.
function grainAt(seed, i) {
  const n = Math.sin(seed * 13.1 + i * 79.7) * 43758.545;
  return n - Math.floor(n);
}
function paneClip(g) {
  panePath(g, elevator.glass, elevator.glass.inset);
  g.clip();
}
// Reuse the actual visitor's portrait, seen through the glass.
// The face stays on the landing as the cabin starts to descend.
function pressAgainstGlass(g, f, drop) {
  if (!f.actor || drop > 220) return;
  const { actor, age, type } = f;
  const roof = type === "roof";
  g.save();
  paneClip(g);
  g.translate(0, -drop);
  g.globalAlpha *= clamp(1 - (drop - 70) / 150);
  const recoil = f.reduced ? 0 : Math.exp(-age * 5) * Math.sin(age * 19);
  const center = roof ? 203 : type === "claw" ? 219 : 182;
  const size = 1 - 0.095 * recoil;
  g.scale(1 / layout.aspect, 1);
  g.translate(0, center + (roof ? -1 : 1) * (8 * recoil + age * 9));
  g.rotate((roof ? Math.PI : 0) + 0.055 * recoil * f.side);
  g.scale(size, size);
  glassPortrait(g, actor);
  g.restore();
}
function glassPortrait(g, actor) {
  const index = ["neck", "guard", "doll", "teke"].indexOf(actor.form);
  g.save();
  g.fillStyle = "#050505";
  g.fillRect(-160, -390, 320, 840);
  if (actor.hunt) drawHuntFace(g, actor, 0, 0, 326);
  else if (actor.mutation) mutationPortrait(g, actor, 0, 0, 350);
  else if (actor.mask) {
    g.translate(0, 24);
    workerPortrait(g, actor.role, false, 304);
  } else if (actor.role != null) {
    g.filter = "brightness(1.24)";
    castPortrait(g, actor, 1290);
  } else if (actor.form === "grin") {
    g.filter = "brightness(1.32) contrast(1.1)";
    grinPortrait(g, actor.skin, 238);
  } else if (index >= 0) {
    // Portrait crops, in the original sheet's 400 × 225 quarter coordinates.
    const [cx, cy, w] = [
      [244, 95, 285],
      [206, 88, 340],
      [241, 110, 350],
      [208, 99, 278],
    ][index];
    const sx = art.scares.width / 800,
      sy = art.scares.height / 450;
    const scale = 400 / w;
    g.filter = "brightness(1.32) contrast(1.1)";
    g.drawImage(
      art.scares,
      ((index % 2) * 400 + 1) * sx,
      (index > 1 ? 226 : 1) * sy,
      398 * sx,
      223 * sy,
      -cx * scale,
      -cy * scale,
      400 * scale,
      225 * scale,
    );
    // Fade the lower edge of the short portrait into the dark coat
    // instead of exposing the rectangular crop through the long pane.
    const hem = (225 - cy) * scale;
    const shade = g.createLinearGradient(0, hem - 48, 0, hem);
    shade.addColorStop(0, "#05050500");
    shade.addColorStop(1, "#050505");
    g.filter = "none";
    g.fillStyle = shade;
    g.fillRect(-140, hem - 48, 280, 50);
  } else {
    const crawl = actor.crawl;
    g.filter = "brightness(1.12)";
    g.drawImage(
      art.ghosts,
      406,
      crawl ? 810 : 0,
      428,
      crawl ? 444 : 810,
      -231,
      crawl ? -97 : -102,
      452,
      crawl ? 469 : 855,
    );
  }
  g.restore();
}
function strokeMark(g, points, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x, y);
  g.stroke();
}
// A star break spreads from the impact point. The safety mesh holds.
function fracture(g, f) {
  const rand = (i) => grainAt(f.seed, i);
  g.save();
  paneClip(g);
  g.translate(-35 * f.side, 218);
  const spread = f.reduced ? 1 : Math.min(1, 0.14 + f.age * 10);
  for (let i = 0; i < 13; i++) {
    const a = ((i + rand(i) * 0.72) * Math.PI * 2) / 13;
    const length = (33 + rand(i + 33) * 125) * spread;
    const path = [[0, 0]];
    for (let j = 1; j <= 6; j++) {
      const r = (length * j) / 6;
      const angle = a + (rand(i * 6 + j + 51) - 0.5) * 0.22;
      const x = Math.cos(angle) * r,
        y = Math.sin(angle) * r;
      path.push([x, y]);
      if (j === 3 || j === 5) {
        const b = angle + 0.7;
        strokeMark(
          g,
          [
            [x, y],
            [x + Math.cos(b) * r * 0.52, y + Math.sin(b) * r * 0.52],
          ],
          "#ced8d887",
          1.2,
        );
      }
    }
    strokeMark(g, path, "#000a", 3);
    g.save();
    g.translate(1, 0);
    strokeMark(g, path, "#d5e2e2bb", i % 3 === 0 ? 1.8 : 1.15);
    g.restore();
  }
  g.restore();
}

// Cache an uneven transfer of grime. Gaps between pads and dry creases
// let the viewer see the expression behind the hand.
let palmTexture;
function makePalmPrint() {
  const c = document.createElement("canvas");
  c.width = 140;
  c.height = 166;
  const g = c.getContext("2d");
  g.translate(70, 116);
  g.fillStyle = "#d5c7ad";
  g.fill(
    new Path2D(
      "M-27 -27 Q-13 -39 21 -29 Q31 -28 30 -10 Q28 9 20 20 Q7 35 -10 30 Q-19 25 -28 7 L-40 -5 Q-42 -15 -34 -11 L-24 -5 Z",
    ),
  );
  const tips = [
    [-38, -6, -57, -33, 8],
    [-22, -30, -34, -89, 7],
    [-6, -34, -9, -104, 8],
    [9, -32, 17, -94, 7],
    [25, -25, 42, -69, 6],
  ];
  for (const [x, y, u, v, r] of tips) {
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(u - x, y - v));
    const len = Math.hypot(u - x, v - y);
    for (const [t, w, h] of [
      [0.14, 1, 0.21],
      [0.56, 0.89, 0.164],
      [0.91, 0.87, 0.168],
    ]) {
      g.beginPath();
      g.ellipse(0, -len * t, r * w, len * h, -0.06, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#0009";
  g.fill(new Path2D("M-18 -9 Q-1 -26 21 -6 Q11 12 -7 19 Q3 1 -18 -9"));
  g.strokeStyle = "#000b";
  g.lineWidth = 2;
  g.stroke(
    new Path2D(
      "M-23 -19 Q-10 -18 24 -13 M-25 -9 Q-4 -6 -5 26 M-8 23 Q0 18 19 16",
    ),
  );
  for (let i = 0; i < 1850; i++) {
    const x = grainAt(71, i) * 140 - 70,
      y = grainAt(57, i) * 166 - 116;
    g.fillStyle = i % 5 ? "#000a" : "#000";
    g.fillRect(x, y, 1 + grainAt(29, i) * 2, 1 + grainAt(97, i) * 4);
  }
  return c;
}
function palmMark(g, f, delay = 0) {
  const age = f.age - delay;
  if (age < 0) return;
  palmTexture ??= makePalmPrint();
  g.save();
  paneClip(g);
  const drag = f.type === "print" ? 66 : 25;
  const slip = drag * (f.reduced ? 1 : smooth((age - 0.18) / 0.73));
  g.translate(f.side * (delay ? -8 : 4), delay ? 243 : 218);
  g.scale(delay ? -f.side : f.side, 1);
  g.rotate(delay ? 0.19 : -0.11);
  const alpha = g.globalAlpha;
  for (const [x, y] of [
    [-57, -33],
    [-34, -89],
    [-9, -104],
    [17, -94],
    [42, -69],
  ]) {
    g.fillStyle = "#ab9e8463";
    for (let j = 0; j < 6; j++) {
      const dx = x - 6 + 2 * j;
      g.fillRect(dx, y, 1.6, slip * (0.77 + 0.24 * grainAt(118, j)));
    }
  }
  g.translate(-slip * 0.09, slip);
  g.globalAlpha = alpha * (0.92 - 0.35 * smooth((age - 0.3) / 0.68));
  g.shadowColor = "#190704";
  g.shadowBlur = 5;
  g.drawImage(palmTexture, -70, -116);
  g.restore();
}

function clawMarks(g, f) {
  const progress = f.reduced ? 1 : smooth((f.age - 0.04) / 0.65);
  if (progress <= 0) return;
  g.save();
  g.scale(f.side, 1);
  for (let i = 0; i < 4; i++) {
    const start = -43 + i * 25;
    const y = 310 + Math.abs(i - 1) * 11;
    const end = progress * (132 + grainAt(f.seed, i) * 54);
    const path = [];
    for (let j = 0; j <= 20; j++) {
      const v = (j / 20) * end;
      path.push([
        start +
          v * (i - 1.5) * 0.09 +
          Math.sin(v * 0.035) * 5 +
          grainAt(f.seed, i * 30 + j) * 2,
        y + v,
      ]);
    }
    strokeMark(g, path, "#110a09", 7);
    g.translate(2, 0);
    strokeMark(g, path, "#dbbea4b0", 2);
    g.translate(-2, 0);
    if (progress < 1) {
      const [x, q] = path.at(-1);
      for (let j = 0; j < 4; j++) {
        const spark = (f.age * 7 + i * 0.16 + j * 0.25) % 1;
        const vx = (grainAt(f.seed, i * 4 + j) - 0.5) * 59;
        const dx = x + vx * spark,
          dy = q + 58 * spark * spark;
        strokeMark(
          g,
          [
            [dx, dy],
            [dx + vx * 0.12, dy + 6 * spark],
          ],
          "#fca959",
          1.9,
        );
      }
      g.fillStyle = "#ffd6a1";
      g.fillRect(x - 1, q - 2, 4, 5);
    }
  }
  g.restore();
}
function panelDamage(g, f, side) {
  g.save();
  g.globalAlpha *= f.fade;
  if (f.type === "pound") palmMark(g, f, side === f.side ? 0 : 0.3);
  else if (side === f.side) {
    if (f.type === "ram") fracture(g, f);
    if (f.type === "print") palmMark(g, f);
    if (f.type === "claw") clawMarks(g, f);
  }
  g.restore();
}

// Short-lived cabin lighting, plaster from the ceiling, and hot particles
// from the door guide. Particle trajectories follow the same clock as sound.
function cabinAftershock(g, f) {
  if (f.reduced) return;
  const { age, seed, type, side, dim } = f;
  g.save();
  g.fillStyle = "rgba(2,3,5," + dim + ")";
  g.fillRect(0, 0, 960, 540);
  const arc = type === "short" || type === "roof";
  if (arc || type === "ram") {
    const x = 480 + side * (arc ? 246 : 137);
    const y = arc ? 0 : 77;
    const lamp = g.createRadialGradient(x, y, 0, x, y, 390);
    lamp.addColorStop(0, "rgba(255,126,51," + Math.min(0.55, dim * 1.1) + ")");
    lamp.addColorStop(1, "#a92e0400");
    g.fillStyle = lamp;
    g.fillRect(0, 0, 960, 540);
  }
  const rand = (i) => grainAt(seed, i);
  for (let i = 0; i < (arc ? 80 : 36); i++) {
    const dt = age - 0.33 * rand(i);
    if (dt < 0 || dt > 1.28) continue;
    const hot = arc && i % 3 !== 0;
    const vx = hot
      ? -side * (40 + rand(i + 100) * 427)
      : (rand(i + 100) - 0.5) * 94;
    const vy = hot ? rand(i + 200) * 316 : rand(i + 200) * 100;
    const start = hot ? 480 + side * 246 : 180 + rand(i + 300) * 600;
    const x = start + vx * dt,
      y = vy * dt + (hot ? 721 : 394) * dt * dt;
    const size = rand(i + 400) * 3.6 + 1.4;
    g.globalAlpha = Math.max(0, 1 - dt * (hot ? 1.52 : 0.83));
    if (hot) {
      strokeMark(
        g,
        [
          [x - vx * 0.027, y - (vy + 1442 * dt) * 0.027],
          [x, y],
        ],
        "#ff8e3f",
        size * 0.54,
      );
      g.fillStyle = "#fff5ba";
      g.fillRect(x, y, 3, 4);
    } else {
      g.fillStyle = i % 2 ? "#c9bd9c" : "#6f6251";
      g.fillRect(x, y, size, size * 0.7);
    }
  }
  g.restore();
}

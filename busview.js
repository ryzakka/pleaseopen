// Coordinates in the coach painting, at 960 x 540. The road and people
// sit behind the metalwork until a passenger crosses the first step.
const busWindows = [
  [18, 133, 250, 155],
  [331, 95, 299, 359],
  [695, 133, 248, 155],
];
const busFrame = document.createElement("canvas");
function fitBus() {
  const ratio = cab.clientWidth / cab.clientHeight;
  const w = Math.round(Math.max(414, Math.min(960, ratio * 540)));
  const h = Math.round(Math.max(540, Math.min(805, w / ratio)));
  const portrait = w < 570;
  busFrame.width = w;
  busFrame.height = h;
  present = makeDisplay(el("view"), busFrame, (w / h) * 0.9, true, Math.round(h * 2 / 3));
  layout = { tall: portrait, aspect: 1, width: w, height: h };
  cab.classList.toggle("portrait", portrait);
  cab.style.setProperty("--u", Math.max(0.82, cab.clientHeight / h) + "px");
  cab.style.setProperty(
    "--meter",
    Math.min(1.5, Math.max(0.9, cab.clientWidth / 940)) + "px",
  );
  cab.style.setProperty(
    "--hud",
    Math.min(1.32, Math.max(1, cab.clientHeight / 750)) + "px",
  );
  el("boarding").hidden = true;
}
function busButton(canvas) {
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, 192, 192);
  for (const [r, colors] of [
    [96, ["#d4bc89", "#43372a", "#91826b", "#181715"]],
    [89, ["#1d1c16", "#040304"]],
    [80, ["#90411b", "#260805", "#110404"]],
    [74, ["#fa9e56", "#b53b19", "#87200b", "#4b1007", "#bc4e1c"]],
  ]) {
    const grad = g.createLinearGradient(88, 96 - r, 107, 96 + r);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(96, 96, r, 0, 2 * Math.PI);
    g.fill();
  }
  g.fillStyle = "#ffe9b9";
  g.shadowColor = "#260705";
  g.shadowBlur = 6;
  g.fill(
    new Path2D("M53 60L88 96L53 132ZM139 60L104 96L139 132ZM92 59H100V133H92Z"),
  );
  g.shadowBlur = 0;
  for (let i = 0; i < 3500; i++) {
    g.fillStyle = i % 2 ? "#0002" : "#ffc9831f";
    g.fillRect(grainAt(i, 5) * 192, grainAt(i, 2) * 192, 1 + (i % 3), 1);
  }
}

function busStreet(level, x) {
  const w = art.city.width / 3;
  const h = art.city.height / 3;
  const n = level.hall;
  ctx.drawImage(
    art.city,
    (n % 3) * w + 3,
    Math.floor(n / 3) * h + 3,
    w - 6,
    h - 6,
    x - 192,
    70,
    384,
    395,
  );
}
function busRoad(moving, u, time) {
  const distance = 2160;
  const next = stops[index + 1];
  const f = reduced ? (u >= 0.53 ? 1 : 0) : smooth(u);
  const speed = moving ? 4 * u * (1 - u) : 0;
  const shift = distance * f;
  const row = art.road.height / 4;
  // Cross a block seam behind a foreground post, then align the incoming
  // block with its parked position. No camera reset when the bus stops.
  const remaining = distance - shift;
  // Street frontage, passing tram posts and wet glass have independent speeds.
  if (shift < 1540)
    ctx.drawImage(
      art.road,
      4,
      stop.road * row + 3,
      art.road.width - 8,
      row - 6,
      -shift,
      70,
      1540,
      395,
    );
  if (moving && remaining < 1580) {
    ctx.drawImage(
      art.road,
      624,
      next.road * row + 3,
      art.road.width - 628,
      row - 6,
      remaining - 622,
      70,
      623,
      395,
    );
    ctx.drawImage(
      art.road,
      4,
      next.road * row + 3,
      art.road.width - 8,
      row - 6,
      remaining,
      70,
      1540,
      395,
    );
  }
  if (shift < 680) busStreet(stop, 480 - shift);
  if (distance - shift < 680) busStreet(next, 480 + distance - shift);
  ctx.fillStyle = "#05071438";
  ctx.fillRect(0, 0, 960, 540);
  if (moving && !reduced) {
    for (let x = 1010 - shift * 1.5; x <= 960; x += 1080) {
      if (x < -54) continue;
      const pole = ctx.createLinearGradient(x, 0, x + 37, 0);
      pole.addColorStop(0, "#090908");
      pole.addColorStop(0.25, "#4d4438");
      pole.addColorStop(1, "#050509");
      ctx.fillStyle = pole;
      ctx.fillRect(x, 40, 38, 435);
      ctx.fillStyle = "#c4923b66";
      for (let k = 0; k < 4; k++) ctx.fillRect(x, 280 + k * 18, 38, 7);
    }
  }
  if (stop.odd || (moving && stop.ride === "tunnel")) {
    ctx.fillStyle =
      "rgba(1,2,6," + (stop.odd ? 0.46 * (1 - f) : 0.46 * f) + ")";
    ctx.fillRect(0, 0, 960, 540);
  }
  if (reduced) return;
  ctx.strokeStyle = "#a5bbd037";
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let i = 0; i < 187; i++) {
    const y = (i * 119 + time * (360 + (i % 6) * 49)) % 486;
    const x = (((i * 331 - shift * 1.21 - y * 0.06) % 1024) + 1024) % 1024;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 1 - 16 * speed, y + 9 + (i % 10));
  }
  ctx.stroke();
}

function busStraps(sway, width) {
  for (const x of [87, 188, 272, 688, 772, 873]) {
    ctx.save();
    const compact = width < 490;
    const anchor = compact ? x + (x < 480 ? 46 : -46) : x;
    ctx.translate(anchor, compact ? -9 : 29);
    ctx.rotate(sway * (1 + 0.16 * Math.sin(x)));
    ctx.fillStyle = "#151312";
    ctx.fillRect(-8, -6, 16, 104);
    ctx.fillStyle = "#847259";
    ctx.fillRect(-6, -6, 11, 101);
    ctx.fillStyle = "#372f24";
    ctx.fillRect(-4, 0, 4, 93);
    ctx.fillStyle = "#9a917e";
    ctx.fillRect(-9, 84, 18, 7);
    ctx.beginPath();
    ctx.arc(0, 117, 21, 0, Math.PI * 2);
    ctx.strokeStyle = "#141211";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = "#b6aa8e";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }
}

function busSign(level, moving) {
  const target = moving ? stops[index + 1] : level;
  const glitch = level.odd && !moving;
  const number = glitch ? level.odd.shown : digits(index + (moving ? 2 : 1));
  const label = target.odd ? (moving ? "----" : "KISARAGI") : target.name;
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.font = "bold 22px Mono, monospace";
  ctx.fillStyle = "#ffa448";
  ctx.shadowColor = "#fb5415";
  ctx.shadowBlur = 6;
  ctx.fillText(number || "--", 356, 56);
  ctx.textAlign = "center";
  ctx.fillText((moving ? "› " : "") + label, 507, 56, 198);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#09060186";
  for (let y = 39; y < 73; y += 3) ctx.fillRect(348, y, 264, 0.76);
  ctx.restore();
}

// Each side is two linked leaves: both hinge around the projecting
// center joint. The two edges stay vertical and the glass remains clear.
function busDoors(closed, time) {
  for (const side of [-1, 1]) {
    const q =
      stop.odd && state === "visit" && time >= opening
        ? ratchetPosition(stop.odd, time, reduced, side)
        : closed;
    const gap = (1 - q) * 139;
    const span = (150 - gap) / 2;
    const depth = Math.sqrt(Math.max(0, 75 * 75 - span * span)) / 75;
    ctx.save();
    ctx.translate(480 + side * 150, 95);
    ctx.scale(-side, 1);
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.translate(i * span, 0);
      const low = i ? -1 : 1;
      ctx.transform(
        span / 75,
        low * depth * 0.22,
        0,
        1 - depth * 0.044,
        0,
        i ? depth * 16.5 : 0,
      );
      const glass = ctx.createLinearGradient(0, 0, 75, 240);
      glass.addColorStop(0, "#79868556");
      glass.addColorStop(0.5, "#10191f5c");
      glass.addColorStop(0.52, "#b3b8b525");
      glass.addColorStop(1, "#14202550");
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, 75, 360);
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, 8, 360);
      ctx.fillRect(67, 0, 8, 360);
      for (const [y, h] of [
        [0, 17],
        [222, 18],
        [316, 44],
      ]) {
        ctx.fillStyle = "#17191a";
        ctx.fillRect(0, y, 75, h);
        ctx.drawImage(art.coach, 504, 433, 47, 216, 3, y + 2, 69, h - 4);
        ctx.fillStyle = "#1a1614a6";
        ctx.fillRect(2, y, 71, h);
        ctx.fillStyle = "#8e8a78";
        ctx.fillRect(2, y, 71, 1);
      }
      ctx.fillStyle = "#646256";
      ctx.fillRect(2, 0, 2, 360);
      ctx.fillRect(68, 0, 2, 360);
      ctx.fillStyle = "#a38f6640";
      ctx.fillRect(6, 0, 1, 360);
      ctx.fillStyle = low > 0 ? "#03010725" : "#cbcfc10d";
      ctx.fillRect(0, 0, 75, 360);
      ctx.restore();
    }
    ctx.fillStyle = "#11100e";
    ctx.fillRect(2 * span - 3, 0, 4, 360);
    ctx.restore();
  }
}

function busUmbrella(x, feet, h, lift, side) {
  ctx.save();
  ctx.translate(x + side * h * 0.044, feet - h * (0.89 + 0.218 * lift));
  ctx.scale(h / 200, h / 200);
  ctx.rotate(side * 0.11 * lift);
  ctx.strokeStyle = "#827770";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(0, 52 + lift * 42);
  ctx.stroke();
  for (let i = -3; i < 3; i++) {
    const left = i * 26;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.quadraticCurveTo(left * 0.88, -32, left, 0);
    ctx.quadraticCurveTo(left + 13, -6, left + 26, 0);
    ctx.quadraticCurveTo((left + 26) * 0.88, -32, 0, -36);
    ctx.fillStyle = [
      "#140e15",
      "#24171e",
      "#3a2327",
      "#512e30",
      "#372024",
      "#1a101a",
    ][i + 3];
    ctx.fill();
    ctx.strokeStyle = "#827473";
    ctx.lineWidth = 0.68;
    ctx.stroke();
  }
  ctx.restore();
}

function busPerson(a, time) {
  if (time < a.start || (time > a.at && !blocked(a))) return;
  const age = Math.min(time, a.at);
  const m = busWalk(a, age);
  const seated = a.seat && age < a.seat.launch;
  const side = a.approach === "side" || a.approach === "shop";
  const far = a.approach === "crosswalk" || a.approach === "alley";
  const path = a.seat
    ? clamp((age - a.seat.launch) / (a.at - a.seat.launch))
    : m.u;
  const depth = path / (1 + (1 - path) * (far ? 3.7 : 1.15));
  const h = (far ? 52 : 137) + (338 - (far ? 52 : 137)) * depth;
  const offset =
    a.benchX ??
    (side
      ? a.approach === "shop"
        ? -96
        : 218 * a.lane
      : a.seat
        ? -16
        : far
          ? a.lane * 11
          : a.lane * 52);
  const feet = (far ? 300 : 374) + (far ? 156 : 82) * depth;
  const x =
    480 +
    offset * (1 - smooth(path / 0.94)) +
    (seated ? 0 : 3 * Math.sin(m.phase * 1.57));
  let frame = castFrame(a, m.phase, m.ghost);
  if (seated) frame = seatedFrame(2, seatedPose(a, age));
  else if (m.running && !m.ghost) frame = escapeFrame(a, m.phase);
  const size = seated ? frame[4] * 0.39 : h;
  ctx.save();
  ctx.globalAlpha = smooth((age - a.start) / 0.45);
  sprite(frame, x, feet, size, 0.62 + 0.38 * path);
  if (a.umbrella) {
    ctx.globalAlpha *= 1 - smooth((path - 0.8) / 0.18);
    busUmbrella(x, feet, h, smooth((age - a.liftAt + 0.44) / 0.43), a.lane);
  }
  ctx.restore();
}

function busBoarding(a, time) {
  const age = time - a.at;
  if (a.kind !== "H" || age < 0 || age > 1.08 || blocked(a)) return;
  const u = age / 1.08;
  const phase = busWalk(a, a.at).phase + age * 5.6;
  const step = Math.abs(Math.sin(u * Math.PI * 2));
  const x = 480 + a.lane * (smooth((u - 0.13) / 0.87) * 710);
  const h = 338 + 326 * u;
  sprite(castFrame(a, phase), x, 456 + 190 * u - 15 * step, h, 0.92 - 0.55 * u);
}

function busAnomaly(time) {
  const event = stop.odd;
  const s = event.scenes.find((s) => time >= s.start && time < s.end);
  const age = s && time - s.start;
  ctx.save();
  ctx.translate(480, 95);
  ctx.scale(0.68, 0.66);
  ctx.translate(-480, 0);
  if (s?.kind === "signals") {
    for (let i = 0; i < 4; i++) {
      if (age > 0.37 + i * 0.4) continue;
      const x = 480 + s.side * (i % 2 ? 1 : -1) * (44 + 44 * i);
      oddGlow(x, 148, 98, "#ffc8759b");
      oddGlow(x, 420, 66, "#efa35346");
    }
  } else if (s?.kind === "queue") {
    for (const i of [0, 2, 1]) {
      const front = age > 1.13;
      const actor = commuter([0, 6, 2][i]);
      const h = i === 1 ? 212 : 163;
      ctx.globalAlpha = smooth(age / 0.29) * smooth((s.end - time) / 0.33);
      sprite(
        castFrame(actor, 0, front, !front),
        480 + (i - 1) * 91,
        434,
        h,
        front ? 0.89 : 0.56,
      );
    }
  } else if (s?.kind === "knock") {
    palmTexture ??= makePalmPrint();
    for (let i = 0; i < 3; i++) {
      if (age < i * 0.5) continue;
      ctx.globalAlpha = 0.86 * smooth((s.end - time) / 0.46);
      ctx.drawImage(
        palmTexture,
        418 + (i - 1) * s.side * 129,
        75 + 45 * i,
        124,
        166,
      );
    }
  } else if (s) oddScene(event, s, age);
  if (time >= event.run) oddAttack(event, time);
  ctx.restore();
}

function busPassengers(time) {
  const exit = state === "exit" ? lobbyTime(time) : -1;
  for (let i = 0; i < Math.min(4, passengers.length); i++) {
    if (
      i * 0.54 <= exit ||
      (state !== "exit" &&
        time - passengers[i].at < 0.9 &&
        stop.actors.includes(passengers[i]))
    )
      continue;
    const x = [88, 854, 189, 764][i];
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(i % 2 ? -1 : 1, 1);
    ctx.beginPath();
    ctx.rect(-62, 144, 124, 220);
    ctx.clip();
    // Upper bodies disappear behind the high, near-side seat backs.
    sprite(castFrame(passengers[i], 0, false, true), 0, 493, 294, 0.52);
    ctx.drawImage(art.coach, 42, 544, 209, 161, -63, 308, 126, 104);
    ctx.restore();
  }
}

function renderBus() {
  const moving = state === "travel";
  const u = moving ? clamp(t / travel) : 0;
  const sway = reduced
    ? 0
    : moving
      ? 0.24 * Math.sin(u * Math.PI * 2) * Math.exp(-u * 0.54) +
        0.025 * Math.sin(t * 7)
      : 0.069 * Math.exp(-t * 2) * Math.cos(t * 5);
  const elapsed = moving ? shut + closing + t : t;
  ctx.fillStyle = "#060509";
  ctx.fillRect(0, 0, 960, 540);
  ctx.drawImage(art.coach, 0, 0, 960, 540);
  ctx.fillStyle = "#0c091143";
  ctx.fillRect(0, 0, 960, 540);
  ctx.save();
  ctx.beginPath();
  for (const box of busWindows) ctx.rect(...box);
  ctx.clip();
  busRoad(moving, u, elapsed);
  if (moving) {
    const show = smooth((u - 0.22) / 0.17) * smooth((0.82 - u) / 0.16);
    if (stop.ride === "runner") {
      ctx.globalAlpha = show;
      const actor = commuter(3);
      sprite(
        u > 0.59 ? castFrame(actor, t * 8, true) : escapeFrame(actor, t * 8),
        480 + stop.side * (reduced ? 20 : 142 * (u - 0.45)),
        462,
        315,
        0.63,
      );
    } else if (stop.ride === "mirror" || stop.ride === "tunnel") {
      ctx.fillStyle = "rgba(3,3,7," + show * 0.85 + ")";
      ctx.fillRect(0, 0, 960, 540);
      ctx.globalAlpha = show * 0.62;
      sprite(castFrame(commuter(0), 0, true), 480, 613, 454, 0.62);
    }
    ctx.globalAlpha = 1;
  } else if (stop.odd) busAnomaly(t);
  else if (state === "exit") {
    for (let i = 0; i < passengers.length; i++) {
      const age = lobbyTime(t) - i * 0.54;
      if (age < 0 || age > 3.4) continue;
      const p = age / 3.4;
      const h = 338 / (1 + p * 3.2);
      ctx.globalAlpha = smooth((1 - p) * 4);
      sprite(
        castFrame(passengers[i], age * 5.7, false, true),
        480 + (i % 2 ? -1 : 1) * smooth(p) * 66,
        300 + 0.46 * h,
        h,
        0.81 - 0.32 * p,
      );
    }
    ctx.globalAlpha = 1;
  } else {
    for (let i = stop.actors.length - 1; i >= 0; i--)
      busPerson(stop.actors[i], t);
  }
  const closed = moving
    ? 1
    : isFinite(shut)
      ? smooth((t - shut) / closing)
      : 1 - smooth(t / opening);
  busDoors(closed, elapsed);
  for (let i = 0; i < 300; i++) {
    const x = grainAt(208, i) * 960,
      y =
        90 +
        ((grainAt(312, i) * 370 + (reduced ? 0 : elapsed * (1 + (i % 8)))) %
          370);
    if (x > 323 && x < 637 && Math.abs(x - 480) < 139 * (1 - closed)) continue;
    ctx.fillStyle = "#00030a56";
    ctx.fillRect(x, y, 1.7, 3);
    ctx.fillStyle = "#cbe9ff4f";
    ctx.fillRect(x, y + 2, 1, 1);
  }
  ctx.restore();
  if (stop.grip && t >= shut && !moving) {
    ctx.save();
    ctx.translate(480 + stop.side * 139 * (1 - closed), 0);
    ctx.scale(-stop.side, 1);
    reachFromRoom(ctx, 0, (t - shut) * 1.66);
    ctx.restore();
  }
  busPassengers(elapsed);
  busStraps(sway, layout.width);
  busSign(stop, moving);
  if (moving && !reduced) {
    ctx.save();
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.34;
    oddGlow(1210 - ((u * 3) % 1) * 1480, 260, 385, "#ffc176b8");
    ctx.restore();
  }
  for (const a of stop.actors) busBoarding(a, elapsed);
  const g = busFrame.getContext("2d");
  const { width: w, height: h } = busFrame;
  const top = (h - 540) * 0.37;
  const x = (w - 960) / 2;
  g.fillStyle = "#0d0908";
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(sway * 0.037);
  const zoom = 1.014 + Math.abs(sway) * 0.06;
  g.scale(zoom, zoom);
  g.translate(
    -w / 2,
    -h / 2 + (moving && !reduced ? 1.7 * Math.sin(t * 17) + sway * 22 : 0),
  );
  if (top > 0) {
    g.drawImage(art.coach, 560, 0, 543, 47, 0, 0, w, top + 1);
    g.drawImage(art.coach, 503, 892, 640, 48, 0, top + 539, w, h - 538 - top);
    g.fillStyle = "#08080993";
    g.fillRect(0, 0, w, top);
    g.fillRect(0, top + 540, w, h - top - 540);
  }
  g.drawImage(scene, x, top);
  if (w < 558) {
    // Narrow seats and windows at the edges of the portrait field of view.
    for (const side of [-1, 1]) {
      g.save();
      if (side === 1) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      const edge = w / 2 - 198;
      g.drawImage(
        scene,
        side < 0 ? 100 : 690,
        125,
        163,
        373,
        0,
        top + 125,
        edge + 24,
        373,
      );
      g.restore();
    }
  }
  g.restore();
}

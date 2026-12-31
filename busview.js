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
  // Give the shrine its actual aspect ratio. Extra space belongs to
  // the side walls, never to the width of the figures or dial.
  const shrine = chapter === shrineId;
  const w = shrine ? Math.round(Math.max(360,Math.min(1620,ratio*540))) :
    Math.round(Math.max(414, Math.min(960, ratio * 540)));
  const h = shrine ? Math.round(w / ratio) : Math.round(Math.max(540, Math.min(805, w / ratio)));
  const portrait = shrine ? ratio < 1.07 : chapter === shopId ? ratio < 1.03 : w < 570;
  if (chapter === shopId) {
    const area = Math.min(cab.clientWidth,cab.clientHeight*16/9);
    const width = Math.max(.565,Math.min(.75,.99*h/w));
    const right = (1+width)/4;
    const prop = (name,value) => cab.style.setProperty("--shop-"+name,value);
    prop("x", "calc(50% + "+(area*(portrait?-.12:right))+"px)");
    prop("right", "calc(50% + "+(area*(portrait?.12:right))+"px)");
    prop("y", portrait?"88.9%":"48.1%");
    prop("down", portrait?"88.9%":"64.1%");
    prop("key", Math.max(40,portrait?Math.min(area*.21,cab.clientHeight*.116):
      Math.min(cab.clientHeight*.144,area*.11))+"px");
  }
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
function busRoad(stop, moving, u, time) {
  const distance = 2160;
  const next = moving && stops[index + 1];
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
  if (shift < 820 && !stop.odd && !stop.terminal) {
    nightAir.draw(ctx,stop.scenery,time,288-shift,70,384,395);
    busQueue(stop, -shift, moving ? shut + closing : time);
  }
  if (moving && remaining < 820) busQueue(next, remaining, 0);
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

// The leather loops pivot on the steel rails above the side windows.
function busStraps(g, sway, w, top) {
  const edge = (w - 300) / 2;
  const narrow = w < 558;
  const mounts = narrow ? [edge * 0.48] : [100, 201].filter(x => x < edge - 19);
  for (const side of [-1, 1]) {
    for (const x of mounts) {
      const scale = narrow ? 0.77 : x > 150 ? 0.94 : 1;
      g.save();
      g.translate(w / 2 + side * (150 + x), top + (narrow ? 29 : 95));
      g.rotate(sway * (0.79 + 0.15 * Math.sin(x + side)));
      g.scale(scale * side, scale);
      g.filter = "brightness(0.69) saturate(0.57)";
      g.drawImage(art.straps, 37, 0, 203, 512, -20, -6, 40, 101);
      g.restore();
    }
  }
}

function busReach(closed) {
  const u = clamp((t - shut) / closing);
  const reach = smooth(u / 0.52) * (1 - smooth((u - 0.59) / 0.36));
  if (!reach) return;
  ctx.save();
  ctx.translate(480 + stop.side * 139 * (1 - closed), 261);
  ctx.scale(-stop.side, 1);
  ctx.beginPath();
  ctx.rect(-10, -123, 160, 212);
  ctx.clip();
  ctx.translate(-59 + 108 * reach, -22 * reach);
  ctx.rotate(1.05 + 0.23 * reach);
  ctx.filter = "brightness(0.73)";
  ctx.drawImage(art.straps, 270, 0, 200, 512, -37, -86, 75, 192);
  ctx.restore();
}

function busSign(level, moving) {
  const target = moving ? stops[index + 1] : level;
  const glitch = level.odd && !moving;
  const number = glitch ? level.odd.shown : digits(target.number);
  const label = target.odd ? (moving ? "----" : "KISARAGI") : target.name;
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.font = "bold 22px Mono, monospace";
  ctx.fillStyle = "#ffa448";
  ctx.shadowColor = "#fb5415";
  ctx.shadowBlur = 6;
  ctx.fillText(number || "--", 354, 56, 56);
  ctx.textAlign = "center";
  ctx.fillText((moving ? "› " : "") + label, 507, 56, 198);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#09060186";
  for (let y = 39; y < 73; y += 3) ctx.fillRect(348, y, 264, 0.76);
  ctx.restore();
}

// Each side is two linked leaves: both hinge around the projecting
// center joint. The two edges stay vertical and the glass remains clear.
function busDoors(stop, closed, time) {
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
      if (side < 0 && !i) makerPlate(ctx, 38, 338, 43, "brass");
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

function busUmbrella(x, feet, h, lift, side, light) {
  const tint = (r, g, b) => `rgb(${r * light},${g * light},${b * light})`;
  ctx.save();
  ctx.translate(x + side * h * 0.044, feet - h * (0.89 + 0.218 * lift));
  ctx.scale(h / 200, h / 200);
  ctx.rotate(side * 0.11 * lift);
  ctx.strokeStyle = tint(130, 119, 112);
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
    ctx.fillStyle = tint(...[
      [20, 14, 21], [36, 23, 30], [58, 35, 39],
      [81, 46, 48], [55, 32, 36], [26, 16, 26],
    ][i + 3]);
    ctx.fill();
    ctx.strokeStyle = tint(130, 116, 115);
    ctx.lineWidth = 0.68;
    ctx.stroke();
  }
  ctx.restore();
}

// Trimmed to the soles. Each commuter has an idle stance, forward stride,
// sprint, rear stride, apparition and seated pose followed by three rise poses.
// prettier-ignore
const riderRects = [
  [[45,8,123,347],[220,9,120,348],[380,16,140,341],[565,8,121,349],[739,10,136,347],[926,56,107,300],[31,96,151,292],[198,59,155,328],[375,14,152,374]],
  [[43,369,127,349],[212,371,131,350],[369,378,158,341],[559,370,135,352],[742,370,142,351],[917,424,124,297],[557,104,158,283],[727,68,162,319],[906,14,175,374]],
  [[47,731,119,351],[214,734,126,349],[372,741,154,340],[556,734,131,349],[744,738,133,345],[919,786,121,297],[23,475,165,293],[193,436,162,333],[374,391,158,379]],
  [[46,1094,123,348],[214,1097,127,347],[376,1104,146,340],[559,1094,131,351],[743,1097,138,347],[918,1149,119,294],[561,482,150,288],[728,438,157,332],[908,400,160,371]],
  [[54,7,116,349],[218,8,120,349],[379,19,149,334],[563,12,121,344],[731,13,162,343],[924,75,120,281],[24,847,162,292],[195,810,158,329],[371,779,158,360]],
  [[52,370,121,347],[216,370,135,348],[376,387,146,324],[564,372,123,342],[731,371,161,347],[924,439,119,279],[556,860,165,280],[732,817,161,323],[914,780,158,361]],
  [[52,729,120,350],[220,729,132,352],[378,739,149,339],[557,730,134,350],[735,730,152,350],[925,801,117,279],[32,1216,150,231],[197,1175,158,272],[373,1146,155,301]],
  [[52,1087,114,355],[215,1092,127,350],[373,1105,161,334],[562,1096,125,346],[725,1090,175,352],[921,1161,126,281],[558,1220,157,227],[725,1189,171,258],[910,1146,160,301]],
];

// Two sets of three attack frames per row, in the same order as rising.
// prettier-ignore
const pursuitRects = [
  [[35,14,140,349],[210,20,142,344],[375,19,151,346],[559,14,142,348],[736,19,147,343],[904,33,161,331]],
  [[34,373,136,347],[206,378,141,344],[360,389,163,332],[557,376,143,345],[733,379,152,343],[904,388,157,335]],
  [[35,733,143,350],[200,738,150,346],[365,747,165,336],[563,733,139,349],[740,739,139,345],[911,748,151,338]],
  [[34,1092,139,352],[199,1097,149,348],[367,1100,150,344],[565,1090,136,354],[733,1092,155,353],[906,1101,164,343]],
];

function riderPose(role, pose, flip = false) {
  if (pose >= 9) {
    const rect = pursuitRects[role >> 1][(role % 2) * 3 + pose - 9];
    return [art.pursuit, ...rect, flip];
  }
  const img = pose >= 6 ? art.rising : role < 4 ? art.ridersA : art.ridersB;
  return [img, ...riderRects[role][pose], flip];
}

// Eye centres in the idle, walking and running poses of each actual rider.
// The clothes, stride, hairline and cap remain unchanged during a reveal.
const nightEyes = [
  [[108,36],[277,37],[457,46]],
  [[107,398],[275,401],[453,416]],
  [[107,758],[276,761],[458,778]],
  [[110,1120],[277,1122],[458,1134]],
  [[112,32],[283,34],[457,51]],
  [[111,398],[282,398],[458,416]],
  [[111,757],[282,757],[458,772]],
  [[109,1120],[281,1123],[457,1141]],
];

function faceTile(role, col) {
  const sheet = role < 4 ? art.nightA : art.nightB;
  const w = sheet.width / 4;
  return [sheet, col * w + 2, (role % 4) * w + 2, w - 4, w - 4];
}

// Cache only the poses actually encountered, bounded by 8 x 4 x 3.
const nightPoses = new Map();
function nightFrame(role, col, pose, flip) {
  const key = role * 12 + col * 3 + pose;
  if (!nightPoses.has(key)) {
    const [img, x, y, w, h] = riderPose(role, pose);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.drawImage(img, x, y, w, h, 0, 0, w, h);
    const [ex, ey] = nightEyes[role][pose];
    g.translate(ex - x, ey - y);
    g.globalCompositeOperation = "source-atop";
    g.beginPath();
    g.ellipse(0, 6, 19, 20, 0, 0, 2 * Math.PI);
    g.clip();
    g.filter = col === 2 ? "brightness(1.52)" : "brightness(1.27) contrast(1.3)";
    g.drawImage(...faceTile(role, col), -22, -14, 44, 42);
    g.filter = "none";
    // Details that survive downsampling onto the low-resolution console grid.
    if (col === 0 || col === 3) {
      g.fillStyle = "#fcf4dd";
      for (const side of [-1, 1]) {
        g.beginPath();
        g.ellipse(side * 7.7, 0, 1.9, 1.35, 0, 0, 2 * Math.PI);
        g.fill();
      }
    }
    if (col === 0) {
      g.strokeStyle = "#250808";
      g.lineWidth = 2.5;
      g.stroke(new Path2D("M-14 9Q0 24 14 9"));
    }
    if (col === 1) {
      g.fillStyle = "#120c12cf";
      g.fill(new Path2D("M-12 0L-7 1L-9 21ZM6 1L11 0L8 20Z"));
    }
    nightPoses.set(key, c);
  }
  const tile = nightPoses.get(key);
  return [tile, 0, 0, tile.width, tile.height, flip];
}

function riderFrame(a, phase, ghost = false, rear = false, run = false) {
  const beat = Math.floor(phase) & 3;
  if (rear) return riderPose(a.role, 3, beat >= 2);
  if (ghost) {
    const col = nightFaces.indexOf(a.face);
    if (col >= 0) return nightFrame(a.role, col, (beat % 2) + Number(run), beat >= 2);
    const pose = run ? [9, 10, 11, 10][beat] : [4, 9, 10, 9][beat];
    return riderPose(a.role, pose, a.lane < 0);
  }
  return riderPose(a.role, (beat % 2) + Number(run), beat >= 2);
}

function riderPortrait(g, a, size) {
  const col = nightFaces.indexOf(a.face);
  if (col >= 0) {
    const w = size * 0.223;
    g.drawImage(...faceTile(a.role, col), -w / 2, -0.34 * w, w, w);
    return;
  }
  const [img, sx, sy, w, h, flip] = riderFrame(a, 0, true);
  // Anchor the close-up at the tilted face, including the reversed approach.
  const eyes = [[776,28],[782,389],[778,757],[777,1113],
                [780,36],[778,392],[778,754],[779,1117]][a.role];
  g.save();
  if (flip) g.scale(-1, 1);
  g.scale(size / h, size / h);
  g.drawImage(img, sx, sy, w, h, sx - eyes[0], sy - eyes[1], w, h);
  g.restore();
}

// Draw both the approaching stop and the people still outside as the bus
// departs in street coordinates. A boarded rider never occupies a cabin seat.
function busQueue(level, shift, age) {
  const layers=Perspective.layers();
  ctx.save();
  ctx.translate(shift, 0);
  for (let i = level.actors.length - 1; i >= 0; i--) {
    const a = level.actors[i];
    if (age >= a.at && !blocked(a)) continue;
    const time=Math.min(age,a.at);
    if (a.leap) {
      layers.add(leapFloor(a.leap,time,level.hall),()=>drawLeaper(ctx,a.leap,time,null,null,level.hall));
      continue;
    }
    const m=busWalk(a,time);
    if (m.hidden && !reduced) continue;
    const projected=Perspective.transit(6,a,level.hall,m.u);
    layers.add(projected.feet,()=>busPerson(a,time,m,projected));
  }
  layers.draw();
  ctx.restore();
}

// Some mobile browsers ignore Canvas 2D filters. Shade the cutout before
// drawing its reflection so neither clothing nor faces leak through early.
let riderMask;
function shadeRider([img, x, y, w, h, flip], exposure) {
  if (!riderMask) {
    const buffer = document.createElement("canvas");
    buffer.width = 192;
    buffer.height = 384;
    riderMask = buffer.getContext("2d");
  }
  riderMask.clearRect(0, 0, w, h);
  riderMask.drawImage(img, x, y, w, h, 0, 0, w, h);
  riderMask.save();
  riderMask.globalCompositeOperation = "source-atop";
  riderMask.fillStyle = "rgba(0,0,0," + (1 - exposure) + ")";
  riderMask.fillRect(0, 0, w, h);
  riderMask.restore();
  return [riderMask.canvas, 0, 0, w, h, flip];
}

function busPerson(a, age, m, projected) {
  const feet=projected.feet;
  const h=projected.height*chapters[6].height[a.role];
  const stride = Math.sin(m.phase * Math.PI / 2);
  // Step out from the passenger's shoulder before the last safe press.
  const spread = smooth((m.u - 0.23) / 0.32) * (1 - smooth((m.u - 0.7) / 0.3));
  let flank = a.flank * 74;
  if (a.trick === "swerve" && !reduced)
    flank = a.lane * 94 * (2 * smooth((m.u - 0.38) / 0.2) - 1);
  const x = 480 + a.offset * (1 - smooth(m.u / 0.85)) * (1 - spread)
    + spread * flank + stride * h * 0.013;
  let frame = riderFrame(a, m.phase, m.ghost, false, m.running);
  let size = h;
  const lift=m.waiting ? 0 : h*(m.running ? .025 : .009)*stride*stride;
  if (a.seat && m.waiting) {
    const rise = clamp((age - a.seat.rise) / (a.start - a.seat.rise));
    const pose = rise < 0.1 ? 5 : rise < 0.46 ? 6 : rise < 0.7 ? 7 : rise < 0.93 ? 8 : 0;
    frame = riderPose(a.role, pose);
    // The head dips before weight transfers from the bench onto both feet.
    size = h * (0.72 - 0.065 * smooth(rise / 0.32) + 0.345 * smooth((rise - 0.32) / 0.64));
  }
  ctx.save();
  // Wet pavement catches a little light behind the silhouette. The figure
  // itself stays opaque black until it walks out of the shelter.
  ctx.globalAlpha = 1 - m.light;
  oddGlow(x, feet - size * 0.6, h * 0.66, "#b1b1ae36");
  ctx.globalAlpha = 1;
  const exposure = m.light * (0.76 + 0.28 * m.u) * (m.hidden ? 0.32 : 1);
  sprite(frame,x,feet,size,exposure,ctx,null,lift);
  if (a.umbrella) {
    ctx.globalAlpha = 1 - smooth((m.u - 0.8) / 0.18);
    busUmbrella(x, feet, h, smooth((age - a.liftAt + 0.44) / 0.43), a.lane, m.light);
  }
  ctx.restore();
}

function busBoarding(a, time, g) {
  const age = time - a.at;
  if (a.kind !== "H" || age < 0 || age > 1.08 || blocked(a)) return;
  const u = age / 1.08;
  const phase = busWalk(a, a.at).phase + age * 5.6;
  const step = Math.abs(Math.sin(u * Math.PI * 2));
  const x = 480 + a.lane * (smooth((u - 0.13) / 0.87) * 710);
  const h = (338 + 326 * u) * chapters[6].height[a.role];
  sprite(riderFrame(a, phase), x, 456 + 190 * u - 15 * step, h, 0.92 - 0.55 * u, g);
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
      const actor = { ...commuter([0, 6, 2][i]), face: nightFaces[i] };
      const h = i === 1 ? 212 : 163;
      ctx.globalAlpha = smooth(age / 0.29) * smooth((s.end - time) / 0.33);
      sprite(
        riderFrame(actor, 0, front, !front),
        480 + (i - 1) * 91,
        (Perspective.atHeight(h*.66,Perspective.bus).feet-95)/.66,
        h,
        front ? 0.89 : 0,
      );
    }
  } else if (s?.kind === "knock") {
    // Fingers briefly press against the wet glass, leaving a receding smear.
    for (let i = 0; i < 3; i++) {
      if (age < i * 0.5) continue;
      const contact = age - i * 0.5;
      ctx.save();
      ctx.translate(480 + (i - 1) * s.side * 129, 86 + 45 * i + contact * 18);
      ctx.rotate((i - 1) * 0.28);
      ctx.globalAlpha = 0.85 * smooth((s.end - time) / 0.46);
      ctx.filter = "brightness(0.82) blur(" + (contact * 2.6) + "px)";
      ctx.drawImage(art.straps, 270, 0, 200, 512, -61, 0, 122, 312);
      ctx.restore();
    }
  } else if (s) oddScene(event, s, age);
  if (time >= event.release) oddAttack(event, time);
  ctx.restore();
}

function renderBus(stop, t, practiceClosed) {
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
  busRoad(stop, moving, u, elapsed);
  if (moving) {
    const show = smooth((u - 0.22) / 0.17) * smooth((0.82 - u) / 0.16);
    if (stop.ride === "runner") {
      ctx.globalAlpha = show;
      const actor = { ...commuter(3), face: stop.rideFace };
      sprite(
        riderFrame(actor, t * 8, u > 0.59, false, true),
        480 + stop.side * (reduced ? 20 : 142 * (u - 0.45)),
        462,
        315,
        0.63,
      );
    } else if (stop.ride === "mirror" || stop.ride === "tunnel") {
      ctx.fillStyle = "rgba(3,3,7," + show * 0.85 + ")";
      ctx.fillRect(0, 0, 960, 540);
      ctx.globalAlpha = show * 0.62;
      sprite(riderFrame({ ...commuter(0), face: stop.rideFace }, 0, true), 480, 613, 454, 0.62);
    }
    ctx.globalAlpha = 1;
  } else if (stop.odd) busAnomaly(t);
  else if (state === "exit") {
    for (let i = 0; i < passengers.length; i++) {
      const age = lobbyTime(t) - i * exitSpacing();
      if (age < 0 || age > 3.4) continue;
      const p = age / 3.4;
      const plane=Perspective.project(p*3.2,Perspective.bus);
      const h=plane.height*chapters[6].height[passengers[i].role];
      ctx.globalAlpha = smooth((1 - p) * 4);
      sprite(
        riderFrame(passengers[i], age * 5.7, false, true),
        480 + (i % 2 ? -1 : 1) * (39 + smooth(p) * 43),
        plane.feet,
        h,
        0.81 - 0.32 * p,
      );
    }
    ctx.globalAlpha = 1;
  }
  const closed = practiceClosed ?? (moving
    ? 1
    : isFinite(shut)
      ? smooth((t - shut) / closing)
      : 1 - smooth(t / opening));
  const hit = practiceClosed == null && transitSlam();
  if (hit) slamFace(ctx,hit,480,262,196);
  busDoors(stop, closed, elapsed);
  if (hit) buckle(ctx,hit,480,0);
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
  if (stop.grip && t >= shut && !moving) busReach(closed);
  Distress.paint(ctx,distressFrame,480,88,348,371);
  busSign(stop, moving);
  if (moving && !reduced) {
    ctx.save();
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.34;
    oddGlow(1210 - ((u * 3) % 1) * 1480, 260, 385, "#ffc176b8");
    ctx.restore();
  }

  const g = busFrame.getContext("2d");
  const { width: w, height: h } = busFrame;
  const top = (h - 540) * 0.37;
  const x = (w - 960) / 2;
  g.fillStyle = "#0d0908";
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(w / 2, h / 2);
  Distress.camera(g,distressFrame,0,0);
  if (hit) slamCamera(g,hit,0,0);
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
  busStraps(g, sway + (distressFrame?.swing ?? 0), w, top);
  // The boarding animation crosses the step in front of the window frames.
  g.translate(x, top);
  for (let i=stop.actors.length-1;i>=0;i--) busBoarding(stop.actors[i],elapsed,g);
  g.restore();
}

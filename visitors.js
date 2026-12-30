// Compose the transformation at the native scale of the passenger frames.
// The shared sprite renderer then applies perspective, light and reflections.
const visitorLayer = document.createElement("canvas");
visitorLayer.width = 384;
visitorLayer.height = 610;
const brush = visitorLayer.getContext("2d");

// Use the same iris, lighting and socket details as the impact portraits.
function eye(x, y, guard, pose) {
  const g = brush;
  g.save();
  g.translate(x, y);
  g.filter = "brightness(1.42)";
  g.beginPath();
  if (guard) {
    if (pose) {
      g.rotate(pose.rotation);
      g.scale(pose.radius/28,pose.radius/28);
    }
    g.arc(0, 0, 6.7, 0, 2 * Math.PI);
    g.clip();
    g.drawImage(art.scares, 1140, 203, 54, 54, -6.7, -6.7, 13.4, 13.4);
  } else {
    g.rotate(-1.51);
    g.ellipse(0, 0, 6.7, 9.4, 0, 0, 2 * Math.PI);
    g.clip();
    g.drawImage(art.scares, 525, 80, 50, 70, -7, -10, 14, 20);
  }
  g.restore();
}

function transformFace(a, time, phase) {
  const g = brush;
  const elapsed = time - a.reveal;
  const guard = a.form === "guard";
  const frame = Math.floor(phase) & 3;
  const sprint = guard && time >= a.rushAt;
  const [image, sx, sy, sw, sh] = sprint
    ? [art.sprint, [292, 836, 1379, 1922][frame] - 230, 0, 460, 724]
    : human(a.skin, phase, false);
  const w = sprint ? 326 : 230,
    h = 512;
  const cx = sprint
    ? w / 2
    : 115 + (guard ? [2, 1, 0, -1] : [2, 0, 0, 1])[frame];
  const cy = sprint ? [52, 55, 52, 54][frame] : guard ? 38 : 46;
  g.clearRect(0, 0, w, h);
  g.save();
  g.translate(cx, cy);
  const draw = () => g.drawImage(image, sx, sy, sw, sh, -cx, -cy, w, h);
  if (guard) {
    if (sprint && frame >= 2) g.scale(-1, 1);
    draw();
    if (sprint) g.scale(1.19, 1.19);
  } else {
    // Keep the shirt and collar still. Turn the head around the base
    // of the neck in a single short snap with a damped recoil.
    g.save();
    g.beginPath();
    g.rect(-116, 23, 232, h);
    g.clip();
    draw();
    g.restore();
    const snap = smooth(elapsed / 0.105);
    const recoil = Math.max(0, elapsed - 0.105);
    const angle =
      snap *
      (1.34 +
        0.18 * Math.cos(recoil * 29) * Math.exp(-recoil * 6) +
        0.034 * Math.sin(phase * 1.57));
    g.translate(0, 32);
    g.rotate(angle);
    g.translate(0, -32);
    g.beginPath();
    g.moveTo(-36, -46);
    g.lineTo(36, -46);
    g.lineTo(36, 16);
    g.lineTo(20, 25);
    g.quadraticCurveTo(0, 47, -20, 25);
    g.lineTo(-36, 16);
    g.closePath();
    g.clip();
    draw();
  }
  if (elapsed >= 0) {
    for (const side of [-1, 1]) {
      const x = side * 10.7;
      const progress = smooth((elapsed - (side > 0 ? 0.036 : 0)) / 0.13);
      g.save();
      g.globalAlpha = progress;
      g.fillStyle = "#0c0909";
      g.shadowColor = "#160d0a";
      g.shadowBlur = 5;
      g.beginPath();
      g.ellipse(x, 0, 10, 8, 0.06 * side, 0, 2 * Math.PI);
      g.fill();
      g.shadowBlur = 0;
      if (guard) {
        const pose = reduced ? null : Fright.looseEye(elapsed*1.7+.135,side);
        const dx = x + (pose ? pose.x*.14 : side*5*progress) + Math.sin(elapsed*17+side)*4;
        const dy = (pose ? pose.y*.16 : (23+side*2)*progress) + 2*Math.cos(phase*3)*progress;
        g.strokeStyle = "#c1b6a3";
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(x, 3);
        g.lineTo(dx, dy);
        g.stroke();
        eye(dx, dy, true, pose);
      } else eye(x, 0, false);
      g.restore();
    }
  }
  g.restore();
  return [visitorLayer, 0, 0, w, h, false];
}

// Settle both feet on the tile using the supporting leg of each walk cycle.
// Keep the upper body, including the transformed face, on the original frame.
function plantedFeet(doll) {
  const y = doll ? 438 : 330;
  const axis = doll ? 194 : 115;
  const [img, sx, sy] = doll ? [art.visitors, 0, 0] : human(1, 1, false);
  const g = brush;
  g.clearRect(0, y, 384, 610 - y);
  for (const side of [-1, 1]) {
    g.save();
    g.translate(axis, y);
    g.scale(side, 1);
    g.transform(1, 0, 0.09, 1, 0, 0);
    if (doll) {
      g.scale(-1, 1);
      g.drawImage(img, 100, y, 95, 610 - y, -95, 0, 95, 610 - y);
    } else {
      g.drawImage(img, sx + 111, sy + y, 119, 512 - y, 0, 0, 119, 512 - y);
    }
    g.restore();
  }
}

// The dress conceals the step transition. Mirror only the lower half
// so the doll stays cradled in the same arms through the whole cycle.
function dollFrame(frame, still) {
  const g = brush;
  const sx = 384 * frame;
  g.clearRect(0, 0, 384, 610);
  if (still) {
    g.drawImage(art.visitors, 0, 0, 384, 438, 0, 0, 384, 438);
    plantedFeet(true);
    return [visitorLayer, 0, 0, 384, 610, false];
  }
  if (frame < 2) return [art.visitors, sx, 0, 384, 610, false];
  g.drawImage(art.visitors, sx, 0, 384, 370, 0, 0, 384, 370);
  g.save();
  g.translate(390, 0);
  g.scale(-1, 1);
  for (let y = 326; y < 370; y += 2) {
    g.globalAlpha = smooth((y - 326) / 44);
    g.drawImage(art.visitors, sx, y, 384, 2, 0, y, 384, 2);
  }
  g.globalAlpha = 1;
  g.drawImage(art.visitors, sx, 370, 384, 240, 0, 370, 384, 240);
  g.restore();
  return [visitorLayer, 0, 0, 384, 610, false];
}

function drawVisitor(a, time, m, peek, pose) {
  const lane = a.lane || (a.skin % 2 ? -0.04 : 0.04);
  const { phase, left } = m;
  const frame = Math.floor(phase) & 3;
  const crawl = a.form === "teke";
  const rush = time >= a.rushAt;
  const stride = Math.sin((phase * Math.PI) / 2);
  const { height: h, feet: ground } = standingProjection(
    left,
    pose,
    a.kind === "M" ? a.skin : undefined,
  );
  const x =
    480 +
    (a.entry?.side ?? Math.sign(lane)) * peek +
    h * (lane * (pose?.out ?? 1) * 0.235 + stride * (crawl ? 0.03 : 0.012));
  const feet = ground + h * Math.cos(phase * Math.PI) * (rush ? 0.02 : 0.009);
  const light =
    (0.18 + 0.81 * clamp(h / 350)) * (0.93 + 0.1 * Math.cos(left * 5));
  if (crawl) {
    const sx = [0, 384, 772, 1145, 1536];
    const rect = [
      art.visitors,
      sx[frame],
      610,
      sx[frame + 1] - sx[frame],
      414,
      a.grab && lane < 0,
    ];
    // Follow the palms along the tiles, then rise to the threshold.
    const base = feet - Math.max(0, h - 295) * 0.59;
    sprite(
      rect,
      x + lane * h * 0.06 * (m.grip ?? 0),
      base + h * .12 * (m.grip ?? 0),
      h * 0.57,
      light * 1.13,
    );
  } else if (a.form === "doll") {
    sprite(
      dollFrame(frame, m.still),
      x,
      feet + h * 0.026,
      h / 0.954,
      light * 1.08 * (pose?.light ?? 1),
    );
  } else {
    const rect = transformFace(a, time, phase);
    if (m.still) plantedFeet(false);
    const height = rush
      ? h * (1 - 0.096 * smooth((time - a.rushAt) / 0.12))
      : h;
    sprite(rect, x, feet, height, light * (m.ghost ? 1.22 : 1));
  }
}

// Each portrait has its own eye line. The same face fills the cabin
// if the disguised runner beats the closing doors.
function grinPortrait(g, skin, size, age) {
  const cell = art.grin.width / 2;
  const eyeY = [243, 241, 211, 223][skin] / cell;
  Fright.portrait(g,age,
    art.grin,
    (skin % 2) * cell + 2,
    Math.floor(skin / 2) * cell + 2,
    cell - 4,
    cell - 4,
    -size * 0.51,
    -size * eyeY,
    size,
    size,
  );
}
// The face moves off the sprite centre as weight shifts onto one knee.
// Eye anchors and portrait scale for palms down, kneeling, pushing off.
const risingFaces = [
  [
    [121, 91, 72],
    [120, 90, 72],
    [121, 93, 74],
    [109, 110, 70],
  ],
  [
    [118, 77, 73],
    [111, 77, 74],
    [114, 79, 74],
    [109, 74, 72],
  ],
  [
    [120, 39, 73],
    [120, 39, 74],
    [132, 37, 74],
    [129, 42, 71],
  ],
];
function grinFrame(a, m, frame) {
  const [img, x, y, w, h, flip] = frame;
  const age = m.revealAge;
  const margin = 22;
  const g = brush;
  g.clearRect(0, 0, w, h + margin);
  g.drawImage(img, x, y, w, h, 0, margin, w, h);
  const reveal = smooth(age / 0.095);
  const tilt = smooth((age - 0.12) / 0.65);
  const lunge = smooth(m.lunge);
  g.save();
  const [cx, cy, width] = m.fall
    ? risingFaces[m.fall.pose - 3][a.skin]
    : [
        w / 2 + [1, 0, -1, 0][a.skin],
        34 - 6 * reveal + 5 * lunge,
        [84, 84, 86, 82][a.skin],
      ];
  g.translate(cx, margin + cy);
  g.rotate((flip ? -1 : 1) * a.lane * (0.29 * tilt - 0.37 * lunge));
  g.globalAlpha = reveal;
  // Keep the collar and shoulders from the moving body.
  const size = (1 + 0.2 * reveal + 0.12 * lunge) * width;
  g.beginPath();
  g.ellipse(0, 5, size * 0.365, size * 0.465, 0, 0, Math.PI * 2);
  g.clip();
  g.filter = "brightness(1.43)";
  grinPortrait(g, a.skin, size);
  // Preserve the tiny reflections in the eyes after the retro downsample.
  g.fillStyle = "#eae6d6";
  for (const side of [-1, 1]) {
    g.beginPath();
    g.arc(side * size * 0.101, 0, 1.05, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  return [visitorLayer, 0, 0, w, h + margin, flip];
}
function visitorScare(actor, z, shake) {
  if (actor.mutation) {
    mutationPortrait(ctx, actor, 480 + shake, 270, 625 + z * 185,t);
    return true;
  }
  if (actor.form==="cartBoy") {
    twinScare(ctx,z,shake);
    return true;
  }
  if (actor.cast === mineId) {
    const tile = actor.pit?.collapse ? 3 : actor.role;
    const w = art.mineFaces.width/2, size=layout.tall?510+z*104:590+z*260;
    Fright.portrait(ctx,t,art.mineFaces,tile%2*w+2,(tile>>1)*w+2,w-4,w-4,
      480+shake-size/2,270-size*.45,size,size);
    return true;
  }
  if (actor.cast === siteId) {
    const tile = actor.portrait ?? actor.role;
    const image = actor.form==="breach" ? art.kasumiFaces : actor.portrait==null ? art.siteFaces : art.rescueFaces;
    const side = image.width/2;
    const visor=image===art.siteFaces && tile===2;
    const size = layout.tall ? 486+z*99 : 615+z*206;
    if(visor && !reduced)ctx.translate((1-z)*92-45,-31*(1-z));
    Fright.portrait(ctx,t,image,(tile%2)*side+4,(tile>>1)*side+4,
      side-8,side-8,480+shake-size/2,270-size*.44,size,size);
    return true;
  }
  if (actor.hunt) {
    const rise = actor.hunt.kind === "swing" ? -1 : actor.hunt.kind === "scuttle" ? 1 : 0;
    const drift = actor.hunt.reduced ? 0 : (1-z);
    ctx.save();
    ctx.translate(480 + shake, 270 + rise * 112 * drift);
    ctx.rotate((rise || -1) * .21 * drift);
    drawHuntFace(ctx, actor, 0, 0, 622 + 258 * z,t);
    ctx.restore();
    return true;
  }
  if (actor.omen) {
    const {chapter, row} = actor.omen;
    const size = 628 + 276 * z;
    Fright.portrait(ctx,t,art.omenFaces, (chapter-3)*512+2, row*512+2, 508, 508,
      480 + shake - size/2, 270 - size*0.47, size, size);
    return true;
  }
  const { form, skin } = actor;
  if (actor.role != null) {
    ctx.save();
    if (actor.oddAttack === "ceiling") {
      ctx.translate(960, 540);
      ctx.rotate(Math.PI);
    }
    if (actor.mask) factoryScare(ctx, actor, t, shake);
    else {
      ctx.translate(480 + shake, 202);
      ctx.filter = "brightness(1.32) contrast(1.22)";
      const zoom = actor.oddAttack && layout.tall ? 1880 + z * 630 : 2950 + z * 1670;
      if (actor.cast === 6)
        Fright.rider(ctx,actor,z,t);
      else if (!reduced && (actor.cast ?? chapter)<5 && actor.form!=="runner")
        Fright.resident(ctx,actor,actor.cast ?? chapter,t,z);
      else castPortrait(ctx, actor, zoom);
    }
    ctx.restore();
    return true;
  }
  if (form === "grin") {
    ctx.save();
    ctx.translate(480 + shake, 181);
    ctx.rotate(-actor.lane * 0.08);
    grinPortrait(ctx, skin, 870 + z * 260,t);
    ctx.restore();
    return true;
  }
  // The wet-footprint portrait is a single frame at the same scale as
  // one cell in the original 2x2 sheet. Keep the impact camera shared.
  const drowned = form === "footprints";
  const sheet = drowned ? art.drowned : art.scares;
  const grid = drowned ? 1 : 2;
  const i = drowned ? 0 : ["neck", "guard", "doll", "teke"].indexOf(form);
  if (i < 0) return false;
  const w = Math.floor(sheet.width / grid),
    h = Math.floor(sheet.height / grid);
  // In the narrow crop, center the tilted gaze so both eyes survive the shake.
  const focusX = layout.tall && !reduced && form==="neck" ? 564 :
    drowned && layout.tall ? 504 : 480;
  const scale = 1.04 + 0.21 * z;
  ctx.save();
  ctx.translate(480 + shake, 270);
  if (!reduced && Fright.isGuard(actor)) {
    Fright.guard(ctx,t,z,layout.tall);
    ctx.restore();
    return true;
  }
  ctx.scale(scale, scale);
  Fright.portrait(ctx,t,
    sheet,
    (i % grid) * w + 2,
    Math.floor(i / grid) * h + 2,
    w - 4,
    h - 4,
    -focusX,
    -270,
    960,
    540,
  );
  ctx.restore();
  return true;
}

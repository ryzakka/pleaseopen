// Plan the sequence once per descent. Images, sounds and the latch all follow
// the same real-time clock even when a frame skips over several cues.
const oddDurations = {
  signals: 2.12, queue: 2.28, knock: 1.82,
  cut: 2.06, slam: 2.25, hinge: 1.83, crossing: 1.76, retreat: 1.91,
  checkout: 2.38, shutter: 2.56, steam: 2.32, siren: 2.46,
};

function oddEvent(chapter, reduced, random = Math.random, previous) {
  const mall = chapter === 2;
  const pick = list => list[Math.floor(random() * list.length)];
  const bus = chapter === 6;
  const special = pick(bus ? ["signals", "queue"] : mall ? ["checkout", "shutter"] : ["steam", "siren"]);
  const cards = ["cut", special];
  const extras = bus ? ["knock","crossing","retreat"] : ["slam", "hinge", "crossing", "retreat"];
  const count = random() < (mall ? 0.55 : 0.28) ? 3 : 4;
  while (cards.length < count)
    cards.push(...extras.splice(Math.floor(random() * extras.length), 1));

  const scenes = [];
  let start = 1.07 + random() * 0.38;
  while (cards.length) {
    const kind = pick(cards.filter(k => scenes.length || k !== previous?.first));
    cards.splice(cards.indexOf(kind), 1);
    const side = random() < 0.5 ? -1 : 1;
    const end = start + oddDurations[kind];
    scenes.push({ kind, start, end, side });
    start = end + 0.14 + random() * 0.48;
  }
  const attack = pick(["prints", "blink", "ceiling"].filter(k => k !== previous?.attack));
  const release = start;
  const run = release + 0.48 + random() * 0.38;
  const slow = (mall ? 1.32 : 1) * (reduced ? 1.26 : 1);
  const trail = [];
  const direction = pick([-1, 1]);
  let time = run;
  for (let i = 0; i < 14; i++) {
    const depth = 1 / (1 + (13 - i) * 0.245);
    trail.push({
      at: time, side: (i % 2 ? 1 : -1) * direction,
      y: 239 + depth * 252, size: 0.08 + 1.1 * depth,
      distance: (13 - i) * 0.47,
    });
    time += (0.37 - 0.014 * i) * slow;
  }
  const role = pick([0, 1, 2, 3]);
  const figure = { kind: "G", role, skin: role, lane: 0, oddAttack: attack };
  if (chapter === 5) figure.mask = { tell: "extra", cue: 0, rate: 1 };
  const needsDoors = scenes.some(s => s.kind === "slam" || s.kind === "hinge");
  return {
    scenes, attack, release, run, trail, figure,
    retreat: trail.filter((_, i) => i % 2).reverse().map((mark, i) => ({
      ...mark, at: i * 0.24, side: i % 2 ? -1 : 1,
    })),
    hall: needsDoors ? 7 : mall ? 8 : special === "steam" ? 4 : 1,
    light: scenes.find(s => s.kind === "cut").start + 1.78,
    deadline: time + 0.13,
    digits: Array.from({ length: 37 }, () => Math.floor(random() * 100)),
    strokes: [], lastTap: -Infinity, end: Infinity,
  };
}

// Remember only visits actually seen, even if the player failed the chapter.
// A blocked storage API still permits variation on retries within this page.
const lastOdd = {};
function previousOdd(chapter) {
  if (lastOdd[chapter]) return lastOdd[chapter];
  try { return JSON.parse(localStorage.getItem("pleaseopen.odd." + chapter)); }
  catch { return null; }
}
function rememberOdd(chapter, event) {
  const last = { first: event.fault ?? event.scenes[0].kind, attack: event.attack };
  lastOdd[chapter] = last;
  try { localStorage.setItem("pleaseopen.odd." + chapter, JSON.stringify(last)); }
  catch { /* Memory only. */ }
}

const ratchet = [
  [0.12, 0.42], [0.29, 0.35], [0.39, 0.46], [0.57, 0.34],
  [0.69, 0.39], [0.83, 0.43], [1, 0.41],
];
function tapRatchet(event, now) {
  const gear = event.gear ?? ratchet;
  if (now >= event.deadline || event.strokes.length === gear.length) return;
  event.lastTap = now;
  if (now < event.release) return;
  // Buffer fast taps. Each one buys exactly one stroke, never an instant seal.
  const i = event.strokes.length;
  const start = event.gear ? now : Math.max(now, event.strokes.at(-1)?.end ?? 0);
  const [to, duration] = gear[i];
  const end = event.gear ? Math.min(event.deadline, start + duration) : start + duration;
  event.strokes.push({ start, end, from: gear[i - 1]?.[0] ?? 0, to });
  if (i + 1 === gear.length) event.end = end;
  return true;
}

function ratchetPosition(event, now, reduced, side = 0) {
  let at = 0;
  for (const { start, end, from, to } of event.strokes) {
    if (now < start) break;
    if (now >= end) {
      at = to;
      continue;
    }
    const u = (now - start) / (end - start);
    const drag = u * u * (3 - 2 * u);
    if (reduced) return from + (to - from) * drag;
    // Uneven guides. Take up slack, slip back at mid-stroke, then bite.
    const slip = Math.sin(Math.PI * u) *
      (0.11 * Math.sin(13 * u + side * 0.4) + 0.033 * Math.sin(41 * u));
    return from + (to - from) * Math.min(0.995, Math.max(0, drag + slip));
  }
  return at;
}

function oddOutcome(event, now) {
  if (now >= event.end && event.end <= event.deadline) return "sealed";
  if (now >= event.deadline) return "caught";
  return "jam";
}

const slamPeriod = 0.49;
const passes = [0, 0.5, 0.95, 1.37];
const turns = [0.61, 1.15, 1.64];

function oddSwing(scene, age, side, reduced) {
  if (scene.kind === "slam") {
    const beat = (age - (side === scene.side ? 0 : 0.21)) / slamPeriod;
    if (beat < 0 || beat >= 4) return 0;
    return (reduced ? 0.24 : 0.78) * Math.sin(Math.PI * (beat % 1) ** 1.45) ** 2;
  }
  if (scene.kind !== "hinge" || side !== scene.side) return 0;
  const u = Math.min(1, age / 1.68);
  return (reduced ? 0.19 : 0.52) * (1 - Math.cos(10 * u - 3 * u * u)) *
    (1 - u) * 0.66;
}

if (typeof module !== "undefined")
  module.exports = { oddEvent, tapRatchet, ratchetPosition, oddOutcome, oddSwing };

function oddSound(scene, crossed) {
  const { kind, start, side } = scene;
  const cue = delay => crossed(start + delay);
  switch (kind) {
    case "signals":
      for (let i=0;i<4;i++) if (cue(0.37+i*0.4)) fx.rail(true);
      break;
    case "queue":
      if (cue(1.13)) fx.snap();
      break;
    case "knock":
      for (let i=0;i<3;i++) if (cue(i*0.5)) fx.busInside("tap", (i-1)*side);
      break;
    case "slam":
      for (let i = 1; i <= 4; i++) {
        if (cue(i * slamPeriod)) fx.steelSlam(side, i);
        if (cue(i * slamPeriod + 0.21)) fx.steelSlam(-side, i);
      }
      break;
    case "hinge":
      if (cue(0)) fx.hinge(side);
      break;
    case "cut":
      if (cue(0)) fx.powerCut();
      for (const [i, at] of [0.49, 1.11, 1.66].entries())
        if (cue(at)) fx.step(2.3 - 0.48 * i, (i - 1) * side);
      break;
    case "crossing":
      for (const [i, at] of passes.entries())
        if (cue(at)) fx.whisk(i % 2 ? -side : side);
      break;
    case "retreat":
      for (let i = 0; i < 7; i++)
        if (cue(i * 0.24)) fx.wetStep(i * 0.94, i % 2 ? -side : side);
      break;
    case "checkout":
      for (const [i, at] of turns.entries())
        if (cue(at)) fx.checkout((i - 1) * side, i);
      break;
    case "shutter":
      if (cue(0)) fx.shutter(side);
      break;
    case "steam":
      if (cue(0)) fx.vent(side);
      break;
    case "siren":
      if (cue(0)) fx.siren(side);
      break;
  }
}

function updateOdd(event, prev, now) {
  const { release, light, attack } = event;
  const through = Math.min(now, event.end, event.deadline);
  const crossed = (at) => prev < at && through >= at;
  for (const scene of event.scenes)
    if (prev < scene.end && through >= scene.start) oddSound(scene, crossed);
  for (const mark of event.trail) {
    if (!crossed(mark.at)) continue;
    if (attack === "ceiling") fx.overhead(mark.distance, mark.side);
    else if (attack === "blink") fx.step(mark.distance, mark.side * 0.43, true);
    else fx.wetStep(mark.distance, mark.side);
  }
  for (const [i, stroke] of event.strokes.entries()) {
    if (!stroke.sounded && through >= stroke.start) {
      stroke.sounded = true;
      fx.dragGate(stroke.end - stroke.start, i);
    }
  }

  const cut = light - 1.78;
  const black = smooth((now - cut) / 0.27) * (1 - smooth((now - light) / 0.22));
  cab.style.setProperty("--outage", String(black * (reduced ? 0.62 : 1)));
  const code = now < light || reduced ? "--" :
    event.digits[Math.floor((now - light) / 0.19) % event.digits.length];
  if (event.shown !== code) {
    showFloor(code);
    event.shown = code;
  }
  const attempts = event.strokes.length;
  closeButton.disabled = now < opening || attempts === (event.gear ?? ratchet).length;
  closeButton.classList.toggle("pushed", now - event.lastTap < 0.105);
  const label = now < 2.85 ? (chapter === 6 ? words.bus.odd : words.odd) :
    now < release ? (now - event.lastTap < 0.85 ? words.jam : "") :
    attempts === (event.gear ?? ratchet).length ? "" : words.pump;
  if (el("hint").textContent !== label) el("hint").textContent = label;

  const outcome = oddOutcome(event, now);
  if (outcome === "jam") return;
  closeButton.disabled = true;
  el("hint").textContent = "";
  cab.style.removeProperty("--outage");
  if (outcome === "caught") {
    catchPlayer(event.figure);
    return;
  }
  showFloor("--");
  fx.latch();
  shut = event.end - closing;
  departure = { type: "leave", hold: 0 };
  leaveLanding();
}

function oddHall(level, time) {
  const event = level.odd;
  const scene = event.scenes.find(s => time >= s.start && time < s.end);
  const age = scene ? time - scene.start : 0;
  const [sheet, tile] = locationTile(level.chapter, level.hall);
  const image = art[sheet];
  ctx.save();
  ctx.translate(480, 0);
  ctx.scale(Math.min(1 / layout.aspect, 1.1), 1);
  ctx.translate(-480, 0);
  ctx.drawImage(image, ...tileRect(image, sheet, tile), 180, 0, 600, 540);
  if (scene && level.hall === 7) {
    for (const side of [-1, 1]) {
      const swing = oddSwing(scene, age, side, reduced);
      if (swing > 0)
        room(ctx, image, {
          bounds: eastDoors[level.chapter][Number(side > 0)], side, sheet,
          tile, hinged: true,
        }, { swing });
    }
  }
  const dark = ctx.createRadialGradient(480, 396, 16, 480, 380, 400);
  dark.addColorStop(0, "#05081118");
  dark.addColorStop(0.55, "#08060f69");
  dark.addColorStop(1, "#030307bc");
  ctx.fillStyle = dark;
  ctx.fillRect(180, 0, 600, 540);
  if (level.chapter === 5 && level.hall === 7)
    oddGlow(622, 84, 235, "#ff43197a");
  if (scene?.kind === "siren") {
    const x = 480 + (reduced ? 0 : scene.side * Math.sin(age * 6.16 - 1.57) * 187);
    const pulse = reduced ? 0.45 : Math.sin(Math.PI * Math.min(1, age / 2.46)) ** 0.45;
    ctx.globalAlpha = pulse;
    oddGlow(x, 108, 395, "#ff2404ef");
    oddGlow(x, 462, 190, "#ff46118f");
  }
  ctx.restore();
  ctx.save();
  actorSpace();
  if (scene) oddScene(event, scene, age);
  if (time >= event.release) oddAttack(event, time);
  ctx.restore();
}

function oddGlow(x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 3, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, color.slice(0, 7) + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function oddScene(event, scene, age) {
  const { kind, side, start, end } = scene;
  const figure = event.figure;
  const fade = smooth(age / 0.21) * smooth((end - start - age) / 0.35);
  if (kind === "crossing") {
    for (const [i, at] of passes.entries()) {
      const u = (age - at) / (0.37 - i * 0.028);
      if (u >= 0 && u < 1) crossingShade(figure, i, u, i % 2 ? -side : side);
    }
  } else if (kind === "retreat") {
    // Footfalls begin at the sill and recede into an empty corridor.
    if (side < 0) {
      ctx.translate(960, 0);
      ctx.scale(-1, 1);
    }
    drawFootprints(ctx, event.retreat, age);
  } else if (kind === "checkout" || kind === "siren") {
    // The register scans an empty queue. Each click turns one more shopper.
    // In the foundry only silhouettes remain when the warning light swings back.
    for (const i of [0, 2, 1]) {
      const facing = age >= turns[i];
      const h = i === 1 ? 258 : 175;
      const actor = { role: (figure.role + i + 3) % 4 };
      const x = 480 + (i - 1) * side * 95 * Math.min(layout.aspect, 1);
      ctx.globalAlpha = fade;
      const frame = castFrame(actor, 0, facing, !facing);
      const light = kind === "siren" ? (facing ? 0.086 : 0.38) : (facing ? 0.88 : 0.53);
      sprite(frame, x, 250 + h * 0.74, h, light);
    }
  } else if (kind === "shutter") {
    // The shutter hides the switch from an empty shop to a figure at the sill.
    if (age > 1) {
      ctx.globalAlpha = fade;
      sprite(castFrame(figure, 0, true), 480, 496, 361, 0.72);
    }
    ctx.globalAlpha = 1;
    const drop = smooth(age / 0.9) * (1 - smooth((age - 1.24) / 0.75));
    rollingShutter(drop);
  } else if (kind === "steam") {
    ctx.globalAlpha = fade * smooth((age - 0.48) / 0.44);
    sprite(castFrame(figure, 0, true), 480, 453, 288, 0.28);
    for (let i = 0; i < 18; i++) {
      const u = (age * 0.71 + i * 0.37) % 1;
      const x = 480 + side * (184 - 318 * u) * layout.aspect;
      const y = 339 + 54 * Math.sin(i * 2.42) - u * 224;
      ctx.globalAlpha = fade * Math.sin(u * Math.PI) * (reduced ? 0.19 : 0.32);
      oddGlow(x, y, 36 + u * 131, "#c8d1c7ba");
    }
  }
}

function rollingShutter(drop) {
  if (!drop) return;
  ctx.save();
  const y = -8 + 529 * drop;
  ctx.translate(480, y);
  const slat = ctx.createLinearGradient(0, -16, 0, 0);
  slat.addColorStop(0, "#777064");
  slat.addColorStop(0.14, "#4a4542");
  slat.addColorStop(0.85, "#302d30");
  slat.addColorStop(1, "#121015");
  for (let i = 0; i < 34; i++) {
    ctx.fillStyle = slat;
    ctx.fillRect(-480, -16, 960, 16);
    ctx.fillStyle = "#1b0b056b";
    for (let j = 0; j < 19; j++)
      ctx.fillRect((i * 97 + j * 103) % 560 - 280, -14, 1 + j % 4, 1 + (i * j) % 12);
    ctx.translate(0, -16);
  }
  ctx.restore();
  ctx.fillStyle = "#151416";
  ctx.fillRect(0, y - 6, 960, 12);
  for (const x of [408, 552]) {
    ctx.fillStyle = "#110f10";
    ctx.fillRect(x - 21, y - 46, 42, 11);
    ctx.fillStyle = "#756b61";
    ctx.fillRect(x - 20, y - 36, 40, 2);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 960, y + 6);
  ctx.clip();
  const shade = ctx.createRadialGradient(480, 93, 3, 480, 147, 340);
  shade.addColorStop(0, "#190e0a29");
  shade.addColorStop(1, "#080508db");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 960, 540);
  ctx.restore();
}

function oddAttack(event, time) {
  const { attack, trail, figure } = event;
  const c = counterPose(event);
  if (c) {
    // An invisible set of tracks now has a body. Keep the rush behind
    // the moving panes, even if the mistake precedes the first footprint.
    const u = event.path.sample(time).u;
    const reach = u/(4-3*u);
    const bus = chapter === 6;
    const plane=bus ? Perspective.approach(u,74,Perspective.bus) : Perspective.approach(u,112);
    // The bus anomaly scene already has a cabin transform.
    const h=bus ? plane.height/.66 : plane.height;
    const feet=bus ? (plane.feet-95)/.66 : plane.feet;
    const light = .35+.41*reach+.29*counterDepth(c,1)+.1*c.force;
    if (attack === "prints") drawFootprints(ctx, trail, time);
    if (!c.previousHits) ctx.globalAlpha *= smooth(c.age/.055);
    if (c.move === "crawl" || (c.move === "drop" && c.age>.32))
      return counterCrawl(c,480,feet,h,light);
    const frame = bus ? riderFrame(figure,c.step,true,false,true)
      : c.move === "drop" ? [art.huntSwing,...huntFrames[0][c.age < .13 ? 2 : 4]]
      : [art.kuroganeShift,384*figure.role+2,512*(c.step%2)+2,380,505];
    const landing = Math.max(feet+h*c.dy,h+(bus ? 13 : 0));
    ctx.translate(480+h*c.dx*.62,landing-h*.5);
    ctx.rotate(c.roll*.58);
    sprite(frame,0,h*.5,h,light);
    return;
  }
  if (time < event.run) return;
  if (attack === "prints") return drawFootprints(ctx, trail, time);
  const i = trail.findLastIndex(mark => time >= mark.at);
  const mark = trail[i];
  const next = trail[i + 1]?.at ?? event.deadline;
  const phase = event.path ? 14*event.path.sample(time).u : i + (time - mark.at) / (next - mark.at);
  if (attack === "ceiling") {
    const {height:h}=Perspective.approach(phase/14,88);
    const x = 480 + (reduced ? 0 : Math.sin(phase * Math.PI / 2) * h * 0.047);
    ctx.translate(x, 238 - h * 0.65);
    ctx.rotate(Math.PI);
    const [img, sx, sy, sw, sh] = castFrame(figure, phase * 2, true);
    const w = h * sw / sh;
    ctx.filter = "brightness(" + (0.36 + phase * 0.025) + ")";
    ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h, w, h);
  } else {
    // The runner disappears mid-stride. Footfalls keep advancing in the gaps.
    const {height:h,feet}=Perspective.approach(phase/14,90);
    const lane = Math.sin(phase * 0.78) * (14 - phase) * 5.4;
    const visible = smooth((Math.cos(phase * 1.61 - 0.5) + 0.3) * 1.6);
    ctx.globalAlpha = reduced ? 0.8 : Math.max(visible, smooth((phase - 11) / 2));
    sprite(escapeFrame(figure, phase * 2), 480 + lane, feet, h, 0.14);
  }
}

function crossingShade(figure, i, u, side) {
  const height = 210 + 32 * i;
  const [img, x, y, w, h] = escapeFrame(figure, u * 7);
  const width = height * w / h;
  for (let j = reduced ? 0 : 3; j >= 0; j--) {
    const age = u - j * 0.068;
    if (age < 0) continue;
    ctx.save();
    const offset = reduced ? (age < 0.5 ? -125 : 125) : (age - 0.5) * 439;
    ctx.translate(480 + side * offset * layout.aspect, 282 + height * 0.64);
    ctx.globalAlpha = (j ? 0.16 : 0.96) * Math.sin(Math.PI * u) ** 0.45;
    ctx.scale(side, 1);
    ctx.rotate(reduced ? 0 : 0.26);
    ctx.filter = "brightness(0.085)";
    ctx.drawImage(img, x, y, w, h, -width / 2, -height, width, height);
    ctx.scale(1, -0.69);
    ctx.globalAlpha *= 0.34;
    ctx.drawImage(img, x, y, w, h, -width / 2, -height, width, height);
    ctx.restore();
  }
}

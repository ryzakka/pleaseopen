// Lantai Janggal runs on real seconds, independent of the factory's NPC rate.
// The trip motor must not start until the seventh tooth actually seats.
const oddTiming = {
  slam: 1.08, period: 0.49, loose: 3.95, cut: 5.84, light: 7.62,
  passes: [8.04, 8.54, 8.99, 9.41], release: 9.42, run: 10.16,
};
const ratchet = [
  [0.12, 0.42], [0.29, 0.35], [0.39, 0.46], [0.57, 0.34],
  [0.69, 0.39], [0.83, 0.43], [1, 0.41],
];

function oddEvent(reduced, random = Math.random) {
  const slow = reduced ? 1.26 : 1;
  const trail = [];
  let time = oddTiming.run;
  for (let i = 0; i < 14; i++) {
    const depth = 1 / (1 + (13 - i) * 0.245);
    trail.push({
      at: time,
      side: i % 2 ? 1 : -1,
      y: 239 + depth * 252,
      size: 0.08 + 1.1 * depth,
      distance: (13 - i) * 0.47,
    });
    time += (0.37 - 0.014 * i) * slow;
  }
  return {
    trail,
    deadline: time + 0.13,
    digits: Array.from({ length: 37 }, () => Math.floor(random() * 100)),
    strokes: [],
    lastTap: -Infinity,
    end: Infinity,
    figure: { kind: "G", role: 2, skin: 2, lane: 0, mask: { tell: "extra", cue: 0, rate: 1 } },
  };
}

function tapRatchet(event, now) {
  if (now >= event.deadline || event.strokes.length === ratchet.length) return;
  event.lastTap = now;
  if (now < oddTiming.release) return;
  // Buffer fast taps. Each one buys exactly one stroke, never an instant seal.
  const i = event.strokes.length;
  const start = Math.max(now, event.strokes.at(-1)?.end ?? 0);
  const [to, duration] = ratchet[i];
  const end = start + duration;
  event.strokes.push({ start, end, from: ratchet[i - 1]?.[0] ?? 0, to });
  if (i + 1 === ratchet.length) event.end = end;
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

function oddSwing(time, side, reduced) {
  const { slam, period, loose } = oddTiming;
  const beat = (time - slam - (side > 0 ? 0.21 : 0)) / period;
  if (beat >= 0 && beat < 4) {
    const f = beat % 1;
    return (reduced ? 0.24 : 0.78) * Math.sin(Math.PI * f ** 1.45) ** 2;
  }
  if (side > 0 || time < loose) return 0;
  const u = Math.min(1, (time - loose) / 1.68);
  return (reduced ? 0.19 : 0.52) * (1 - Math.cos(10 * u - 3 * u * u)) *
    (1 - u) * 0.66 + 0.16 * u;
}

if (typeof module !== "undefined")
  module.exports = { oddEvent, oddTiming, tapRatchet, ratchetPosition, oddOutcome, oddSwing };

function updateOdd(event, prev, now) {
  const { slam, period, loose, cut, light, passes, release } = oddTiming;
  const through = Math.min(now, event.end, event.deadline);
  const crossed = (at) => prev < at && through >= at;
  for (const side of [-1, 1])
    for (let i = 1; i <= 4; i++)
      if (crossed(slam + i * period + (side > 0 ? 0.21 : 0)))
        fx.steelSlam(side, i);
  if (crossed(loose)) fx.hinge();
  if (crossed(cut)) fx.powerCut();
  for (const [i, at] of [6.33, 6.95, 7.5].entries())
    if (crossed(at)) fx.step(2.3 - 0.48 * i, i - 1);
  for (const [i, at] of passes.entries())
    if (crossed(at)) fx.whisk(i % 2 ? -1 : 1);
  for (const mark of event.trail)
    if (crossed(mark.at)) fx.wetStep(mark.distance, mark.side);
  for (const [i, stroke] of event.strokes.entries()) {
    if (!stroke.sounded && through >= stroke.start) {
      stroke.sounded = true;
      fx.dragGate(stroke.end - stroke.start, i);
    }
  }

  const black = smooth((now - cut) / 0.27) * (1 - smooth((now - light) / 0.22));
  cab.style.setProperty("--outage", String(black * (reduced ? 0.62 : 1)));
  const code = now < light || reduced ? "--" :
    event.digits[Math.floor((now - light) / 0.19) % event.digits.length];
  if (event.shown !== code) {
    showFloor(code);
    event.shown = code;
  }
  const attempts = event.strokes.length;
  closeButton.disabled = now < opening || attempts === ratchet.length;
  closeButton.classList.toggle("pushed", now - event.lastTap < 0.105);
  const label = now < 2.85 ? words.odd :
    now < release ? (now - event.lastTap < 0.85 ? words.jam : "") :
    attempts === ratchet.length ? "" : words.pump;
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

// The red service lamp lights two real hinged panels in the Kurogane atlas.
function oddHall(level, time) {
  const event = level.odd;
  ctx.save();
  ctx.translate(480, 0);
  ctx.scale(Math.min(1 / layout.aspect, 1.1), 1);
  ctx.translate(-480, 0);
  ctx.drawImage(art.factory, ...tileRect(art.factory, "factory", 7), 180, 0, 600, 540);
  for (const side of [-1, 1]) {
    const swing = oddSwing(time, side, reduced);
    if (swing > 0)
      room(ctx, art.factory, {
        bounds: eastDoors[5][Number(side > 0)], side, sheet: "factory",
        tile: 7, hinged: true,
      }, { swing });
  }
  const dark = ctx.createRadialGradient(480, 396, 16, 480, 380, 400);
  dark.addColorStop(0, "#05081118");
  dark.addColorStop(0.55, "#08060f69");
  dark.addColorStop(1, "#030307bc");
  ctx.fillStyle = dark;
  ctx.fillRect(180, 0, 600, 540);
  const red = ctx.createRadialGradient(622, 84, 3, 622, 84, 235);
  red.addColorStop(0, "#ff43197a");
  red.addColorStop(1, "#90120400");
  ctx.fillStyle = red;
  ctx.fillRect(380, 0, 400, 320);
  ctx.restore();
  ctx.save();
  actorSpace();
  for (const [i, at] of oddTiming.passes.entries()) {
    const u = (time - at) / (0.37 - i * 0.028);
    if (u >= 0 && u < 1) crossingShade(event.figure, i, u);
  }
  drawFootprints(ctx, event.trail, time);
  ctx.restore();
}

function crossingShade(figure, i, u) {
  const side = i % 2 ? -1 : 1;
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

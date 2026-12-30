// Lift encounters use real seconds, like the door motor. The attack clock
// stops on the last accepted press, even if the latch is still moving.
function snareStop(level, kind, chapter, reduced) {
  const hook = kind === "hook";
  const contact = hook ? 1.92 : 3.35;
  const release = contact + (hook ? 0.38 : 2.95);
  const deadline = release + (hook ? 6.1 : 5.4) - 0.16 * chapter + (reduced ? 1.5 : 0);
  const ghost = { kind: "G", form: "guard", lane: 0, at: deadline };
  const actors = [ghost];
  if (!hook) {
    const at = release - 0.12;
    actors.unshift({
      kind: "H", skin: 1, lane: 0.72, at,
      panic: { notice: contact, runAt: contact + 2, walkAt: contact + 1.64, arrival: at, side: -1 },
    });
  }
  const { floor, hall, light, ambience, side, tier } = level;
  return {
    floor, hall, light, ambience, side, tier, chapter, actors, rate: 1,
    snare: {
      kind, contact, release, deadline,
      required: hook ? 14 + Math.ceil(chapter * 1.2) : 10 + chapter,
      taps: 0, lastTap: -Infinity, end: Infinity,
      // The motor starts to close, then the hook catches the right leaf.
      strokes: hook ? [{ start: contact - 0.39, end: contact, from: 0, to: 0.2 }] : [],
    },
  };
}

function planSnares(stops, chapter, reduced, haunting, random = Math.random) {
  if (chapter >= 6) return;
  const kinds = random() < 0.5 ? ["hook", "grab"] : ["grab", "hook"];
  for (const kind of kinds) {
    if (random() >= 0.37 + chapter * 0.075) continue;
    const choices = [];
    for (let i = 4; i < stops.length - 1; i++) {
      const s = stops[i];
      if (haunting && [haunting.index, haunting.index + 1, haunting.echo].includes(i)) continue;
      if (stops.slice(i - 1, i + 2).some(a => a.phantom || a.snare)) continue;
      if (s.mutant || s.snare || s.phantom || s.scare || s.bait || s.incident || s.actors.some(a =>
        a.seat || a.trail || a.trip || a.falseReflection || a.tail || a.act || a.grab)) continue;
      const count = s.actors.filter(a => a.kind === "H").length;
      if (count === (kind === "hook" ? 0 : 1)) choices.push(i);
    }
    if (!choices.length) continue;
    const i = choices[Math.floor(random() * choices.length)];
    stops[i] = snareStop(stops[i], kind, chapter, reduced);
  }
}

function tapSnare(s, now) {
  if (s.abandoned || now < s.release || now >= s.deadline || s.taps >= s.required) return false;
  s.lastTap = now;
  const last = ++s.taps === s.required;
  const initial = s.kind === "cart" ? .5 : s.kind === "hook" ? .2 : 0;
  const previous = s.strokes.at(-1);
  const start = Math.max(now, previous?.end ?? 0);
  const end = start + (last ? 0.23 : 0.105);
  // Leave enough room for a face between the doors until the chain snaps.
  const to = last ? 1 : initial + (0.77 - initial) * s.taps / (s.required - 1);
  s.strokes.push({ start, end, from: previous?.to ?? 0, to });
  if (last) s.end = end;
  return true;
}

function snareOutcome(s, now) {
  if (isFinite(s.end)) return now >= s.end ? "sealed" : "closing";
  return now >= s.deadline ? "caught" : "held";
}

if (typeof module !== "undefined")
  module.exports = { planSnares, snareStop, tapSnare, snareOutcome };

function updateSnare(s, prev, now) {
  const hook = s.kind === "hook";
  const { contact, release } = s;
  const crossed = at => prev < at && now >= at;
  const cart = s.kind === "cart";
  const line = s.kind === "line";
  const early = (line || s.kind === "grab") && now < contact;
  const active = now >= release && !isFinite(s.end);
  closeButton.disabled = !(early && now >= opening || active);
  closeButton.classList.toggle("pushed", now - s.lastTap < 0.085);
  let label = "";
  if (active) label = words.strain(s.required - s.taps);
  else if (now < release) {
    if (cart && now >= s.push-.18) label = words.toy;
    if (hook && now > 1.46) label = words.hooked;
    if (s.kind === "grab" && !early) label = words.shock;
  }
  if (el("hint").textContent !== label) el("hint").textContent = label;
  if (cart) updateTwins(s, prev, now);
  else if (s.kind === "phantom") {
    if (crossed(release)) fx.rush();
  } else if (line) {
    const a = stop.mutant;
    const reveal = a.reveal / npcRate;
    if (crossed(reveal - .34)) fx.shiftSignal(a, false);
    if (crossed(reveal)) fx.shiftSignal(a, true);
    if (crossed(contact)) {
      if (a.cast === 3) fx.drag(.5);
      else fx.chain(true);
      fx.rush();
    }
    if (now < reveal && Gait.step(a, prev * npcRate) !== Gait.step(a, now * npcRate))
      fx.step(a.mutation.depth + reveal - now, a.lane, false);
  } else if (hook) {
    if (crossed(contact - 0.43)) fx.chain(false);
    if (crossed(contact)) fx.chain(true);
  } else {
    const victim = stop.actors[0];
    if (crossed(contact - 0.92)) fx.rush();
    if (crossed(contact)) { fx.gasp(0); fx.drag(0.7); }
    if (crossed(contact + 1.04)) fx.stumble(0, 0.08, false);
    if (crossed(contact + 1.82)) fx.snap();
    if (crossed(victim.at)) boardPassenger(victim);
  }
  if (crossed(contact)) fx.dimLamp();
  if (crossed(release)) { fx.jamClick(false); if (hook) fx.rush(); }
  if (!cart && now >= release && active) {
    if (s.path) {
      const m = s.path.sample(now);
      if (Math.floor(m.contacts) > Math.floor(s.path.sample(prev).contacts))
        fx.step(m.left/2,0,m.speed>=2);
    }
  } else if (s.kind === "grab" && !isFinite(s.end)) {
    const fleeing = now > contact + 2;
    const period = fleeing || (now > contact - 0.92 && early) ? 0.18 : 0.57;
    if ((early || fleeing) && crossed(Math.floor(now / period) * period))
      fx.step(fleeing ? 0.7 : 2.4, -0.18, period < 0.2);
  }
  const outcome = snareOutcome(s, now);
  if (outcome === "held" || outcome === "closing") return;
  closeButton.disabled = true;
  el("hint").textContent = "";
  cab.style.removeProperty("--dip");
  if (outcome === "caught") return catchPlayer(stop.actors.at(-1));
  fx.latch();
  shut = s.end - closing;
  departure = { type: "leave", hold: 0 };
  leaveLanding();
}

// Hand-trimmed frames, anchored between the planted feet. The last four
// frames contain both bodies so the guard's hands wrap around the shirt.
const guardFrames = [
  [115, 0, 156, 360], [466, 0, 156, 360], [810, 0, 210, 360], [1172, 13, 196, 346],
  [94, 365, 200, 348], [445, 363, 204, 352], [785, 365, 220, 350], [1140, 369, 244, 346],
  [90, 717, 180, 369], [410, 719, 250, 367], [750, 739, 312, 341], [1110, 723, 300, 363],
];

function guardPose(s, time) {
  const age = time - s.contact;
  const hook = s.kind === "hook";
  const run = Math.max(0, time - s.release);
  const u = clamp(run / (s.deadline - s.release));
  let x = 0, h, frame, lift=0;
  if (time >= s.release) {
    const motion = s.path?.sample(time);
    const stride = motion?.contacts ?? 0;
    const progress = motion?.u ?? u;
    const base = hook ? 98 : 231;
    h = Perspective.approach(progress,base).height;
    x = hook ? 17*Math.sin(stride*Math.PI/2)*(1-progress) : -39*(1-smooth(progress*2.6));
    frame = hook ? 4 + Math.floor(stride*2)%4 : Math.floor(stride)%2;
    if (!reduced) lift = Math.sin(stride*Math.PI)**2 * 3;
  } else if (hook) {
    h = 70 + Math.min(time, 1.5) * 18.67;
    frame = age < -0.87 ? Math.floor(time / 0.48) % 2 : age < -0.43 ? 2 : 3;
  } else if (age < 0) {
    const rush = smooth((age + 0.92) / 0.92);
    h = 83 + time * 13 + 118 * rush;
    x = -h * 0.38 * (1 - rush);
    frame = age < -0.92 ? Math.floor(time / 0.48) % 2 : 4 + Math.floor(time * 11.76) % 4;
  } else if (age < 2) {
    frame = age < 0.38 ? 8 : age < 1.04 ? 9 : age < 1.79 ? 10 : 11;
    x = reduced ? 0 : Math.sin(age * 21) * 4;
    h = 246 + 12 * Math.sin(age * 3);
  } else {
    frame = 0;
    h = 231;
    x = -39;
  }
  const c = counterPose(s);
  if (c) {
    x += h*c.dx*.68;
    if (c.active) frame = 4+c.step%4;
  }
  const ground=Perspective.atHeight(h).feet;
  const feet=Math.max(h+12,ground+h*(c?.dy ?? 0));
  return { x, h, frame, feet, ground, lift, c };
}

function drawSnare(level, time) {
  const s = level.snare;
  if (s.kind === "cart") return drawTwins(s,time);
  const now = Math.min(time, isFinite(s.end) ? s.lastTap : s.deadline);
  if (s.kind === "line") return person(level.mutant, now * level.rate);
  const paint = ({ x, h, frame, feet, lift, c }, alpha) => {
    ctx.save();
    ctx.globalAlpha = alpha*(c?.alpha ?? 1);
    // The guard retains the hook in his fist even during a low charge.
    sprite([art.snare, ...guardFrames[frame]], 480 + x, feet, h, Math.min(1.14, 0.34 + h / 420), ctx, null, lift);
    ctx.restore();
  };
  ctx.save();
  actorSpace();
  if (!reduced && s.kind === "hook" && now > s.release + 0.14 && (now - s.release) % 1.02 < 0.43) {
    paint(guardPose(s, now - 0.13), 0.15);
    paint(guardPose(s, now - 0.065), 0.26);
  }
  const guard=guardPose(s,now);
  const layers=Perspective.layers();
  layers.add(guard.ground,()=>paint(guard,1));
  if (s.kind === "grab") {
    const a = level.actors[0];
    if (now < s.contact) {
      const left = 1.64 + (s.contact - now) * 0.57;
      layers.add(standingProjection(left).feet,()=>drawResident(
        { ...a, lane: .22*(1-smooth(now/s.contact)) },{phase:3.5*now},left));
    } else if (now >= a.panic.runAt && now < a.at) {
      const m=Gait.walk(a,now);
      layers.add(standingProjection(m.left??a.at-now).feet,()=>drawResident(projectLane(a),m,a.at-now));
    }
  }
  layers.draw();
  ctx.restore();
}

function snareShock(s, now) {
  const hit = at => now < at ? 0 : Math.max(0, 1 - (now - at) / 0.38);
  const shock = Math.max(hit(s.contact), hit(s.end - 0.21),
    s.kind === "grab" ? hit(s.contact + 1.04) : 0);
  const rush = s.kind === "hook" && now >= s.release ?
    hit(s.release + Math.floor((now - s.release) / 1.02) * 1.02) : 0;
  const force = 4 * shock + 1.7 * rush + 0.9 * hit(s.lastTap);
  return {
    x: Math.sin(now * 76) * force, y: Math.cos(now * 57) * force,
    dim: Math.max(shock, rush * 0.71) * (0.72 + 0.28 * Math.sin(now * 36)),
  };
}

// Compute the attachment in door coordinates, then draw links in the same
// square pixels as the guard so the hook keeps its shape on narrow screens.
function drawChain(s, now) {
  const flight = clamp((now - s.contact + 0.43) / 0.43);
  const drop = smooth((now - (s.end - 0.23)) / 0.23);
  if (!flight || drop >= 1) return;
  const p = guardPose(s, isFinite(s.end) ? s.lastTap : now);
  // Follow the fist on the viewer's left, including the backswing.
  const hand = [[-0.05, 0.68], [-0.21, 0.67], [-0.11, 0.67], [-0.24, 0.69], [-0.22, 0.76]];
  const [dx, dy] = hand[p.frame - 3];
  const x = p.x + p.h * dx, y = p.feet - p.h * dy;
  const edge = (elevator.width / 2 - 17) * (1 - ratchetPosition(s, now, reduced, 1));
  const tip = edge * layout.aspect - 7;
  const tx = x + (tip - x) * flight;
  const ty = y + (345 - y) * flight - 72 * Math.sin(flight * Math.PI) + drop * 222;
  const slack = reduced ? 12 : 16 + 9 * Math.sin(now * 23) + 36 * (1 - flight);
  const links = Math.max(3, Math.ceil(Math.hypot(tx - x, ty - y) / 9));
  ctx.save();
  actorSpace();
  ctx.translate(480, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-tip - 7, 0, 2 * (tip + 7), 540);
  ctx.clip();
  for (let i = 0; i < links; i++) {
    const u = (i + 0.5) / links;
    const angle = Math.atan2(ty - y + 4 * slack * (1 - 2 * u), tx - x);
    ctx.beginPath();
    ctx.ellipse(x + (tx - x) * u, y + (ty - y) * u + 4 * slack * u * (1 - u),
      6.5, i % 2 ? 1.3 : 3.6, angle, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#100d0c";
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = i % 2 ? "#726357" : "#b6a997";
    ctx.stroke();
  }
  ctx.restore();
  ctx.translate(tx, ty);
  ctx.rotate((flight - 1) * 5 - drop * 2);
  ctx.scale(flight, flight);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.lineTo(1, -26);
  ctx.bezierCurveTo(6, -51, 37, -42, 26, -18);
  ctx.lineTo(16, -11);
  for (const [color, width] of [["#100909", 14], ["#624132", 10], ["#998675", 6], ["#d6c4a8", 2]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.translate(-0.6, -0.7);
  }
  ctx.restore();
}

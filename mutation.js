// Reserve ordinary landings only. Keep the last passenger's original boarding
// time and measure the remaining input window in real seconds, even on fast floors.
function planMutations(stops, chapter, seal, reduced, haunting, random = Math.random) {
  if (chapter !== 3 && chapter !== 5) return;
  const ward = chapter === 3;
  const pool = [];
  for (let i = 2; i < stops.length - 1; i++) {
    const s = stops[i];
    if (s.odd || s.phantom || s.bait || s.scare || s.incident || s.snare || s.mutant ||
        (haunting && [haunting.index, haunting.index + 1, haunting.echo].includes(i)) ||
        s.actors.some(a => a.trip || a.grab || a.seat || a.trail || a.pass || a.act ||
          a.approach || a.falseReflection || a.watchAt != null || a.tail ||
          (a.kind !== "H" && a.panic))) continue;
    const people = s.actors.filter(a => a.kind === "H");
    if (!s.actors.length || s.actors.length > people.length + 1) continue;
    pool.push({i, people, threat: s.actors.length > people.length});
  }
  const roles = [0, 2, 3];
  const count = random() < (ward ? .55 : .8) ? 4 : 3;
  // A loose tube or chain may only jam the gate on an empty landing.
  const solo = pool.filter(f => !f.people.length);
  const line = solo[Math.floor(random() * solo.length)];
  if (!line) roles.push(1);
  const used = [];
  for (let n = 0; n < count; n++) {
    const free = pool.filter(f => used.every(i => Math.abs(i - f.i) >= 2));
    if (!free.length) break;
    const chases = free.filter(f => f.threat && f.people.length);
    // Prefer chases that cannot host the slower local omens.
    const urgent = chases.filter(f => f.people.some(a => a.panic) ||
      stops[f.i].actors.at(-1).entry);
    const choices = urgent.length ? urgent : chases.length ? chases : free;
    const floor = !n && line ? line : choices[Math.floor(random() * choices.length)];
    const {i, people} = floor;
    const distinct = roles.filter(role => !people.some(a => a.role === role));
    const options = distinct.length ? distinct : roles;
    const role = floor === line ? 1 : options[Math.floor(random() * options.length)];
    if (floor !== line) roles.splice(roles.indexOf(role), 1);
    used.push(i);
    const s = stops[i], rate = s.rate;
    const lead = people.at(-1);
    const margin = (ward ? .51 : .38) + .12 * (1 - i / stops.length) +
      random() * .06 + (reduced ? .55 : 0);
    const reveal = lead ? lead.at - (.22 + random() * .11) * rate : (2.45 + random() * .9) * rate;
    const a = {
      kind: "M", form: "mutation", cast: chapter, role, skin: role,
      lane: lead ? -(Math.sign(lead.lane) || s.side) * .88 : s.side * .38,
      reveal, rushAt: reveal + .18 * rate,
      at: (lead ? lead.at : reveal + .11 * rate) + (seal + margin) * rate,
      mutation: {rate, reduced, depth: lead ? 1.23 : 1.65},
    };
    if (floor === line) {
      const contact = reveal / rate + (ward ? .42 : .34) + (reduced ? .28 : 0);
      const required = (ward ? 9 : 12) + Math.floor(random() * 3);
      const deadline = contact + .45 + required / (reduced ? 2.65 : ward ? 3.85 : 4.35);
      a.rushAt = contact * rate;
      a.at = deadline * rate;
      a.mutation.depth = 2.5;
      s.snare = {kind: "line", contact, release: contact, deadline, required,
        taps: 0, lastTap: -Infinity, end: Infinity, strokes: []};
    }
    s.actors = [...people, a];
    s.mutant = a;
    delete s.dimAt;
  }
}

if (typeof module !== "undefined") module.exports = {planMutations};

function mutationPortrait(g, actor, x, y, size) {
  const img = actor.cast === 3 ? art.minatoFaces : art.kuroganeFaces;
  const side = img.width / 2;
  g.drawImage(img, actor.role % 2 * side, (actor.role >> 1) * side, side, side,
    x - size / 2, y - size * .44, size, size);
}

// Both tethers originate on the attacking body, not its old position.
function linePose(c,x,y,h) {
  if (!c) return {x,y,h};
  const depth = counterDepth(c,.52);
  const reach = Math.max(0,552-h)*depth;
  return {x:480+(x-480)*(1-depth)+h*c.dx*.68, y:y+reach*.67+h*c.dy, h:h+reach};
}

// The disguise tears from the face down. Both bodies keep the same floor
// contact throughout the change, including the reflection in the tiles.
function drawMutation(g, actor, m, x, y, h, light) {
  const {role, cast} = actor;
  const ward = cast === 3;
  const human = castFrame(actor, m.phase);
  if (!m.ghost) {
    sprite(human, x, y, h, light, g);
    return;
  }
  const c = counterPose(stop?.snare);
  ({x,y,h} = linePose(c,x,y,h));
  if (c?.move === "crawl") {
    counterCrawl(c,x-h*c.dx,Math.min(551,y),h,light*1.23);
    return;
  }
  const row = c?.active ? c.step%2 : (Math.floor(m.phase) & 2) >> 1;
  const frame = [ward ? art.minatoShift : art.kuroganeShift, role * 384 + 2, row * 512 + 2, 380, 505];
  const change = smooth(m.age / .18);
  const pulse = reduced ? 0 : Math.sin(m.phase * Math.PI);
  const lunge = h * (1 + .018 * pulse * change);
  if (change < 1) {
    g.save();
    const cut = y - h * (1 - change * 1.3);
    g.beginPath();
    g.moveTo(x - h, cut);
    for (let j = -10; j <= 10; j++)
      g.lineTo(x + h * j / 20, cut + Math.sin(13 * j + change * 8) * .06 * h);
    g.lineTo(x + h, cut);
    g.lineTo(x + h, y + 2 * h);
    g.lineTo(x - h, y + 2 * h);
    g.closePath();
    g.clip();
    sprite(human, x, y, h, light, g);
    g.restore();
    g.save();
    g.rect(x - h, y - 2 * h, 2 * h, 4 * h);
    g.clip("evenodd");
  }
  sprite(frame, x, y, lunge, light * 1.09, g);
  if (change < 1) g.restore();
  if (reduced) return;
  const head = y - lunge * .84;
  if (role === 0 || (!ward && role === 2)) {
    const arc = role === 2;
    const color = ward ? "#ffe6ae" : arc ? "#c9eaff" : "#ff781f";
    const intensity = ward ? 1 - .6 * m.u : arc ? 1 - smooth(Math.abs(m.u - .28) / .19) : .8;
    g.save();
    g.globalAlpha *= intensity * change;
    const glow = g.createRadialGradient(x, head, 0, x, head, h * .35);
    glow.addColorStop(0, color + "9a");
    glow.addColorStop(1, color + "00");
    g.fillStyle = glow;
    g.fillRect(x - h * .4, head - h * .4, h * .8, h * .8);
    if (!ward) {
      g.strokeStyle = color;
      for (let j = 0; j < 22; j++) {
        const k = (m.age * 2.6 + j * .373) % 1;
        const dx = Math.sin(19 * j) * h * .37;
        const dy = (arc ? Math.cos(j * 7) : k * .85 - .4) * h * .46;
        g.beginPath();
        g.moveTo(x + dx * k, head + dy * k);
        g.lineTo(x + dx * (k + .06), head + dy * (k + .06));
        g.stroke();
      }
    }
    g.restore();
  }
  if (ward && role === 3) {
    g.fillStyle = "rgba(0,0,0," + (.94 * (1 - smooth(Math.abs(m.u - .43) / .155))) + ")";
    g.fillRect(-960, 0, 2880, 540);
  }
}

// Paint in the same space as the actor, then follow each door leaf as
// individual ratchet strokes shorten the line. The last stroke snaps it.
function drawTether(a, s, now) {
  const reveal = a.reveal / npcRate;
  const flight = smooth((now - reveal) / (s.contact - reveal));
  const drop = smooth((now - s.end + .23) / .23);
  if (!flight || drop === 1) return;
  const m = Gait.walk(a, (isFinite(s.end) ? s.lastTap : now) * npcRate);
  const {height, feet} = standingProjection(m.left);
  const h = height * chapters[a.cast].height[a.role];
  const center = 480 + height * projectLane(m).lane * .235;
  const tube = a.cast === 3;
  const c = counterPose(s);
  const body = linePose(c,center,feet,h);
  ctx.save();
  actorSpace();
  for (const side of [-1, 1]) {
    const x = body.x + side * body.h * .15;
    const y = c?.move === "crawl" ? Math.min(551,body.y)-body.h*.2 : body.y-body.h*.61;
    const gap = (elevator.width / 2 - 17) * (1 - ratchetPosition(s, now, reduced, side));
    const tx = x + (480 + side * gap * layout.aspect - x) * flight;
    const ty = y + (346 - y) * flight - 58 * Math.sin(Math.PI * flight) + drop * 235;
    const sag = 27 + (reduced ? 0 : 10 * Math.sin(now * 24 + side)) + 50 * (1 - flight);
    for (const [width, ink] of [[tube ? 6 : 10, "#160f0d"], [tube ? 4 : 7, tube ? "#a68c79" : "#897968"], [2, tube ? "#691917" : "#241c19"]]) {
      ctx.setLineDash(!tube && width === 7 ? [7, 3] : []);
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + tx) / 2, (y + ty) / 2 + sag, tx, ty);
      ctx.stroke();
    }
  }
  ctx.restore();
}

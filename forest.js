// Supplemental Aone calls. Shuffle each deck independently and carry it
// across terminals. Reaching an unknown halt never replaces a village.
function forestCalls(stops, history, reduced, random = Math.random) {
  function draw(key, values) {
    const deck = history[key] ??= { left: [] };
    if (!deck.left.length) deck.left = [...values];
    const choices = deck.left.filter(v => v !== deck.last);
    deck.last = choices[Math.floor(random() * choices.length)];
    deck.left.splice(deck.left.indexOf(deck.last), 1);
    return deck.last;
  }
  const offset = stops[0].number - 1;
  const heat = offset / (offset + 28);
  const three = random() < 0.24 + heat * 0.42;
  const gaps = three ? [[2,4,7],[2,5,7],[3,5,7]] :
    [[2,5],[2,6],[3,6],[3,7],[4,6],[4,7]];
  const slots = gaps[Math.floor(random() * gaps.length)];
  const route = [];
  for (const [i, stop] of stops.entries()) {
    if (slots.includes(i)) {
      const hall = draw("backdrops", [0,1,2]);
      const role = draw("spirits", [0,1,2]);
      const omen = draw("omens", ["train","glass","march","dark"]);
      const fault = draw("faults", ["pressure","power","relay","rebound"]);
      const side = random() < 0.5 ? 1 : -1;
      const forest = forestEvent({hall, role, omen, fault, side}, heat, reduced, random);
      // Cut the motor early, before revealing anything on the destination blind.
      const incoming = route.at(-1);
      incoming.ride = "brake";
      incoming.duration = 3.65;
      route.push({
        chapter: 7, name: "???", hall, side, forest, actors: [],
        road: 3, duration: 4.3, number: offset + route.length + 1,
      });
    }
    stop.number = offset + route.length + 1;
    route.push(stop);
  }
  return route;
}

function forestEvent(spec, heat, reduced, random = Math.random) {
  const { role, fault, side } = spec;
  const extra = Math.round(heat * 4);
  // Each group lights one switch. Green resets the circuit or releases
  // the left door brake. Orange engages the closing motor.
  const groups = fault === "pressure" ? [14 + extra + Math.floor(random() * 3)] :
    fault === "power" ? [5, 9 + extra] :
    fault === "rebound" ? [6, 3, 7 + extra] :
    random() < 0.5 ? [4, 3, 5 + extra] : [3, 4, 3, 3 + extra];
  const release = 3.9 + random() * 0.62;
  const total = groups.reduce((sum,n) => n + sum, 0);
  const deadline = release + 6.35 + 0.65 * (groups.length - 1) - heat * 0.78 + (reduced ? 2 : 0);
  return {
    ...spec, groups, total, release, deadline, taps: 0,
    last: -Infinity, leak: Infinity, end: Infinity,
    figure: { kind: "G", cast: 7, forest: true, role, lane: side, at: deadline },
  };
}

function forestCue(e) {
  let taps = e.taps;
  for (const [i, count] of e.groups.entries()) {
    if (taps < count) return { green: (e.groups.length - i) % 2 === 0, left: count - taps, i };
    taps -= count;
  }
  return null;
}

function forestStep(e, now) {
  if (Number.isFinite(e.end)) return now >= e.end ? "safe" : "sealing";
  if (now >= e.deadline) return "caught";
  if (now < e.release) return "warning";
  // Pressure bleeds off during a pause. An uninterrupted sequence is
  // fastest, but a missed tap never wipes out an entire group.
  if (e.fault === "pressure" && now >= e.leak) {
    const loss = 1 + Math.floor((now - e.leak) / 0.65);
    e.leak += loss * 0.65;
    e.taps = Math.max(0, e.taps - loss);
  }
  return "active";
}

function forestTap(e, now, green) {
  if (forestStep(e, now) !== "active" || forestCue(e).green !== green) return false;
  e.last = now;
  e.leak = now + 0.85;
  e.taps++;
  if (e.fault === "rebound" && e.taps === e.groups[0]) e.bounce = now + .14;
  if (e.taps === e.total) e.end = now + 0.39;
  return true;
}

if (typeof module !== "undefined")
  module.exports = { forestCalls, forestEvent, forestCue, forestStep, forestTap, forestClosure };

// The buttons retain their physical positions, even during a false signal.
function forestControls(e, now) {
  const cue = now >= e.release && forestCue(e);
  el("railOpen").disabled = !cue?.green;
  closeButton.disabled = !cue || cue.green;
  const pack = words.rail;
  const hint = el("hint");
  const label = cue ? pack.tap(cue.green, cue.left) :
    now < 1.54 ? pack.unknown : now < e.release ? pack[e.fault] : "";
  if (hint.textContent !== label) hint.textContent = label;
  const signal = cue ? (cue.green ? "green" : "orange") : undefined;
  if (signal === cab.dataset.signal) return;
  if (signal) cab.dataset.signal = signal;
  else delete cab.dataset.signal;
}

function pressForest(green) {
  const e = stop.forest;
  if (state !== "visit" || !forestTap(e, t, green)) return;
  const next = forestCue(e);
  fx.railPulse(green, !next || next.green !== green);
  forestControls(e, t);
  if (!next) fx.door(false, e.end - t);
}

function updateForest(e, prev, now) {
  const crossed = at => prev < at && now >= at;
  const outcome = forestStep(e, now);
  if (crossed(0.58)) fx.forestOmen(e.omen, e.side, e.hall);
  if (chapter===metroId) for (const beat of Metro.beats[e.omen])
    if (crossed(beat.at)) fx.metroHit(beat,e.side);
  if (crossed(e.release - 1.13)) fx.door(true, 0.62);
  if (crossed(e.release - 0.52)) fx.steelSlam(e.side, 2);
  if (crossed(e.release)) fx.jamClick(false);
  if (crossed(e.bounce)) fx.steelSlam(e.side, 1);
  if (outcome === "active") {
    if (e.path) {
      const m = e.path.sample(now);
      if (Math.floor(m.contacts) > Math.floor(e.path.sample(prev).contacts))
        fx.railPanic(m.u,e.side);
    }
    if (crossed(e.release + (e.deadline-e.release)*0.57)) fx.unmask(e.side);
    if (crossed(e.release + (e.deadline-e.release)*0.81)) fx.rush();
  }
  if (outcome === "safe" || outcome === "caught") {
    delete cab.dataset.signal;
    el("railOpen").disabled = closeButton.disabled = true;
    el("hint").textContent = "";
    if (outcome === "caught") return catchPlayer(e.figure);
    fx.latch();
    shut = e.end - closing;
    return leaveLanding();
  }
  forestControls(e, now);
}

// Motion of each train door leaf. The two brakes seize independently.
function forestClosure(e, now, side, reduced) {
  const easing = u => Math.min(1, Math.max(0, u));
  const age = now - e.release;
  const jam = side === e.side ? 0.25 : 0.05;
  if (age < 0) {
    const open = easing((age + 1.13) / 0.62);
    return 1 - (1 - jam) * open * open;
  }
  const bite = easing((now - e.last) / 0.145);
  let taps = Math.max(0, Math.min(e.taps - (1 - bite), e.total - 1));
  if (e.fault === "power") taps = Math.max(0, taps - e.groups[0]);
  const count = e.total - 1 - (e.fault === "power" ? e.groups[0] : 0);
  let u = taps / count;
  if (e.fault === "relay") u = easing(1.2 * u - (side === e.side ? 0.2 : 0));
  // One brake kicks back first. Green holds the emergency release,
  // orange drives the doors shut again. The counter never loses a tap.
  if (e.fault === "rebound") {
    const [first, reset, final] = e.groups;
    const recoil = e.bounce == null ? 0 : easing((now - e.bounce -
      (side === e.side ? 0 : .09)) / (reduced ? .42 : .23));
    const pushed = easing(taps / first);
    const recovery = easing((taps - first - reset) / (final - 1));
    u = pushed - recoil * (side === e.side ? .95 : .57) * (1 - recovery);
  }
  const slip = reduced ? 0 : (1-bite)*0.031*Math.sin(19*bite);
  const held = jam + u * (0.81 - jam) + slip;
  return held + (1-held)*easing(1 - (e.end-now)/0.39);
}

// A separate close-up animation for each spirit. Swap the painted expressions
// in place, with a short exposure overlap between adjacent negatives.
// Feather only the glass reflections. Cache the small negatives so the
// canvas never has to filter the whole carriage or read pixels per frame.
const forestPrints = new Map();
function forestPrint(role, pose) {
  const key = 4*role + pose;
  if (forestPrints.has(key)) return forestPrints.get(key);
  const print = document.createElement("canvas");
  print.width = print.height = 320;
  const g = print.getContext("2d");
  const cell = art.lostFaces.width / 4;
  g.drawImage(art.lostFaces,pose*cell+3,role*cell+3,cell-6,cell-6,0,0,320,320);
  const fog = g.createRadialGradient(160,153,46,160,153,155);
  fog.addColorStop(0,"#000");
  fog.addColorStop(0.42,"#000e");
  fog.addColorStop(0.78,"#0005");
  fog.addColorStop(1,"#0000");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = fog;
  g.fillRect(0,0,320,320);
  forestPrints.set(key,print);
  return print;
}

function forestFace(g, role, frame, x, y, size, roll, opacity, soft = true) {
  if (opacity <= 0) return;
  const cell = art.lostFaces.width / 4;
  const column = Math.floor(frame);
  g.save();
  g.translate(x,y);
  g.rotate(roll);
  g.scale(size,size);
  const alpha = g.globalAlpha * opacity;
  const expose = (n, weight) => {
    g.globalAlpha = alpha * weight;
    if (soft) g.drawImage(forestPrint(role,n),-0.5,-0.5,1,1);
    else g.drawImage(art.lostFaces, n * cell + 3, role * cell + 3,
      cell - 6, cell - 6, -0.5, -0.5, 1, 1);
  };
  expose(column, 1);
  if (column < 3 && frame > column) expose(column + 1, frame - column);
  g.restore();
}

function forestScare(actor, age, shake) {
  const pose = reduced ? 3 : smooth(age/0.13) + smooth((age-0.21)/0.09) + smooth((age-0.43)/0.1);
  const size = reduced ? 542 : 490 + smooth(age/0.22)*80 + smooth((age-0.45)/0.18)*152;
  forestFace(ctx, actor.role, pose, 480 + shake, 277,
    size, reduced ? 0 : 0.11 * actor.lane * Math.sin(age * 8), 1, false);
}

const spiritRows = [
  [1,432, [44,297],[304,294],[600,294],[897,301]],
  [435,426, [34,292],[327,256],[591,285],[885,313]],
  [867,444, [30,252],[304,243],[554,315],[869,330]],
];
function forestSpirit(e, pose, x, feet, h, light, flip = false) {
  const [sy, sh, ...frames] = spiritRows[e.role];
  const [sx, sw] = frames[pose];
  sprite([art.lostSpirits,sx,sy,sw,sh,flip], x, feet, h, light);
}

function forestPlatform(e, dx, time, visiting) {
  ctx.save();
  ctx.translate(dx,0);
  if (chapter===metroId) metroLostPlatform(e,time,visiting);
  else ctx.drawImage(art.lostPlatform, 3, 418*e.hall+3, 1248, 408, -130,75,1220,400);
  if (!visiting) {
    ctx.restore();
    return;
  }
  const age = time - e.release;
  const p = clamp(age / (e.deadline - e.release));
  const mist = reduced ? 0 : Math.sin(time * 1.3) * 44;
  oddGlow(473 + mist,337,154,"#9facb52c");
  if (age < -0.64) {
    const u = smooth((time-0.52)/2.25);
    if (chapter===metroId) metroOmen(e,time);
    else if (e.omen === "train") {
      // A second carriage passes on the platform itself. Its passengers
      // stare back through a row of braced, lit windows.
      const track = reduced ? 0 : e.side * (u - 0.5) * 2260;
      const a = smooth(u*6) * smooth((1-u)*6);
      ctx.globalAlpha = a;
      ctx.fillStyle = "#191e1d";
      ctx.fillRect(track-94,100,1150,320);
      ctx.fillStyle = "#563127";
      ctx.fillRect(track-94,346,1150,23);
      for (let i=0;i<6;i++) {
        const left = track - 73 + i*188;
        ctx.fillStyle = "#777268";
        ctx.fillRect(left-3,156,156,148);
        ctx.fillStyle = "#040708";
        ctx.fillRect(left,159,150,142);
        ctx.save();
        ctx.beginPath();
        ctx.rect(left,159,150,142);
        ctx.clip();
        forestFace(ctx, e.role, smooth(u)*3, left+75,232,144,0,0.94);
        ctx.restore();
        ctx.fillStyle = "#282a27";
        ctx.fillRect(left,201,150,4);
      }
      ctx.globalAlpha = 1;
    } else if (e.omen === "march") {
      const lineup = smooth(u*4) * smooth((1-u)*4);
      for (let i=-2;i<=2;i++) {
        const x = 480 + i*81 + (reduced ? 0 : (u-0.5)*88*e.side);
        ctx.globalAlpha = lineup;
        forestSpirit(e, u < 0.65 ? (Math.floor(time*3)+i+2)%2 : 2,
          x,415,151,u<0.65 ? 0.19 : 0.66,i%2===0);
      }
      ctx.globalAlpha = 1;
    } else if (e.omen === "glass") {
      for (const side of [-1,1]) {
        const f = clamp((time - (side === e.side ? 0.53 : 1.34)) / 1.41);
        forestFace(ctx,e.role,3*smooth(f),480+side*79,222,129,0.1*side,Math.sin(f*Math.PI));
      }
    } else {
      ctx.fillStyle = "#010205ed";
      ctx.fillRect(0,90,960,400);
      forestFace(ctx,e.role,2*smooth(u),480 + e.side * 74,218,144,0,
        smooth(u*3) * smooth((1-u)*3));
    }
  } else {
    // The hood advances in sudden strides. The monk freezes mid-prayer.
    // The mask crosses the platform and drops almost to the floor.
    const motion = e.path?.sample(time);
    const stride = motion?.contacts ?? 0;
    const phase = Math.floor(stride)%2;
    const c = counterPose(e);
    const progress = motion?.u ?? 0;
    const surge = progress / (3 - 2*progress);
    const pose = progress < .45 ? phase : 2+phase;
    const plane=Perspective.approach(progress,138,Perspective.rail);
    const height=plane.height;
    const x = 480 + (reduced ? 0 : e.side * (1-p) *
      (e.role === 2 ? 76*Math.sin(p*12) : 9*Math.sin(stride*Math.PI)));
    ctx.globalAlpha = smooth((age+0.64)/0.34);
    if (c) {
      // The mask dives off the platform, the others break their vigil.
      ctx.save();
      ctx.globalAlpha *= c.alpha;
      const feet = Math.max(plane.feet+height*c.dy, 95+height);
      ctx.translate(x+height*c.dx*.54,feet-height*.5);
      ctx.rotate(c.roll*.57);
      forestSpirit(e,2+(c.active ? c.step%2 : Math.floor(stride)%2),0,height*.5,height,.74+.42*surge,c.side<0);
      ctx.restore();
    } else forestSpirit(e,pose,x,plane.feet,height,0.51+0.6*p,Math.floor(stride/2)%2===1);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Keep the live controls and warning lamps outside the blackout. Ghosts
// can appear on the inside of a pane while a figure is still on the platform.
function forestCabin(e, now) {
  const age = now - e.release;
  const p = clamp(age / (e.deadline - e.release));
  const fading = smooth((e.end-now)/0.32);
  const dark = e.fault === "power" && e.taps < e.groups[0];
  const cutAt = e.omen === "dark" ? 0.6 : e.release - 1.4;
  const cut = smooth((now-cutAt)/0.23) * (1-smooth((age+0.7)/0.28));
  const pulse = reduced ? 0 : Math.pow(Math.max(0,Math.sin(now*8.3)),6);
  const blackout = e.omen === "dark" || e.omen === "march" || dark;
  const dim = Math.max(cut * (reduced ? 0.46 : blackout ? 0.99 : 0.58),
    dark && age >= -0.65 ? 0.55 : 0, age>=0 ? pulse*0.22 : 0);
  ctx.save();
  ctx.globalAlpha = dim * fading * (chapter===metroId && age<0 ? .59 : 1);
  ctx.fillStyle = "#010307";
  ctx.fillRect(0,0,960,540);
  ctx.globalAlpha = fading;
  if (age > -0.7) {
    if (e.bounce != null && !reduced) {
      const after = now - e.bounce;
      if (after >= 0 && after < .5) {
        ctx.fillStyle = "rgba(1,6,8," + .65 * (1 - smooth(after/.5)) + ")";
        ctx.fillRect(0,0,960,540);
      }
    }
    oddGlow(480,72,140, dark ? "#ba211d9c" : "#c038184f");
    if (dark) oddGlow(480,401,183,"#ae211849");
  }
  if (chapter===metroId) metroHaunt(e,now);
  else if (e.omen === "dark" && now < 2.75) {
    const glimpse = smooth((now-1.18)/0.5) * smooth((2.75-now)/0.53);
    forestFace(ctx,e.role,2*smooth((now-1.38)/0.9),480-e.side*78,219,
      154,0.13*e.side,0.64*glimpse);
  }
  if (age >= 0) {
    const reveal = smooth((p-0.23)/0.16) * smooth((0.81-p)/0.17);
    const side = e.side;
    const frame = smooth((p-0.28)*10) + smooth((p-0.43)*10) + smooth((p-0.59)*10);
    for (const sign of [side,-side]) {
      const closed = forestClosure(e,now,sign,reduced);
      const edge = 480 + sign * 159 * (1-closed);
      const x = edge + sign*79;
      ctx.save();
      ctx.beginPath();
      ctx.rect(324,105,312,368);
      ctx.clip();
      ctx.beginPath();
      ctx.roundRect(x-59,133,118,207,10);
      ctx.clip();
      forestFace(ctx, e.role, frame, x, 224 + (reduced ? 0 : 10*Math.sin(age*3)),
        154 + p*78, sign*0.084, reveal * (side===sign ? 0.89 : 0.48));
      ctx.restore();
    }
    if (p>0.76) {
      const u = smooth((p-0.76)/0.24);
      ctx.fillStyle = "rgba(7,2,5," + u*0.71* fading + ")";
      ctx.fillRect(0,96,960,378);
      forestFace(ctx,e.role,2+smooth((p-0.87)/0.1),480,264,173+u*311,0,0.91*u);
    }
  }
  ctx.restore();
}

function forestSign(e, now) {
  const cue = forestCue(e);
  const active = now >= e.release && cue;
  ctx.fillStyle = active && cue.green ? "#beffb9" : "#ff865a";
  ctx.shadowColor = active && cue.green ? "#449650" : "#c53014";
  if (active) {
    const color = ctx.fillStyle;
    ctx.font = "bold 16px Mono";
    ctx.fillText(digits(cue.left),482,76);
    ctx.fillText((cue.i+1)+"/"+e.groups.length,551,76);
    ctx.save();
    ctx.translate(414,70);
    ctx.fillRect(-1,-7,2,14);
    for (const side of [-1,1]) {
      const edge = side * (cue.green ? 4 : 14);
      ctx.beginPath();
      ctx.moveTo(edge,-7);
      ctx.lineTo(edge,7);
      ctx.lineTo(side * (cue.green ? 14 : 4),0);
      ctx.fill();
    }
    ctx.restore();
    ctx.shadowBlur = 0;
    const left = (e.deadline-now)/(e.deadline-e.release);
    for (let i=0;i<24;i++) {
      ctx.fillStyle = i/24 >= left ? "#392321" : left < 0.3 ? "#ff4122" : color;
      ctx.fillRect(384+i*8,81,6,3);
    }
  } else {
    const signs = ["--  ???","88  ---","--  LOST","00  ???"];
    ctx.fillText(cue ? signs[reduced ? 0 : Math.floor(now*3)%4] : "LOCK",480,79);
  }
}

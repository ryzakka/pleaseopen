// Aone Line. One circuit visits every village once, with a new order and
// new passengers on the next circuit. All clocks start at the OPEN press.
const platforms = [
  "YUNOSAWA", "MIYAMAE", "TAKINO", "SHIOHAMA", "FURUKAWA",
  "KOSAKA", "MITANI", "SHIRANE", "KAMISATO",
];
// Draw spaced calls without replacement. A terminal separates circuits, but
// the deck survives it so the next village cannot repeat the last ambush.
function railAmbushes(offset, random, history) {
  const count = 2 + (random() < offset / (offset + 9) ? 1 : 0);
  const calls = new Map();
  let first = offset ? 0 : 2;
  for (let left = count; left; left--) {
    const last = 7 - 2 * (left - 1);
    const slot = first + Math.floor(random() * (last - first + 1));
    const deck = history.chases ??= { pool: [] };
    if (!deck.pool.length) deck.pool = ["shadow", "blackout", "flank"];
    const choices = deck.pool.filter(k => k !== deck.last && ![...calls.values()].includes(k));
    const kind = choices[Math.floor(random() * choices.length)];
    deck.pool.splice(deck.pool.indexOf(kind), 1);
    deck.last = kind;
    calls.set(slot, kind);
    first = slot + 2;
  }
  return calls;
}

function railRoute(reduced, offset = 0, random = Math.random, history = {}) {
  const calls = railAmbushes(offset, random, history);
  const take = bag => bag.splice(Math.floor(random() * bag.length), 1)[0];
  const halls = [0,1,2,3,4,5,6,7];
  const play = [];
  const tricks = ["vanish", "relapse", "double", "swerve"];
  const signs = ["reflection", "crossing", "tunnel"];
  let lastTrick = -3, lastSign = -2, lastRole = -1;
  for (let i = 0; i <= 8; i++) {
    const n = offset + i;
    const heat = n / (n + 11);
    const chase = calls.get(i);
    const terminal = i === 8;
    const hall = terminal ? 8 : !n ? halls.shift() : take(halls);
    const side = random() < 0.5 ? 1 : -1;
    const actors = [];
    const empty = n === 1 || (!chase && n > 2 && random() < 0.18 && play.at(-1)?.actors[0]?.kind !== "G");
    const people = empty ? 0 : !n ? 1 : random() < heat * 0.28 ? 3 : random() < 0.41 ? 2 : 1;
    const danger = chase || empty || (n > 1 && random() < 0.36 + heat * 0.47);
    const ghostCount = !danger ? 0 : n > 1 && !chase && people < 3 && random() < heat * 0.38 ? 2 : 1;
    const roles = [0,1,2,3];
    let at = 4.82 - 1.72 * heat + random() * 0.68;
    for (let j = 0; !terminal && j < people + ghostCount; j++) {
      const ghost = j >= people;
      const lane = j % 2 ? -side : side;
      const start = 1.04 + j * (0.62 - 0.23 * heat) + random() * 0.18;
      if (j) at += !ghost ? 1.62 - 0.45 * heat :
        j > people ? 0.34 : 1.68 - 0.6 * heat + random() * 0.19 + (reduced ? 0.4 : 0);
      let role = take(roles);
      if (!j && lastRole === role) {
        role = take(roles);
        roles.push(lastRole);
      }
      if (!j) lastRole = role;
      if (ghost && chase) {
        const leader = actors[j - 1];
        // At least 540 ms to press after the final boarding, on top of
        // the 560 ms the doors need to block entry.
        at = leader.at + 1.42 - .32 * heat + random() * .08 + (reduced ? .48 : 0);
        const reveal = at - (1.72 - .32 * heat + (reduced ? .48 : 0));
        if (chase === "shadow") role = leader.role;
        leader.runAt = leader.at - (chase === "blackout" ? .87 : 1.24);
        actors.push({
          kind: "G", cast: 7, role, lane, chase, heat, start, at, reveal, runAt: reveal,
          offset: 0, flank: lane,
        });
        continue;
      }
      let trick;
      if (ghost && j === people && n > 3 && i - lastTrick >= 3 && random() < 0.33 + heat * 0.46) {
        trick = take(tricks);
        if (trick === "double" && j) role = actors[j - 1].role;
        lastTrick = i;
      }
      const reveal = ghost ? at - (2.24 - heat * 0.87 + (reduced ? 0.35 : 0)) : Infinity;
      const run = ghost ? trick || random() < 0.4 + heat * 0.56 :
        danger && j === people - 1 && random() < 0.34 + heat * 0.45;
      actors.push({
        kind: ghost ? "G" : "H", role, cast: 7, at, start, heat, lane, reveal, trick,
        runAt: run ? at - 1.38 : Infinity,
        offset: [0, 76, -76, 118][j] * side,
        flank: j ? lane : 0,
      });
    }
    const ride = !chase && n > 1 && i - lastSign >= 3 && random() < 0.47 ? take(signs) : null;
    if (ride) lastSign = i;
    play.push({
      pursuer: chase ? actors.at(-1) : null,
      chapter: 7, hall, name: platforms[hall], number: n + 1, terminal, actors,
      side, ride, road: 1 + Math.floor(random() * 3), duration: 4.5 + random() * 0.9 - heat,
    });
  }
  return play;
}
// Time and footsteps follow the same path. The pursuer stays outside the
// doorway until its own arrival, independently of the boarding animation.
function chaseMotion(a, time) {
  const bound = v => Math.min(1, Math.max(0, v));
  const since = time - a.reveal;
  const advance = bound((time - a.start) / (a.reveal - a.start));
  let sprint = bound(since / (a.at - a.reveal));
  // Cover the platform in a burst, then close the last metre in a second
  // bound. Footfalls follow actual distance even during the feints.
  if (!a.platform && a.signal && !a.signal.reduced) {
    const q = sprint;
    switch (a.signal.id) {
      case 0: sprint = 1 - (1 - q) ** 2; break;
      case 1: sprint = .52 * bound(q / .30) + .48 * bound((q - .56) / .44); break;
      case 2: sprint = .52 * q + .48 * bound((q - .31) / .15); break;
      case 3: sprint = q - .046 * Math.sin(6 * Math.PI * q); break;
    }
  }
  const shadow = a.chase === "shadow", flank = a.chase === "flank";
  const rush = a.at - a.reveal;
  const startDepth = flank ? .46 : shadow ? .65 : .57;
  const approach = flank ? 0 : shadow ? advance :
    .44 * Math.min(1, advance * 1.7) + .56 * bound(1 + since / .36);
  let u = startDepth * approach + (flank && since >= 0 ? startDepth : 0)
    + (1 - startDepth) * sprint;
  const path = time >= a.signal?.path?.start ? a.signal.path : a.platform;
  const motion = path && time >= path.start ? path.sample(time) : null;
  if (motion) {
    u = 1 - motion.left / path.length;
    sprint = bound((u-startDepth)/(1-startDepth));
  }
  const lit = bound((advance - .08) * 2);
  // A double slips out on the side opposite the escaping passenger.
  const shift = shadow ? 102 * bound(1 + since / .41) :
    flank ? 204 - 108 * bound(since / .34) : 82;
  return {
    u, phase: motion ? (path.phase ?? 11) + 2 * motion.contacts : approach * 11 + sprint * rush * (10 + 2 * a.heat),
    running: since >= 0, ghost: since >= 0, hidden: flank && since < 0,
    light: (shadow ? .56 : .86) * lit + (since >= 0 ? .26 : 0),
    x: 480 + a.lane * shift * (1 - sprint ** 2),
  };
}

function railNearMiss(a, shut, seal) {
  if (a?.signal?.done) return a.at - shut <= .67;
  return !!a && a.at - shut >= seal - 1e-9 && a.at - shut <= 1.05;
}

if (typeof module !== "undefined") module.exports = { railRoute, platforms, chaseMotion, railNearMiss };

// Use the stop clock on both sides of departure. A late save can strike
// the window just as the train starts moving, never on the next platform.
function updateRailChase(a, prev) {
  const base = state === "travel" ? shut + closing : 0;
  const crossed = at => base + prev < at && base + t >= at;
  if (railNearMiss(a, shut, seal) && crossed(a.at)) fx.steelSlam(a.lane, 1);
  if (state !== "visit" || isFinite(shut)) return;
  if (crossed(a.reveal - .68)) fx.railWarning(a.chase, a.lane);
  if (crossed(a.reveal + .31)) fx.railPanic(.4, a.lane);
  if (crossed(a.reveal + .68)) fx.railPanic(.8, a.lane);
}

// One detail from the actual pursuer's portrait, always behind glass.
function railGlass(a, x, y, size, alpha) {
  const role = a.signal?.id ?? a.role;
  const col = role % 2, row = role >> 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(a.signal ? art.aoneFaces : art.railGhosts, col*627+4, row*627+4, 619,619,
    x-size/2,y-size/2,size,size);
  const mist = ctx.createRadialGradient(x,y,24,x,y,size*.5);
  mist.addColorStop(0, "#17242218");
  mist.addColorStop(1, "#050a0be5");
  ctx.fillStyle = mist;
  ctx.fillRect(x-size/2,y-size/2,size,size);
  ctx.restore();
}

function railChaseLight(a, age) {
  const since = age - a.reveal;
  const impact = age - a.at;
  const alarm = smooth((since + .64) / .24) * smooth((.44 - impact) / .43);
  if (alarm <= 0) return;
  ctx.save();
  if (a.chase === "blackout") {
    // Restore light before the sprint. Never hide the actual close window.
    const cut = smooth((since + .65)/.15) * smooth(-since/.15);
    ctx.fillStyle = "rgba(0,3,9," + cut * (reduced ? .27 : .96) + ")";
    ctx.fillRect(0,0,960,540);
  }
  ctx.globalAlpha = alarm;
  oddGlow(480+a.lane*144,124,134,"#b51a126e");
  oddGlow(480+a.lane*119,471,94,"#c1311c48");
  if (railNearMiss(a, shut, seal) && impact >= 0 && impact < .44) {
    // The pane finishes sliding while the blocked figure hits the glass.
    const closure = a.signal?.done ? signalClosure(a.signal, age) : smooth((age - shut) / closing);
    const x = 480 + a.lane * (79 + 159 * (1 - closure));
    ctx.beginPath();
    ctx.roundRect(x-58,133,116,207,10);
    ctx.clip();
    const slip = reduced ? 0 : 88 * (impact / .44) ** 2;
    railGlass(a,x,225 + slip,244, smooth(impact/.07)*.9);
  }
  ctx.restore();
}

function openRailDoors() {
  if (activeSignal()) return pressSignal(true);
  if (state === "visit" && stop.forest) return pressForest(true);
  if (!isRail(chapter) || state !== "platform") return;
  el("railOpen").disabled = true;
  state = stop.terminal ? "exit" : "visit";
  if (stop.terminal && chapter===7) el("endRun").hidden = false;
  el("hint").textContent = stop.terminal ? words.rail.exit : "";
  t = 0;
  fx.door(true);
  if (chapter===metroId) fx.metroTrain(stop.traffic,stop.side);
  else fx.platform(stop.hall);
}

function railTerminalReady() {
  const last = Math.max(0, passengers.length - 1) * exitSpacing();
  return lobbyTime(t) >= (passengers.length ? last + 3.4 : 0.5);
}

function railKeys(left = el("openKey"), right = el("key"), arrows = false) {
  for (const open of [true, false]) {
    const g = (open ? left : right).getContext("2d");
    g.clearRect(0, 0, 192, 192);
    for (const [r, colors] of [
      [95, ["#eee5c1","#736d5c","#211e18","#aca48a"]],
      [85, ["#0a0e0c","#242219"]],
      [74, open ? ["#88c897","#377853","#0b412b","#326040"] : ["#efac60","#ad4920","#551b13","#922e12"]],
    ]) {
      const paint = g.createLinearGradient(76,96-r,110,96+r);
      colors.forEach((c,i)=>paint.addColorStop(i/(colors.length-1),c));
      g.beginPath();
      g.arc(96,96,r,0,Math.PI*2);
      g.fillStyle = paint;
      g.fill();
    }
    g.fillStyle = "#fff1cd";
    if(arrows){
      g.save();
      g.translate(96,96);
      if(!open)g.scale(-1,1);
      g.fill(new Path2D("M-48 0L-3 -42V-14H45V14H-3V42Z"));
      g.restore();
    }else g.fill(new Path2D(open ? "M39 96L80 57V135ZM153 96L112 57V135ZM92 55H100V137H92Z" :
      "M47 57L84 96L47 135ZM145 57L108 96L145 135ZM92 55H100V137H92Z"));
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = i % 2 ? "#110b0526" : "#ffecc71c";
      g.fillRect(grainAt(i,9)*192,grainAt(i,4)*192,2,1);
    }
  }
}

function villageFrame(actor, step, ghost, running, rear = false) {
  if (!ghost && actor.bio?.traveller) return travellerFrame(step,rear);
  const pose = rear ? 3 : ghost ? (running ? 5 : 4) : running ? 2 : Math.floor(step) % 2;
  if (actor.cast===17) return metroFrame(actor.role,pose,step);
  const center = [180,411,636,874,1106,1345][pose];
  const y = [0,256,513,768,1024];
  return [art.villagers, center-97, y[actor.role], 194, y[actor.role+1]-y[actor.role],
    Math.floor(step / 2) % 2 === 1];
}

function railScare(actor, zoom, shake) {
  if (actor.cast===17 && !actor.signal) return metroScare(actor,zoom,shake);
  const img = actor.signal ? art.aoneFaces : art.railGhosts;
  const role = actor.signal?.id ?? actor.role;
  const size = 560 + zoom * 286;
  Fright.portrait(ctx,t,img, (role % 2) * 627 + 4, (role >> 1) * 627 + 4, 619, 619,
    480 - size / 2 + shake, 270 - size / 2, size, size);
}

function railLane(a, m) {
  const spread = smooth((m.u - 0.18) / 0.32) * (1 - smooth((m.u - 0.72) / 0.28));
  const flank = a.trick === "swerve" && !reduced ?
    a.lane * (2 * smooth((m.u - 0.32) / 0.24) - 1) : a.flank;
  return 480 + a.offset * (1 - smooth(m.u)) * (1 - spread) + 69 * flank * spread;
}

function railQueue(level, age) {
  const layers=Perspective.layers();
  for (let i = level.actors.length - 1; i >= 0; i--) {
    const a = level.actors[i];
    if (a.crossing && age<a.start) continue;
    if (a.paired) {
      if (a.kind==="H") queueStruggle(layers,level.clash,age);
      continue;
    }
    // The close-up replaces the figure outside as it strikes the glass.
    if (age >= a.at && (!blocked(a) || (a.chase && railNearMiss(a, shut, seal)))) continue;
    if (a.leap) {
      const time=Math.min(age,a.at);
      layers.add(leapFloor(a.leap,time),()=>drawLeaper(ctx,a.leap,time));
      continue;
    }
    const m = a.chase ? chaseMotion(a, age) : busWalk(a, Math.min(age, a.at));
    if (m.hidden && (a.chase || !reduced)) continue;
    const projection=Perspective.transit(7,a,level.hall,m.u);
    if (a.crossing) {
      const walk=smooth(m.u/.5);
      const x=metroDoor(level);
      m.x=x+(railLane(a,m)-x)*walk;
      projection.height+=(79-projection.height)*(1-walk);
      projection.feet+=(343-projection.feet)*(1-walk);
      m.light=Math.max(.58,m.light)*smooth((age-a.start)/.19);
    }
    layers.add(projection.feet,()=>railPerson(a,m,age,level.actors[i-1],projection));
  }
  layers.draw();
}

function railPerson(a,m,age,leader,{height,feet,p}) {
  const stride = Math.sin(m.phase * Math.PI / 2);
  const h = height * chapters[chapter].height[a.role];
  let x = m.x ?? railLane(a, m);
  if (a.chase === "shadow" && age < a.reveal) {
    x += (railLane(leader, busWalk(leader, age)) - 480) * smooth((a.reveal - age) / .41);
  }
  if (a.signal && m.ghost) {
    return drawSignalSpirit(a,m,x,feet,p,age,height);
  }
  if (a.cast===17) {
    ctx.fillStyle="#04060887";
    ctx.beginPath();
    ctx.ellipse(x,feet,h*.15,h*.023,0,0,Math.PI*2);
    ctx.fill();
  }
  const rect = villageFrame(a, m.phase, m.ghost, m.running);
  const lift=h*(m.running ? .026 : .009)*stride*stride;
  const light = (0.09 + m.light * (0.76 + 0.22 * p)) * (m.hidden ? 0.35 : 1);
  if (m.light < 1) oddGlow(x, feet - h * 0.58, h * 0.64, "#c6cfdb27");
  sprite(rect,x+stride*h*.012,feet,h,light,ctx,null,lift);
}

function railPlatform(level, dx, age, clock) {
  if (level.forest) return forestPlatform(level.forest, dx, age, state === "visit");
  ctx.save();
  ctx.translate(dx, 0);
  const hall = level.hall;
  if (chapter===metroId) metroPlatform(level,age,clock);
  else {
    const [sx, sy, sw, sh] = tileRect(art.platforms, "platforms", hall);
    ctx.drawImage(art.platforms, sx, sy, sw, sh, 287, 91, 386, 386);
    // Crossing signals alternate outside the sixth village.
    if (hall === 5) oddGlow(reduced || clock % 1 < 0.5 ? 324 : 360, 225, 23, "#ed4527aa");
    if (hall === 7 || hall === 2 || hall === 3) {
      const snow = hall === 7;
      ctx.fillStyle = snow ? "#d2e2e9aa" : "#cedeef45";
      for (let i = 0; i < 78; i++) {
        const v = reduced ? 0 : clock * (snow ? 0.09 : 1.28) * (0.8 + i % 4 / 7);
        const x = 292 + grainAt(i,37) * 366 + (snow ? Math.sin(i + v * 8) * 12 : 0);
        ctx.fillRect(x, 98 + (grainAt(i,51) + v) % 1 * 373, snow ? 2 : 1, snow ? 2 : 9);
      }
    }
  }
  nightAir.draw(ctx,level.scenery,age,287,91,386,386);
  if (!level.terminal) railQueue(level, age);
  else if (state === "exit") {
    for (const [i, a] of passengers.entries()) {
      const time = lobbyTime(t) - i * exitSpacing();
      if (time < 0 || time >= 3.4) continue;
      const p = time / 3.4;
      const plane=Perspective.project(p*2.54,Perspective.rail);
      const h=plane.height*chapters[chapter].height[a.role];
      ctx.globalAlpha = smooth((1-p)*4);
      sprite(villageFrame(a, time * 5.8, false, false, true),
        480 + (i % 2 ? -1 : 1) * (33 + p * 28), plane.feet, h, 0.8 - 0.42 * p);
    }
  }
  ctx.restore();
}

function railLandscape(stop, moving, u, elapsed, clock) {
  const distance = smooth(stop.ride === "brake" ? u / 0.89 : u);
  const travelX = reduced ? 0 : distance * 3072;
  if (chapter===metroId) metroSkyline(stop,moving,u,travelX);
  else {
    const road = stop.road;
    const far = 480 - (travelX * 0.26 % 768);
    // Reflected repeats avoid a jump in the distant ridgeline.
    for (let i = -1; i <= 2; i++) {
      const flip = (i + Math.floor(travelX * 0.26 / 768)) % 2;
      ctx.save();
      ctx.translate(far + i * 768, 0);
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(art.railLine, road % 2 * 768 + 3, (road >> 1) * 512 + 3,
        762,506,-384,42,768,512);
      ctx.restore();
    }
    ctx.fillStyle = "#04090e68";
    ctx.fillRect(0,0,960,540);
    if (moving && !reduced) {
      for (let i = 0; i < 4; i++) {
        const x = i * 388 - travelX % 388;
        ctx.fillStyle = "#080a0a";
        ctx.fillRect(x,0,16,480);
        ctx.fillStyle = "#594738";
        ctx.fillRect(x+1,111,3,320);
        ctx.fillRect(x,275,15,16);
      }
    }
  }
  if (!moving && stop.pursuer?.chase === "flank") {
    // The knocking face streaks past the side light. The cue in the door
    // itself is independent of the side windows cropped on narrow screens.
    const a = stop.pursuer;
    const f = (elapsed - a.reveal + .69) / .68;
    if (f > 0 && f < 1) {
      const x = 480 + a.lane * (reduced ? 379 : 470 - 260 * f);
      railGlass(a,x,227,196,.72 * smooth(f*5) * smooth((1-f)*5));
    }
  }
  if (!moving) railPlatform(stop, 0, elapsed, clock);
  else if (reduced) {
    if (u < 0.25 || u > 0.75) {
      ctx.globalAlpha = Math.abs(u - 0.5) * 4 - 1;
      railPlatform(u < 0.5 ? stop : stops[index+1], 0, u < 0.5 ? elapsed : 0, 0);
      ctx.globalAlpha = 1;
    }
  } else {
    if (travelX < (chapter===metroId || stop.forest ? 1100 : 700)) railPlatform(stop, -travelX, elapsed, elapsed);
    if (travelX > (chapter===metroId || stops[index+1].forest ? 1972 : 2372)) railPlatform(stops[index+1], 3072 - travelX, 0, 0);
  }
  if (moving && stop.ride && stop.ride !== "brake") {
    ctx.save();
    const show = smooth((u - 0.26) / 0.12) * smooth((0.76 - u) / 0.13);
    if (stop.ride === "crossing") {
      if (!reduced) oddGlow(1470 - travelX * 0.7, 202, 370, "#ba321dc0");
    } else {
      ctx.globalAlpha = show * (stop.ride === "tunnel" ? 0.98 : 0.44);
      ctx.fillStyle = "#040409";
      ctx.fillRect(0,0,960,540);
      if (stop.ride === "reflection") {
        ctx.globalAlpha = show * 0.48;
        sprite(villageFrame({role:stop.number%4,cast:chapter},0,true,false), 532,624,485,0.96);
      }
    }
    ctx.restore();
  }
}

function railDoors(closed, forest) {
  // The steel doors retract into pockets between the doorway and seats.
  for (const side of [-1,1]) {
    ctx.save();
    const position = forest ? forestClosure(forest,t,side,reduced) : closed;
    ctx.translate(480 + 159 * (1 - position) * side, 100);
    ctx.scale(side,1);
    const metal = ctx.createLinearGradient(0,0,7,375);
    for (const [p,color] of [[0,"#30332d"],[0.11,"#898778"],[0.57,"#4c524d"],[0.7,"#62655b"],[1,"#272b28"]])
      metal.addColorStop(p,color);
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.rect(0,0,163,380);
    ctx.roundRect(19,31,121,211,11);
    ctx.fill("evenodd");
    ctx.fillStyle = "#829b9921";
    ctx.fillRect(19,31,121,211);
    for (const [inset,color,width] of [[-4,"#bab08d",2],[-1,"#131711",6],[1,"#49483e",1]]) {
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.beginPath();
      ctx.roundRect(19+inset,31+inset,121-inset*2,211-inset*2,11);
      ctx.stroke();
    }
    ctx.fillStyle="#141514";
    ctx.fillRect(0,0,5,380);
    ctx.fillStyle="#a7a497";
    ctx.fillRect(6,0,1.5,380);
    ctx.fillStyle=chapter===metroId?"#512329":"#203b34";
    ctx.fillRect(8,288,152,19);
    ctx.fillStyle="#c49f5d";
    ctx.fillRect(8,310,152,3);
    for (let i=0;i<860;i++) {
      const x=grainAt(88,i)*160, y=grainAt(143,i)*380;
      const glass=x>17&&x<142&&y>32&&y<243;
      ctx.fillStyle=i%2?"#11090536":"#ffeac324";
      ctx.fillRect(x,y,glass?1.4:2,glass?3:1);
    }
    ctx.restore();
  }
}

function renderRail(stop, t, practiceClosed) {
  const moving = state === "travel", u = moving ? clamp(t / travel) : 0;
  const elapsed = moving ? shut + closing + t : t;
  const closed = practiceClosed ?? (moving || state === "platform" ? 1 :
    isFinite(shut) ? smooth((t - shut) / closing) : 1 - smooth(t / opening));
  ctx.drawImage(art.carriage,0,0,960,540);
  makerPlate(ctx, 326, 71, 39);
  if (chapter===metroId) {
    metroPosters();
    ctx.fillStyle="#161818";
    ctx.fillRect(583,59,62,28);
    ctx.fillStyle="#bdaf8e";
    ctx.font="bold 14px Mono";
    ctx.fillText("中央行",592,79);
  }
  ctx.fillStyle="#050c12" + (moving && stop.ride === "tunnel" ? "91" : "4b");
  ctx.fillRect(0,0,960,540);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(324,105,312,368,[12,12,0,0]);
  for (const x of [14,768]) {
    ctx.rect(x,161,178,64);
    ctx.rect(x,235,178,70);
  }
  ctx.clip();
  railLandscape(stop, moving, u, elapsed, practiceClosed == null ? busRun.clock : t);
  ctx.beginPath();
  ctx.rect(321,100,318,380);
  ctx.clip();
  const forest = !moving && stop.forest;
  const signal = !moving && stop.pursuer?.signal;
  const hit = practiceClosed == null && transitSlam();
  if (hit) slamFace(ctx,hit,480,263,202);
  railDoors(signal?.taps ? signalClosure(signal, t) : closed, forest);
  ctx.restore();
  if (hit) buckle(ctx,hit,480,0);
  if (chapter===metroId) metroCabin(stop,moving,u,elapsed,closed,practiceClosed==null ? busRun.clock : t);
  if (forest) forestCabin(forest, t);
  if (signal && t >= stop.pursuer.reveal && !isFinite(shut)) signalCabin(stop.pursuer, t);
  if (stop.pursuer && (!moving || railNearMiss(stop.pursuer, shut, seal)))
    railChaseLight(stop.pursuer, elapsed);
  Distress.paint(ctx,distressFrame,480,99,342,380);
  const level = moving ? stops[index+1] : stop;
  ctx.save();
  ctx.textAlign="center";
  ctx.shadowColor="#ec7b28";
  ctx.shadowBlur=6;
  ctx.font="bold 18px Mono";
  ctx.fillStyle="#ffc378";
  if (forest) forestSign(forest,t);
  else {
    const name = level.forest ? (u < 0.5 ? stops[index+2].name : "???") : level.name;
    const number = level.forest && u >= 0.5 ? "--" : digits(level.number);
    ctx.fillText(number + "  " + name, moving ? 492 : 480,79,174);
  }
  if (moving) ctx.fill(new Path2D("M380 66L391 73L380 80Z"));
  ctx.restore();

  const g = busFrame.getContext("2d");
  const {width:w,height:h} = busFrame;
  const x = (w-960)/2, y = (h-540)*0.38;
  const shake = reduced || !moving ? 0 : Math.sin(u*Math.PI);
  g.fillStyle="#0c0c0a";
  g.fillRect(0,0,w,h);
  g.save();
  Distress.camera(g,distressFrame,w/2,h/2);
  if (hit) slamCamera(g,hit,w/2,h/2);
  let jolt = 0;
  if (!reduced) {
    if (moving && stop.ride === "brake") jolt = 6 * Math.exp(-Math.abs(u-0.86)*21);
    if (railNearMiss(stop.pursuer, shut, seal) && elapsed >= stop.pursuer.at)
      jolt = 5 * Math.exp(-(elapsed - stop.pursuer.at)*11);
    if (signal && t >= stop.pursuer.reveal)
      jolt += 4 * Math.exp(-(t - stop.pursuer.reveal) * 11) + 3 * Math.exp(-(t - signal.last) * 15);
    if (forest?.bounce != null && t >= forest.bounce)
      jolt += 5 * Math.exp(-(t - forest.bounce)*9);
    if (forest && chapter===metroId) jolt += Metro.shock(forest,t);
    if (forest) jolt += 6 * Math.exp(-Math.abs(t-forest.release+0.52)*12)
      + 2 * Math.exp(-(t-forest.last)*13);
  }
  g.translate(w/2 + jolt*Math.sin(t*49),h/2+shake*1.6*Math.sin(t*24)+jolt*Math.cos(t*55));
  g.rotate(shake*Math.sin(t*6)*0.005);
  g.scale(1.012+jolt*0.004,1.012+jolt*0.004);
  g.translate(x-w/2,y-h/2);
  if (h>540) {
    g.drawImage(art.carriage,670,0,332,86,-x,-y,w,y+1);
    g.drawImage(art.carriage,540,884,590,54,-x,539,w,h-538-y);
    g.fillStyle="#080908a3";
    g.fillRect(-x,-y,w,y);
    g.fillRect(-x,540,w,h-540-y);
  }
  g.drawImage(scene,0,0);
  for (let i=stop.actors.length-1;i>=0;i--) {
    const a=stop.actors[i],age=elapsed-a.at;
    if (a.kind!=="H" || age<0 || age>1 || blocked(a)) continue;
    const phase=busWalk(a,a.at).phase+age*5.7;
    const height=(335+371*age)*chapters[chapter].height[a.role];
    sprite(villageFrame(a,phase,false,a.runAt<a.at),480+a.lane*smooth(age)*750,
      472+age*194-9*Math.abs(Math.sin(age*6.28)),height,1-age*0.64,g);
  }
  g.restore();
}

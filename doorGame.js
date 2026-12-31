// The latch continues to use the original event clock (including sounds,
// boarding, hit detection and animations). Only an active jam changes speed.
let drill = null;
let distressFrame = null;

// Only unlisted stops have a lead-in. Normal passengers and the mannequin
// inspection window must never give away the identity of the visitor.
function impendingJam() {
  if (reduced || singleSwitch(chapter) || chapter===shrineId || chapter===shinkId || chapter===ventId || chapter === shopId) return null;
  if (state === "travel" && stop.snag)
    return Distress.warning(stop.snag.release - (t-hold));
  if (state !== "visit" || isFinite(shut)) return null;
  const event = stop.odd || stop.forest || (stop.phantom && stop.snare);
  return event ? Distress.warning(event.release - t) : null;
}
let previousPattern = "";

function drillProgress(event) {
  if (chapter === shopId) return visitor.minute / 360;
  // Public stop numbers persist when a new survival circuit replaces stops.
  if (chapter === 6 || isRail(chapter)) {
    const n=stop.number-1;
    return chapter===6 ? busHeat(n) : n/(n+11);
  }
  if (event.kind==="winch") return event.progress;
  return index / Math.max(1,stops.length-2);
}
function doorTarget() {
  if (singleSwitch(chapter) || chapter===shrineId || chapter===shinkId || chapter===ventId) return;
  if (state === "travel" && stop.snag && t-hold >= stop.snag.release)
    return [stop.snag, "cage", t-hold];
  if (state !== "visit") return;
  if (chapter === shopId) {
    if (visitor.phase === "fight") return [visitor, "shutter", visitor.age];
    return;
  }
  if (isFinite(shut)) return;
  if (activeSignal() && t >= stop.pursuer.signal.live)
    return [stop.pursuer.signal, "signal", t];
  for (const [s, kind] of [[stop.snare,"snare"],[stop.wedge,"wedge"],[stop.odd,"odd"],[stop.forest,"forest"]])
    if (s && !s.abandoned && t >= s.release) return [s, kind, t];
}

function beginDrill(event, kind, now) {
  delete event.counter;
  const signal = kind === "signal";
  const p = challengePattern(challengeNumber(chapter), event, kind, reduced,
    Math.random, drillProgress(event), previousPattern);
  if (!signal) previousPattern=p.signature;
  const deadline = signal ? stop.pursuer.at : event.deadline;
  const d = {event, kind, p, deadline, scale: signal ? 1 : (deadline-now)/p.budget, faults: 0};
  d.stress = Distress.plan(railProfile(chapter), event.side || stop?.side);
  const enemy = kind === "wedge" ? stop.actors.at(-1) : kind === "snare" && event.kind === "line" ? stop.mutant : null;
  const anchor = signal ? chaseMotion(stop.pursuer,now) :
    enemy ? {depth:chapter===officeId ? Office.pose(enemy,now).distance : enemy.stock ? Dolls.releaseDepth : Gait.walk(enemy, now*npcRate).left} :
    event.kind === "cart" ? {progress:twinMotion(event,now).stride/boySteps} : null;
  const path = event.path = Stride.challenge(event,kind,now,deadline,
    signal ? deadline-now : p.budget,railProfile(chapter),anchor);
  if (enemy) {
    // Actor poses use NPC clock units. The door uses event seconds.
    if (chapter===officeId) Office.pursuit(enemy,path);
    else enemy.track = {start:now*npcRate, end:enemy.at, attack:true, sample:clock=>path.sample(clock/npcRate)};
  }
  if (kind === "odd") {
    const marks = event.trail;
    for (const [i,mark] of marks.entries())
      mark.at = path.clockAt(path.steps*(1-i/marks.length));
    event.run = marks[0].at;
  }
  if (signal) {
    path.phase = anchor.phase;
    // These pursuers already supply their own short left/right sequences.
    p.stages = [];
    return d;
  }
  if (kind === "forest") {
    const counts = [];
    for (const [i, stage] of p.stages.entries()) {
      if (!i || stage.open !== p.stages[i-1].open) counts.push(0);
      counts[counts.length-1] += stage.n;
    }
    event.groups = counts;
    event.total = p.total;
  } else if (kind === "cage" || kind === "wedge") {
    event.needed = p.total;
    event.patterned = true;
  } else if (kind === "odd") {
    event.gear = Array.from({length:p.total}, (_,i) => [(i+1)/p.total, .103]);
  } else {
    event.required = p.total;
  }
  return d;
}

function resetDrill() {
  if (distressFrame) fx.endDistress();
  distressFrame = null;
  drill = null;
  delete cab.dataset.drill;
  delete cab.dataset.contact;
  delete cab.dataset.recoil;
  el("cadence").hidden = true;
  el("melodyTrack").hidden = true;
}

function syncDrill() {
  const target = doorTarget();
  if (!target || isFinite(target[0].end) || target[0].done) {
    if (drill) resetDrill();
    const warning = impendingJam();
    if (warning && !distressFrame) fx.drawBreath();
    distressFrame = warning;
    return;
  }
  const [event, kind, now] = target;
  if (drill?.event !== event) {
    resetDrill();
    drill = beginDrill(event, kind, now);
  }
  paintDrill(drill, now);
}

function update(dt) {
  const d = drill;
  if (d) {
    const previous = d.p.time;
    dt = advancePattern(d.p, dt, d);
    if (crossedBeat(d.p,previous)) fx.relayTick(railProfile(chapter));
  }
  // A lunge can span multiple sound/animation cues at low frame rates.
  while (d && dt > .08 && doorTarget()?.[0] === d.event) {
    stepGame(.08);
    dt -= .08;
  }
  stepGame(dt);
  syncDrill();
}

function drillAction(open, release, source) {
  const d = drill;
  if (!d) return;
  const {p, kind, event} = d;
  if (release && d.source !== source) return;
  if (kind === "signal") {
    if (release) return;
    const cue = signalCue(stop.pursuer,t);
    if (cue?.ready && cue.green === open) pressSignal(open);
    else doorFault(p);
  } else if (patternPress(p,open,release)) {
    d.scale = finalApproach(p, d.deadline - d.now, d.scale);
    if (kind === "forest") {
      pressForest(open);
      // Waiting for the next prescribed pulse must never undo a relay.
      event.leak = Infinity;
    } else closeLift();
    if (!p.done && !p.hits) fx.relayTick(railProfile(chapter), true);
  } else if (p.held != null) d.source = source;
  syncDrill();
}

function paintDrill(d, now) {
  const {event, p, kind} = d;
  d.now = now;
  const near = event.path.sample(now).u;
  const rhythm = kind === "signal" || p.stages[p.index]?.type === "beat";
  distressFrame = Distress.tick(d.stress,p.time,near,p.mistakes,rhythm,reduced);
  fx.distress(distressFrame);
  const late = p.time - p.errorAt < .26;
  if (d.faults !== p.mistakes) {
    d.faults = p.mistakes;
    // Group consecutive faults into one continuous attack animation.
    if (!d.attack || p.time - d.attack.start >= .49) {
      d.attack = planCounter(railProfile(chapter), d.attack, p.time);
      fx.relayFault(p.mistakes, d.attack);
      if (!reduced && el("view").animate)
        el("view").animate([{translate:"0 0"},{translate:"-4px 2px"},{translate:"3px -2px"},{translate:"0 0"}], 175);
    }
  }
  if (d.attack && !p.reduced) event.counter = counterFrame(d.attack,p.time);
  if (late) cab.dataset.recoil = "1";
  else delete cab.dataset.recoil;
  // Keep both existing train contacts live, even when the wrong one is dark.
  closeButton.disabled = false;
  if (isRail(chapter) || chapter === shopId) el("railOpen").disabled = false;
  if (kind === "signal") {
    paintSignal(stop.pursuer);
    cab.dataset.contact = cab.dataset.signal === "wait" ? "stop" :
      cab.dataset.signal === "green" ? "open" : "close";
    return;
  }
  const box = el("cadence");
  box.style.setProperty("--life", 1 - near);
  paintCue(p,railProfile(chapter));
}

// Pointer capture lets a finger drift off the button during a hold. A
// cancelled contact never fires the latch or leaks into the next encounter.
function bindDoorActions() {
  const contacts = new Map();
  function movePanel(open,id) {
    if(contacts.has(id) || !Shrine.press(vigil,open,id,shrineSound))return false;
    contacts.set(id,{shrine:vigil});
    shrineControls(vigil);
    return true;
  }
  function raise(id) {
    contacts.set(id, {shop:visitor});
    pressShop(true, true);
  }
  function cancel(id) {
    const c = contacts.get(id);
    if(c?.rope)Rope.release(c.rope,id,ropeSound,true);
    if(c?.shrine)Shrine.release(c.shrine,id,true);
    if(c?.train)Shink.release(c.train,id);
    if (c?.vent) Vent.release(c.vent,id);
    if (c?.shop) releaseShop(c.shop, true);
    if (drill?.source === id) drill.p.held = null;
    contacts.delete(id);
  }
  function finish(id) {
    const c = contacts.get(id);
    if (!c) return;
    contacts.delete(id);
    if(c.rope)Rope.release(c.rope,id,ropeSound);
    else if(c.shrine)Shrine.release(c.shrine,id);
    else if(c.train)Shink.release(c.train,id);
    else if (c.vent) Vent.release(c.vent,id);
    else if (c.shop) releaseShop(c.shop, false);
    else if (c.drill === drill && drill) drillAction(c.open, true, id);
  }
  function suspend() {
    for (const id of contacts.keys()) cancel(id);
    if(chapter===shrineId && state==="visit" && vigil)vigil.motion=null;
    // A short tap can still be completing its minimum pulse.
    if (chapter === shopId && state === "visit" && visitor.raising) releaseShop(visitor, true);
  }
  window.addEventListener("blur", suspend);
  document.addEventListener("visibilitychange", suspend);
  for (const [button,open] of [[closeButton,false],[el("railOpen"),true]]) {
    for (const name of ["contextmenu","dragstart","selectstart"])
      button.addEventListener(name, e => e.preventDefault());
    button.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      if(singleSwitch(chapter) && state==="visit" && !el("trainer").open){
        e.preventDefault();
        if(e.isPrimary && !open && Rope.press(carrier,e.pointerId,ropeSound)){
          contacts.set(e.pointerId,{rope:carrier});
          button.setPointerCapture(e.pointerId);
        }
        return;
      }
      if(chapter===shrineId && state==="visit" && !el("trainer").open){
        e.preventDefault();
        if(movePanel(open,e.pointerId))button.setPointerCapture(e.pointerId);
        return;
      }
      if(!open && state==="visit" && chapter===dollId && stop.melody){
        e.preventDefault();
        if(e.isPrimary) closeLift();
        return;
      }
      if(chapter===shinkId && state==="visit"){
        e.preventDefault();
        if(!e.isPrimary || !pressShink(open,e.pointerId))return;
        button.setPointerCapture(e.pointerId);
        contacts.set(e.pointerId,{train:trainVisit});
        return;
      }
      if (chapter===ventId && state==="visit" && (open || ventVisit.odd)) {
        e.preventDefault();
        if(!e.isPrimary || !(open?Vent.tug(ventVisit,e.pointerId,ventSound):Vent.press(ventVisit,ventSound,e.pointerId)))return;
        button.setPointerCapture(e.pointerId);
        contacts.set(e.pointerId,{vent:ventVisit});
        ventControls();
        return;
      }
      if (!drill && open && chapter === shopId && state === "visit") {
        e.preventDefault();
        if (!e.isPrimary || !shopCan(visitor, true)) return;
        button.setPointerCapture(e.pointerId);
        raise(e.pointerId);
        return;
      }
      if (!drill) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      contacts.set(e.pointerId,{open,drill});
      drillAction(open,false,e.pointerId);
    });
    button.addEventListener("pointerup", e => finish(e.pointerId));
    for (const name of ["pointercancel","lostpointercapture"])
      button.addEventListener(name, e => cancel(e.pointerId));
    button.onclick = e => {
      if(singleSwitch(chapter)){
        if(state==="visit" && !e.detail && !e.pointerType && Rope.press(carrier,"click",ropeSound))
          Rope.release(carrier,"click",ropeSound);
        return;
      }
      if(chapter===shrineId){
        if(state==="visit" && !e.detail && !e.pointerType && movePanel(open,"click"))finish("click");
        return;
      }
      if(!open && state==="visit" && chapter===dollId && stop.melody && (e.detail || e.pointerType)) return;
      if(chapter===shinkId){
        if(!e.detail && !e.pointerType && state==="visit"){
          pressShink(open,"click");
          Shink.release(trainVisit,"click");
        }
        return;
      }
      if (drill) {
        // A physical click has already been consumed on pointerdown.
        if (!e.detail) drillAction(open,false,"click");
        return;
      }
      if (!open && chapter===ventId && state==="visit" && ventVisit.odd) {
        if(!e.detail && !e.pointerType){
          Vent.press(ventVisit,ventSound);
          Vent.release(ventVisit,"click");
          ventControls();
        }
        return;
      }
      if (!open) closeLift();
      else if(chapter===ventId) {
        if(!e.detail && !e.pointerType && state==="visit"){
          if(Vent.tug(ventVisit,"click",ventSound))Vent.release(ventVisit,"click");
          ventControls();
        }
      }
      else if (chapter === shopId) {
        // Only assistive clicks lack a preceding physical press.
        if (!e.detail && !e.pointerType) pressShop(true);
      }
      else openRailDoors();
      syncDrill();
    };
  }
  document.addEventListener("keydown", e => {
    if(singleSwitch(chapter) && state==="visit" && !el("trainer").open &&
        (e.code==="Space" || e.code==="Enter" && e.target===closeButton)){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat && Rope.press(carrier,e.code,ropeSound))contacts.set(e.code,{rope:carrier});
      return;
    }
    if(state==="visit" && chapter===dollId && stop.melody && e.code==="Enter" && e.target===closeButton){
      e.preventDefault();
      if(!e.repeat) closeLift();
      return;
    }
    if(chapter===shrineId && state==="visit" && !el("trainer").open &&
       (["ArrowUp","ArrowDown","Space"].includes(e.code) || (e.code==="Enter" && [closeButton,el("railOpen")].includes(e.target)))){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)movePanel(e.code==="ArrowUp" || (e.code==="Enter" && e.target===el("railOpen")),e.code);
      return;
    }
    if(chapter===shinkId && state==="visit" && !el("trainer").open &&
        (["Space","ArrowUp"].includes(e.code) || (e.code==="Enter" && [closeButton,el("railOpen")].includes(e.target)))) {
      e.preventDefault();e.stopImmediatePropagation();
      const left=e.code==="ArrowUp" || (e.code==="Enter" && e.target===el("railOpen"));
      if(!e.repeat && !contacts.has(e.code) && pressShink(left,e.code))contacts.set(e.code,{train:trainVisit});
      return;
    }
    if (chapter===ventId && state==="visit" && !el("trainer").open && ventVisit.odd &&
        (e.code==="Space" || (e.code==="Enter" && e.target===closeButton))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && !contacts.has(e.code) && Vent.press(ventVisit,ventSound,e.code)) {
        contacts.set(e.code,{vent:ventVisit});
        ventControls();
      }
      return;
    }
    if (chapter===ventId && state==="visit" && !el("trainer").open &&
        (e.code==="ArrowUp" || (e.code==="Enter" && e.target===el("railOpen")))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && !contacts.has(e.code) && Vent.tug(ventVisit,e.code,ventSound)) {
        contacts.set(e.code,{vent:ventVisit});
        ventControls();
      }
      return;
    }
    if (!drill && chapter === shopId && state === "visit" && !el("trainer").open &&
        (e.code === "ArrowUp" || (e.code === "Enter" && e.target === el("railOpen")))) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && !contacts.has(e.code) && shopCan(visitor, true)) raise(e.code);
      return;
    }
    if (!drill) return;
    const open = isRail(chapter) ? "ArrowLeft" : "ArrowUp";
    const close = isRail(chapter) ? "ArrowRight" : "ArrowDown";
    if (e.code !== "Space" && !(e.code === "Enter" && [closeButton,el("railOpen")].includes(e.target)) &&
        !([7,metroId,shopId].includes(chapter) && (e.code === open || e.code === close))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat || contacts.has(e.code)) return;
    const green = e.code === open || (e.code === "Enter" && e.target === el("railOpen"));
    contacts.set(e.code,{open:green,drill});
    drillAction(green,false,e.code);
  },true);
  document.addEventListener("keyup", e => {
    if (!contacts.has(e.code)) return;
    e.preventDefault();
    finish(e.code);
  },true);
}

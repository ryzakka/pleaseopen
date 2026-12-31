// Use the live projection, character sheets and foot contacts. No campaign
// actors or records are touched when the rehearsal restarts.
function practicePursuer(actor, motion) {
  const {left, contacts, speed, u} = motion;
  const phase = contacts * 2;
  const step = Math.sin(contacts * Math.PI);
  const stride = speed >= 2 ? 1.7 : 1;
  const {height,feet} = standingProjection(left / 2);
  const light = .49 + .57 * u;
  ctx.save();
  actorSpace();
  if (chapter === dollId) {
    const pose = [2,3,4,3][Math.floor(phase) % 4];
    sprite([art.broken,...brokenRects[0][pose]],480+height*.018*step,
      Math.min(542,feet),height*.51,light);
  } else {
    const size = height * chapters[chapter].height[actor.role];
    const frame = castFrame(actor,phase,true);
    sprite(frame,480+size*.014*stride*step,feet,
      size*(1-.014*stride*step*step),light);
  }
  ctx.restore();
}

function practiceScene(level, seconds, closed, motion) {
  if (isRail(chapter)) renderRail(level, seconds, closed);
  else if (chapter === 6) renderBus(level, seconds, closed);
  else if (chapter === shopId) {
    renderShop({phase:"practice", position:.55*(1-closed), age:seconds, motion,
      moveAt:-1, minute:0, span:0}, seconds);
  } else {
    ctx.fillStyle = "#090807";
    ctx.fillRect(0,0,960,540);
    ctx.save();
    ctx.beginPath();
    ctx.rect(elevator.jamb,0,elevator.width,540);
    ctx.clip();
    if (chapter === dollId) {
      const width = Math.min(1080,600/Math.pow(layout.aspect,.68));
      ctx.drawImage(art.watchers,480-width/2,0,width,540);
    } else if (chapter === officeId) {
      ctx.drawImage(art.shinjoRooms,...tileRect(art.shinjoRooms,"shinjoRooms",3),180,0,600,540);
    } else {
      drawHall(level,seconds);
    }
    practicePursuer(level.actors[0],motion);
    elevator.doors(ctx,closed,true,reduced,null,0,null,{aperture:1-closed},0);
    ctx.restore();
    elevator.light(ctx,seconds,reduced,layout.aspect,0);
  }
  present();
}

function bindTraining() {
  const dialog = el("trainer"), picker = el("trainingChapter");
  const left = el("railOpen"), right = closeButton;
  const meter = el("cadence"), hint = el("trainingHint");
  const guidedButton = el("practiceReset"), mixButton = el("practiceMix");
  let p, fault, guided, source, previous, frameId, level, origin;
  let closed, target, lastPaint, panel;
  let template, chase, retryIn, footfall;
  function resultCue(success) {
    meter.dataset.tone = success ? "mint" : "red";
    meter.classList.remove("timed");
    meter.style.setProperty("--fill",success ? 1 : 0);
    meter.style.setProperty("--band","100%");
    meter.style.setProperty("--segment","100%");
    el("cadenceCue").removeAttribute("aria-label");
    el("cadenceCue").textContent = success ? "✓" : "↻";
  }
  function render(feedback) {
    if (p.done) {
      cab.dataset.contact = "done";
      cab.dataset.drill = "done";
      resultCue(true);
      hint.textContent = guided ? words.training.done : words.training.complete;
      hint.classList.remove("miss");
      return;
    }
    const action = paintCue(p,railProfile(chapter));
    // Keep the correction visible until the next attempt or stage.
    const stage = p.stages[p.index];
    const help = action === "wait" ? "stop" : stage.type;
    if (feedback || hint.dataset.help !== help) {
      hint.dataset.help = help;
      hint.textContent = words.training[feedback || help];
      hint.classList.toggle("miss", !!feedback);
    }
  }

  function drawPractice(now) {
    if (isLift(chapter) && panel !== layout) {
      panel = layout;
      const numbers = chapter === mineId ? [50,40,30,20,10,5,2,0] : [50,40,30,20,10,5,2,1];
      elevator.paintDestinations(el("destinations"), layout,
        {next:40, numbers:layout.tall ? [40] : numbers});
    }
    const motion = chase.event.path.sample(chase.now);
    meter.style.setProperty("--life", p.done ? 0 : 1-motion.u);
    practiceScene(level,chase.now,closed,motion);
    lastPaint = now;
  }

  function tick(now) {
    if (!dialog.open || !p) return;
    const dt = Math.max(0,Math.min(.08,(now-previous)/1000));
    previous = now;
    if (retryIn > 0) {
      retryIn -= dt;
      if (retryIn <= 0) return restart();
      frameId = requestAnimationFrame(tick);
      return;
    }
    if (!p.done) {
      const before = p.time, mistakes = p.mistakes;
      advancePractice(chase,dt);
      if (chase.now >= chase.deadline) {
        source = p.held = null;
        retryIn = .55;
        cab.dataset.contact = cab.dataset.drill = "stop";
        if (!reduced) cab.dataset.recoil = "1";
        resultCue(false);
        hint.textContent = words.training.retry;
        hint.classList.add("miss");
        fx.relayFault(1,{id:railProfile(chapter),side:0,move:level.crawl ? "crawl" : "rush"});
        drawPractice(now);
        frameId = requestAnimationFrame(tick);
        return;
      }
      const motion = chase.event.path.sample(chase.now);
      if (Math.floor(motion.contacts) > footfall) {
        footfall = Math.floor(motion.contacts);
        fx.step(motion.left/2,0,motion.speed>=2,level.crawl);
      }
      const beat = p.stages[p.index].type === "beat";
      if (crossedBeat(p,before)) fx.relayTick(railProfile(chapter));
      const missed = mistakes !== p.mistakes;
      if (missed) source = null;
      render(missed ? (beat ? "beat" : "late") : null);
    }
    // Keep the metronome at display rate even on slow phones.
    const moving = closed !== target;
    if (moving) closed = reduced ? target : Math.min(target, closed + dt*1.15);
    if (moving || (!p.done && now-lastPaint >= 33)) drawPractice(now);
    if (!p.done || closed !== target) frameId = requestAnimationFrame(tick);
  }

  // Rehearse a whole vent rescue with the same switches, timer and grip
  // as the chapter. This visit has no access to the campaign counter.
  let rehearsal;
  function sound(name) {
    if(name==="recoil" || name==="caught")return;
    if(name==="step")fx.step(1,0);
    else fx.duct(name,rehearsal.room.side,0,Vent.pressure(rehearsal));
  }
  function drawRescue() {
    ventControls(rehearsal,true);
    renderVent(rehearsal,true);
    present();
  }
  function startRescue() {
    cancelAnimationFrame(frameId);
    resetDrill();
    p=source=null;
    const rooms=Vent.route(Math.random,reduced);
    const room=guided?rooms.find(r=>r.kind==="grab"):rooms.filter(r=>r.actor)[Math.floor(Math.random()*Vent.goal)];
    if(guided)Object.assign(room,{hold:.6,need:4,window:6,margin:3});
    rehearsal=Vent.enter(room);
    previous=performance.now();
    drawRescue();
    frameId=requestAnimationFrame(rehearse);
  }
  function rehearse(now) {
    if(!dialog.open || !rehearsal)return;
    const v=rehearsal;
    Vent.tick(v,Math.min(.08,(now-previous)/1000),sound);
    previous=now;
    drawRescue();
    if(v.failed || v.phase==="caught" || v.phase==="closing"&&!v.safe){
      left.disabled=right.disabled=true;
      el("hint").textContent=words.training.retry;
      if(v.age-(v.dropAt??v.since)>.68)return startRescue();
    } else if(v.phase==="closing" && v.age-v.since>.5){
      el("hint").textContent="✓";
      return;
    }
    frameId=requestAnimationFrame(rehearse);
  }

  let nextOdd=true;
  function trainPractice(retry=null){
    cancelAnimationFrame(frameId);
    resetDrill();
    p=source=null;
    const car=Shink.route()[4];
    const attacker=car.actors.find(a=>a.kind==="G");
    const attack=guided?undefined:attacker.attack;
    car.actors=[{...car.actors[0],panic:attacker.chase,lane:-attacker.lane},{...attacker,attack,style:guided?2:attacker.style,speed:1},
      {...car.actors.find((a,i)=>a.kind==="H" && i>0),panic:false},{...car.actors.at(-1),chase:false}];
    car.people=2;
    // Alternate Car 00 and regular ambushes in random practice. Keep the
    // current type on automatic retries, including the same anomaly.
    const odd=!guided && (retry ? retry.odd : nextOdd);
    if(!guided && !retry)nextOdd=!nextOdd;
    const scene=retry?.car.hall??Math.floor(Math.random()*4);
    rehearsal=odd?Shink.oddCar({scene},true,reduced):Shink.enter(car,true);
    previous=performance.now();
    practiceCar(previous);
  }
  function practiceCar(now){
    if(!dialog.open || !rehearsal?.car)return;
    const v=rehearsal;
    Shink.tick(v,Math.min(.08,(now-previous)/1000),(name,a)=>fx.express(name,a));
    previous=now;
    shinkControls(v);
    renderShink(v);present();
    if(v.phase==="caught" || v.phase==="cross" && v.safe<v.car.people){
      el("hint").textContent=words.training.retry;
      if(v.elapsed>.68)return trainPractice(v);
    }else if(v.phase==="cross"){
      el("hint").textContent="✓";
      return;
    }
    frameId=requestAnimationFrame(practiceCar);
  }
  // Practise one mixed arrival without changing the saved vigil or its cast.
  function shrinePractice(again){
    cancelAnimationFrame(frameId);
    resetDrill();
    p=source=null;
    const pairs=again ? [again] : Shrine.route(guided || reduced).filter(l=>
      guided ? l.actors.length===2 && l.actors[1].kind==="G" && !l.grip : l.odd || l.contest);
    rehearsal=Shrine.visit(guided ? pairs[0] : pairs[Math.floor(Math.random()*pairs.length)]);
    previous=performance.now();
    practiseSeal(previous);
  }
  function practiseSeal(now){
    if(!dialog.open || chapter!==shrineId)return;
    const v=rehearsal;
    // The first RAF timestamp can predate the synchronous practice reset.
    now=Math.max(now,previous);
    const result=Shrine.tick(v,Math.min(.08,(now-previous)/1000),(event,value,side)=>{
      if(event!=="safe" && event!=="caught")fx.shrine(event,value,side);
    });
    previous=now;
    shrineControls(v);
    if(v.caught)el("hint").textContent=words.shrine.lost;
    renderShrine(v);
    present();
    if(result){
      if(v.caught || v.left.length || (v.level.contest && !v.fight))return shrinePractice(v.level);
      el("hint").textContent="✓";
      return;
    }
    frameId=requestAnimationFrame(practiseSeal);
  }
  let practisePursuit=true;
  function ropePractice(level){
    cancelAnimationFrame(frameId);
    resetDrill();p=source=null;
    let sample=level;
    if(!sample){
      const rooms=(chapter===innId?Inn:Rope).route(guided || reduced);
      if(guided){
        const room=rooms.find(l=>l.actors.length===2 && l.actors[1].kind==="G" && !l.rescue);
        sample=room.chase?{...room,chase:null,passage:null,approach:1.1}:room;
      }else if(chapter===innId){
        sample=rooms.find(l=>practisePursuit?l.chase:l.odd);
        practisePursuit=!practisePursuit;
      }else sample=rooms.find(l=>l.odd);
    }
    rehearsal=Rope.visit(sample);
    previous=performance.now();
    function run(now){
      if(!dialog.open || !singleSwitch(chapter))return;
      const result=Rope.tick(rehearsal,Math.min(.08,Math.max(0,now-previous)/1000),ropeFeedback);
      previous=now;
      ropeControls(rehearsal);renderRope(rehearsal);present();
      if(sample.chase && rehearsal.mode==="inspect"){
        right.disabled=true;
        el("hint").textContent="✓";
        return;
      }
      if(result){
        if(result==="lost" || rehearsal.entered.length!==sample.actors.filter(a=>a.kind==="H").length)
          return ropePractice(sample);
        el("hint").textContent="✓";
        return;
      }
      frameId=requestAnimationFrame(run);
    }
    run(previous);
  }
  function ropeFeedback(event,a){if(event!=="safe")soundSwitch(event,a)}
  function begin(slow) {
    guided = slow;
    mixButton.setAttribute("aria-pressed",!guided);
    if(singleSwitch(chapter))return ropePractice();
    if(chapter===shrineId)return shrinePractice();
    if(chapter===shinkId)return trainPractice();
    if(chapter===ventId)return startRescue();
    rehearsal=null;
    template = practicePattern(challengeNumber(chapter),fault,guided,reduced);
    restart();
  }

  function restart() {
    cancelAnimationFrame(frameId);
    chase = practiceChase(template,railProfile(chapter),fault);
    p = chase.p;
    level.actors[0].track = chase.event.path;
    retryIn = footfall = 0;
    delete cab.dataset.recoil;
    closed = target = .09;
    source = null;
    delete hint.dataset.help;
    render();
    previous = performance.now();
    drawPractice(previous);
    frameId = requestAnimationFrame(tick);
  }

  function input(open, up, key) {
    if(dialog.open && singleSwitch(chapter)){
      if(up){Rope.release(rehearsal,key,ropeFeedback);source=null;}
      else if(Rope.press(rehearsal,key,ropeFeedback))source=key;
      return;
    }
    if(dialog.open && chapter===shrineId){
      if(up){
        Shrine.release(rehearsal,key);
        if(source===key)source=null;
      }else if(Shrine.press(rehearsal,open,key,(event,value,side)=>fx.shrine(event,value,side)))source=key;
      shrineControls(rehearsal);
      return;
    }
    if(dialog.open && rehearsal?.car){
      if(up)Shink.release(rehearsal,key);
      else Shink.press(rehearsal,open?"throw":"door",key,(name,a)=>fx.express(name,a));
      source=rehearsal.source;
      shinkControls(rehearsal);
      return;
    }
    if(dialog.open && rehearsal) {
      if(up) {
        Vent.release(rehearsal,key);
        if(source===key)source=null;
      } else if(open && Vent.tug(rehearsal,key,sound))source=key;
      else if(!open && !rehearsal.failed)Vent.press(rehearsal,sound);
      drawRescue();
      return;
    }
    if (!dialog.open || !p || retryIn > 0 || p.done || (up && key !== source)) return;
    const stage = p.stages[p.index];
    const scored = patternPress(p,open,up);
    source = p.held != null ? key : null;
    let error;
    if (scored) {
      if (!guided) chase.scale = finalApproach(p,chase.deadline-chase.now,chase.scale);
      // Keep a sightline to the pursuer until the last contact locks the door.
      target = p.done ? 1 : target + .75/p.total;
      // Avoid a second tick between steady pulses. Keep the stage brake.
      if (!p.steady || stage.type !== "beat" || !p.hits) fx.relayTick(railProfile(chapter),!p.hits);
    } else if (p.time < p.start) error = "stop";
    else if (open !== stage.open) error = "arrow";
    else if (stage.type === "beat") error = "beat";
    else if (up) error = "early";
    delete hint.dataset.help;
    render(error);
  }

  function cancel() {
    if(dialog.open && singleSwitch(chapter) && rehearsal && source!==null)
      Rope.release(rehearsal,source,ropeFeedback,true);
    if(rehearsal?.level){
      rehearsal.motion=null;
      if(rehearsal.fight)rehearsal.fight.held=null;
    }
    if(rehearsal?.car)Shink.release(rehearsal,source);
    else if (rehearsal?.room)Vent.release(rehearsal,source);
    if (p) p.held = null;
    source = null;
  }
  // Capture only the two installed switches. The game owns them again as
  // soon as the cab is returned to its normal parent.
  const contact = e => e.target.closest("#close,#railOpen");
  dialog.onpointerdown = e => {
    const button = contact(e);
    if (!button || e.button !== 0 || (!e.isPrimary && chapter!==shrineId)) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    input(button === left,false,e.pointerId);
  };
  dialog.onpointerup = e => {
    if (source === e.pointerId) input(contact(e) === left,true,e.pointerId);
  };
  dialog.onlostpointercapture = dialog.onpointercancel = e => {
    if (source === e.pointerId) cancel();
  };
  dialog.addEventListener("click",e => {
    const button = contact(e);
    if (!button) return;
    e.stopPropagation();
    if (!e.detail && !e.pointerType) {
      input(button === left,false,"click");
      if(rehearsal)input(true,true,"click");
    }
  },true);
  // Disabling the grille after opening may send keyboard focus back to
  // the document. Keep the two shortcuts active for the modal's lifetime.
  document.addEventListener("keydown",e => {
    if (!dialog.open || e.target === picker) return;
    const arrows = isRail(chapter) ? ["ArrowLeft","ArrowRight"] :
      chapter === shopId || chapter===shrineId ? ["ArrowUp","ArrowDown"] : rehearsal ? ["ArrowUp"] : [];
    if (!arrows.includes(e.code) && e.code !== "Space" &&
        !(contact(e) && e.code === "Enter")) return;
    e.preventDefault();
    if (!e.repeat) input(e.code === arrows[0] || (e.code === "Enter" && e.target === left),false,e.code);
  });
  document.addEventListener("keyup",e => {
    if (dialog.open && source === e.code) input(!!rehearsal || p.stages[p.index].open,true,e.code);
  });
  window.addEventListener("blur",cancel);
  document.addEventListener("visibilitychange",cancel);
  guidedButton.onclick = () => begin(true);
  mixButton.onclick = () => begin(false);

  function configure() {
    const [id,kind] = picker.value.split("-");
    if (!id || !logbook.available(Number(id))) return;
    chapter = Number(id);
    el("hint").textContent="";
    right.classList.remove("pushed");
    practisePursuit=true;
    fault = kind || (chapter===officeId ? "office" : isRail(chapter) ? "relay" : chapter === shopId ? "shutter" : "odd");
    el("trainingNumber").textContent = digits(chapterNumber(chapter));
    level = {
      chapter, floor:50, number:1, road:0,
      crawl:chapter === shopId || chapter === dollId,
      actors:[{
        cast:chapter, role:chapter===officeId ? 6 : [0,0,1,1,0,1,3,0][chapter] ?? 0, kind:"G",
        start:0, at:Infinity, reveal:0, runAt:Infinity, heat:0,
        offset:0, lane:0, flank:0, approach:"alley",
      }],
      hall:[0,1,2,0,1,1,4,2,0,7,0,3][chapter] ?? 0,
      name:chapters[chapter].panel,
    };
    equipCabin();
    if (isLift(chapter)) showFloor(level.floor);
    left.disabled = !isRail(chapter);
    right.disabled = false;
    begin(true);
    right.focus({preventScroll:true});
  }
  picker.onchange = configure;
  new ResizeObserver(() => {
    if (dialog.open && p) drawPractice(performance.now());
  }).observe(dialog);

  el("practiceBack").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (dialog.open) return;
    cancelAnimationFrame(frameId);
    p = source = rehearsal = null;
    resetDrill();
    chapter = origin;
    left.disabled = right.disabled = true;
    el("game").append(cab);
  };

  el("practice").onclick = () => {
    if (!ready || state !== "menu" || !logbook.lessonAvailable(lessonIndex)) return;
    fx.init();
    origin = chapter;
    const from = el("story").open ? selected : logbook.unlocked();
    const initial = lessonChapters[lessonIndex] ?? (lessonChapters.includes(from) ? 0 : from);
    picker.replaceChildren();
    for (const id of campaign) {
      const title = digits(chapterNumber(id))+" · "+chapters[id].name;
      if (!logbook.available(id)) {
        const locked = new Option(title+" · "+words.locked, String(id));
        locked.disabled = true;
        picker.add(locked);
      } else if (isRail(id)) {
        for (const kind of ["relay","pressure","power","rebound"])
          picker.add(new Option(title+" · "+words.training[kind],kind === "relay" ? String(id) : id+"-"+kind));
      } else picker.add(new Option(title,String(id)));
    }
    picker.value = String(initial);
    for (const [button,label] of [[guidedButton,words.training.guide],[mixButton,words.training.mix]]) {
      button.title = label;
      button.setAttribute("aria-label",label);
    }
    resetDrill();
    cab.classList.remove("breach");
    for (const name of ["--dip","--outage"]) cab.style.removeProperty(name);
    delete cab.dataset.signal;
    right.classList.remove("pushed");
    el("boarding").hidden = true;
    dialog.prepend(cab);
    dialog.showModal();
    configure();
  };
}

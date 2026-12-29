// Draw an unoccupied stop using the same physical doors as the live route.
// Only accepted inputs move the latch. No pursuit clock or journey is started.
function practiceScene(level, seconds, closed) {
  if (chapter === 7) renderRail(level, seconds, closed);
  else if (chapter === 6) renderBus(level, seconds, closed);
  else if (chapter === shopId) {
    renderShop({phase:"practice", position:.55*(1-closed), age:seconds,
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
    } else {
      drawHall(level,seconds);
      const role = [0,0,1,1,0,1][chapter] ?? 0;
      ctx.save();
      ctx.translate(480,0);
      ctx.scale(.9/layout.aspect,1);
      sprite(castFrame({cast:chapter,role},0,true),0,374,172,.63);
      ctx.restore();
    }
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
  function render(feedback) {
    if (p.done) {
      cab.dataset.contact = "done";
      cab.dataset.drill = "done";
      meter.style.setProperty("--fill",1);
      meter.style.setProperty("--band","0%");
      el("cadenceCue").textContent = "✓";
      hint.textContent = guided ? words.training.done : words.training.complete;
      hint.classList.remove("miss");
      return;
    }
    const action = paintCue(p,chapter,cab,meter,el("cadenceCue"),el("cadenceSteps"));
    // Keep the correction visible until the next attempt or stage.
    const stage = p.stages[p.index];
    const help = action === "stop" ? "stop" : stage.type;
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
    practiceScene(level,p.time,closed);
    lastPaint = now;
  }

  function tick(now) {
    if (!dialog.open || !p) return;
    const dt = Math.max(0,Math.min(.08,(now-previous)/1000));
    previous = now;
    if (!p.done) {
      const before = p.time, mistakes = p.mistakes;
      advancePattern(p,dt);
      const beat = p.stages[p.index].type === "beat";
      if (crossedBeat(p,before)) fx.relayTick(chapter);
      const missed = mistakes !== p.mistakes;
      if (missed) source = null;
      render(missed ? (beat ? "beat" : "late") : null);
    }
    // Keep the metronome at display rate even on slow phones.
    const moving = closed !== target;
    if (moving) closed = reduced ? target : Math.min(target, closed + dt*1.15);
    if (moving || (!p.done && !reduced && now-lastPaint >= 50)) drawPractice(now);
    if (!p.done || closed !== target) frameId = requestAnimationFrame(tick);
  }

  function begin(slow) {
    cancelAnimationFrame(frameId);
    guided = slow;
    mixButton.setAttribute("aria-pressed",!guided);
    p = practicePattern(chapterNumber(chapter),fault,guided,reduced);
    closed = target = .09;
    source = null;
    delete hint.dataset.help;
    render();
    previous = performance.now();
    drawPractice(previous);
    frameId = requestAnimationFrame(tick);
  }

  function input(open, up, key) {
    if (!dialog.open || !p || p.done || (up && key !== source)) return;
    const stage = p.stages[p.index];
    const scored = patternPress(p,open,up);
    source = p.held != null ? key : null;
    let error;
    if (scored) {
      target = p.done ? 1 : target + .91/p.total;
      // Avoid a second tick between steady pulses. Keep the stage brake.
      if (!p.steady || stage.type !== "beat" || !p.hits) fx.relayTick(chapter,!p.hits);
    } else if (p.time < p.start) error = "stop";
    else if (open !== stage.open) error = "arrow";
    else if (stage.type === "beat") error = "beat";
    else if (up) error = "early";
    delete hint.dataset.help;
    render(error);
  }

  function cancel() {
    if (p) p.held = null;
    source = null;
  }
  // Capture only the two installed switches. The game owns them again as
  // soon as the cab is returned to its normal parent.
  const contact = e => e.target.closest("#close,#railOpen");
  dialog.onpointerdown = e => {
    const button = contact(e);
    if (!button || e.button !== 0 || !e.isPrimary) return;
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
    if (!e.detail) input(button === left,false,"click");
  },true);
  dialog.onkeydown = e => {
    if (e.target === picker) return;
    const arrows = chapter === 7 ? ["ArrowLeft","ArrowRight"] :
      chapter === shopId ? ["ArrowUp","ArrowDown"] : [];
    if (!arrows.includes(e.code) && e.code !== "Space" &&
        !(contact(e) && e.code === "Enter")) return;
    e.preventDefault();
    if (!e.repeat) input(e.code === arrows[0] || (e.code === "Enter" && e.target === left),false,e.code);
  };
  dialog.onkeyup = e => {
    if (source === e.code) input(p.stages[p.index].open,true,e.code);
  };
  window.addEventListener("blur",cancel);
  document.addEventListener("visibilitychange",cancel);
  guidedButton.onclick = () => begin(true);
  mixButton.onclick = () => begin(false);

  function configure() {
    const [id,kind] = picker.value.split("-");
    chapter = Number(id);
    fault = kind || (chapter === 7 ? "relay" : chapter === shopId ? "shutter" : "odd");
    el("trainingNumber").textContent = digits(chapterNumber(chapter));
    level = {
      chapter, actors:[], floor:50, number:1, road:0,
      hall:[0,1,2,0,1,1,0,2,0,7,0,3][chapter],
      name:chapters[chapter].panel,
    };
    equipCabin();
    if (isLift(chapter)) showFloor(level.floor);
    left.disabled = chapter !== 7;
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
    p = source = null;
    resetDrill();
    chapter = origin;
    left.disabled = right.disabled = true;
    el("game").append(cab);
  };

  el("practice").onclick = () => {
    if (!ready || state !== "menu") return;
    fx.init();
    origin = chapter;
    const from = el("story").open ? selected : logbook.unlocked();
    const initial = lessonChapters[lessonIndex - 3] ?? (lessonChapters.includes(from) ? 0 : from);
    picker.replaceChildren();
    for (const id of campaign) {
      const title = digits(chapterNumber(id))+" · "+chapters[id].name;
      if (id === 7) {
        for (const kind of ["relay","pressure","power","rebound"])
          picker.add(new Option(title+" · "+words.training[kind],kind === "relay" ? "7" : "7-"+kind));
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

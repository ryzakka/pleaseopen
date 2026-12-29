// Still photographs share the guide's dither pass and chapter assets.
// Keep this separate from the live route so a rehearsal cannot spawn actors.
function rehearsalPortrait(g, n) {
  const {width:w, height:h} = g.canvas;
  if (n === dollId) {
    g.drawImage(art.watchers, 0, 0, w, h);
    return;
  }
  if (n === 7 || n === 6) streetPhoto(g,n);
  else hallPhoto(g,n);
  const role = [0,0,1,1,0,1,3,0,0,0,0][n];
  const pose = n === 7 ? villageFrame({role},0,true,false)
    : n === shopId ? [art.shopCast,...shopperFrames[2][0]]
    : castFrame({cast:n,role},0,true);
  const [sheet,x,y,sw,sh] = pose;
  const height = h * 1.34, width = height * sw / sh;
  g.save();
  g.filter = "brightness(.76)";
  g.drawImage(sheet,x,y,sw,sh,w*.42-width/2,h*.15,width,height);
  g.restore();
}

// A rehearsal owns only its cue clock. It never enters the route, starts a
// pursuit, or writes to the player's record.
function bindTraining() {
  const dialog = el("trainer");
  const left = el("practiceOpen"), right = el("practiceClose");
  const meter = el("practiceMeter"), hint = el("trainingHint");
  const faults = el("trainingFaults"), reel = el("trainingReel");
  const guidedButton = el("practiceReset"), mixButton = el("practiceMix");
  let p, id, fault, guided, source, previous, frameId;
  const train = () => id === 7;

  function render(feedback) {
    if (p.done) {
      dialog.dataset.contact = "done";
      dialog.dataset.drill = "done";
      meter.style.setProperty("--fill",1);
      meter.style.setProperty("--band","0%");
      el("practiceCue").textContent = "✓";
      hint.textContent = guided ? words.training.done : words.training.complete;
      hint.classList.remove("miss");
      return;
    }
    const action = paintCue(p,id,dialog,meter,el("practiceCue"),el("practiceSteps"));
    // Keep the correction visible until the next attempt or stage.
    const stage = p.stages[p.index];
    const help = action === "stop" ? "stop" : stage.type;
    if (feedback || hint.dataset.help !== help) {
      hint.dataset.help = help;
      hint.textContent = words.training[feedback || help];
      hint.classList.toggle("miss", !!feedback);
    }
  }

  function tick(now) {
    if (!dialog.open || !p || p.done) return;
    const before = p.time, mistakes = p.mistakes;
    advancePattern(p,Math.max(0,Math.min(.08,(now-previous)/1000)));
    previous = now;
    const beat = p.stages[p.index].type === "beat";
    if (crossedBeat(p,before)) fx.relayTick(id);
    const missed = mistakes !== p.mistakes;
    if (missed) source = null;
    render(missed ? (beat ? "beat" : "late") : null);
    frameId = requestAnimationFrame(tick);
  }

  function begin(slow) {
    cancelAnimationFrame(frameId);
    guided = slow;
    guidedButton.setAttribute("aria-pressed",guided);
    mixButton.setAttribute("aria-pressed",!guided);
    for (const b of faults.children) b.setAttribute("aria-pressed",b.value===fault);
    el("trainingMode").textContent = (train() ? words.rail[fault]+" " : "")+words.training.safe;
    p = practicePattern(chapterNumber(id),fault,guided,reduced);
    source = null;
    delete hint.dataset.help;
    render();
    previous = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  function input(open, up, key) {
    if (!dialog.open || !p || p.done || (up && key !== source)) return;
    const stage = p.stages[p.index];
    const scored = patternPress(p,open,up);
    source = p.held != null ? key : null;
    let error;
    if (scored) {
      // Avoid a second tick between steady pulses. Keep the stage brake.
      if (!p.steady || stage.type !== "beat" || !p.hits) fx.relayTick(id,!p.hits);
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
  for (const button of [left,right]) {
    const open = button === left;
    button.oncontextmenu = e => e.preventDefault();
    button.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      input(open,false,e.pointerId);
    };
    button.onpointerup = e => input(open,true,e.pointerId);
    button.onlostpointercapture = button.onpointercancel = e => {
      if (source === e.pointerId) cancel();
    };
  }
  dialog.onkeydown = e => {
    if (e.target === picker) return;
    if (reel.contains(e.target) && ["ArrowLeft","ArrowRight"].includes(e.code)) {
      e.preventDefault();
      const i = campaign.indexOf(id) + (e.code === "ArrowLeft" ? -1 : 1);
      reel.children[i]?.click();
      reel.children[i]?.focus({preventScroll:true});
      return;
    }
    const arrows = train() && ["ArrowLeft","ArrowRight"].includes(e.code);
    const contact = [left,right].includes(e.target);
    if (!arrows && e.code !== "Space" && !(contact && e.code==="Enter")) return;
    e.preventDefault();
    if (!e.repeat) input(e.code==="ArrowLeft" || (e.code==="Enter" && e.target===left),false,e.code);
  };
  dialog.onkeyup = e => {
    if (source === e.code && p) input(p.stages[p.index].open,true,e.code);
  };
  window.addEventListener("blur",cancel);
  document.addEventListener("visibilitychange",cancel);
  guidedButton.onclick = () => begin(true);
  mixButton.onclick = () => begin(false);
  el("practiceBack").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (dialog.open) return;
    cancelAnimationFrame(frameId);
    p = null;
  };

  const picker = el("trainingChapter");
  let lastTapChapter = 0;
  function centerChapter() {
    const active = reel.children[campaign.indexOf(id)];
    if (!active || !dialog.open) return;
    reel.scrollLeft = active.offsetLeft - (reel.clientWidth - active.offsetWidth) / 2;
  }
  new ResizeObserver(centerChapter).observe(reel);

  function configure(chosen) {
    id = chosen;
    if (!train()) lastTapChapter = id;
    picker.value = String(id);
    el("tapMode").setAttribute("aria-pressed",!train());
    el("arrowMode").setAttribute("aria-pressed",train());
    const chapterInfo = chapters[id];
    el("trainingNumber").textContent = words.chapter(digits(chapterNumber(id)));
    el("trainingTime").textContent = chapterInfo.hour.replace(".", ":");
    el("trainingTitle").textContent = chapterInfo.name;
    el("trainingSite").textContent = train() ? words.rail.unknown : id === 6 ? words.bus.odd :
      id === mineId ? words.training.brake : id === siteId ? words.training.cage : chapterInfo.site;
    setPrint(el("trainingPhoto"), id, false, rehearsalPortrait);
    for (const frame of reel.children)
      frame.setAttribute("aria-pressed", String(Number(frame.value) === id));
    centerChapter();
    guidedButton.textContent = words.training.guide;
    mixButton.textContent = words.training.mix;
    faults.hidden = left.hidden = !train();
    faults.replaceChildren();
    fault = id===shopId ? "shutter" : "odd";
    const canvas = right.firstElementChild;
    if (train()) {
      fault = "relay";
      for (const name of ["pressure","power","rebound","relay"]) {
        const b = document.createElement("button");
        b.textContent = words.training[name];
        b.value = name;
        b.onclick = () => { fault = name; begin(guided); };
        faults.append(b);
      }
      railKeys(left.firstElementChild,canvas);
    } else if (id===shopId) shopKeys(canvas);
    else if (id===6) busButton(canvas);
    else makeElevator(art.lift,art.interiors,art.cover,id).paintClose(canvas);
    left.setAttribute("aria-label",words.rail.open);
    right.setAttribute("aria-label",(train() ? words.rail : id===shopId ? words.shop : id===6 ? words.bus : words).close);
    begin(true);
  }
  el("tapMode").onclick = () => configure(lastTapChapter);
  el("arrowMode").onclick = () => configure(7);
  picker.onchange = () => {
    configure(Number(picker.value));
    right.focus({preventScroll:true});
  };
  el("practice").onclick = () => {
    if (!ready) return;
    fx.init();
    const origin = el("story").open ? selected : logbook.unlocked();
    lastTapChapter = origin === 7 ? 0 : origin;
    const lift = lessonChapters.includes(origin) ? 0 : origin;
    picker.replaceChildren(...campaign.map(n => new Option(
      digits(chapterNumber(n)) + " · " + chapters[n].name, String(n)
    )));
    reel.replaceChildren(...campaign.map((n,i) => {
      const frame = filmButton(n,i);
      frame.value = n;
      frame.setAttribute("aria-label", picker.options[i].text);
      frame.onclick = e => {
        configure(n);
        if (e.detail) right.focus({preventScroll:true});
      };
      return frame;
    }));
    configure(lessonChapters[lessonIndex - 3] ?? lift);
    dialog.showModal();
    dialog.scrollTop = 0;
    centerChapter();
  };
}

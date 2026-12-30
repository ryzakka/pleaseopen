// The same display serves the campaign and rehearsal. Callers supply
// progress from their own clocks. This layer never handles a press.
function showCue({icon, action, count, step, total, fill, life, segments, band, order}) {
  const box = el("cadence"), title = el("cadenceCue"), symbol = el("cueSymbol");
  const sequence = el("cueOrder");
  const label = action === "ready" ? words.rail.ready : words.cadence[action];
  const message = label + (count == null ? "" : " ×" + count);
  const tone = action === "stop" || action === "wait" ? "red" :
    action === "ready" ? "white" :
    ["release","now"].includes(action) || ["left","hand"].includes(icon) ? "mint" : "amber";
  if (box.dataset.tone !== tone) box.dataset.tone = tone;
  if (title.textContent !== message) {
    title.textContent = message;
    // A CJK glyph occupies about the width of two Latin letters.
    const units = message.replace(/[^\x00-\xff…]/g,"xx").length;
    title.style.setProperty("--letters",Math.max(11,units));
  }
  if (box.dataset.icon !== icon) {
    box.dataset.icon = icon;
    symbol.setAttribute("href","#cue-"+icon);
  }
  const control = ["hand","left"].includes(icon) ? el("railOpen") :
    ["pause","stop"].includes(icon) ? null : closeButton;
  const name = control?.getAttribute("aria-label");
  const accessible = name ? name + " · " + message : message;
  if (title.getAttribute("aria-label") !== accessible) title.setAttribute("aria-label",accessible);
  const steps = step+" / "+total;
  if (el("cadenceSteps").textContent !== steps) el("cadenceSteps").textContent = steps;
  if (sequence.hidden !== !order) sequence.hidden = !order;
  if (order) showOrder(sequence,order);
  box.classList.toggle("timed",band != null);
  box.style.setProperty("--band",(band ?? 1)*100+"%");
  box.style.setProperty("--fill",clamp(fill));
  box.style.setProperty("--segment",100/(segments || 1)+"%");
  if (life != null) box.style.setProperty("--life",clamp(life));
  if (box.hidden) box.hidden = false;
}

function showOrder(row,s) {
  const key = s.keys.join() + "/" + s.taps + "/" + !!s.pause + "/" + (t < s.resume);
  if (row.dataset.sequence === key) return;
  row.dataset.sequence = key;
  row.replaceChildren();
  for (const [i,green] of s.keys.entries()) {
    if (s.pause && i === 2) {
      const gap = document.createElement("b");
      gap.className = s.taps >= 2 && t >= s.resume ? "spent" : "";
      row.append(gap);
    }
    const arrow = document.createElement("i");
    arrow.classList.add(green ? "left" : "right");
    if (i < s.taps) arrow.classList.add("spent");
    else if (i === s.taps) arrow.classList.add("current");
    row.append(arrow);
  }
}

// This is a pause between stages, distinct from a no-touch encounter.
function paintCue(p, chapter) {
  const stage = p.stages[p.index];
  const wait = p.time < p.start;
  const pressing = p.held != null;
  const elapsed = pressing ? p.time - p.held : 0;
  const beat = stage.type === "beat";
  const lit = beat && Math.abs(p.time-p.beat) <= p.tolerance;
  const action = wait ? "wait" : beat ? (lit ? "now" : "beat") :
    stage.type === "tap" ? "tap" : !pressing ? "hold" : elapsed >= stage.duration ? "release" : "keep";
  const icon = wait ? "pause" : chapter === 7 ? (stage.open ? "left" : "right") :
    chapter === siteId ? "gate" : chapter === shopId ? "down" : "close";
  cab.dataset.drill = action;
  cab.dataset.contact = wait || action === "beat" ? "stop" : stage.open ? "open" : "close";
  const pulse = stage.tempo + (!p.hits && p.beat < p.start + stage.tempo*2 ? stage.lead : 0);
  const fill = wait ? 1 - (p.start-p.time)/stage.pause :
    beat ? 1 - (p.beat+p.tolerance-p.time)/(pulse+p.tolerance) :
    stage.type === "hold" ? elapsed/(stage.duration+stage.band) : p.hits/stage.n;
  const band = wait ? null : beat ? 1-2*p.tolerance/(pulse+p.tolerance) :
    stage.type === "hold" ? stage.duration/(stage.duration+stage.band) : null;
  showCue({icon,action,step:p.index+1,total:p.stages.length,fill,band,
    count:wait || stage.type==="hold" ? null : stage.n-p.hits,
    segments:action==="tap" ? stage.n : 1});
  return action;
}

// Holds in the duct advance automatically. Only request a release when
// a finger still occupies the switch required for the next burst.
function paintVentCue(v,s,index,total,fill,life,hits,afterHold) {
  const pressed = v.source != null;
  const action = s.key === "still" ? "stop" : s.hold ? (pressed ? "keep" : "hold") :
    afterHold && !hits && pressed ? "release" : "tap";
  showCue({action,icon:s.key === "still" ? "stop" : s.key === "gate" ? "grille" : "hand",
    count:action==="tap" ? s.n-hits : null, step:index+1,total,fill,life,
    segments:action==="tap" ? s.n : 1});
}

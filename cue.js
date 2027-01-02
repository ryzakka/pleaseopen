// The same display serves the campaign and rehearsal. Callers supply
// progress from their own clocks. This layer never handles a press.
function showCue({icon, action, count, step, total, fill, life, segments, band, order, controlName, label}) {
  const box = el("cadence"), title = el("cadenceCue"), symbol = el("cueSymbol");
  const sequence = el("cueOrder");
  label ??= action === "ready" ? words.rail.ready : action === "hide" ? words.inn.hide : words.cadence[action];
  const message = label + (count == null ? "" : " ×" + count);
  const tone = action === "stop" || action === "wait" ? "red" :
    action === "ready" ? "white" :
    ["release","now","hide"].includes(action) || ["left","hand"].includes(icon) ? "mint" : "amber";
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
  const name = controlName ?? control?.getAttribute("aria-label");
  const accessible = name ? name + " · " + message : message;
  if (title.getAttribute("aria-label") !== accessible) title.setAttribute("aria-label",accessible);
  const steps = total==null ? String(step??"") : step+" / "+total;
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
function paintCue(p, chapter, panel) {
  const stage = p.stages[p.index];
  const wait = p.time < p.start;
  const pressing = p.held != null;
  const elapsed = pressing ? p.time - p.held : 0;
  const beat = stage.type === "beat";
  const lit = beat && Math.abs(p.time-p.beat) <= p.tolerance;
  const action = wait ? "wait" : beat ? (lit ? "now" : "beat") :
    stage.type === "tap" ? "tap" : !pressing ? "hold" : elapsed >= stage.duration ? "release" : "keep";
  const icon = wait ? "pause" : panel ? panel.icon : chapter === 7 ? (stage.open ? "left" : "right") :
    chapter === siteId ? "gate" : chapter === shopId ? "down" : "close";
  if (!panel) cab.dataset.drill = action;
  if (!panel) cab.dataset.contact = wait || action === "beat" ? "stop" : stage.open ? "open" : "close";
  const pulse = stage.tempo + (!p.hits && p.beat < p.start + stage.tempo*2 ? stage.lead : 0);
  const fill = wait ? 1 - (p.start-p.time)/stage.pause :
    beat ? 1 - (p.beat+p.tolerance-p.time)/(pulse+p.tolerance) :
    stage.type === "hold" ? elapsed/(stage.duration+stage.band) : p.hits/stage.n;
  const band = wait ? null : beat ? 1-2*p.tolerance/(pulse+p.tolerance) :
    stage.type === "hold" ? stage.duration/(stage.duration+stage.band) : null;
  showCue({...panel,icon,action,step:p.index+1,total:p.stages.length,fill,band,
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

// Solo Shirogane exhibit. The same note times drive the brass pins,
// the physical key, sound and scoring. The strip itself takes no input.
function paintMelody(m,time) {
  const note=m.notes[m.hits];
  // Light slightly ahead of the strike, but accept anticipatory taps.
  const lit=note && time>=note.at-.085;
  cab.dataset.contact=lit?"close":"stop";
  cab.dataset.drill=lit?"now":"beat";
  showCue({icon:"close",action:!note?"done":lit?"now":"melody",
    step:m.hits,total:m.notes.length,fill:m.hits/m.notes.length,segments:m.notes.length});
  const strip=el("melodyTrack");
  strip.hidden=false;
  const g=strip.getContext("2d");
  const x=116, speed=250;
  g.clearRect(0,0,strip.width,strip.height);
  g.fillStyle="#b1a18350";
  for(let i=0;i<5;i++) g.fillRect(0,12+i*12,strip.width,1);
  g.fillStyle=lit?"#80edbc55":"#b1a18326";
  g.fillRect(x-m.late*speed,0,(m.early+m.late)*speed,72);
  g.fillStyle=lit?"#c8ffe4":"#ead3ab";
  g.fillRect(x-2,0,4,72);
  for(const [i,n] of m.notes.entries()){
    const px=x+(n.at-time)*speed;
    if(px< -15 || px>strip.width+15) continue;
    const y=58-2*(n.pitch-2);
    if(Math.abs(n.at-time)<.075){
      g.strokeStyle="#f3f2d4";g.lineWidth=2;
      g.beginPath();g.arc(x,y,14,0,2*Math.PI);g.stroke();
    }
    g.fillStyle=i<m.hits?"#9bceac":lit && i===m.hits?"#c4ffe2":"#ffbf75";
    g.beginPath();g.ellipse(px,y,11,8,-.41,0,2*Math.PI);g.fill();
    g.fillRect(px+7,y-22,3,21);
    if(i<m.hits){
      g.fillStyle="#162a22";
      g.beginPath();g.ellipse(px,y,6,4,-.41,0,2*Math.PI);g.fill();
    }
  }
}

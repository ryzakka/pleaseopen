function setupSignature() {
  const badge = el("developer");
  const reveal = open => badge.setAttribute("aria-expanded", String(open));
  // Ignore synthetic hover from taps. A touch stays open until the next tap.
  badge.onpointerenter = event => {
    if (event.pointerType === "mouse") reveal(true);
  };
  badge.onpointerleave = event => {
    if (event.pointerType === "mouse") reveal(false);
  };
  badge.onclick = event => {
    if (event.pointerType !== "mouse")
      reveal(badge.getAttribute("aria-expanded") !== "true");
  };
  badge.onblur = () => reveal(false);
  document.addEventListener("pointerdown", event => {
    if (!badge.contains(event.target)) reveal(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") reveal(false);
  });
}

// The two opening cards share a clock. The closing card uses the reel
// clock so skipping or pausing a chapter cannot leave a second loop alive.
const studioDuration = 3.6;
const developerDuration = 1.7;
const spliceAt = 2.06;
let studioFrame, studioBell;

// Both reels end with the same three cards. Their clocks are local to the reel.
const creditDuration=12.6;
function creditFrame(seconds){
  const [card,start,end]=seconds<4.2 ? ["logo",0,4.2] :
    seconds<8.6 ? ["developer",4.2,8.6] : ["continued",8.6,creditDuration];
  const elapsed=seconds-start;
  const n=Math.max(0,Math.min(1,(elapsed-.12)/.94,(end-seconds)/.97));
  return {card,elapsed,opacity:n*n*(3-2*n)};
}

function studioExposure(seconds, closing, reflection, reduced) {
  const ramp = n => Math.min(1, Math.max(0, n));
  const age = seconds - spliceAt;
  const splice = !reduced && !closing && age >= 0 && age < .23;
  const fade = ramp((seconds-.08)/.72) * ramp((studioDuration-seconds)/.66);
  return {
    opacity: fade * (splice && age < .06 ? .58 : 1),
    splice,
    silhouette: splice && reflection,
  };
}
// Fade all the way to black before switching to the title's own clock.
function openingCard(seconds) {
  if (seconds < developerDuration) {
    return { card: "developer", opacity: Math.max(0, Math.min(1, seconds/.38, (developerDuration-seconds)/.36)) };
  }
  const time = seconds - developerDuration;
  return { card: seconds < developerDuration + studioDuration ? "title" : "done", time };
}
function openingPose(seconds, reduced) {
  const ramp = n => Math.min(1, Math.max(0, n));
  const slide = ramp((seconds - .18) / .91);
  return {
    gap: reduced ? 1 : slide * slide * (3 - 2 * slide),
    inscription: ramp((seconds - .9) / .32),
  };
}
if (typeof module !== "undefined") module.exports = { creditFrame, creditDuration, studioExposure, openingPose, openingCard };

function openStudio() {
  const dialog = el("studio");
  const reflection = Math.random() < 1/24;
  dialog.setAttribute("aria-label", "Ryzakka");
  dialog.onclick = event => {
    if (!event.target.closest("a")) dismissStudio();
  };
  dialog.oncancel = e => { e.preventDefault(); dismissStudio(); };
  dialog.showModal();
  document.body.classList.remove("booting");
  fx.init();
  let startTime, hissing = false, spliced = false;
  function expose(now) {
    if (!dialog.open) return;
    startTime ??= now;
    const frame = openingCard((now - startTime) / 1000);
    if (frame.card === "done") return dismissStudio();
    if (frame.card === "developer") {
      el("studioFilm").style.opacity = frame.opacity;
      studioFrame = requestAnimationFrame(expose);
      return;
    }
    if (el("openingTitle").hidden) {
      el("signature").hidden = true;
      el("openingTitle").hidden = false;
      dialog.setAttribute("aria-label", "Please Open");
    }
    const seconds = frame.time;
    if (!hissing && seconds >= .18) {
      hissing = true;
      fx.studio("hum");
    }
    if (!reduced && !spliced && seconds >= spliceAt) {
      spliced = true;
      if (seconds < spliceAt + .23) fx.studio("splice");
    }
    drawStudio(seconds, false, reflection);
    studioFrame = requestAnimationFrame(expose);
  }
  Promise.all([lettering,el("wordmark").decode().catch(() => {})]).then(() => {
    if (!dialog.open) return;
    drawSignature();
    studioFrame = requestAnimationFrame(expose);
  });
}

function dismissStudio() {
  if (!el("studio").open) return;
  if (state === "memory") return endMemory();
  cancelAnimationFrame(studioFrame);
  el("studio").close();
  fx.stopEffects();
  fx.pause();
}

function showStudioCredit() {
  studioBell = false;
  el("closingLine").textContent=LastCall.label(document.documentElement.lang,"continued");
  drawSignature();
  const site = el("creditSite"), link = el("closingSite");
  el("closingVersion").textContent = site.querySelector(".release").textContent;

  link.href = site.href;
  link.target = site.target;
  link.rel = site.rel;
  link.innerHTML = site.querySelector(".studioSite").innerHTML;
  drawStudio(0, true, false);
  el("studio").showModal();
}

// Reuse the actual weathered title so its grain stays still as the slit widens.
function drawOpening(seconds, frame) {
  const pose = openingPose(seconds, reduced);
  const ink = el("openingInk").getContext("2d");
  const title = el("title");
  const w = title.width, h = title.height;
  const edge = (1 - pose.gap) * w / 2;
  el("openingTitle").lastElementChild.style.opacity = pose.inscription;
  ink.clearRect(0, 0, w, h);
  ink.save();
  ink.beginPath();
  ink.rect(edge, 0, w - 2 * edge, h);
  ink.clip();
  ink.drawImage(title, 0, 0);
  if (pose.gap < 1) {
    // A thin band of warm light travels along each opening edge.
    ink.globalAlpha = Math.min(1, (1 - pose.gap) * 5);
    for (const side of [-1, 1]) {
      const x = side < 0 ? edge : w - edge;
      const glow = ink.createLinearGradient(x, 0, x - side * 60, 0);
      glow.addColorStop(0, "#ffc7929e");
      glow.addColorStop(.1, "#dd613d45");
      glow.addColorStop(1, "#bd160a00");
      ink.fillStyle = glow;
      ink.fillRect(x, 0, -side * 60, h);
    }
  }
  if (frame.splice) {
    const k = Math.floor((seconds - spliceAt) * 29);
    for (let i = 0; i < 5; i++) {
      const y = 18 + (k * 57 + i * 109) % 422;
      ink.clearRect(0, y, w, 5);
      ink.drawImage(title, 0, y, w, 5, i%2 ? 13 : -9, y, w, 5);
    }
  }
  if (frame.silhouette) {
    ink.translate(384 + (seconds - spliceAt) * 95, 226);
    ink.globalCompositeOperation = "source-atop";
    ink.filter = "blur(4px)";
    ink.fillStyle = "#090308ea";
    ink.fill(new Path2D("M-94 242 Q-89 124 -61 101 L-44 88 Q-52 12 0 9 Q40 9 43 58 L47 96 Q87 115 93 242Z"));
  }
  ink.restore();
}

function drawStudio(seconds, closing, reflection) {
  const film = el("studioFilm");
  if (!closing) {
    const frame=studioExposure(seconds,false,reflection,reduced);
    film.style.opacity=frame.opacity;
    return drawOpening(seconds,frame);
  }
  const {card,elapsed,opacity}=creditFrame(seconds);
  film.style.opacity=opacity;
  if(film.dataset.card!==card){
    film.dataset.card=card;
    el("openingTitle").hidden=card!=="logo";
    el("signature").hidden=el("closingVersion").hidden=el("closingSite").hidden=card!=="developer";
    el("closingLine").hidden=card!=="continued";
    el("studio").setAttribute("aria-label",card==="logo"?"Please Open":card==="developer"?"Ryzakka":el("closingLine").textContent);
  }
  if(card==="logo")drawOpening(elapsed,{splice:false,silhouette:false});
  if (card==="developer" && elapsed>=1.65 && !studioBell) {
    studioBell = true;
    fx.studio("bell");
  }
}

function drawSignature() {
  const logo = el("wordmark");
  const g = el("signature").getContext("2d");
  if (!logo.naturalWidth) return;
  g.clearRect(0,0,g.canvas.width,g.canvas.height);
  g.drawImage(logo,0,0,g.canvas.width,g.canvas.height);
}

// Local coordinates follow the mounting surface, including the moving doors.
// Render the worn metal once, before the shared cabin lighting and dithering.
const makerMarks = new Map();
function makerPlate(g, x, y, width, finish = "nickel") {
  if (!makerMarks.has(finish)) {
    const plate = document.createElement("canvas");
    plate.width = 160;
    plate.height = 88;
    const ink = plate.getContext("2d");
    const paper = finish === "paper";
    const stencil = finish === "stencil";
    if (!stencil) {
      ink.fillStyle = "#090706cd";
      ink.fillRect(0,0,160,88);
      const steel = ink.createLinearGradient(0,0,31,86);
      const colors = paper ? ["#aa956f","#c1ac87","#927858"]
        : finish === "brass" ? ["#7e5b34","#47311c","#261b17"]
        : ["#68645c","#35332e","#1f1d1b"];
      colors.forEach((color,i) => steel.addColorStop(i/2,color));
      ink.fillStyle = steel;
      ink.fillRect(3,3,154,79);
      ink.strokeStyle = "#eddcb974";
      ink.lineWidth = 2;
      ink.strokeRect(7,7,146,71);
      if (!paper) {
        for (const sx of [19,141]) {
          ink.fillStyle = "#ccbb97";
          ink.fillRect(sx-5,39,10,12);
          ink.fillStyle = "#100d09";
          ink.fillRect(sx-5,38,10,10);
        }
      }
    }
    // Tint the supplied monochrome logo to match the surface.
    const icon = el("makerIcon");
    if (!icon.naturalWidth) return;
    const mark = document.createElement("canvas");
    mark.width = stencil ? 144 : 116;
    mark.height = mark.width * .6;
    const mask = mark.getContext("2d");
    mask.drawImage(icon,0,0,mark.width,mark.height);
    mask.globalCompositeOperation = "source-in";
    const stamp = (color,dy) => {
      mask.fillStyle = color;
      mask.fillRect(0,0,mark.width,mark.height);
      ink.drawImage(mark,80-mark.width/2,43-mark.height/2+dy);
    };
    if (!paper && !stencil) stamp("#090703",3);
    stamp(paper ? "#601d10" : stencil ? "#16110de6"
      : finish === "brass" ? "#eed39d" : "#dad0b9",0);
    ink.globalCompositeOperation = paper || stencil ? "destination-out" : "source-atop";
    for (let i=0; i<175; i++) {
      ink.fillStyle = i%3 ? "#1b0e0790" : "#ecd9b150";
      ink.fillRect(grainAt(11,i)*160,grainAt(22,i)*88,grainAt(33,i)*17,1+i%3);
    }
    makerMarks.set(finish,plate);
  }
  g.save();
  g.translate(x,y);
  if (finish === "paper") g.rotate(-.061);
  g.drawImage(makerMarks.get(finish),-width/2,-width*.275,width,width*.55);
  g.restore();
}

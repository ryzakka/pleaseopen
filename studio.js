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

// One title card per page load. The closing card instead uses the reel
// clock so skipping or pausing a chapter cannot leave a second loop alive.
const studioDuration = 3.6;
const spliceAt = 2.06;
let studioFrame, studioBell;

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
// The door opens first. Keep the signature at its final position as it fades in.
function openingPose(seconds, reduced) {
  const ramp = n => Math.min(1, Math.max(0, n));
  const slide = ramp((seconds - .18) / .91);
  return {
    gap: reduced ? 1 : slide * slide * (3 - 2 * slide),
    inscription: ramp((seconds - .9) / .32),
    signature: ramp((seconds - 1.17) / .55),
  };
}
if (typeof module !== "undefined") module.exports = { studioExposure, openingPose };

function openStudio() {
  const dialog = el("studio");
  const reflection = Math.random() < 1/24;
  el("openingTitle").hidden = false;
  dialog.onclick = dismissStudio;
  dialog.oncancel = e => { e.preventDefault(); dismissStudio(); };
  dialog.showModal();
  document.body.classList.remove("booting");
  fx.init();
  let startTime, hissing = false, spliced = false;
  function expose(now) {
    if (!dialog.open) return;
    startTime ??= now;
    const seconds = (now - startTime) / 1000;
    if (seconds >= studioDuration) return dismissStudio();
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
  lettering.then(() => {
    if (dialog.open) studioFrame = requestAnimationFrame(expose);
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
  el("openingTitle").hidden = true;
  el("studio").setAttribute("aria-label", "Ryzakka");
  el("studio").showModal();
  drawStudio(0, true, false);
}

// Reuse the actual weathered title so its grain stays still as the slit widens.
function drawOpening(seconds, frame) {
  const pose = openingPose(seconds, reduced);
  const ink = el("openingInk").getContext("2d");
  const title = el("title");
  const w = title.width, h = title.height;
  const edge = (1 - pose.gap) * w / 2;
  el("openingTitle").lastElementChild.style.opacity = pose.inscription;
  el("signature").style.opacity = pose.signature;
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
  const logo = el("wordmark");
  const g = el("signature").getContext("2d");
  const frame = studioExposure(seconds, closing, reflection, reduced);
  film.style.opacity = frame.opacity;
  if (closing) el("signature").style.opacity = 1;
  else drawOpening(seconds, frame);
  if (closing && seconds >= 1.65 && !studioBell) {
    studioBell = true;
    fx.studio("bell");
  }
  if (!logo.naturalWidth) return;
  g.clearRect(0,0,1540,304);
  g.save();
  g.drawImage(logo,27,10,1486,284);
  g.globalCompositeOperation = "source-atop";
  // Keep the nickel highlights and moving reflection inside the lettering.
  const x = reduced || closing ? 740 : (seconds-1.15)*1080-180;
  const sheen = g.createLinearGradient(x-560,300,x+560,0);
  for (const [p,color] of [[0,"#09060b82"],[.32,"#261d252a"],[.5,"#fff4dc6b"],
    [.62,"#e3fdff11"],[1,"#0a080e68"]]) sheen.addColorStop(p,color);
  g.fillStyle=sheen;
  g.fillRect(0,0,1540,304);
  const red = g.createLinearGradient(0,140,0,284);
  red.addColorStop(0,"#52030100");
  red.addColorStop(1,"#840e0959");
  g.fillStyle=red;
  g.fillRect(0,140,1540,144);

  g.restore();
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
    ink.save();
    ink.translate(80,42);
    const scale = stencil ? .38 : .29;
    ink.scale(scale,scale);
    ink.translate(-438,-315);
    const mark = new Path2D("M287 398L331 307Q343 282 372 282H461L401 398Z M290 207H505C596 207 607 336 521 336H501L588 422H509Q491 422 479 409L391 313Q370 290 343 293Q354 282 375 282H502C521 282 518 260 501 260H337Z");
    if (!paper && !stencil) {
      ink.fillStyle = "#090703";
      ink.translate(0,12);
      ink.fill(mark);
      ink.translate(0,-12);
    }
    ink.fillStyle = paper ? "#601d10" : stencil ? "#16110de6"
      : finish === "brass" ? "#eed39d" : "#dad0b9";
    ink.fill(mark);
    ink.restore();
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

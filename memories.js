// Keep references to the exact occupants and landings from this journey.
function chapterShots(c, missedFloors, aboard, pack) {
  const site = pack.chapters[c];
  const count = String(aboard.length).padStart(2, "0");
  if (!missedFloors.length)
    return [
      {
        exterior: c,
        crowd: aboard,
        duration: 4.8 + 0.31 * aboard.length,
        tag: site.site + "   /   " + pack.survivors + "  " + count,
        line: site.outside,
      },
    ];
  const shots = missedFloors.map(({ level, people }, i) => ({
    level,
    people,
    tag:
      site.site +
      "   /   " +
      (level.name ?? pack.floor(String(level.floor).padStart(2, "0"))) +
      "   ·   " +
      pack.left(people.length),
    line: c === 11 && !i ? pack.voices[11] : c === 10 ? pack.voices[[10,9,1,5,3,4,0][i%7]]
      : c === 6 || (c === 9 && !i) ? pack.voices[c] : pack.voices[(i + c) % 6],
    duration: missedFloors.length > 3 ? 2.1 : 3.5,
  }));
  shots.push({
    lobby: aboard,
    duration: 5.5,
    tag:
      site.site +
      "   /   " +
      (c === 6 ? pack.bus.terminal : site.surface ?? pack.lobby) +
      "   ·   " +
      pack.survivors +
      "  " +
      count,
    line: aboard.length ? site.waiting : c === 6 ? pack.bus.empty : site.silence ?? pack.silence,
  });
  return shots;
}
if (typeof module !== "undefined") module.exports = { chapterShots };

let montage, shotIndex, afterMemory, reelElapsed;
function memoryShots(ending,tape) {
  const shots=tape ? filmScript(tape) : [];
  if (ending) {
    if (tape?.c !== innId) shots.push({
      ...LastCall.fragment(document.documentElement.lang,innId),scene:innId,time:"06:30"
    });
    shots.push(...LastCall.finale(document.documentElement.lang,ending,rescueTotal));
    shots.push({ credit: true, duration: creditDuration });
  }
  return shots;
}
function playMemory(ending,tape,done) {
  afterMemory=done;
  montage=memoryShots(ending,tape);
  if (ending && !reduced) prepareFlashback();
  fx.stopEffects();
  reelElapsed = 0;
  fx.score?.start(montage);
  state = "memory";
  closeButton.disabled = true;
  el("cab").hidden = true;
  el("reel").hidden = false;
  el("skip").focus({ preventScroll: true });
  const marks = montage.map(() => document.createElement("i"));
  el("frames").replaceChildren(...marks);
  shotIndex = 0;
  t = 0;
  beginShot();
}
// The silent picture follows the same Web Audio clock as the captions.
// A failed download or blocked autoplay leaves the illustrated cut intact.
// File hosts without byte ranges reset currentTime on seek. An object URL
// gives the decoder a seekable copy and keeps other chapters download-free.
let filmRequest;
async function prepareFlashback() {
  const request=filmRequest=new AbortController();
  const v=el("kurodaFilm");
  try {
    const response=await fetch(v.dataset.src,{signal:request.signal});
    if (!response.ok) return;
    const blob=await response.blob();
    if (filmRequest!==request) return;
    v.preload="auto";
    v.src=URL.createObjectURL(blob);
  } catch {
    // The illustrated edit needs no network or audio device.
  }
}
function closeFlashback() {
  filmRequest?.abort();
  filmRequest=null;
  const v=el("kurodaFilm");
  if (!v.hasAttribute("src")) return;
  v.pause();
  v.hidden=true;
  URL.revokeObjectURL(v.src);
  v.removeAttribute("src");
  v.load();
}
function syncFlashback(clip) {
  const time=clip.offset+t;
  const caption=clip.captions.find(([start,end])=>time>=start && time<end);
  const subtitle=el("subtitle");
  const line=caption?.[2] ?? "";
  if (subtitle.textContent!==line) subtitle.textContent=line;
  subtitle.style.opacity=caption
    ? smooth((time-caption[0])/.16)*smooth((caption[1]-time)/(caption[1]>22 ? .86 : .19)) : 0;

  const v=el("kurodaFilm");
  if (reduced || document.hidden || !v.hasAttribute("src")) return false;
  if (v.error) {closeFlashback();return false}
  if (v.readyState>=1 && !v.seeking && Math.abs(v.currentTime-time)>.17)
    v.currentTime=time;
  if (v.hidden) {
    v.hidden=false;
    const request=filmRequest;
    v.play().catch(()=>{
      if (request===filmRequest && !v.hidden && v.paused && !document.hidden) closeFlashback();
    });
  }
  const playing=v.readyState>=2 && Math.abs(v.currentTime-time)<.32;
  v.style.opacity=playing?1:0;
  return playing;
}
function beginShot() {
  const shot = montage[shotIndex];
  if (shot.afterKnocks) closeFlashback();
  el("still").classList.toggle("kuroda",!!shot.flashback || !!shot.photo || !!shot.burnIn || !!shot.afterKnocks);
  if (shot.credit) return showStudioCredit();
  showFilmLabels(shot);
  el("nextShot").hidden=shotIndex===montage.length-1;
  const location = shot.scene ?? chapter;
  const clock = shot.time ?? (chapter===innId ? "06:30" : chapter===ropeId ? "06:00"
    : chapter===shrineId ? words.shrine.hours[6] : chapters[chapter].hour.replace(".", ":"));
  slate("reelChapter", words.chapter(digits(chapterNumber(location))), clock);
  el("frames").children[shotIndex].className = "exposed";
  el("reelSite").textContent = shot.tag;
  if (!shot.flashback) el("subtitle").textContent = shot.slate ? "" : shot.line;
  if (shot.flashback?.knocks && !fx.score?.hasInsert()) fx.recollection("knock");
  else if (shot.panel != null) fx.recollection(shot.cue);
  else if (shot.knocks) fx.lastKnocks();
  else if (!shot.portrait && !shot.pair) fx.memory(0,shot.crowd ? 6 : shot.lobby ? 4 : 5);
}
function advanceMemory(dt) {
  const shot = montage[shotIndex];
  if (
    shot.crowd &&
    t > 1.25 &&
    t < shot.duration - 0.72 &&
    Math.floor(t * 5) !== Math.floor((t + dt) * 5)
  )
    fx.streetStep(Math.floor(t * 5));
  reelElapsed += dt;
  fx.score?.sync(reelElapsed);
  t += dt;
  while (t >= montage[shotIndex].duration) {
    t -= montage[shotIndex].duration;
    if (++shotIndex === montage.length) return endMemory();
    beginShot();
  }
}
function endMemory() {
  if (state !== "memory") return;
  closeFlashback();
  if (el("studio").open) el("studio").close();
  el("reel").hidden = true;
  el("cab").hidden = false;
  fx.score?.stop();
  const resume=afterMemory;
  afterMemory=null;
  fx.stopEffects();
  if (resume) return resume();
  state = "result";
  showResult();
}
let filmCanvas, exposeFilm;
function memoryScene() {
  if (montage[shotIndex].credit) return drawStudio(t, true, false);
  if (!filmCanvas) {
    filmCanvas = document.createElement("canvas");
    filmCanvas.width = 960;
    filmCanvas.height = 480;
    exposeFilm = makeDisplay(el("film"), filmCanvas, 1.8, true);
  }
  const shot = montage[shotIndex],
    g = filmCanvas.getContext("2d");
  const u = Math.min(1, t / shot.duration);
  const fadeIn = shot.burnIn ? 1 : smooth(t / (shot.afterKnocks ? 1.65 : .44));
  const fadeOut = shot.photo ? 1 : smooth((shot.duration-t)/(shot.burnIn ? 1.25 : .57));
  const fade = shot.flashback ? 1 : fadeIn * fadeOut;
  const move = reduced ? 0 : smooth(u);
  const { level, people } = shot;
  el("still").style.opacity = String(fade);
  if (shot.flashback) {
    if (syncFlashback(shot.flashback)) return;
    const time=shot.flashback.offset+t;
    el("still").style.opacity=smooth(time/.65)*smooth((21.52-time)/2);
  } else {
    el("subtitle").style.opacity = String(
      smooth((t - (shot.afterKnocks ? .85 : .14)) / (shot.afterKnocks ? .85 : .34)) *
      smooth((shot.duration-t)/.39)
    );
  }
  g.fillStyle = "#040407";
  g.fillRect(0, 0, 960, 480);
  if (shot.panel != null) {
    if (shot.flashback) {
      // The same edit in stills for reduced motion and unsupported codecs.
      const time=shot.flashback.offset+t;
      const panel=time<2.88?21:time<5.75?22:time<8.6?23:time<16.25?22:23;
      LastCall.project(g,art,{...shot,panel},move,true);
      if (!reduced && time>=8.6 && time<16.25) {
        const half=480*smooth((time-8.6)/7.65);
        g.fillStyle="#090806";
        g.fillRect(0,0,half,480);
        g.fillRect(960-half,0,half,480);
      }
    } else if (shot.burnIn) {
      LastCall.project(g,art,{panel:20},move,true);
      g.save();
      g.globalAlpha=smooth((t-.7)/4);
      LastCall.project(g,art,{panel:21},move,true);
      g.restore();
    } else LastCall.project(g,art,shot,move,reduced);
  } else if (shot.illustration || shot.portrait || shot.pair || shot.final || shot.establish!=null) {
    exposeRecord(g,shot,move,u);
  } else if (level) {
    const [sheet, tile] = locationTile(chapter, level.hall);
    const img = art[sheet];
    g.save();
    if (chapter === 6) {
      // The bus pulls away sideways, leaving the missed riders at their stop.
      const shift = 780 * smooth((move - 0.34) / 0.66);
      g.translate(-shift, 0);
      g.drawImage(art.road, 4, 4, art.road.width - 8, art.road.height / 4 - 8,
        959, -153, 3200, 864);
    }
    g.drawImage(img, ...tileRect(img, sheet, tile), 0, -153, 960, 864);
    g.fillStyle = "#08091163";
    g.fillRect(0, 0, 960, 480);
    const shade = g.createRadialGradient(480, 200, 0, 480, 200, 390);
    shade.addColorStop(0, "#07070ad9");
    shade.addColorStop(1, "#04050a08");
    g.fillStyle = shade;
    g.fillRect(0, 0, 960, 480);
    people.forEach((a, i) => {
      if (a.helper) return;
      const frame = passengerFrame(a, 0, false);
      const [src, x, y, w, h] = frame;
      const height =
        (364 - i * 40 + (reduced ? 0 : 2.6 * Math.sin(t * 2.4 + i))) *
        (a.role == null ? 1 : chapters[chapter].height[a.role]);
      const feet = 448 - i * 28,
        mid = 480 + (i - (people.length - 1) / 2) * 163;
      const width = (height * w) / h;
      g.fillStyle = "#050509bb";
      g.beginPath();
      g.ellipse(mid, feet - 7, width * 0.51, 12, 0, 0, 2 * Math.PI);
      g.fill();
      g.drawImage(
        src,
        x,
        y,
        w,
        h,
        mid - width / 2,
        feet - height,
        width,
        height,
      );
    });
    g.restore();
    if (chapter === 6) {
      g.fillStyle = "#11162340";
      g.fillRect(0, 0, 960, 480);
      for (let i = 0; i < 150; i++) {
        const y = (grainAt(i, 92) * 500 + move * (24 + i % 12)) % 500;
        g.fillStyle = "#b6c5d72a";
        g.fillRect(grainAt(i, 17) * 960, y, 2, 3 + i % 7);
      }
    } else if (chapter === siteId || chapter === mineId) {
      // The last view of the crew is through the same closing cage.
      g.save();
      g.scale(960/600,480/540);
      g.translate(-180,0);
      elevator.doors(g, (move-.28)/.72, true, reduced, null, 0, null, null, 0);
      g.restore();
    } else {
      // The last strip of light narrows as the lift closes.
      const edge = 121 + 360 * smooth((move - 0.28) / 0.72);
      for (const side of [-1, 1]) {
        const x = side < 0 ? edge : 960 - edge;
        const fill = g.createLinearGradient(x, 0, x + side * 74, 0);
        fill.addColorStop(0, "#020203");
        fill.addColorStop(0.07, "#473c31");
        fill.addColorStop(0.16, "#1e1b1a");
        fill.addColorStop(1, "#050408");
        g.fillStyle = fill;
        g.fillRect(x, 0, side * 490, 480);
      }
    }

  } else if (shot.exterior===innId) {
    innPhoto(g,0);
  } else if (shot.exterior===17) {
    metroPhoto(g,17,960,480);
  } else if (shot.exterior===ropeId) {
    ropePhoto(g,"dawn");
  } else if (shot.exterior===shrineId) {
    shrineStill(g,art.shrineDawn);
  } else if (shot.exterior===13) {
    shinkPhoto(g,3);
  } else if (shot.exterior===ventId) {
    ventStill(g,0);
  } else {
    const tile = chapter===dollId ? (shot.lobby ? 11 : 10) : chapter===mineId ? 9 : chapter === 6 ? 7 : shot.lobby ? 5 : shot.exterior === siteId ? 8 : shot.exterior === 5 ? 6 : shot.exterior;
    refugeScene(g, tile, shot, move);
  }
  const vignette = g.createRadialGradient(480, 207, 97, 480, 207, 535);
  vignette.addColorStop(0, "#02040700");
  vignette.addColorStop(1, "#020207bd");
  g.fillStyle = vignette;
  g.fillRect(0, 0, 960, 480);
  exposeFilm();
}

// Measured door centers and thresholds in the six panels of refuge.webp.
const thresholds = [
  [514, 369],
  [495, 356],
  [486, 335],
  [497, 327],
  [494, 316],
  [495, 341],
  [480, 360], // Kurogane gate
  [480, 376], // Kisaragi terminal
  [480, 413], // Kasumi hoist
  [470, 319], // Kuroiwa pithead
  [480, 315], [480, 338], // Shirogane storefront and lift
];
function passengerFrame(actor, phase, back) {
  if (actor.role != null) return castFrame(actor, phase, false, back);
  if (!back && actor.panic)
    return panicFrame(actor.skin, {
      frame: 2 + (Math.floor(phase * 1.5) % 3),
      flip: Math.floor(phase / 2) % 2 === 1,
    });
  return human(actor.skin, phase, back);
}

// Each pair is a knee lift and a planted foot. Mirror the second half of
// the cycle. Actors without a local costume keep their actual panic poses.
// prettier-ignore
const runFrames = [
  [[35,20,109,258],[167,29,105,249],[302,13,113,265],[438,22,111,257],[578,41,99,237],[708,45,98,234],[836,8,118,270],[977,18,108,261]],
  [[30,300,114,263],[162,305,111,260],[298,299,116,265],[434,306,118,259],[572,298,117,266],[707,306,112,260],[854,306,103,258],[985,313,100,253]],
  [[36,585,104,265],[166,594,97,256],[301,582,113,268],[436,593,111,258],[581,588,102,262],[712,597,97,254],[846,583,112,268],[981,592,110,259]],
  [[27,866,119,257],[162,876,110,249],[314,865,98,257],[445,878,89,247],[576,866,113,258],[711,880,105,246],[856,882,100,242],[987,885,94,241]],
  [[34,1146,103,252],[166,1154,99,244],[303,1142,109,256],[439,1146,103,253],[581,1147,102,251],[711,1150,99,248],[845,1144,114,254],[977,1149,111,250]],
  [[152,4,224,439],[545,4,224,439],[1012,4,212,439],[1414,4,214,439],[151,446,224,441],[547,446,229,441],[1003,446,226,441],[1412,446,221,441]],
];
function escapeFrame(actor, phase) {
  if (actor.bio?.traveller) return travellerFrame(phase);
  if ([siteId,mineId,dollId,officeId].includes(actor.cast ?? chapter)) return castFrame(actor, phase);
  if (actor.cast === 6) return riderFrame(actor, phase, false, false, true);
  if (actor.chair || actor.role == null)
    return passengerFrame(actor, phase, false);
  const step = Math.floor(phase) % 4;
  const rect = runFrames[actor.cast ?? chapter][actor.role * 2 + (step % 2)];
  return [chapter === 5 ? art.rush : art.escape, ...rect, step >= 2];
}

function refugeScene(g, tile, shot, move, age = t) {
  const [door, sill] = chapter===officeId ? [480,295] : thresholds[tile];
  const time = reduced ? 0 : age;
  g.save();
  const zoom = 1 + (shot.lobby ? move : 1 - move) * 0.07;
  g.translate(480, 265);
  g.scale(zoom, zoom);
  g.translate(-480, -265);
  if (chapter===officeId) officePhoto(g,8,960,480);
  else if (tile >= 10) g.drawImage(art.shirogane,...tileRect(art.shirogane,"shirogane",tile-10),0,0,960,480);
  else if (tile === 9) g.drawImage(art.mine,...tileRect(art.mine,"mine",3),0,0,960,480);
  else if (tile === 8) g.drawImage(art.tower, 0, 0, 960, 480);
  else if (tile === 7) {
    const strip = art.road.height / 4;
    g.drawImage(art.road,art.road.width*0.25,3*strip+2,art.road.width*0.5,strip-4,0,0,960,480);
  } else if (tile === 6) g.drawImage(art.yard, 0, 0, 960, 480);
  else {
    const img = art.refuge,
      w = img.width / 2,
      h = img.height / 3;
    g.drawImage(
      img,
      (tile % 2) * w + 3,
      Math.floor(tile / 2) * h + 3,
      w - 6,
      h - 6,
      0,
      0,
      960,
      480,
    );
  }
  if (shot.lobby) {
    // Survivors gather on either side of the empty elevator. Seen from
    // behind, they wait for the doors to open one more time.
    shot.lobby.forEach((a, i) => {
      if (a.helper) return;
      const rank = Math.floor(i / 6);
      const side = i % 2 ? 1 : -1;
      const place = Math.floor((i % 6) / 2);
      const x = door + side * (107 + place * 91 + rank * 24 + 9 * Math.sin(i));
      const feet = sill + 37 + rank * 41 + place * 7;
      const breathe = reduced ? 0 : Math.sin(1.7 * time + i) * 1.2;
      const height =
        (155 + rank * 43 + place * 7 + breathe) *
        (chapters[chapter].height[a.role] ?? 1);
      drawEvacuee(
        g,
        passengerFrame(a, i % 4, true),
        x,
        feet,
        height,
        0.68,
        side * 0.016,
      );
    });
    const light = g.createRadialGradient(door, 280, 5, door, 280, 260);
    light.addColorStop(0, "#ffe09238");
    light.addColorStop(1, "#ffc06a00");
    g.fillStyle = light;
    g.fillRect(0, 0, 960, 480);
  } else if (shot.crowd) {
    // A stream of evacuees fans out from the actual entrance. Project
    // position, stride, body height and contact shadows at the same depth.
    const people = shot.crowd;
    for (let i = people.length - 1; i >= 0; i--) {
      if (people[i].helper) continue;
      const a = people[i],
        side = i % 2 ? 1 : -1;
      const elapsed = time - 0.84 - i * (shot.spacing ?? 0.31);
      const u = reduced
        ? 0.9 - (0.86 * i) / people.length
        : elapsed / (a.chair ? 3.9 : 3.34);
      if (u < 0 || u >= 1) continue;
      const depth = u / (2.8 - 1.8 * u);
      const h = (75 + 330 * depth) * (chapters[chapter].height[a.role] ?? 1);
      const phase =
        (reduced ? 0 : elapsed * (a.chair ? 3.6 : 7.25 + 0.27 * (i % 4))) + i;
      const stride = a.chair ? 0 : Math.sin(phase * Math.PI * 0.5);
      const offset = 0.69 + ((i * 7) % 5) * 0.084;
      const x = door + side * (9 + depth * 670 * offset) + h * 0.025 * stride;
      const foot = sill + depth * (241 + 31 * (i % 3));
      g.save();
      g.globalAlpha = reduced ? 1 : smooth(elapsed / 0.2);
      drawEvacuee(
        g,
        escapeFrame(a, phase),
        x,
        foot,
        h * (1 - 0.034 * Math.abs(stride)),
        0.7 + 0.34 * smooth(u),
        a.chair ? 0 : side * 0.09 + 0.035 * stride,
      );
      g.restore();
    }
  }
  g.restore();
  // Lit dust inside, rain in the streets and falling petals at the school.
  if (reduced) return;
  for (let i = 0; i < 82; i++) {
    const drift = tile === 4 || tile === 5;
    const y =
      (grainAt(i, 7) * 480 + time * (drift ? 14 : 278) * (1 + grainAt(i, 1))) %
      480;
    const x =
      grainAt(i, 3) * 960 + (drift ? 13 * Math.sin(i + time * 0.9) : -y * 0.07);
    g.fillStyle =
      tile === 4 ? "#ffd7caad" : tile === 5 ? "#ffdeb770" : "#c0d0e82c";
    g.fillRect(x, y, tile === 4 ? 3.3 : 1.4, drift ? 1.8 : 10);
  }
}

function drawEvacuee(g, frame, x, y, h, light, lean) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "#09071199";
  g.beginPath();
  g.ellipse(0, -h * 0.012, h * 0.22, h * 0.033, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.globalAlpha *= 0.18;
  g.scale(1, -0.62);
  sprite(frame, 0, 0, h, light, g);
  g.restore();
  g.rotate(lean);
  sprite(frame, 0, 0, h, light, g);
  g.restore();
}

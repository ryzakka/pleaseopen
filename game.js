const el = (id) => document.getElementById(id);
const scene = document.createElement("canvas");
scene.width = 960;
scene.height = 540;
const ctx = scene.getContext("2d", { alpha: false, willReadFrequently: true });
const cab = el("cab");
const tools = document.querySelector(".tools");
let layout, present;
function resizeCabin() {
  if (!cab.clientWidth || !elevator) return;
  if (!isLift(chapter)) return fitBus();
  const next = fitCabin(cab, elevator);
  if (!next) return;
  if (next.aspect !== layout?.aspect)
    present = makeDisplay(el("view"), scene, next.aspect);
  layout = next;
  if (state !== "menu" && stops) showDestination();
  const front = el("boarding");
  front.width = Math.ceil((360 * layout.w) / layout.view[3]);
  // Let an entering passenger occlude the sill as well as the doorposts.
  const cabinHeight = layout.h - layout.bar;
  front.height = Math.round((360 * cabinHeight) / layout.view[3]);
  front.style.height = cabinHeight * layout.scale + "px";
}
new ResizeObserver(resizeCabin).observe(cab);
new ResizeObserver(revealVolume).observe(el("volumes"));
for (const id of ["chapters","lessons","naoChapters"])
  new ResizeObserver(() => revealChapter(el(id))).observe(el(id));
const closeButton = el("close");
const art = {};
const clamp = (n) => Math.min(1, Math.max(0, n));
const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const digits = (n) => String(n).padStart(2, "0");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Worn Mincho lettering on the title screen.
function title() {
  const g = el("title").getContext("2d");
  g.font = "200px Mincho,serif";
  function line(word, top, h, color) {
    const m = g.measureText(word);
    g.save();
    g.translate(6, top + h);
    g.scale(746 / m.width, h / m.actualBoundingBoxAscent);
    g.fillStyle = color;
    g.fillText(word, 0, 0);
    g.restore();
  }
  line("PLEASE", 6, 182, "#ddd8c7");
  line("OPEN", 216, 234, "#b82f23");
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * 760,
      y = Math.random() * 463;
    g.globalAlpha = 0.18 + Math.random() * 0.62;
    g.fillRect(x, y, 1 + Math.random() ** 4 * 4, 1 + Math.random() ** 5 * 6);
  }
  for (let i = 0; i < 240; i++) {
    g.globalAlpha = 0.52;
    const x = Math.random() * 760,
      y = Math.random() * 463;
    for (let j = 0; j < 24; j++)
      g.fillRect(x + Math.random() * 3, y + j * 1.4, 1, Math.random() * 2);
  }
}
const lettering = document.fonts
  .load("200px Mincho", "PLEASE閉")
  .then(title, title);

let elevator, renderGhost;
let loadFailed = false,
  ready = false;
Promise.all([
  lettering,
  document.fonts.load("22px Japanese", Shrine.hours),
  el("makerIcon").decode(),
  ...[
    "shinkansen","shinkCast","shinkSteel","shinkGuests","shinkEscape","shinkDead","shinkFaces","shinkCab","shinkRiders","shinkVisitors","shinkAmbush","shinkZero","shinkAttack","shinkClash","shinkObjects","ventGrip","ventCrawler","ventWard","ventAmbush","ventRise","ventBreach","ventFrame","ventCast","ventFear","ventRooms","ventFilm","afterhours","lastReach","pitReach","betrayal","pitBetrayal","ankle","scramble","shiftFall","cabinTurn","hallRun","breakRun","threshold","latches","absence","reunion","snapshots","keepsakes",
    ...LastCall.sheets, "visit20","still20",
    ...(!naoInDevelopment ? ["halls","naoCab","naoReturn","naoBelow","naoMirror","naoThread","naoPanes","naoTow","naoFather","naoGrip","naoKnocks","naoClutch","naoOffice","naoWatch","naoGuests","naoForce","naoEvac","naoRabbit","naoHall","naoFire"] : []),
    "homecoming", "daybreak", "nao", "sakura", "inn", "innHaunts", ...Office.sheets, ...Metro.sheets, ...Rope.sheets, ...Shrine.sheets, ...Dolls.sheets,
    ...Leap.sheets,
    "grip3", "grip5", "grip7", "grip9", "grip10",
    "mine", "miners", "mineFaces",
    "huntSwing", "huntScuttle", "huntLimp", "huntFaces", "turn0", "turn1", "turn2", "omen3", "omen4", "omen5", "omenFaces", "aisles", "stock", "shopWall", "shopMall", "shopFaces", "shopMasks", "shopCast", "shopStaff", "shopProps", "crawl0", "crawl1", "crawl2", "crawl3", "crawl4", "crawl5",
    "climbers", "site", "cast9", "siteFaces", "kasumi", "kasumiFaces", "minatoShift", "kuroganeShift", "minatoFaces", "kuroganeFaces", "rescue", "rescueFaces", "twins", "tower",
    "lift",
    "cover",
    "placesA",
    "placesB",
    "last",
    "lastBus",
    "city",
    "coach",
    "platforms", "carriage", "villagers", "railGhosts", "aoneRush", "aoneFaces", "railLine", "lostPlatform", "lostSpirits", "lostFaces",
    "nightA",
    "nightB",
    "ridersA",
    "ridersB",
    "rising",
    "pursuit",
    "straps",
    "road",
    "interiors",
    "ghosts",
    "people",
    "residents",
    "visitors",
    "scares",
    "drowned",
    "sprint",
    "snare",
    "panic",
    "grin",
    "trip",
    "struggle",
    "blocks",
    "refuge",
    "escape",
    "annex",
    "infirmary",
    "east",
    "wards",
    "void",
    "cast0",
    "cast1",
    "cast2",
    "cast3",
    "cast4",
    "cast5",
    "masks",
    "factory",
    "yard",
    "rush",
    "seat2",
    "seat3",
    "seat4",
    "seat5",
    "shades",
    "chairs",
  ].map(async (key) => {
    const img = (art[key] = new Image());
    img.src = "assets/" + key + ".webp";
    await img.decode();
  }),
])
  .then(() => {
    renderGhost = makeGhostRenderer(art.ghosts);
    ready = true;
    el("archiveButton").disabled=false;
    mountFoyer();
    if (el("stories").open) renderStories();
    if (el("story").open) chapterCard(selected);
    if (el("help").open) guidePage(lessonIndex);
  })
  .catch(() => {
    loadFailed = true;
    el("stories").close();
    el("story").close();
    el("help").close();
    updateLoading();
  });

let chapter = 0;
let lastScare, lastRescue;
let stops,
  index,
  stop,
  state = "menu",
  t,
  shut,
  travel,
  passengers,
  missed,
  missedFloors,
  killer,
  scareBeat,
  outageAge,
  impact,
  departure,
  strikeHistory,
  ride,
  boardingAt,
  haunting,
  hold,
  lastFrame;
function equipCabin() {
  cab.dataset.chapter = chapter;
  cab.classList.remove("gripping","pulling","ventOdd","ventDanger");
  cab.classList.toggle("lift", isLift(chapter));
  ride = null;
  cab.style.removeProperty("--shift");
  cab.style.removeProperty("--spill");
  const labels = chapter===innId ? words.inn : chapter===ropeId ? words.rope : chapter===shrineId ? words.shrine : chapter===shinkId ? words.shink :
    chapter===ventId ? words.vent : chapter===shopId ? words.shop :
    isRail(chapter) ? words.rail : chapter===6 ? words.bus : words;
  for (const key of ["view","close"]) el(key).setAttribute("aria-label", labels[key]);
  el("count").dataset.title = labels.aboard;
  el("railOpen").hidden = ![7,metroId,shopId,ventId,shinkId,shrineId].includes(chapter);
  el("railOpen").setAttribute("aria-label", chapter===shrineId ? words.shrine.open : chapter===shinkId ? words.shink.action : chapter===ventId ? words.vent.pull : chapter === shopId ? words.shop.open : words.rail.open);
  if (!isLift(chapter)) {
    elevator = { model: chapter };
    if (chapter===innId) innKey(true);
    else if (chapter===ropeId) ropeKey(false);
    else if (chapter===shrineId) shrineKey();
    else if (chapter===shinkId) shinkKeys(true);
    else if (chapter === ventId) ventKey(el("openKey"),"pull");
    else if (chapter === shopId) shopKeys();
    else if (isRail(chapter)) railKeys();
    else busButton(el("key"));
  } else if (elevator?.model !== chapter) {
    elevator = makeElevator(art.lift, art.interiors, art.cover, chapter);
    elevator.paintClose(el("key"));
  }
  el("siteName").textContent = chapters[chapter].panel;
  resizeCabin();
}

let nextRoom;
let lastMusicBox;
function start() {
  if (!ready || !logbook.available(chapter)) return;
  fx.init();
  if (state !== "menu" && state !== "result") return;
  fx.score?.preload();
  resetDrill();
  previousPattern = "";
  el("loading").textContent = "";
  el("result").close();
  el("menu").hidden = true;
  el("game").hidden = false;
  tools.hidden = false;
  cab.append(tools);
  stops = null;
  equipCabin();
  el("hint").textContent = "";
  if (chapter !== shopId && !milestones[chapter]) showCount(0);
  nextRoom=chapter===officeId ? ()=>null : AfterHours.route(railProfile(chapter));
  npcRate = chapters[chapter].rate;
  if ([shopId,ventId,shinkId,shrineId,ropeId,innId].includes(chapter)) {
    if(singleSwitch(chapter))startRope();
    else if(chapter===shrineId)startShrine();
    else if(chapter===shinkId)startShink();
    else if (chapter===ventId) startVent();
    else startShop();
    lastFrame = performance.now();
    draw();
    requestAnimationFrame(frame);
    return;
  }
  if (chapter===officeId) stops=Office.route(reduced,Math.random,seal);
  else if (chapter === dollId) {
    stops = Dolls.route(seal,reduced,Math.random,lastMusicBox);
    lastMusicBox = stops.find(s=>s.melody).melody;
  }
  else if (chapter === mineId) stops = mineRoute(seal, reduced);
  else if (chapter === siteId) stops = freightRoute(reduced, Math.random, previousOdd(chapter));
  else if (chapter === metroId) {
    busRun = {clock:0};
    stops = Metro.route(reduced);
    stops.at(-1).name = chapters[chapter].surface.toUpperCase();
  }
  else if (!isLift(chapter)) stops = startBus();
  else stops = directRoute(
    dressRoute(route(chapter), chapter, shuffled),
    chapter,
    seal,
    reduced,
    Math.random,
    lastScare,
  );
  if (chapter < 6) insertPhantom(stops, chapter, reduced, Math.random, previousOdd(chapter));
  planTwins(stops, chapter, reduced);
  haunting = chapter >= 6 ? null : planHaunting(stops, reduced);

  planMutations(stops, chapter, seal, reduced, haunting);
  planSnares(stops, chapter, reduced, haunting);
  planOmens(stops, chapter, seal, reduced, haunting);
  planHunts(stops, chapter, seal, reduced, haunting);
  if (isLift(chapter) && chapter !== dollId && chapter !== officeId) {
    for (const level of stops)
      Stride.landing(level, chapter, level.rate ?? chapters[chapter].rate, roomBounds);
    Leap.plan(stops,reelOrder.indexOf(chapter)+1,reduced,chapters[chapter].rate,haunting);
    Struggle.plan(stops,chapter,chapters[chapter].rate,reduced,haunting);
    Rescue.plan(stops,chapter,chapters[chapter].rate,seal,reduced,haunting,Math.random,lastRescue);
  }
  Album.cast(chapter,stops);
  fx.building(chapter);
  index = 0;
  passengers = [];
  strikeHistory = { hits: 0, lastHit: false };
  missed = 0;
  missedFloors = [];
  arrive();
  lastFrame = performance.now();
  window.communityChat?.scene(state);
  draw();
  requestAnimationFrame(frame);
}
function showFloor(floor) {
  const label = digits(floor);
  el("floor").textContent = chapter === mineId ? (floor ? "B"+label : chapters[chapter].surface) : label;
  if (isLift(chapter)) drawIndicator(label, chapter === mineId);
}
function showDestination() {
  if (!layout || !isLift(chapter)) return;
  elevator.paintDestinations(
    el("destinations"),
    layout,
    floorPanel(stops, index, layout.tall),
  );
}
function arrive() {
  stop = stops[index];
  if (stop.phantom && !stop.odd) awakenPhantom(stop);
  borrowFace(stop, passengers);
  if (stop.scare) lastScare = stop.scare;
  if (stop.rescue) lastRescue = stop.rescue.kind;
  npcRate = stop.rate ?? chapters[chapter].rate;
  Betrayal.decide(stop.rescue,missed,npcRate);
  if (!stop.terminal) stop.scenery=nextRoom(stop);
  if (!isLift(chapter)) Stride.landing(stop, railProfile(chapter), npcRate);
  impact = null;
  departure = null;
  hold = 0;
  boardingAt = -Infinity;
  cab.style.removeProperty("--spill");
  cab.style.removeProperty("--dip");
  outageAge = 0;
  cab.style.removeProperty("--outage");
  if (stop.ambience) fx.wing(stop.ambience, stop.side);
  t = 0;
  shut = Infinity;
  state = stop.terminal || (chapter !== mineId && stop.floor === 1) ? "exit" : "visit";
  if (!isLift(chapter)) busArrive();
  else showFloor(stop.odd ? "--" : stop.phantom ? 0 : stop.floor);
  if (stop.odd && !logbook.testing) rememberOdd(chapter, stop.odd);
  if (stop.phantom) fx.lostFloor();
  closeButton.classList.toggle("stageWait", !!stop.stageUnlock);
  if (stop.melody) el("hint").textContent = "";
  if (stop.stageUnlock) {
    el("hint").textContent = "";
    fx.exhibit(stop.actors[0].stage);
  }
  showDestination();
  el("cab").classList.remove("breach");
  closeButton.disabled = true;
  closeButton.classList.remove("pushed");
  if (stop.forest) {
    forestControls(stop.forest, 0);
  } else if (isRail(chapter)) {
    state = "platform";
    el("railOpen").disabled = false;
    el("hint").textContent = words.rail.prompt;
  } else fx.door(true);
}
function closeLift() {
  if (singleSwitch(chapter)) return;
  if (chapter===shrineId) return sealShrine();
  if (chapter===shinkId) return;
  if (chapter===ventId) return pressVent();
  if (chapter === shopId) return pressShop(false);
  if (state === "travel" && stop.snag) {
    if (pumpCage(stop.snag, t-hold)) fx.jamClick(true);
    return;
  }
  if (activeSignal()) return pressSignal(false);
  if (state === "visit" && stop.forest) return pressForest(false);
  if (isRail(chapter) && state === "exit" && !isFinite(shut) && railTerminalReady()) {
    el("endRun").hidden = true;
    shut = t;
    closeButton.disabled = true;
    el("hint").textContent = "";
    fx.door(false);
    return;
  }
  if (state !== "visit" || t < (stop.stageUnlock ?? opening) || isFinite(shut)) return;
  if (stop.melody) {
    if (stop.melody.status==="playing") soloTurn(true);
    return;
  }
  if (stop.wedge && t>=stop.wedge.launch) {
    if (pumpCage(stop.wedge,t)) fx.jamClick(true);
    return;
  }
  if (stop.snare) {
    const s = stop.snare;
    if ((s.kind === "grab" || s.kind === "line") && t < s.contact) {
      // A line can be dodged. Escaping a grab early costs the passenger.
      s.abandoned = true;
      shut = t;
      departure = { type: "leave", hold: 0 };
      closeButton.disabled = true;
      closeButton.classList.add("pushed");
      fx.door(false);
    } else if (tapSnare(s, t)) {
      fx.jamClick(true);
      if (s.taps % 3 === 1) fx.dragGate(0.17, s.taps % 7);
      if (isFinite(s.end)) {
        closeButton.disabled = true;
        if (s.kind === "hook") fx.chain(true);
      }
    }
    return;
  }
  if (stop.odd) {
    if (t < stop.odd.deadline && stop.odd.strokes.length < (stop.odd.gear ?? ratchet).length) {
      const engaged = tapRatchet(stop.odd, t);
      fx.jamClick(engaged);
      if (stop.odd.strokes.length === (stop.odd.gear ?? ratchet).length) closeButton.disabled = true;
    }
    return;
  }
  if (chapter === dollId) return sealWarehouse();
  shut = t;
  const slam = Leap.slam(stop.actors.at(-1)?.leap,shut,seal,closing);
  closeButton.classList.add("pushed");
  if (!isLift(chapter)) {
    const ghost = stop.actors.find(a => a.kind !== "H");
    impact = slam;
    stop.grip = stop.hand && ghost && ghost.at - shut <= 1.65 && blocked(ghost);
    closeButton.disabled = true;
    el("hint").textContent = "";
    fx.door(false);
    return;
  }
  // Do not replay a second abduction if the doors shut during this grip.
  const abandoned = stop.rescue?.betrayal || stop.clash && blocked(stop.clash.human) ||
    stop.rescue?.human && blocked(stop.rescue.human);
  departure = abandoned || chapter===officeId ? {type:"leave",hold:0} : planDeparture(
    stop.actors,
    shut * npcRate,
    seal * npcRate,
    closing * npcRate,
    strikeHistory,
  );
  impact = slam ?? departure.hit ?? null;
  if (slam) departure.hold = .65*npcRate;
  if (stop.actors.some((a) => a.kind !== "H")) {
    strikeHistory.lastHit = !!impact;
    if (impact) strikeHistory.hits++;
  } else if (index > 0 && !stop.phantom && !stops[index + 1].phantom)
    impact = shaftFault(closing);
  hold = departure.hold / npcRate;
  closeButton.disabled = true;
  el("hint").textContent = "";
  fx.door(false);
}
function finish(lost) {
  resetDrill();
  if (chapter === metroId) {
    clearSignal();
    fx.stopEffects();
  } else if (!isLift(chapter)) return endBus(lost);
  state = "result";
  const c = chapters[chapter];
  const landing = stop.odd || (lost && killer?.snag) ? words.odd : stop.name ?? words.floor(digits(stop.floor));
  prepareResult(lost, lost ? landing : c.surface ?? words.lobby);
  el("summary").textContent = lost
    ? (chapter===metroId ? words.rail : words).breach(passengers.length)
    : words.score(passengers.length, missed);
  // A returning player may have finished the inn before the office.
  const firstClear = !lost && !logbook.cleared(chapter);
  if (!lost) logbook.complete(chapter, passengers.length);
  const finale = firstClear && campaign.every(logbook.cleared);
  const next = !lost && !finale && logbook.nextAfter(chapter) != null;
  el("next").hidden = !next;
  el("epilogue").hidden = true;
  el("retry").classList.toggle("primary", !next);
  el("retry").textContent = lost ? words.retry : words.replay;
  el("clue").hidden = lost;
  if (!lost) {
    menuLabel();
    const ending = logbook.ending(words);
    el("epilogue").hidden = !next || !ending;
    el("clue").textContent = missed ? (passengers.length ? c.waiting : c.silence ?? words.silence) : c.outside;
    const total = logbook.latest.reduce((n, v) => n + v, 0);
    el("summary").textContent += " " + words.total(total, !!ending, rescueTotal);
    if (ending) el("summary").textContent += " " + ending.title;
    const tape=recordChapter(chapter,passengers,missedFloors.flatMap(s=>s.people));
    playMemory(!next ? ending : null,tape);
    return;
  }
  showResult();
}
function positionAt(time) {
  if (stop.snag) return snagPosition(stop.snag, time-hold);
  const next = stops[index + 1].floor;
  return (
    stop.floor + (next - stop.floor) * rideProgress(time - hold, travel - hold)
  );
}
function impactAge() {
  const elapsed = state === "travel" ? closing + t : t - shut;
  return (impact.actor ? elapsed * npcRate : elapsed) - impact.delay;
}
function blocked(a) {
  if (a.captured || a.signal?.done) return true;
  return blockedByDoor(a.at, shut * npcRate, seal * npcRate);
}
function lobbyTime(time) {
  return (time - opening) * npcRate;
}
function beginBreach(plan) {
  state = "caught";
  scareBeat = reduced || chapter===dollId ? null : plan ?? Fright.plan();
  cab.classList.add("breach");
  closeButton.disabled = el("railOpen").disabled = true;
  el("hint").textContent = "";
}
function catchPlayer(a) {
  impact = null;
  killer = a;
  beginBreach();
  t = 0;
  fx.alarm(a.mask ? a.role : null, a.role, a.form,
    !reduced && chapter!==dollId && Fright.isGuard(a) ? Fright.releases : null);
}
function leaveLanding() {
  const people = stop.actors.filter((a) => a.kind === "H" && blocked(a));
  if (people.length) missedFloors.push({ level: stop, people });
  missed += people.length;
  state = "travel";
  // Preserve fractional frame time so the hit never runs backwards.
  t -= shut + closing;
  if (!isLift(chapter)) {
    travel = stop.duration;
    if (isRail(chapter)) fx.railRide(travel);
    else fx.busRide(travel, stop.ride);
    return;
  }
  ride = rideProfile(chapter, stop.floor, stops[index + 1].floor,
    passengers.length / chapters[chapter].target);
  if (stop.snag) {
    // Finish any attack on the departing landing before the hoist slips.
    hold = Math.max(.32, hold);
    travel = Infinity;
    return;
  }
  travel = hold + ride.duration;
  if (haunting?.index === index)
    haunting = startHaunting(
      haunting,
      departure,
      impact,
      travel - hold,
      (shut + seal) * npcRate,
    );
  if (!hold || t >= hold) fx.motor(ride);
}
function boardPassenger(a) {
  boardingAt = a.at / npcRate;
  passengers.push(a);
  fx.board(Math.sign(a.lane) || -1, a.chair, a.panic);
  showCount(passengers.length);
}

// Fixed chapters count this rescue party. Survival uses the entire run,
// even after the passengers get off at the terminal.
function showCount(total, target = chapters[chapter].target, detail = "") {
  const count = el("count");
  const limit = target == null ? "" : "/" + target;
  el("aboard").textContent = digits(total);
  el("capacity").textContent = limit;
  count.setAttribute("aria-label", count.dataset.title + " " + total + limit + detail);
  if (total && !reduced)
    count.animate(
      [
        { color: "#fff0c8", textShadow: "0 0 .42em #ff7329" },
        { textShadow: "0 0 .22em #f45119ac" },
      ],
      600,
    );
}
function stepGame(dt) {
  if (state === "memory") return advanceMemory(fx.score?.frameDelta?.(dt) ?? dt);
  if (singleSwitch(chapter)) return updateRope(dt);
  if (chapter===shrineId) return updateShrine(dt);
  if (chapter===shinkId) return updateShink(dt);
  if (chapter===ventId) return updateVent(dt);
  if (chapter === shopId) return updateShop(dt);
  if (isRail(chapter)) busRun.clock += dt;
  if (state === "platform") return;
  const prev = t;
  const event = stop.incident;
  if (
    state === "visit" &&
    !reduced &&
    !isFinite(shut) &&
    event?.kind === "blackout"
  ) {
    const next = outageStep(t, dt, outageAge, event.at);
    if (!outageAge && next.elapsed > 0) fx.powerCut();
    if (event.outcome === "runner" || event.outcome === "charge") {
      for (const [i, at] of [
        0.57, 0.79, 0.99, 1.18, 1.36, 1.53, 1.69,
      ].entries()) {
        if (outageAge < at && next.elapsed >= at)
          fx.step(4.2 - i * 0.6, stop.side * (1 - i / 7), true);
      }
    }
    outageAge = next.elapsed;
    t = next.time;
  } else t += dt;
  if (
    impact &&
    (state === "visit" || state === "travel") &&
    !impact.sounded &&
    impactAge() >= 0
  ) {
    impact.sounded = true;
    fx.impact(impact);
  }
  if (state==="visit" && !reduced && !isFinite(shut)) AfterHours.cues(stop.scenery,prev,t,fx.scenery);
  if (state==="visit" && stop.rescue && prev<shut+seal)
    rescueAudio(stop.rescue,prev,Math.min(t,shut+seal));
  if (state==="visit" && stop.clash && prev<shut+seal)
    struggleAudio(stop.clash,prev,Math.min(t,shut+seal));
  if (!isLift(chapter) && state !== "caught") return busUpdate(prev);
  if (state === "travel") {
    if (departure.type === "display") displayAudio(prev,t);
    if (
      departure.type === "drag" &&
      prev * npcRate < departure.soundAt &&
      t * npcRate >= departure.soundAt
    )
      fx.drag(departure.side);
    if (stop.snag && t >= hold)
      return updateSnag(stop.snag, prev-hold, t-hold);
    if (prev < hold && t >= hold) fx.motor(ride);
    if (prev < hold + ride.brake && t >= hold + ride.brake) fx.brake();
    if (
      haunting?.index === index &&
      prev < hold + haunting.start &&
      t >= hold + haunting.start
    )
      fx.haunt(haunting.kind, haunting.side);
    const floor = Math.round(positionAt(t));
    if (floor !== Math.round(positionAt(prev))) {
      const number = travelNumber(floor, stops[index + 1]);
      showFloor(number);
      if (number !== floor && !reduced)
        el("led").animate([{ opacity: 0.05 }, { opacity: 1 }], 310);
      fx.rail(number !== floor, ride.seams[stop.floor - floor - 1]);
    }
    if (t >= travel) {
      index++;
      arrive();
    }
  } else if (state === "exit") {
    const exit = lobbyTime(t);
    if (
      exit > 0 &&
      exit < passengers.length * 0.54 + 1 &&
      Math.floor(exit * 3) !== Math.floor(lobbyTime(prev) * 3)
    ) {
      const person =
        passengers[Math.min(passengers.length - 1, Math.floor(exit / 0.54))];
      if (person?.chair || person?.trolley) fx.wheel(1.8, 0);
      else if (person) fx.step(1.8, 0);
    }
    if (exit > passengers.length * 0.54 + 3.4) finish(false);
  } else if (state === "caught") {
    if (chapter===dollId && !reduced && prev<Dolls.snapAt && t>=Dolls.snapAt)
      fx.porcelain(Math.sign(killer.lane),false);
    if (scareBeat && prev<scareBeat.second && t>=scareBeat.second)
      fx.aftershock("door",scareBeat.late);
    if (t > Fright.duration) finish(true);
  } else if (state === "visit") {
    if (chapter===officeId) return updateOffice(prev);
    if (chapter === dollId) return updateWarehouse(prev);
    if (stop.snare) {
      if (!stop.snare.abandoned) return updateSnare(stop.snare, prev, t);
      if (t >= shut + closing) leaveLanding();
      return;
    }
    if (stop.odd) return updateOdd(stop.odd, prev, t);
    if (t >= opening && prev < opening) closeButton.disabled = false;
    if (
      !isFinite(shut) &&
      event &&
      event.kind !== "blackout" &&
      prev < event.at &&
      t >= event.at
    ) {
      fx.anomaly(event.kind, stop.side);
    }
    if (!reduced && !isFinite(shut)) {
      const paper = (chapter < 6 && stop.hall === 1 && stop.ambience !== "furnace") || stop.ambience === "paper";
      const beat = paper ? 1 : stop.hall;
      if (
        (paper ||
          ["pipe", "bath", "boiler", "laundry"].includes(stop.ambience)) &&
        hallBeat(beat, stop.floor, prev).cycle !==
          hallBeat(beat, stop.floor, t).cycle
      )
        fx.draft(beat, stop.floor);
    }
    const wedge = stop.wedge && t>=stop.wedge.launch && !isFinite(shut);
    if (wedge) updateWedge(stop.wedge,prev,t);
    const before = prev * npcRate,
      now = t * npcRate,
      sealedAt = (shut + seal) * npcRate;
    if (!reduced && !isFinite(shut) && before < stop.dimAt && now >= stop.dimAt)
      fx.dimLamp();
    if (stop.bait && now < sealedAt) {
      const slow = Gait.slowWorker(stop.bait, now);
      if (Math.floor(slow.phase / 2) !== Math.floor(Gait.slowWorker(stop.bait, before).phase / 2))
        fx.step(slow.left, slow.lane, slow.rear);
      if (before < stop.bait.cross && now >= stop.bait.cross) fx.gasp(slow.lane);
    }
    for (const a of stop.actors) {
      if ((a.form === "breach" || a.mutation) && !isFinite(shut)) {
        const cue=a.reveal-.34*npcRate;
        if (before < cue && now >= cue) {
          if (a.mutation) fx.shiftSignal(a, false);
          else fx.siteWarning(a.role, a.lane);
        }
      }
      if (a.watchAt != null && now >= a.watchAt) continue;
      if (a.omen && now < sealedAt) {
        for (const moment of ["pause","cue","launch"]) {
          if (before < a.omen[moment] && now >= a.omen[moment])
            fx.omen(a.omen.name, moment, a.lane);
        }
      }
      if (a.seat && before < a.seat.turn && now >= a.seat.turn && now < sealedAt)
        fx.gasp(a.lane);
      const entry = a.entry;
      if (entry?.start != null && now < sealedAt) {
        if (before < entry.start && now >= entry.start)
          fx.roomDoor(entry);
        if (now < entry.emerge) continue;
      }
      if (
        a.act &&
        now < sealedAt &&
        before < a.act.start &&
        now >= a.act.start
      ) {
        if (a.act.kind === "late") fx.late(stop.side);
        if (a.act.kind === "blink") fx.dimLamp();
      }
      if (
        !a.mask && a.act?.kind === "brake" &&
        before < a.act.start + 0.46 &&
        now >= a.act.start + 0.46 &&
        now < sealedAt
      )
        fx.snap();
      if (
        !a.paired && !a.hunt && !a.omen && !a.mask && (!a.act || a.act.kind === "chase") &&
        a.reveal > before && a.reveal <= now && now < sealedAt
      ) {
        if (a.mutation) fx.shiftSignal(a, true);
        else if (a.form==="fold") fx.snap();
        else if (a.form==="split") fx.unmask(a.lane);
        else if (chapter === mineId) fx.mineBreak(a.role,a.lane,a.pit.collapse);
        else if (chapter === siteId) fx.siteReveal(a.role, a.lane);
        else if (a.approach || a.act) fx.unmask(a.lane);
        else if (a.form === "neck") fx.snap();
        else if (a.form === "guard") fx.drop();
        else if (a.seat || a.form === "grin") fx.unmask(a.lane);
        else fx.rattle();
      }
      if (a.leap) {
        leapAudio(a.leap,prev,Math.min(t,shut+seal));
      } else if (a.trail) {
        for (const step of a.trail) {
          if (step.at > now || step.at >= sealedAt) break;
          if (step.at > before) fx.wetStep(step.distance, step.side);
        }
      } else if (!a.paired && now < a.at && now < sealedAt) {
        const call = a.approach?.call;
        if (before < call && now >= call) fx.plea(a.lane);
        if (
          a.panic &&
          before < a.panic.notice + 0.18 &&
          now >= a.panic.notice + 0.18
        ) {
          fx.gasp(a.lane);
          if (a.plea) fx.plea(a.lane);
        }
        if (a.trip && before < a.trip.start && now >= a.trip.start)
          fx.stumble(
            a.lane,
            (a.trip.land - a.trip.start) / npcRate,
            a.trip.grab,
          );
        const rushAt = a.form === "grin" && a.trip ? a.trip.end : a.rushAt;
        if (!a.omen && !a.mask && before < rushAt && now >= rushAt) {
          if (a.act?.kind === "vanish") fx.unmask(a.lane);
          else if (a.kind !== "M" || now >= a.reveal) fx.rush();
        }
        if (
          Gait.step(a, now) !== Gait.step(a, before) &&
          !(a.act?.kind === "late" && now < a.act.start) &&
          !(a.act && a.act.launch == null && now <= a.act.start + 0.001)
        ) {
          const m = Gait.walk(a, now);
          if (m.still || m.hidden || m.cover === 1) continue;
          const distance =
            m.left ??
            (m.distance != null ? m.distance / Gait.speed : a.at - now);
          const pose = entrancePose(a, now);
          const lane = pose
            ? Math.max(-1, Math.min(1, pose.lane))
            : (m.lane ?? a.lane);
          if (a.crutch && !m.ghost && Math.floor(m.phase/2)%2===1)
            fx.crutchPlant(distance,lane);
          else if (a.hunt && m.ghost) fx.huntStep(a.hunt.kind, m);
          else if (a.chair) fx.wheel(distance, lane);
          else if (pose?.ceiling) fx.overhead(distance, lane);
          else
            fx.step(
              distance,
              lane,
              m.running || now >= a.rushAt,
              a.form === "teke" || (!a.mask && a.seat?.attack === "crawl"),
            );
        }
      }
      if (before < a.at && now >= a.at && !blocked(a)) {
        if (a.kind !== "H") {
          catchPlayer(a);
          return;
        }
        boardPassenger(a);
      }
    }
    if (t >= shut + closing) leaveLanding();
    if (!wedge && index > 0 && !isFinite(shut)) {
      const plea = stop.actors.some((a) => {
        const call = a.approach?.call;
        if (call != null)
          return now >= call && now < call + 1.03 * npcRate && now < (a.reveal || a.at);
        return a.plea && now > a.panic.notice + 0.18 && now < a.panic.notice + 1.21;
      });
      el("hint").textContent = plea ? words.plea : "";
    }
    if (index === 0 && !isFinite(shut)) {
      el("hint").textContent =
        now < stop.actors[0].at
          ? words.wait
          : chapters[chapter].ascend ?? words.descend;
    }
  }
}

// Separate hand-selected frame rectangles for each walk cycle.
const centers = [
  [154, 400, 646, 893, 1143, 1385],
  [152, 400, 647, 893, 1142, 1386],
  [162, 411, 659, 907, 1146, 1391],
  [157, 408, 657, 906, 1147, 1391],
];
function human(skin, phase, back) {
  const step = Math.floor(phase) % 4;
  const f = back ? 4 + (step % 2) : step;
  const mirror = back ? step >= 2 : skin === 2 && step >= 2;
  return [
    skin < 2 ? art.people : art.residents,
    centers[skin][f] - 115,
    (skin % 2) * 512,
    230,
    512,
    mirror,
  ];
}
function sprite(rect, x, base, height, light, g = ctx, reflection = null, lift = 0) {
  if (!isLift(chapter) && light < 1 && !("filter" in CanvasRenderingContext2D.prototype))
    rect = shadeRider(rect, light);
  const [img, sx, sy, sw, sh, flip] = rect;
  const w = (height * sw) / sh;
  g.save();
  g.translate(Math.round(x), Math.round(base));
  if (flip) g.scale(-1, 1);
  if (g === ctx && base < 540) {
    // Elliptical contact shadow and a fading reflection on wet tile.
    g.save();
    // Keep the contact patch on the tile, even in the flight phase of a run.
    if (lift) g.globalAlpha *= 1 - Math.min(0.54, 14 * lift / height);
    g.translate(0, -height * 0.024);
    g.scale(w * 0.61, height * 0.062);
    const shadow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "#000b");
    shadow.addColorStop(1, "#0000");
    g.fillStyle = shadow;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
    g.save();
    g.translate(0, 0.85 * lift - height * 0.04);
    if (reflection) drawFalseReflection(g, reflection, rect, height);
    else {
      g.globalAlpha *= 0.13;
      if (!isLift(chapter)) g.filter = "brightness(" + light.toFixed(2) + ")";
      g.scale(1, -0.85);
      g.drawImage(img, sx, sy, sw, sh, -w / 2, -height, w, height);
    }
    g.restore();
  }
  g.filter = "brightness(" + light.toFixed(2) + ")";
  g.drawImage(img, sx, sy, sw, sh, -w / 2, -height - lift, w, height);
  g.restore();
}
function ghostLight(distance, left) {
  return (
    (0.24 + 0.84 * clamp(1.6 / distance)) * (0.96 + 0.08 * Math.cos(left * 5))
  );
}
// Reproject the actors independently of the narrower door. Preserve their
// aspect ratio and keep both lanes within the visible opening.
function actorSpace() {
  const k = 1 / layout.aspect;
  ctx.translate(480, 0);
  ctx.scale(k, 1);
  ctx.translate(-480, 0);
}
function projectLane(actor) {
  const lane = (actor.lane ?? 0) * Math.min(1, layout.aspect * 1.42);
  return lane === actor.lane ? actor : { ...actor, lane };
}
function person(actor, time = t * npcRate, layers=null) {
  let a=projectLane(actor);
  function paint(feet,draw) {
    const isolated=()=>{ ctx.save(); draw(); ctx.restore(); };
    if (layers) layers.add(feet,isolated);
    else isolated();
  }
  if (chapter < 6 && impact?.actor === actor && time >= a.at) return;
  const stopAt =
    departure?.type === "watch" && departure.actor === actor
      ? departure.stopAt
      : a.watchAt;
  if (stopAt != null) time = Math.min(time, stopAt);
  // A figure that misses the closing doors stays outside the glass.
  const sealedAt = (shut + seal) * npcRate;
  const outside = blocked(actor) && time >= sealedAt;
  const left = outside ? Math.max(a.at - time, 0.04) : a.at - time;
  if (left < 0) return;
  let clock = outside ? Math.min(time, a.at - 0.04) : time;
  if (a.leap) return paint(leapFloor(a.leap,clock/a.pace),()=>drawLeaper(ctx,a.leap,clock/a.pace));
  if (a.act && a.act.launch == null && outageAge < 0.58)
    clock = Math.min(clock, a.act.start - 0.001);
  if (a.trail) {
    ctx.save();
    actorSpace();
    drawFootprints(ctx, a.trail, Math.min(clock, sealedAt));
    ctx.restore();
    if (!a.mask) return;
  }
  if (a.seat && ((!a.mask && a.kind !== "H") || clock < a.seat.launch)) {
    const seat=seatedProjection(a,clock);
    return paint(seat.feet,()=>{actorSpace();drawSeated(a,clock,seat);});
  }
  const pose = entrancePose(a, clock);
  const motion = Gait.walk(a, clock);
  // The runner draws the entire pair while the ankle is held.
  if (motion.holding) return;
  if (motion.lane != null) a = projectLane({ ...a, lane: motion.lane });
  if (a.watchAt != null && clock >= a.watchAt) {
    motion.phase = a.form === "doll" ? 0 : 1;
    motion.still = true;
  }
  const approach=motion.left ?? (motion.distance!=null ? motion.distance/Gait.speed : left);
  const projected=Perspective.landing(approach,pose);
  paint(projected.feet,()=>drawPerson(a,time,clock,pose,motion,left,outside,sealedAt,projected));
}
function drawPerson(a,time,clock,pose,motion,left,outside,sealedAt,projected) {
  if (pose && !pose.ceiling) {
    if (!pose.visible && !pose.lean) return;
    ctx.save();
    clipRoomStep(ctx,a.entry,pose);
    ctx.translate(pose.offset, 0);
    actorSpace();
    if (pose.lean && pose.step < 1) roomPeek(ctx, a, pose);
    if (!pose.step) {
      ctx.restore();
      return;
    }
    ctx.globalAlpha *= pose.step;
    const peek =
      outside && !a.lane ? smooth((time - sealedAt) / 0.28) * pose.out : 0;
    if (a.role != null) drawLocal(a, clock, motion, pose, left, peek * 92);
    else if (a.kind === "H") drawResident(a, motion, left, pose);
    else if (a.form === "doll") drawVisitor(a, clock, motion, peek * 92, pose);
    else {
      const {height,feet}=projected;
      const distance = 538 / height;
      ctx.translate(0, feet - 281 - 0.76 * height);
      renderGhost(
        ctx,
        motion,
        a.lane * 0.245 * pose.out + a.entry.side * peek * 0.2,
        distance,
        ghostLight(distance, left) * pose.light,
      );
    }
    ctx.restore();
    return;
  }
  actorSpace();
  if (a.role != null) {
    const peek = outside && !a.lane ? smooth((time - sealedAt) / 0.28) * 92 : 0;
    drawLocal(a, clock, motion, null, left, peek);
    return;
  }
  if (motion.sprite && (motion.ghost || clock >= a.pauseAt)) {
    const peek = outside && !a.lane ? smooth((time - sealedAt) / 0.28) * 92 : 0;
    drawVisitor(a, clock, motion, peek);
    return;
  }
  if (motion.ghost && !a.panic) {
    const m = motion;
    m.ceiling = pose?.ceiling;
    const lane = pose?.lane ?? (a.lane || (a.skin % 2 ? -0.035 : 0.035));
    const peek =
      outside && !a.lane ? smooth((time - sealedAt) / 0.28) * 0.2 : 0;
    const distance = 538 / projected.height;
    const light = ghostLight(distance, left);
    renderGhost(ctx, m, lane * 0.245 + Math.sign(lane) * peek, distance, light);
    return;
  }
  drawResident(a, motion, left);
}
// Five frames per resident: glance, twist, knee up, foot strike, passing.
// Crop to the same head and floor lines as the original walk cycle.
function panicFrame(skin, m) {
  const top = [16, 394, 777, 1159][skin];
  const bottom = [384, 770, 1152, 1536][skin];
  return [
    art.panic,
    Math.round(m.frame * 204.8) + 3,
    top,
    199,
    bottom - top,
    m.flip,
  ];
}
function drawResident(a, motion, left, pose, g = ctx, shade = 1) {
  const approach = motion.left ?? left;
  const { height: h, feet } = standingProjection(approach, pose, a.skin);
  const { phase } = motion;
  const gait = motion.fall ? 0 : Math.sin((phase * Math.PI) / 2);
  const lane = a.lane || (a.skin % 2 ? -0.04 : 0.04);
  const x = 480 + h * (lane * (pose?.out ?? 1) * 0.235 + 0.012 * gait);
  const light =
    (0.18 + 0.81 * clamp(h / 350)) * (0.93 + 0.1 * Math.cos(approach * 5));
  if (motion.fall) return drawFall(a, motion, x, feet, h, light);
  if (a.panic && motion.frame != null) {
    const { running, strides, turn } = motion;
    const sway = running
      ? Math.sin(Math.PI * strides) * a.panic.side * 0.014
      : 0;
    const dip = running
      ? 0.052 + 0.014 * Math.cos((strides - 1 / 3) * Math.PI * 2)
      : 0.025 * turn;
    const shift = running ? sway : -turn * a.panic.side * 0.02;
    const frame = panicFrame(a.skin, motion);
    const rect = motion.ghost ? grinFrame(a, motion, frame) : frame;
    sprite(
      rect,
      x + h * shift,
      feet,
      (h * (1 - dip) * rect[4]) / frame[4],
      light * shade,
      g,
    );
    return;
  }
  // Ignore transparent rows around each set of walking frames. Keep
  // the original aspect ratio and pin the soles to the projected floor.
  const padding = [0.033, 0.019, 0.04, 0.013][a.skin];
  const frameHeight = h / [0.956, 0.968, 0.942, 0.981][a.skin];
  const base = feet + frameHeight * padding;
  sprite(
    human(a.skin, phase, false),
    x,
    base,
    frameHeight,
    light * (pose?.light ?? 1) * shade,
    g,
  );
}
function lobby() {
  passengers.forEach((actor, i) => {
    const elapsed = lobbyTime(t) - 0.54 * i;
    if (actor.helper || elapsed < 0 || elapsed > 3.4) return;
    const {height:depth,feet}=Perspective.project(elapsed*1.72,{...Perspective.lift,height:700});
    const h =
      depth * (actor.role == null ? 1 : chapters[chapter].height[actor.role]);
    const x =
      480 +
      (i % 2 ? 1 : -1) *
        (h * 0.18 + 240 * (1 - smooth(elapsed / 0.6)) + elapsed * 7);
    ctx.globalAlpha = 1 - smooth((elapsed - 2.3) / 1.1);
    const rect =
      actor.role != null
        ? castFrame(actor, elapsed * 5.3, false, true)
        : human(actor.skin, elapsed * 5.3, true);
    sprite(rect, x, feet, h, 0.72);
    ctx.globalAlpha = 1;
  });
}
function drawBait(bait, time) {
  const pose = Gait.slowWorker(bait, time);
  ctx.save();
  actorSpace();
  ctx.globalAlpha *= 1 - smooth((time - bait.cross - 0.75) / 0.88);
  const actor = projectLane({ ...bait.worker, lane: pose.lane });
  drawLocal(actor, time, pose, null, pose.left, 0);
  ctx.restore();
}
function drawHall(level, seconds, visitor) {
  const hall = level.hall;
  const [sheet, tile] = locationTile(chapter, hall);
  const image = art[sheet];
  // Zoom the corridor independently of the visitors. On floors with side
  // entrances keep the full frame for the doorway and its moving leaf.
  ctx.save();
  ctx.translate(480, 0);
  ctx.scale(visitor ? 1 : Math.min(1 / layout.aspect, 1.32), 1);
  ctx.translate(-480, 0);
  ctx.drawImage(
    image,
    ...tileRect(image, sheet, tile),
    elevator.jamb,
    0,
    elevator.width,
    540,
  );
  if (chapter === 5 && (hall === 1 || hall === 3))
    makerPlate(ctx, 480, hall === 1 ? 87 : 113, 42, "stencil");
  const depthShade = ctx.createRadialGradient(480, 267, 10, 480, 267, 360);
  depthShade.addColorStop(0, chapter === mineId ? "#04030a63" : "#04030ad1");
  depthShade.addColorStop(0.55, "#07050c62");
  depthShade.addColorStop(1, "#07080e33");
  ctx.fillStyle = depthShade;
  ctx.fillRect(180, 0, 600, 540);
  atmosphere.draw(ctx, level, seconds, reduced);
  ctx.restore();
  if (hall!==3) nightAir.draw(ctx,level.scenery,seconds,180,0,600,540,layout.aspect);
  return image;
}
function landing(floor) {
  const leaving = state === "travel";
  const level = floor === stop.floor ? stop : stops[index + 1];
  if (level.odd)
    return oddHall(level, leaving ? (level === stop ? level.odd.end : 0) : t);
  if (level.phantom) return phantomHall(level);
  const hall = level.hall;
  const time =
    npcRate * (leaving ? (level === stop ? shut + closing + t : 0) : t);
  const seconds = !leaving
    ? t
    : level === stop
      ? shut + closing + t
      : t - travel;
  const visitor = level.actors.find((a) => a.entry?.start != null);
  const image = drawHall(level, seconds, visitor);
  if (level.snare) return drawSnare(level, Math.max(0, seconds));
  if (hall === 3) {
    if (state === "exit") {
      ctx.save();
      actorSpace();
      lobby();
      ctx.restore();
    }
  } else {
    if (!leaving && chapter === siteId && level.breach && level.breach.reveal < (shut+seal)*npcRate)
      breachLight(level.breach,time);
    if (!leaving && haunting?.echo === index) distantFollower(ctx, haunting, t);
    if (visitor) room(ctx, image, visitor.entry, entrancePose(visitor, time));
    const layers=Perspective.layers();
    if (level.bait) {
      const slow=Gait.slowWorker(level.bait,time);
      layers.add(standingProjection(slow.left).feet,()=>drawBait(level.bait,time));
    }
    const drag =
      level === stop && departure?.type === "drag" && time >= departure.start;
    for (let k = level.actors.length - 1; k >= 0; k--) {
      const a = level.actors[k];
      if (a.rescuing) {
        if (a===level.rescue.spirit) queueRescue(layers,level.rescue,seconds);
        continue;
      }
      if (a.paired) {
        if (a.kind==="H") queueStruggle(layers,level.clash,seconds);
        continue;
      }
      if (drag && (a === departure.actor || a === departure.victim)) continue;
      if (a.watchAt != null || time < a.at || blocked(a)) person(a,time,layers);
    }
    layers.draw();
    if (drag) {
      ctx.save();
      if (!departure.ankle) actorSpace();
      drawAbduction(ctx, departure, time - departure.start);
      ctx.restore();
    }
    const blink = level.actors.find((a) => a.act?.kind === "blink")?.act;
    if (blink && !reduced) {
      const f = (time - blink.start) / (blink.launch - blink.start);
      ctx.fillStyle =
        "rgba(0,0,0," +
        (0.96 * smooth(f / 0.14) * (1 - smooth((f - 0.13) / 0.27)) +
          0.96 * smooth((f - 0.72) / 0.16) * (1 - smooth((f - 0.89) / 0.11))) +
        ")";
      ctx.fillRect(elevator.jamb, 0, elevator.width, 540);
    }
    const flicker =
      !reduced &&
      !leaving &&
      level.actors.some(
        (a) => !a.mask && a.reveal > 0 && time >= a.reveal && time - a.reveal < 0.08,
      );
    ctx.fillStyle = flicker ? "#02020662" : "#08050e0b";
    ctx.fillRect(elevator.jamb, 0, elevator.width, 540);
  }
}
// The cab is wider than the corridor canvas. Only passengers who actually
// crossed the threshold can occlude the jambs and cabin walls.
function drawBoarding() {
  const canvas = el("boarding");
  const g = canvas.getContext("2d");
  if (state !== "visit" && state !== "travel") {
    if (!canvas.hidden) canvas.hidden = true;
    return;
  }
  let painted = false;
  // Closing can finish mid-stride. Carry the same clock into travel.
  const elapsed = state === "travel" ? shut + closing + t : t;
  const unit = 360 / 540;
  for (let i = stop.actors.length - 1; i >= 0; i--) {
    const actor = stop.actors[i];
    if (actor.rescuing) {
      const c=stop.rescue;
      if (actor===c.human && !blocked(actor) && elapsed>=c.safe && elapsed<c.safe+.55) {
        if (!painted) g.clearRect(0,0,canvas.width,canvas.height);
        painted=rescueBoarding(g,c,elapsed-c.safe,unit,canvas) || painted;
      }
      continue;
    }
    const pose = boardingPose(actor, elapsed - actor.at / npcRate);
    if (actor.helper || !pose || blocked(actor)) continue;
    if (!painted) g.clearRect(0, 0, canvas.width, canvas.height);
    painted = true;
    const clock = elapsed * npcRate;
    const motion = chapter === dollId || chapter===officeId ? null : Gait.walk(actor, clock);
    const a = projectLane(actor);
    const anchor = chapter === dollId ? carrierPose(actor, actor.at, 0).x
      : 480 + a.lane * 552 * 0.235;
    const turn = chapter===officeId ? null : cabinStep(a, pose, chapter);
    g.save();
    g.globalAlpha = pose.opacity;
    g.translate((canvas.width * layout.center) / layout.w, 281 * unit);
    // Shinjō staff step aside inside the cabin, clear of the side glass.
    if (chapter === officeId) {
      pose.zoom = 1 + .32 * pose.u;
      pose.offset = pose.side * 470 * smooth(pose.u);
      g.globalAlpha *= 1 - smooth((pose.u-.38)/.41);
    }
    g.scale(unit * pose.zoom, unit * pose.zoom);
    g.translate(anchor - 480 + pose.offset, 0);
    // Profile artwork already contains the turn and foreshortening.
    if (!turn && chapter !== dollId) {
      g.rotate(pose.lean);
      g.scale(pose.yaw, 1);
    }
    g.translate(-anchor, -281);
    if (turn) drawCabinStep(g, a, pose, turn, anchor);
    else if (chapter===officeId) officeBoarding(g,actor,clock,anchor,pose.light);
    else if (chapter === dollId) drawLoadInside(g,actor,clock,pose,anchor);
    else if (a.role != null) drawLocal(a, clock, motion, null, 0, 0, g, pose.light);
    else drawResident(a, motion, 0, null, g, pose.light);
    g.restore();
  }
  const hide = !painted;
  if (canvas.hidden !== hide) canvas.hidden = hide;
}

function draw() {
  if (state === "memory") return memoryScene();
  if (singleSwitch(chapter)) { renderRope(carrier);present();return; }
  if (chapter===shrineId) { renderShrine(vigil);present();return; }
  if (chapter===shinkId) { renderShink(trainVisit);present();return; }
  if (chapter===ventId) { renderVent(ventVisit); present(); return; }
  if (chapter === shopId) { renderShop(visitor, shift.seconds); present(); return; }
  if (!isLift(chapter)) {
    if (state === "caught") {
      renderScene();
      const width = Math.min(960, 540 * busFrame.width / busFrame.height);
      busFrame.getContext("2d").drawImage(scene,480-width/2,0,width,540,0,0,busFrame.width,busFrame.height);
    } else if (isRail(chapter)) renderRail(stop, t);
    else renderBus(stop, t);
    present();
    return;
  }
  renderScene();
  present();
  drawBoarding();
}
function renderScene() {
  if (state === "caught") {
    ctx.fillStyle = "#090203";
    ctx.fillRect(0, 0, 960, 540);
    const shake = reduced ? 0 : Math.sin(t * 120) * (2+8*Math.exp(-t*6));
    const z = reduced ? 1 : smooth(t / 0.21);
    ctx.save();
    if (chapter !== dollId && chapter !== officeId && !reduced) Fright.camera(ctx,killer,t,scareBeat);
    if (killer.returned) betrayalPortrait(ctx,killer.returned,960,540,t,reduced);
    else if (chapter===officeId) officeScare(killer,shake);
    else if (chapter === dollId) dollScare(killer,t);
    else if (killer.leap) drawLeapFace(ctx,killer.leap,480+shake,270,590+z*260,t);
    else if (killer.forest) forestScare(killer,t,shake);
    else if (isRail(chapter)) railScare(killer, z, shake);
    else if (!visitorScare(killer, z, shake)) {
      const h = killer.crawl ? 490 + z * 540 : 1080 + z * 1220;
      // The impact cut uses the original close-up portrait.
      const height = killer.crawl ? 444 : 810;
      const w = (h * 428) / height;
      ctx.save();
      if (killer.entry?.type === "ceiling") {
        ctx.translate(960, 540);
        ctx.rotate(Math.PI);
      }
      ctx.filter = "brightness(1.4)";
      ctx.drawImage(
        art.ghosts,
        406,
        killer.crawl ? 810 : 0,
        428,
        height,
        480 + shake - w / 2,
        killer.crawl ? 0 : -60 * z,
        w,
        h,
      );
      ctx.restore();
    }
    ctx.restore();
    if (chapter !== dollId && !reduced && !killer.returned) Fright.foreground(ctx,killer,t);
    ctx.fillStyle = "rgba(12,0,0," + Fright.fade(t,scareBeat) + ")";
    ctx.fillRect(0, 0, 960, 540);
    return;
  }
  if (stop.incident?.kind === "blackout" && !reduced) {
    const dim =
      state === "visit"
        ? outageDarkness(outageAge) * (1 - smooth((t - shut) / 0.53))
        : 0;
    cab.style.setProperty("--outage", String(dim));
  }
  const moving = state === "travel";
  const snag = moving && stop.snag && t >= hold ? snagFrame(stop.snag,t-hold,reduced) : null;
  const hit = impact && impactFrame(impact, impactAge(), reduced);
  const snare = !moving && !stop.snare?.abandoned && stop.snare;
  const wedge = !moving && stop.wedge && t>=stop.wedge.launch &&
    (shut===Infinity || stop.wedge.end<Infinity) && wedgeFrame(stop.wedge,t,reduced);
  const threat = stop.breach || stop.mutant;
  const burst = !moving && threat && !reduced && !stop.snare?.abandoned &&
    threat.reveal < (shut+seal)*npcRate ? t-threat.reveal/npcRate : -1;
  const blow = burst>=0 && burst<.5 ? recoil(burst,39,9) : 0;
  const warehouse = chapter===dollId ? warehouseShock(moving) : null;
  if (wedge && chapter===officeId) officeGrip(wedge,stop.wedge,t);
  const shock = snag || wedge || warehouse ||
    (!moving && t<shut+seal && rescueShock(stop.rescue,t)) ||
    (blow ? {x:stop.side*blow*5, y:blow*7, dim:Math.abs(blow)*.51} : null) ||
    (snare && !reduced ? snareShock(snare, t) : null);
  const dim = shock ? shock.dim :
    stop.dimAt < shut * npcRate
      ? lampDip(
          npcRate * (moving ? shut + closing + t : t),
          stop.dimAt,
          reduced,
        )
      : 0;
  const stress = distressFrame;
  if (!reduced) {
    const dip = Math.max(dim * .14, hit?.dim ?? 0, stress?.dark ?? 0,
      warehouse?.blackout ?? (warehouse?.dim ?? 0)*.65);
    if (dip) cab.style.setProperty("--dip", String(dip));
    else cab.style.removeProperty("--dip");
  }
  const shutting = isFinite(shut);
  const progress = moving ? 1 : shutting ? (t - shut) / closing : t / opening;
  const doorTime = moving ? 1 + t / closing : progress;
  const motion = snag ? {x:0,y:0,roll:snag.roll} : cabMotion(
    moving ? t - hold : t,
    moving,
    ride?.duration ?? 0,
    doorTime,
    reduced,
    ride,
  );
  ctx.save();
  // A small overscan keeps the canvas covered at the extremes of sway.
  if (!reduced) {
    const scale = 1.021 + Math.abs(hit?.flex ?? 0) * 1.6 +
      (stress?.fear ?? 0)*.018 + Math.abs(stress?.roll ?? 0)*3;
    // Suspension affects every fitting together. A smaller secondary
    // movement stays in the door guides. The HUD and touch targets don't move.
    const scalePx = layout.scale * elevator.sway;
    const loadAge = (moving ? shut + closing + t : t) - boardingAt;
    const sink = recoil(loadAge, 19, 7) * 1.48;
    const dx = (hit?.x ?? shock?.x ?? 0) + (stress?.x ?? 0);
    const dy = (hit?.y ?? shock?.y ?? 0) + (stress?.y ?? 0);
    const shift = (value) => Math.round(Math.max(-7, Math.min(7, value)) * scalePx);
    const x = shift(motion.x + dx * .31);
    const y = shift(motion.y * 1.46 + sink + dy * .31);
    const offset = x || y ? x + "px " + y + "px" : "none";
    if (cab.style.getPropertyValue("--shift") !== offset) cab.style.setProperty("--shift", offset);
    ctx.translate(480 + motion.x * .43 + dx, 270 + motion.y * .32 + dy);
    ctx.rotate(motion.roll * elevator.sway + (hit?.roll ?? 0) + (stress?.roll ?? 0));
    ctx.scale(scale, scale);
    ctx.translate(-480, -270);
  }
  // A dark gasket covers the outer edges of the sliding track.
  ctx.fillStyle = "#090807";
  ctx.fillRect(141, 0, 39, 540);
  ctx.fillRect(780, 0, 39, 540);
  ctx.save();
  ctx.beginPath();
  ctx.rect(elevator.jamb, 0, elevator.width, 540);
  ctx.clip();
  const drawLanding = chapter===officeId ? officeLanding : chapter===dollId ?
    floor=>warehouseLanding(floor,warehouse?.hall ?? 0) : landing;
  const position = moving ? positionAt(t) : stop.floor;
  if (moving) {
    elevator.travel(
      ctx,
      position,
      stop.floor,
      stops[index + 1],
      drawLanding,
      reduced,
    );
  } else drawLanding(stop.floor);
  const drop =
    moving && hit
      ? (chapter === mineId ? -1 : 1) * (stop.floor - (reduced ? Math.round(position) : position)) *
        elevator.storey
      : 0;
  const apparition = moving && hauntingFrame(haunting, index, t - hold);
  if (snag) drawSnag(ctx,stop.snag,snag,layout.aspect,reduced);
  const jam = wedge || (!moving && t >= opening && (stop.odd || snare));
  const play = moving ? motion.y * elevator.sway * .001 : 0;
  if (hit?.type==="slam") slamFace(ctx,hit,480,282,253);
  elevator.doors(ctx, jam ? t : progress, shutting || !!jam, reduced, hit, drop, apparition, snag || jam, play);
  if (hit?.type==="slam") buckle(ctx,hit,480,0);
  if (wedge && chapter === dollId) drawPlasticHand(wedge);
  else if (wedge && chapter===officeId) officeProjectile(wedge,stop,t);
  else if (wedge && chapter !== mineId) drawWedge(ctx,wedge,stop.side,layout.aspect);
  if (snag) drawGrip(ctx,stop.snag,snag,layout.aspect,true);
  if (snare?.kind === "hook") drawChain(snare, t);
  if (snare?.kind === "line") drawTether(stop.mutant, snare, t);
  if (apparition?.kind === "reflection") cabinShadow(ctx, apparition);
  ctx.restore();
  // The short pendant trails the car, pivoting at the lintel.
  const pendulum = reduced ? 0 : elevator.sway * (
    (hit?.type==="slam" ? hit.side*.24*recoil(hit.age,16,3.9) : 0) +
    (warehouse?.swing ?? 0) + (stress?.swing ?? 0) +
    .065 * recoil(doorTime - .9, 12, 4) +
    (ride ? .078 * recoil((moving ? t - hold : t + ride.duration) - ride.brake, 10, 4) : 0)
  );
  elevator.light(ctx, t, reduced, layout.aspect, snag ? snag.roll*6 + (stress?.swing ?? 0) : pendulum);
  Distress.paint(ctx,stress);
  const blackout = warehouse?.blackout ?? snag?.blackout;
  if (blackout) {
    ctx.fillStyle = "rgba(2,3,6,"+blackout+")";
    ctx.fillRect(-24,-24,1008,588);
  }
  if (moving && !reduced) {
    const spill = elevator.shaftLight(ctx, position, stop.floor, stops[index + 1].floor);
    if (spill) cab.style.setProperty("--spill", spill);
    else cab.style.removeProperty("--spill");
  }
  if (dim > 0) {
    // Darken the fluorescent tube and its spill most. Leave silhouettes
    // and the CLOSE control readable at the low point of the dip.
    ctx.save();
    ctx.globalAlpha = dim;
    const shade = ctx.createLinearGradient(0, 0, 0, 540);
    shade.addColorStop(0, "#02040ca0");
    shade.addColorStop(0.22, "#04081341");
    shade.addColorStop(0.64, "#0205101c");
    shade.addColorStop(1, "#03071238");
    ctx.fillStyle = shade;
    ctx.fillRect(-10, -10, 980, 560);
    ctx.restore();
  }
  if (hit) cabinAftershock(ctx, hit);
  ctx.restore();
}
function frame(now) {
  if (state === "menu" || state === "result") return;
  update(Math.min(0.08, Math.max(0, (now - lastFrame) / 1000)));
  lastFrame = now;
  if (state === "result" || state === "menu") return;
  window.communityChat?.scene(state);
  draw();
  requestAnimationFrame(frame);
}
const playerLog = progressLog(busScore, railScore);
let logbook = playerLog;
let selected = logbook.unlocked();
function menuLabel() {
  el("start").textContent =
    logbook.testing || campaign.every(logbook.cleared)
      ? words.selectStory
      : logbook.cleared(0)
        ? words.resume
        : words.start;
}
function chooseStory() {
  if (loadFailed) return;
  renderStories();
  el("stories").showModal();
}
el("start").onclick = chooseStory;
el("naoStory").onclick = explainNaoLock;
el("storiesMenu").onclick = () => el("stories").close();
el("keeperStory").onclick = () => {
  el("stories").close();
  chapterCard(Journey.ready(campaign,logbook) ? Journey.id : logbook.unlocked());
};
el("enter").onclick = () => {
  if(selected===Journey.id)return beginJourney("story");
  if (!ready || !logbook.available(selected)) return;
  chapter = selected;
  el("story").close();
  showOpening();
};
el("back").onclick = el("story").oncancel = event => {
  event.preventDefault();
  el("story").close();
  chooseStory();
};
el("next").onclick = () => {
  goHome();
  chapterCard(logbook.nextAfter(chapter));
};

el("skip").onclick = endMemory;
el("nextShot").onclick = () => {
  if (state === "memory") {
    fx.stopEffects();
    advanceMemory(montage[shotIndex].duration-t+.001);
  }
};
el("archiveButton").onclick = openArchive;
el("closeVault").onclick = () => el("vault").close();
el("epilogue").onclick = () => {
  const ending = logbook.ending(words);
  if (!ending) return;
  el("result").close();
  playMemory(ending,null);
  lastFrame = performance.now();
  window.communityChat?.scene(state);
  draw();
  requestAnimationFrame(frame);
};
el("guide").onclick = () => guidePage(0);
el("chapterGuide").onclick = () => guidePage(lessonForChapter(selected));
el("guideBack").onclick = () => el("help").close();
el("prologue").onclick = e => {
  if(e.target===el("skipIntro"))finishOpening();
  else advanceOpening();
};
el("prologue").oncancel = finishOpening;
bindDoorActions();
bindTraining();
// Space is handled on keydown. A focused button can also emit a synthetic
// click on keyup after a touch, buying an extra tooth on the safety catch.
closeButton.onkeyup = event => {
  if (event.code === "Space") event.preventDefault();
};
// Ending an endless run is available at the terminal without freezing play.
el("endRun").onclick = () => {
  if (state === "exit" && milestones[chapter] && stop.terminal) endBus(false);
};
el("retry").onclick = start;
el("home").onclick = () => el("result").close();
el("result").onclose = () => {
  // A skipped epilogue may have already reopened the result dialog.
  if (!el("result").open) goHome();
};
function goHome() {
  if (state !== "result") return;
  state = "menu";
  el("result").close();
  el("menu").hidden = false;
  el("game").hidden = true;
  tools.hidden = true;
  el("game").after(tools);
  fx.pause();
}
document.addEventListener("keydown", (e) => {
  if (el("trainer").open) return;
  if (el("studio").open) {
    if (e.code === "Enter" && e.target === el("closingSite")) return;
    if (["Enter","Space","Escape"].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) dismissStudio();
    }
    return;
  }
  if (el("prologue").open) {
    if (["Space","Enter","ArrowRight"].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) e.code==="ArrowRight" ? advanceOpening() : finishOpening();
    }
    return;
  }
  if (el("dollFilm").open) {
    if (e.repeat && ["Space","Enter","Escape"].includes(e.code)) e.preventDefault();
    return;
  }
  if (chapter === shopId && state === "visit" && ["ArrowDown","Space"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) pressShop(false);
    return;
  }
  if (isRail(chapter) && state === "visit" && (stop.forest || activeSignal()) &&
      ["ArrowLeft","ArrowRight","Space"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) {
      if (stop.forest) pressForest(e.code === "ArrowLeft");
      else pressSignal(e.code === "ArrowLeft");
    }
    return;
  }
  if (state === "memory") {
    if (e.code === "Escape") {
      e.preventDefault();
      if (!e.repeat) endMemory();
    }
    return;
  }
  if (e.code === "Space" && !["menu", "result"].includes(state)) {
    e.preventDefault();
    if (!e.repeat) state === "platform" ? openRailDoors() : closeLift();
  }
});
function tool(id, icon, label) {
  const btn = el(id);
  btn.querySelector("use").setAttribute("href", "#" + icon);
  btn.title = label;
  btn.setAttribute("aria-label", label);
}
let muted = false;
function updateTools() {
  syncSettings();
  if (muted) tool("audio", "silent", words.unmute);
  else tool("audio", "sound", words.mute);
  if (document.fullscreenElement) tool("full", "shrink", words.exitFullscreen);
  else tool("full", "expand", words.fullscreen);
}
el("audio").onclick = () => {
  muted = fx.toggle();
  if (!muted && chapter === dollId && state === "visit" && !isFinite(shut)) {
    const a=stop.actors[0];
    if(a?.stage) fx.exhibit(a.stage,Dolls.musicTime(a,t));
    // Muting cancels even scheduled attacks. Re-arm only future tines.
    if(stop.melody) {
      const m=stop.melody;
      m.scheduled=m.notes.filter(n=>n.at<=t).length;
      Dolls.playNotes(m,t,fx.tine);
    }
  }
  updateTools();
};
if (!document.fullscreenEnabled) el("full").hidden = true;
el("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
document.onfullscreenchange = updateTools;
document.onvisibilitychange = () => {
  if (document.hidden) {
    if (el("dollFilm").open) el("filmClip").pause();
    const film=el("kurodaFilm");
    film.pause();
    film.hidden=true;
    fx.pause();
  } else if (state !== "menu" || el("prologue").open || el("lastRide").open || el("naoRun").open) fx.init();
};

const languageKey = "pleaseopen.language";
const languagePickers = [el("language"), el("menuLanguage")];
// Both native pickers use the same names and language tags.
for (const option of el("language").options) el("menuLanguage").append(option.cloneNode(true));
let words, uiScript;
function updateLoading() {
  el("loading").textContent = loadFailed
    ? location.protocol === "file:" ? words.offline : words.error
    : "";
}

// The picker lives on the title screen. Refresh the labels in place so
// switching languages also works with storage disabled or a slow connection.
function applyLanguage(code) {
  if (!Object.hasOwn(languages, code)) code = "en";
  words = languages[code];
  chapters = chapterList(words);
  for (const picker of languagePickers) picker.value = code;
  el("languageCode").textContent = code.split("-")[0].toUpperCase();
  document.documentElement.lang = code;
  el("archiveButton").textContent=filmWords().labels[0];
  el("nextShot").setAttribute("aria-label",filmWords().labels[13]);
  // Canvas labels use the same regional glyphs as the menu.
  uiScript = code === "zh-Hans" ? "Chinese" : code === "ko" ? "Korean" : "Japanese";
  document.documentElement.style.setProperty("--cjk", uiScript);
  document.title = "Please Open — " + words.tower;
  document.querySelector('meta[property="og:locale"]').content = words.page.locale;
  for (const [key, value] of Object.entries({
    title:document.title, description:words.page.description, "image:alt":words.page.imageAlt
  })) {
    for (const meta of document.querySelectorAll(`meta[property="og:${key}"],meta[name="twitter:${key}"],meta[name="${key}"]`))
      meta.content = value;
  }
  for (const node of document.querySelectorAll("[data-text]")) {
    const parts = words[node.dataset.text].split("**");
    node.replaceChildren(...parts.map((part, i) => {
      if (i % 2 === 0) return part;
      const bold = document.createElement("b");
      bold.textContent = part;
      return bold;
    }));
  }
  for (const node of document.querySelectorAll("[data-label]"))
    node.setAttribute("aria-label", words[node.dataset.label]);
  menuLabel();
  updateLoading();
  updateTools();
}
let initialLanguage;
try {
  initialLanguage = localStorage.getItem(languageKey);
} catch {}
applyLanguage(initialLanguage);
bindSettings();
setupSignature();
openStudio();
function changeLanguage(event) {
  const code = event.target.value;
  applyLanguage(code);
  try {
    localStorage.setItem(languageKey, code);
  } catch {}
}
for (const picker of languagePickers) picker.onchange = changeLanguage;

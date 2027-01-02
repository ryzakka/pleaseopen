// Opening credits use fictional addresses in one city. The last stop
// is outside the steelworks. These locations never affect the route.
const districts = [
  ["夕凪町", "Yunagi-cho", "3-14-6"],
  ["東雲台", "Shinonome-dai", "1-8-12"],
  ["中央通", "Chuo-dori", "2-5-1"],
  ["港南町", "Konan-cho", "4-2-9"],
  ["桜坂", "Sakurazaka", "2-7-3"],
  ["黒鉄町", "Kurogane-cho", "5-13-1"],
  ["黒鉄町", "Kurogane-cho", "5-13-2"],
  ["青根村", "Aone-mura", "1-2-8"],
  ["水無月通", "Minazuki-dori", "2-4-3"],
  ["霞埠頭", "Kasumi-futo", "4-9-1"],
  ["黒岩山", "Kuroiwa-yama", "2-8-4"],
  ["白銀通", "Shirogane-dori", "5-7-2"],
  ["月城町","Tsukishiro-cho","4-7-9"],
  ["星見駅","Hoshimi-eki","2-4-8"],
  ["暁山","Akatsuki-yama","1-1-7"],
];
function streetAddress(n) {
  if(n===18)return ["夜見市新城西5丁目2番9号","5-2-9 Shinjo-nishi, Yomi-shi"];
  if(n===16)return ["長野県黒岳温泉3丁目1番7号","3-1-7 Kurotake Onsen, Nagano"];
  if(n===17)return ["黄泉川市中央区北町1丁目4番7号","1-4-7 Kitamachi, Chuo-ku, Yomikawa"];
  if(n===15)return ["長野県黒岳山麓駅2丁目1番6号","2-1-6 Kurotake Sanroku, Nagano"];
  const [area, roman, block] = districts[n];
  const [a, b, c] = block.split("-");
  return [
    `夜見市${area}${a}丁目${b}番${c}号`,
    `${block} ${roman}, Yomi-shi`,
  ];
}
if (typeof module !== "undefined") module.exports = { streetAddress };

// The same 3:2 negatives are used in the selector, strip and opening shot.
function streetPhoto(g, n) {
  if(n===Journey.id){
    const w=art.daybreak.width,h=art.daybreak.height/2,crop=h*g.canvas.width/g.canvas.height;
    return g.drawImage(art.daybreak,(w-crop)/2,0,crop,h,0,0,g.canvas.width,g.canvas.height);
  }
  if(n===officeId)return officePhoto(g,1);
  if(n===17)return metroPhoto(g,9);
  if(n===innId)return innPhoto(g,0);
  if(n===ropeId)return ropePhoto(g);
  if(n===shrineId)return shrineStill(g,art.shrineYard);
  if(n===shinkId)return shinkPhoto(g,2);
  if (n===ventId) return printTile(g,art.ventFilm,0);
  if (n === dollId) return printTile(g,art.shirogane,0);
  if (n === mineId) return printTile(g,art.mine,3);
  if (n === siteId) {
    const img = art.tower, w = img.height * g.canvas.width / g.canvas.height;
    return g.drawImage(img, (img.width-w)/2, 0, w, img.height, 0, 0, g.canvas.width, g.canvas.height);
  }
  if (n === shopId) return shopPhoto(g, false);
  const sheet = n === 7 ? art.railLine : n < 4 ? art.placesA : art.placesB;
  printTile(g, sheet, n === 7 ? 0 : n % 4);
}
function printTile(g, sheet, n) {
  const w = sheet.width / 2, h = sheet.height / 2;
  g.drawImage(sheet, (n % 2) * w + 3, ((n >> 1) % 2) * h + 3, w - 6, h - 6,
    0, 0, g.canvas.width, g.canvas.height);
}
function hallPhoto(g, n) {
  if(n===officeId)return officePhoto(g,0);
  if(n===17)return metroPhoto(g,13);
  if(n===innId)return innPhoto(g,2);
  if(n===ropeId)return ropePhoto(g,"close");
  if(n===shrineId)return shrineStill(g,art.shrineHall);
  if(n===shinkId)return shinkPhoto(g,0);
  if (n===ventId) return printTile(g,art.ventFilm,1);
  if (n === shopId) return shopPhoto(g, true);
  const [sheet, tile] = locationTile(n, [0, 1, 2, 0, 1, 1, 0, 0, null, 7, 0, 3][n]);
  const image = art[sheet];
  const [x, y, w, h] = tileRect(image, sheet, tile);
  const height = w * g.canvas.height / g.canvas.width;
  g.drawImage(image, x, y + (h - height) * 0.44, w, height, 0, 0, g.canvas.width, g.canvas.height);
}
function lessonPhoto(g, page) {
  if(page===13)return officeLesson(g);
  if(page===11)return metroPhoto(g,12);
  const { width: w, height: h } = g.canvas;
  if (page===12)return innPhoto(g,1);
  if (page===10)return ropePhoto(g,"close");
  if (page===9)return shrineLesson(g);
  if (page===6) return ventPhoto(g);
  if (page===7)return shinkPhoto(g,1);
  if (page === 8) {
    hallPhoto(g,dollId);
    sprite(deliveryImage({role:1,outfit:0,trolley:true,kind:"H",lane:1,start:0},.2),w*.34,h*1.56,h*1.53,1,g);
    sprite(carrierImage(2,1),w*.67,h*1.56,h*1.53,1,g);
    return;
  }
  if (page === 3) return streetPhoto(g, shopId);
  if (page === 5) return streetPhoto(g, 7);
  if (page === 4) return streetPhoto(g, 6);
  if (page === 2) return printTile(g, art.placesB, 3);
  hallPhoto(g, 0);
  // Compare the same resident in human and apparition poses.
  const [img, x, y, sw, sh] = castFrame({ cast: 0, role: 0 }, 0, page === 1);
  const height = h * (page ? 3.6 : 1.78);
  const width = height * sw / sh;
  g.save();
  g.fillStyle = "#0e0b123d";
  g.fillRect(0, 0, w, h);
  g.filter = "brightness(.84)";
  g.drawImage(img, x, y, sw, sh, 0.57 * w - width / 2, h * 0.09, width, height);
  g.restore();
}
// Detail inserts keep the viewpoint of the witness. The original twelve
// locations each have a painted cutaway on the absence contact sheet.
function witnessPhoto(g,n){
  if(n===officeId)return officePhoto(g,5);
  if(n===17)return metroPhoto(g,7);
  const {width:w,height:h}=g.canvas;
  if(n===ventId)return ventStill(g,3,art.ventFilm,w,h);
  if(n===shinkId)return shinkPhoto(g,1);
  if(n===dollId)return printTile(g,art.shirogane,2);
  if(n===shrineId){
    shrineStill(g,art.shrineHall);
    g.save();
    g.globalCompositeOperation="multiply";
    g.filter="brightness(.15) blur(3px)";
    g.globalAlpha=.72;
    for(const side of [-1,1]){
      const [img,x,y,sw,sh]=shrineSprite(side<0?0:1,false,1);
      const size=h*.74,span=size*sw/sh;
      g.drawImage(img,x,y,sw,sh*.54,w*(.5+side*.111)-span/2,h*(side<0?.29:.205),span,size*.54);
    }
    g.restore();
    return;
  }
  if(n===innId)return innPhoto(g,3);
  if(n===ropeId){
    const img=art.ropeDoors;
    g.drawImage(img,0,img.height*.06,img.width,img.width*h/w,0,0,w,h);
    g.save();
    g.globalAlpha=.77;
    g.filter="brightness(.24) blur(3px)";
    g.drawImage(art.ropeClash,512,0,512,424,w*.12,h*.29,w*.42,h*.53);
    g.restore();
    return;
  }
  const img=art.absence,tile=reelOrder.indexOf(n);
  const tw=img.width/3,th=img.height/4;
  const crop=Math.min(tw-6,(th-6)*w/h);
  g.drawImage(img,(tile%3+.5)*tw-crop/2,Math.floor(tile/3)*th+3,crop,th-6,0,0,w,h);
}
function printStill(screen, n, tutorial = false, interior = false) {
  const photo = interior==="witness" ? witnessPhoto : interior ? hallPhoto : tutorial ? lessonPhoto : streetPhoto;
  printPhoto(screen, n, photo);
}
function printPhoto(screen, n, photo) {
  const scene = document.createElement("canvas");
  scene.width = 756;
  scene.height = 504;
  photo(scene.getContext("2d"), n);
  makeDisplay(screen, scene, 1.35, true, 504)();
}
function slate(id, left, right) {
  el(id).replaceChildren(left, document.createElement("i"), right);
}
const reelNumerals = [..."一二三四五六七八九十","十一","十二","十三","十四","十五","十六","十七","十八","十九"];
const lessonInscriptions = ["乗客", "幽霊", "閉扉", "閉店後", "終バス", "終電","天井裏","新幹線","人形","障子","索道","乗換","霧の宿","鏡像"];
if (typeof module !== "undefined") Object.assign(module.exports,{reelNumerals, lessonInscriptions});
function setPrint(canvas, n, tutorial) {
  const kanji = tutorial ? lessonInscriptions[n]
    : n === Journey.id ? "最後の旅" : n === 6 ? "きさらぎ" : languages.ja.chapters[n].site;
  const number = !tutorial && n===Journey.id ? "二十" : reelNumerals[tutorial?lessonOrder.indexOf(n):chapterNumber(n)-1];
  chapterPrint(canvas,n,tutorial?lessonPhoto:streetPhoto,kanji,number);
}
function chapterPrint(canvas,n,photo,kanji,number) {
  const frame = canvas.parentElement;
  let inscription = frame.querySelector(".inscription");
  if (!inscription) {
    inscription = document.createElement("span");
    inscription.className = "inscription";
    inscription.lang = "ja";
    frame.append(inscription);
  }
  const seal = document.createElement("b");
  seal.textContent = number;
  if (seal.textContent.length > 1) seal.style.height = "2.5em";
  inscription.replaceChildren(kanji, seal);
  if (!ready) return;
  printPhoto(canvas, n, photo);
  if (!reduced) canvas.animate([{opacity: 0.23}, {opacity: 1}], {duration: 360});
}

let lessonIndex = 0;
let drizzleFrame;
function startDrizzle(canvas=el("drizzle"), active=()=>el("story").open) {
  if (reduced) return;
  const g = canvas.getContext("2d");
  let last = 0;
  function tick(now) {
    if (!active()) return;
    if (now - last >= 60) {
      drawRain(g, now / 1000);
      last = now;
    }
    drizzleFrame = requestAnimationFrame(tick);
  }
  cancelAnimationFrame(drizzleFrame);
  drizzleFrame = requestAnimationFrame(tick);
}

function filmFrame(i, title, selected, locked, cleared, draw, disableLocked = false) {
  const button = document.createElement("button");
  const thumb = document.createElement("canvas");
  thumb.width = 222;
  thumb.height = 148;
  if (ready) draw(thumb.getContext("2d"));
  const num = document.createElement("span");
  num.textContent = digits(i + 1);
  button.append(thumb, num);
  if (locked) {
    button.disabled = disableLocked;
    button.className = "locked";
    button.insertAdjacentHTML("beforeend", '<svg aria-hidden="true"><use href="#lock"/></svg>');
  }
  if (cleared) {
    button.classList.add("cleared");
    button.insertAdjacentHTML("beforeend", '<svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>');
  }
  const status = [locked && words.locked, cleared && words.cleared].filter(Boolean).join(", ");
  button.setAttribute("aria-label", digits(i + 1) + " " + title + (status ? ", " + status : ""));
  button.setAttribute("aria-pressed", String(selected));
  return button;
}

function filmstrip(tutorial, current) {
  const nav = el(tutorial ? "lessons" : "chapters");
  const frames = tutorial ? lessonOrder.map(i => words.lessons[i]) : campaign.map(id => chapters[id]);
  // The last ride lives outside the numbered campaign and its score slots.
  const order = !tutorial && Journey.ready(campaign,logbook) ? [...campaign,Journey.id] : campaign;
  if (order.length>campaign.length) frames.push({name:rideCopy().title});
  nav.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const direction = e.key === "ArrowRight" ? 1 : -1;
    const next = tutorial ? logbook.nextLesson(current, direction) : order.indexOf(current) + direction;
    if (next != null) nav.children[tutorial ? lessonOrder.indexOf(next) : next]?.click();
  };
  nav.replaceChildren();
  frames.forEach((frame, i) => {
    const n = tutorial ? lessonOrder[i] : order[i];
    const locked = tutorial ? !logbook.lessonAvailable(n) : n!==Journey.id && !logbook.available(n);
    const cleared = !tutorial && (n===Journey.id ? rideJournal().available() : logbook.cleared(n));
    const button = filmFrame(i, tutorial ? frame[0] : frame.name, n === current, locked, cleared,
      g => (tutorial ? lessonPhoto : streetPhoto)(g, n), tutorial);
    button.onclick = () => {
      if (tutorial) guidePage(n);
      else chapterCard(n);
      nav.children[i].focus({ preventScroll: true });
    };
    nav.append(button);
  });
}

// Keep the selected frame visible without scrolling the whole dialog.
function revealChapter(strip = el("chapters")) {
  const selected = strip.querySelector('[aria-pressed="true"]');
  if (!selected || strip.scrollWidth <= strip.clientWidth) return;
  const frame = selected.getBoundingClientRect(), view = strip.getBoundingClientRect();
  if (frame.left < view.left || frame.right > view.right)
    strip.scrollLeft += frame.left - view.left - (view.width - frame.width) / 2;
}

function journeyGoal(n) {
  return words.journey(milestones[n], chapters[following(n)].name, n === 6);
}
function chapterRequirement(previous) {
  if (milestones[previous]) {
    const best = logbook.record(previous);
    return journeyGoal(previous)
      + (best ? " " + words.bus.record(best) : "");
  }
  const requirement = previous === shopId ? words.finishShop : words.finishChapter;
  return requirement(words.chapter(digits(chapterNumber(previous))), chapters[previous].name);
}
// Keep the release switch ahead of both saved progress and tester access.
const naoInDevelopment = true;
function naoUnlocked() {
  return !naoInDevelopment && (logbook.testing || (Journey.ready(campaign,logbook) && rideJournal().available()));
}

function explainNaoLock() {
  const cleared=[...campaign.map(logbook.cleared),rideJournal().available()];
  el("naoClears").textContent=digits(cleared.filter(Boolean).length)+" / "+cleared.length;
  el("naoMarks").replaceChildren(...cleared.map(done=>{
    const mark=document.createElement("i");
    if(done)mark.className="complete";
    return mark;
  }));
  el("naoLock").showModal();
}

function renderStories() {
  const card=el("naoStory");
  const unlocked=naoUnlocked();
  card.disabled=!ready;
  card.dataset.locked=String(!unlocked);
  card.title=unlocked ? "" : words.naoRequirement;
  card.setAttribute("aria-label",words.naoTitle+(unlocked?"":" · "+words.locked+" · "+words.naoRequirement));
  if (!ready) return;
  // Use two stills from the existing film sheets, without their captions.
  function portrait(id, sheet, columns, row, col) {
    const canvas = el(id);
    const w = sheet.width / columns, h = sheet.height / 3;
    canvas.width = Math.floor(w) - 8;
    canvas.height = Math.floor(h) - 8;
    canvas.getContext("2d").drawImage(sheet,col*w+4,row*h+4,canvas.width,canvas.height,
      0,0,canvas.width,canvas.height);
  }
  portrait("keeperPortrait",art.farewell,3,1,2);
  portrait("naoPortrait",art.nao,2,1,0);
}

function chapterCard(n) {
  if (n===Journey.id && !loadFailed && Journey.ready(campaign,logbook)) return journeyCard();
  if (loadFailed || !campaign.includes(n)) return;
  selected = n;
  const c = chapters[n];
  const previous = logbook.prerequisite(n);
  const locked = previous != null;
  el("story").classList.toggle("locked", locked);
  slate("chapterNo", words.chapter(digits(chapterNumber(n))), locked ? words.locked : c.hour.replace(".", ":"));
  el("storyArc").textContent = Prologues.arc(document.documentElement.lang,chapterNumber(n));
  el("chapterName").textContent = c.name;
  el("chapterText").textContent = locked ? "" : chapterPrologue(n).teaser;
  el("site").textContent = c.site;
  el("warning").textContent = locked ? chapterRequirement(previous) : milestones[n] ? journeyGoal(n) : "";
  el("warning").hidden = !el("warning").textContent;
  el("enter").disabled = locked || !ready;
  el("chapterGuide").hidden = locked || !ready;
  el("enter").textContent = !ready ? words.loading : n===innId ? words.inn.enter : n===ropeId ? words.rope.enter : n===shrineId ? words.shrine.enter : n===shinkId ? words.shink.enter : n===ventId ? words.vent.enter : n === shopId ? words.shop.enter : isRail(n) ? words.rail.enter : n === 6 ? words.bus.enter : words.enter;
  el("record").textContent = n === shopId ? words.shop.record(logbook.record(n))
    : milestones[n] ? words.bus.record(logbook.record(n))
    : logbook.record(n) == null ? n===17 ? words.capacity(c.target)+"  /  "+c.surface : n===innId ? words.inn.goal : n===ropeId ? words.rope.goal : n===shrineId ? words.shrine.goal : n===shinkId ? words.capacity(c.target)+"  /  08 → 01" : n===ventId ? words.ventRecord(Vent.rooms,c.target) : words.capacity(c.target) + (n===mineId ? "  /  B50\u00a0↑\u00a000" : "  /  50 → 01")
    : words.record(logbook.latest[scoreSlot(n)], logbook.record(n), c.target);
  setPrint(el("photo"), n, false);
  filmstrip(false, n);
  if (!el("story").open) {
    el("story").showModal();
    startDrizzle();
  }
  revealChapter();
}
function lessonForChapter(id) {
  const special = lessonChapters.indexOf(id);
  return special < 0 ? 2 : special;
}
function guidePage(n) {
  if (loadFailed || !logbook.lessonAvailable(n)) return;
  lessonIndex = n;
  const fromChapter = el("story").open;
  el("guideBack").querySelector("span").textContent = fromChapter ? words.select : words.menu;
  el("practice").disabled = !ready;
  const pages = words.lessons.length;
  const [heading, text, hint] = words.lessons[n];
  slate("lessonNo", words.step + " " + digits(lessonOrder.indexOf(n) + 1), digits(pages));
  el("helpHeading").textContent = heading;
  el("lessonTitle").textContent = chapters[lessonChapters[n]]?.site ?? words.lift;
  el("lesson").textContent = text + (n >= 4 && n <= 5 ? " " + journeyGoal(n + 2) : "");
  el("advice").textContent = hint;
  const next = logbook.nextLesson(n);
  el("advance").textContent = next == null ? words.ok : words.advance;
  el("advance").onclick = () => next == null ? el("help").close() : guidePage(next);
  const sample = el("sampleKey");
  sample.hidden = !ready || n !== 2;
  if (!sample.hidden)
    makeElevator(art.lift, art.interiors, art.cover, 0).paintClose(sample);
  el("motionNotice").textContent = n === 0 ? words.motion : "";
  setPrint(el("example"), n, true);
  filmstrip(true, n);
  if (!el("help").open) el("help").showModal();
  revealChapter(el("lessons"));
}

function drawRain(g, age) {
  const { width, height } = g.canvas;
  g.clearRect(0, 0, width, height);
  g.strokeStyle = "#cadcf5";
  for (let i = 0; i < 440; i++) {
    const z = grainAt(i, 39);
    const y = (grainAt(i, 20) * height + age * (260 + z * 420)) % height;
    const x = grainAt(i, 10) * (width + 60) - y * 0.09;
    g.globalAlpha = 0.035 + z * 0.12;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - z * 1.25, y + 4 + z * 10);
    g.stroke();
  }
}

// The film runs only from chapter selection. Retry continues to call start()
// directly. All cuts use one clock, including the silence before the mission.
let prologueRun;
function chapterPrologue(n){
  return Prologues.read(document.documentElement.lang,n,milestones[n] ?? chapters[n].target);
}
function showOpening() {
  const dialog=el("prologue"), c=chapters[chapter], text=chapterPrologue(chapter);
  const [jp,roman]=streetAddress(chapter);
  fx.init();
  printStill(el("outside"),chapter);
  printStill(el("inside"),chapter,false,true);
  printStill(el("detailShot"),chapter,false,"witness");
  slate("timecode",words.chapter(digits(chapterNumber(chapter))),c.hour.replace(".",":"));
  el("place").textContent=c.name;
  el("filmSite").textContent=c.site;
  el("addressJP").textContent=jp;
  el("address").textContent=roman;
  el("seal").textContent="第"+reelNumerals[chapterNumber(chapter)-1]+"章";
  el("missionStart").textContent=chapter===dollId?text.guide:text.begin;
  el("skipIntro").hidden=false;
  el("missionStart").hidden=true;
  dialog.showModal();
  prologueRun={dialog,text,stage:-1,clock:0,previous:performance.now(),rain:el("rain").getContext("2d")};
  openingCut(0);
  prologueRun.frame=requestAnimationFrame(projectOpening);
}
function openingCut(stage){
  const o=prologueRun,copy=o.text,mission=stage===3;
  o.stage=stage;o.clock=0;
  o.dialog.dataset.shot=["location","incident","account","mission"][stage];
  o.dialog.style.setProperty("--cut-time",mission?"1s":copy.seconds[stage]+"s");
  el("location").hidden=stage!==0;
  el("testimony").hidden=stage===0;
  el("sceneLabel").textContent=["",copy.report,copy.diary,copy.mission][stage];
  const line=["",copy.incident,copy.account,copy.objective][stage];
  el("sceneLine").textContent=line;
  el("missionStart").hidden=!mission;
  el("skipIntro").hidden=mission;
  o.rain.clearRect(0,0,756,504);
  if(mission){
    // Reserve the entire line from the outset, including in CJK scripts.
    // Revealing the ink never reflows text or moves the start button.
    const node=el("sceneLine");
    if(!reduced){
      const glyphs=[...line];
      const ink=document.createElement("span"),paper=document.createElement("span");
      paper.style.visibility="hidden";
      paper.textContent=line;
      node.setAttribute("aria-label",line);
      ink.setAttribute("aria-hidden","true");
      node.replaceChildren(ink,paper);
      o.type={ink,paper,glyphs,last:0};
    }
    el("missionStart").focus({preventScroll:true});
  }else el("sceneLine").removeAttribute("aria-label");
  fx.stopEffects();
  if(stage===0)fx.memory(0,chapter===siteId?8:chapter===5?6:chapter>=6?7:chapter);
  else fx.prologue(chapter,stage);
}
function projectOpening(now){
  const o=prologueRun;
  if(!o)return;
  const dt=Math.max(0,Math.min(.1,(now-o.previous)/1000));
  o.previous=now;
  if(!document.hidden)o.clock+=dt;
  if(o.clock>=o.text.seconds[o.stage])openingCut(o.stage+1);
  if(!reduced && !o.stage){
    if(chapter===ropeId){
      o.rain.clearRect(0,0,756,504);
      ropeSnow(o.rain,756,504,o.clock,.48,true);
    }else drawRain(o.rain,o.clock);
  }
  if(o.type){
    const {ink,paper,glyphs,last}=o.type;
    const count=Math.min(glyphs.length,Math.floor(o.clock*Math.max(30,glyphs.length/2.6)));
    if(count!==last){
      ink.textContent=glyphs.slice(0,count).join("");
      paper.textContent=glyphs.slice(count).join("");
      if(last && Math.floor(last/4)!==Math.floor(count/4))fx.typeKey();
      o.type.last=count;
    }
    if(count===glyphs.length)o.type=null;
  }
  if(o.stage!==3 || o.type)o.frame=requestAnimationFrame(projectOpening);
}
function advanceOpening(){
  if(!prologueRun)return;
  if(prologueRun.stage===3)finishOpening();
  else openingCut(prologueRun.stage+1);
}
function finishOpening(event) {
  if(event?.type==="cancel")event.preventDefault();
  if(!prologueRun)return;
  cancelAnimationFrame(prologueRun.frame);
  prologueRun.dialog.close();
  prologueRun=null;
  fx.stopEffects();
  if(chapter===dollId)return showDollFilm();
  start();
}

// Only chapter selection goes through the film. Retry goes straight to start().
function showDollFilm() {
  const dialog = el("dollFilm"), clip = el("filmClip"), seek = el("filmTime");
  const toggle = el("filmToggle"), copy = words.dollFilm;
  el("filmTitle").textContent = chapters[dollId].name;
  el("filmSafe").textContent = copy.safe;
  el("filmHaunted").textContent = copy.haunted;
  seek.setAttribute("aria-label", copy.seek);
  let frame, shot = -1, speed;
  function sync() {
    const cue = Dolls.guideFrame(clip.currentTime);
    if (cue.shot !== shot) {
      shot = cue.shot;
      el("filmHint").textContent = copy.hints[shot];
      el("filmCount").textContent = digits(shot + 1) + " / " + digits(copy.hints.length);
    }
    if (cue.speed !== speed) {
      speed = cue.speed;
      el("filmSpeed").textContent = copy[speed];
    }
    seek.value = clip.currentTime;
    const action = clip.paused ? copy.play : copy.pause;
    if (toggle.textContent !== action) toggle.textContent = action;
  }
  function tick() {
    sync();
    if (!clip.paused) frame = requestAnimationFrame(tick);
  }
  function finish(event) {
    if (event?.type === "cancel") event.preventDefault();
    if (!dialog.open) return;
    cancelAnimationFrame(frame);
    clip.onpause = clip.onplay = clip.onended = clip.onerror = null;
    clip.pause();
    clip.removeAttribute("src");
    clip.load();
    dialog.close();
    start();
  }
  function play() {
    clip.play().catch(error => {
      if (!dialog.open || error.name === "AbortError") return;
      if (error.name === "NotAllowedError") sync();
      else finish();
    });
  }
  dialog.oncancel = el("filmSkip").onclick = clip.onended = clip.onerror = finish;
  toggle.onclick = () => clip.paused ? play() : clip.pause();
  seek.oninput = () => {
    clip.currentTime = Number(seek.value);
    sync();
  };
  clip.onpause = clip.onplay = () => {
    cancelAnimationFrame(frame);
    tick();
  };
  dialog.showModal();
  clip.muted = true;
  clip.src = clip.dataset.src;
  sync();
  play();
}

// Match the order of visitorScare: a disguised resident's final role
// takes priority over the approach animation, including borrowed faces.
function officePortrait(role) {
  return [0,1,2,1,0,3,0,1,2,1,0,1][role];
}
function lastPortrait(actor, location, faces) {
  if (actor.leap) return actor.leap.identity.portrait;
  if (actor.mutation) return [actor.cast === 3 ? "minatoFaces" : "kuroganeFaces", actor.role % 2, actor.role >> 1, 2, 2];
  if (actor.form==="cartBoy") return ["twins",2,3,4,4];
  if (actor.hunt) return ["huntFaces", actor.hunt.chapter - 2, actor.hunt.row, 4, 3];
  if (actor.omen) return ["omenFaces", actor.omen.chapter - 3, actor.omen.row, 3, 2];
  const cast = actor.cast ?? location;
  if (actor.mask) return ["masks", actor.role, 1, 4, 2];
  if (actor.signal) return ["aoneFaces", actor.signal.id % 2, actor.signal.id >> 1, 2, 2];
  if (actor.forest) return ["lostFaces", 3, actor.role, 4, 3];
  if (cast===11) return ["shirogane",actor.face,1,2,2];
  if (cast===10) {
    const tile=actor.pit?.collapse ? 3 : actor.role;
    return ["mineFaces",tile%2,tile>>1,2,2];
  }
  if (cast===9 && actor.form==="breach") return ["kasumiFaces",actor.role%2,actor.role>>1,2,2];
  if (cast===9 && actor.portrait!=null)
    return ["rescueFaces",actor.portrait%2,actor.portrait>>1,2,2];
  if (cast === 9) return ["siteFaces", actor.role % 2, actor.role >> 1, 2, 2];
  if (cast===18) {
    const tile=officePortrait(actor.role);
    return ["shinjoFear",tile%2,tile>>1,2,2];
  }
  if (cast === 17) return ["metroFaces",actor.role%2,actor.role>>1,2,2];
  if (cast === 7) return ["railGhosts", actor.role % 2, actor.role >> 1, 2, 2];
  if (cast === 6) {
    const column = faces.indexOf(actor.face);
    if (column < 0) return ["lastBus", actor.role % 4, actor.role >> 2, 4, 2];
    return [actor.role < 4 ? "nightA" : "nightB", column, actor.role % 4, 4, 4];
  }
  if (actor.role != null) return ["last", actor.role, cast, 4, 5];
  if (actor.form === "grin") return ["grin", actor.skin % 2, actor.skin >> 1, 2, 2];
  if (actor.form === "footprints") return ["drowned", 0, 0, 1, 1];
  const tile = ["neck", "guard", "doll", "teke"].indexOf(actor.form);
  if (tile >= 0) return ["scares", tile % 2, tile >> 1, 2, 2];
  return ["specter"];
}
if (typeof module !== "undefined") module.exports.lastPortrait = lastPortrait;

function lastPassenger(g, actor) {
  const [name, col, row, cols, rows] = lastPortrait(actor, chapter, nightFaces);
  const w = g.canvas.width, h = g.canvas.height;
  // Darken the actual hall or stop around the portrait.
  if (stop.forest && chapter===metroId) {
    metroLostPhoto(g,stop.forest.omen,0,0,w,h);
  } else if (stop.forest) {
    g.drawImage(art.lostPlatform, 321, 418 * stop.hall + 5, 612, 408, 0, 0, w, h);
  } else {
    const [sheet, tile] = locationTile(chapter, stop.hall);
    const street = art[sheet];
    const [x, y, tw, th] = tileRect(street, sheet, tile);
    g.drawImage(street, x, y + th / 6, tw, th * 2 / 3, 0, 0, w, h);
  }
  g.fillStyle = "#120506a8";
  g.fillRect(0, 0, w, h);

  const negative = document.createElement("canvas");
  negative.width = w;
  negative.height = h;
  const p = negative.getContext("2d");
  const cx = w * 0.55;
  p.save();
  p.translate(cx, h / 2);
  if (actor.oddAttack === "ceiling" || actor.entry?.type === "ceiling") p.rotate(Math.PI);
  if (name === "lastBus" && actor.lane < 0) p.scale(-1, 1);
  if (actor.returned) {
    p.translate(-w/2,-h/2);
    betrayalPortrait(p,actor.returned,w,h,0,true);
  } else if (name === "specter") {
    const height = actor.crawl ? 444 : 810;
    p.drawImage(art.ghosts, 406, actor.crawl ? 810 : 0, 428, height,
      -360, -226, 720, height * 720 / 428);
  } else {
    const img = art[name];
    const sw = img.width / cols, sh = img.height / rows;
    const size = h * (name === "last" || name === "lastBus" ? 1.03 : 1.1);
    const width = size * sw / sh;
    p.drawImage(img, sw * col + 3, sh * row + 3, sw - 6, sh - 6,
      -width / 2, -size / 2, width, size);
  }
  p.restore();
  // Dissolve the edges of each square negative into the location.
  const shade = p.createRadialGradient(cx, h * 0.46, h * 0.24, cx, h * 0.46, h * 0.51);
  shade.addColorStop(0, "#000");
  shade.addColorStop(0.44, "#000e");
  shade.addColorStop(1, "#0000");
  p.globalCompositeOperation = "destination-in";
  p.fillStyle = shade;
  p.fillRect(0, 0, w, h);
  g.drawImage(negative, 0, 0);
}

// Print a still before starting the reel. Skipping or replaying the
// epilogue must never replace the ghost, the score or the surviving cast.
function prepareResult(lost, landing) {
  const c = chapters[chapter];
  const bus = chapter===6 || chapter===7;
  const status = lost ? "lost" : bus ? "stopped" : !missed ? "saved"
    : passengers.length ? "arrived" : "empty";
  el("result").dataset.end = status;
  el("lastChapter").textContent = c.name;
  slate("where", words.chapter(digits(chapterNumber(chapter))), landing);
  el("lastSite").textContent = c.site;
  el("lastHour").textContent = c.hour.replace(".", ":");
  el("outcome").textContent = bus && !lost ? words.bus.finished : status==="arrived" && c.surface ? c.surface : words[status];
  const seal = document.createElement("b");
  seal.textContent = "終";
  const inscription = {
    lost: chapter===innId ? "霧の宿" : chapter===ropeId ? "雪の亡霊" : chapter===shrineId ? "逢魔時" : chapter===shinkId ? "感染者" : chapter===ventId ? "天井裏の影" : "最後の乗客", stopped: "運行終了", saved: "全員生還",
    arrived: "残された人々", empty: "静寂",
  };
  el("scrollTitle").replaceChildren(inscription[status], seal);
  const photo = document.createElement("canvas");
  photo.width = 900;
  photo.height = 600;
  const g = photo.getContext("2d");
  if (chapter===innId) {
    if(lost)innFace(g,killer.role,.25);
    else innPhoto(g,missed?1:2);
  } else if (chapter===ropeId) {
    if(lost)ropeFace(g,killer.role,0);
    else ropePhoto(g,missed?"empty":"dawn");
  } else if (chapter===shrineId) {
    if(lost)shrineFace(g,killer.role,.25);
    else shrineOutcome(g,!missed);
  } else if (chapter===shinkId) {
    if(lost)shinkFace(g,killer.role,900,600,.3);
    else shinkPhoto(g,missed?1:3);
  } else if (chapter===ventId) {
    if (lost) ventPhoto(g,killer);
    else printTile(g,art.ventFilm,missed?3:2);
  } else if (chapter === shopId) shopResultPhoto(g, lost);
  else if (lost) lastPassenger(g, killer);
  else if (chapter===officeId) officePhoto(g,missed?0:8);
  else if (chapter===17) metroPhoto(g,missed ? 7 : 17);
  else if (bus) streetPhoto(g, chapter);
  else {
    // Recompose the same evacuation for a taller print, with the first
    // runners still in frame even when the player skipped the film.
    const tile = chapter===dollId ? (missed ? 11 : 10) : chapter===mineId ? 9 : missed ? 5 : chapter === siteId ? 8 : chapter === 5 ? 6 : chapter;
    const cast = missed ? { lobby: passengers } : { crowd: passengers };
    g.scale(1.25, 1.25);
    g.translate(-100, 0);
    refugeScene(g, tile, cast, 0.5, 3.33);
  }
  makeDisplay(el("lastFrame"), photo, 1.35, true, 480)();
}
function showResult() {
  const bonus=chapter===innId && el("result").dataset.end!=="lost" && Journey.ready(campaign,logbook);
  el("afterRide").hidden=!bonus;
  if(bonus)el("afterRide").textContent=words.chapter("20");
  if(bonus)el("retry").classList.remove("primary");
  el("result").showModal();
  el(bonus ? "afterRide" : el("next").hidden ? "retry" : "next").focus({ preventScroll: true });
}

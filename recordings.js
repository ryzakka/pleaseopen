// A replay uses the language selected now, but never redraws a name, outcome or memory.
let archiveStorage;
try { archiveStorage = window.localStorage; } catch {}
const savedFilms = Album.library(archiveStorage);
const testFilms = new WeakMap();
function filmLibrary() {
  if (!logbook.testing) return savedFilms;
  if (!testFilms.has(logbook)) testFilms.set(logbook,Album.library());
  return testFilms.get(logbook);
}
const filmWords = () => FilmText[document.documentElement.lang] || FilmText.en;
const filmIndex = c => (reelOrder.indexOf(c))*5;
function filmPlace(c,p) {
  if (c===innId)return words.inn.unit+" "+p.number;
  if (c===ropeId) return words.rope.unit+" "+digits(p.number);
  if (c===14) return words.shrine.hours[Math.floor((p.floor-1)/4)];
  if (c===13) return words.shink.car+" "+digits(p.floor);
  if (c===ventId) return words.vent.room+" "+digits(p.floor);
  if (c===shopId) return p.place;
  if (c===6 || c===7 || c===17) return digits(p.number)+" · "+p.place;
  return c===mineId ? "B"+digits(p.floor) : words.floor(digits(p.floor));
}
function filmScript(tape) {
  const {c,good,people} = tape;
  const copy = filmWords(), {labels, ties} = copy;
  const index = filmIndex(c);
  const title = copy.chapters[index+(good?1:3)];
  const lost = people.filter(p=>!p.safe);
  const aboard = people.filter(p=>p.safe);
  const transit = c===6 || c===7;
  const tag = chapters[c].site + (transit ? "  /  "+labels[12] : "");
  const shots = [{establish:c, tag, line:copy.chapters[index], duration:3.8}];
  const outcome = {illustration:good?"reunion":"absence",tile:reelOrder.indexOf(c),
    knocks:!good && c===mineId, tag, line:copy.chapters[index+(good?2:4)], duration:5.15};
  if (good && (isLift(c)||c===6)) {
    const escape = chapterShots(c,[],aboard,words)[0];
    // Compress the gaps between exits, never the passengers' strides.
    escape.spacing = Math.min(.31,4.2/Math.max(1,aboard.length));
    escape.duration = 4.8+escape.spacing*aboard.length;
    shots.push(escape);
  }
  shots.push(outcome);
  lost.forEach((p,i)=>{
    const job = c===dollId ? labels[6] : (chapters[c].roles[p.role] ?? labels[7]);
    shots.push({portrait:p, photo:p.photo, tag:labels[3]+"  ·  "+digits(i+1)+"/"+digits(lost.length),
      heading:p.name, detail:labels[4].replace("#",p.age)+"  ·  "+job,
      where:labels[5]+"   ·   "+filmPlace(c,p),
      line:copy.photos[p.photo], duration:lost.length===1 ? 7.5 : lost.length<=5 ? 5.6 : 4.45});
  });
  const pair = Album.relation(people);
  if (pair) {
    const {a,b,outcome} = pair;
    const {picture,relation}=a.bond;
    // Older tapes share the hospital bond ID. The chapter determines the profession.
    const nursing = c===ventId && relation===3;
    const caption = nursing && (outcome===1 || outcome===2) ? copy.nurse[outcome]
      : relation===0 ? ties[11+outcome]
      : outcome===1 || outcome===2 ? copy.separated[(relation-1)*2+outcome-1] : ties[7+outcome];
    const line=caption.replace(/[AB]/g,key=>(key==="A"?a:b).name.split(" ")[0]);
    shots.push({pair, photo:picture, tag:nursing ? copy.nurse[0] : ties[relation], heading:a.name+"  /  "+b.name,
      line, duration:5.6});
  }
  if (!good) {
    const part = !aboard.length ? 8 : lost.length===1 ? 9 : lost.length<=5 ? 10 : 11;
    const goodbye = {tag:words.left(lost.length),line:labels[part],duration:4.3};
    if (isLift(c)) goodbye.lobby=aboard;
    else goodbye.establish=c;
    shots.push(goodbye);
  }
  shots.push({final:true,good,heading:title,tag:labels[good?1:2],
    detail:FilmText.ja.chapters[index+(good?1:3)],line:words.score(aboard.length,lost.length),duration:4.4});
  // Keep the existing score and memorial intact. The fragment follows
  // the title card, including when an older recording is played again.
  shots.push(LastCall.fragment(document.documentElement.lang,c));
  return shots;
}
function recordChapter(c,saved,lost) {
  const tape = Album.collect(c,saved,lost);
  filmLibrary().save(tape);
  return tape;
}
function stillTile(g,img,tile) {
  if (tile===reelOrder.indexOf(officeId))return officePhoto(g,img===art.reunion?8:0,960,480);
  if (tile===reelOrder.indexOf(innId))return innPhoto(g,img===art.reunion?2:1);
  if (tile===reelOrder.indexOf(17))return metroPhoto(g,img===art.reunion?17:7,960,480);
  if (tile===reelOrder.indexOf(ropeId))return ropePhoto(g,img===art.reunion?"dawn":"empty");
  if (tile===reelOrder.indexOf(14)) return shrineOutcome(g,img===art.reunion);
  if (tile===reelOrder.indexOf(13)) return ventStill(g,img===art.reunion?3:1,art.shinkansen);
  if (tile===reelOrder.indexOf(ventId)) return ventStill(g,img===art.reunion?2:3);
  const w = img.width/3, h = img.height/4;
  g.drawImage(img,tile%3*w+3,Math.floor(tile/3)*h+3,w-6,h-6,0,0,960,480);
}
function keepsakeFrame(c,p) {
  if (p.traveller) return travellerFrame(0);
  if (c===innId)return innSprite(p.role,1);
  if (c===ropeId)return ropeSprite(p.role,1);
  if (c===14) return shrineSprite(p.role,false,1);
  if (c===13) return shinkSprite(p.role,0);
  if (c===ventId) return ventSprite(false,p.role,2);
  if (c===17) return metroFrame(p.role,0);
  if (c===7) return villageFrame(p,0,false,false);
  if (c===shopId) return [p.role<3 ? art.shopCast : art.shopStaff,...shopperFrames[p.role][0]];
  if (p.role==null) return human(p.skin,0,false);
  if (c===dollId && p.role===7) {
    // The paired delivery is a single sprite with two carriers.
    const [img,x,y,w,h]=carrierFrame(p,0,false);
    return [img,x+(p.helper?w/2:0),y,w/2,h];
  }
  return castFrame({...p,cast:c},0);
}
function drawPortrait(g,p,x,h,light=1) {
  const [img,sx,sy,w,height]=keepsakeFrame(chapter,p);
  const width=h*w/height;
  g.save();
  g.globalAlpha*=light;
  g.drawImage(img,sx,sy,w,height,x-width/2,48,width,h);
  g.restore();
}
function lastLocation(g,p) {
  if (chapter===innId)return innPhoto(g,p.hall);
  if (chapter===17)return metroPhoto(g,p.hall??7,960,480);
  if (chapter===ropeId)return ropePhoto(g,"empty");
  if (chapter===14) return shrineStill(g,art.shrineYard);
  if (chapter===13) return ventStill(g,p.hall,art.shinkansen);
  if (chapter===ventId) return ventStill(g,p.hall,art.ventRooms);
  if (chapter===shopId) {
    if (p.hall==null) shopPhoto(g,true);
    else {
      const i=p.hall;
      g.drawImage(art.aisles,(i%2)*627+3,(i>>1)*627+136,621,311,0,0,960,480);
    }
  } else {
    const [sheet,tile]=locationTile(chapter,p.hall);
    const img=art[sheet];
    const [x,y,w,h]=tileRect(img,sheet,tile);
    g.drawImage(img,x,y+h*.13,w,h*.59,0,0,960,480);
  }
}
function exposeRecord(g,shot,move,u) {
  if (shot.final) return;
  g.save();
  const zoom=1+.045*move;
  g.translate(480,240);
  g.scale(zoom,zoom);
  g.translate(-480,-240);
  if (shot.establish!=null) {
    streetPhoto(g,shot.establish);
    g.fillStyle="#05070955";
    g.fillRect(0,0,960,480);
  } else if (shot.illustration) {
    stillTile(g,art[shot.illustration],shot.tile);
  } else {
    const p=shot.portrait ?? shot.pair.a;
    lastLocation(g,p);
    g.fillStyle="#05091070";
    g.fillRect(0,0,960,480);
    const cross = reduced ? Number(u>=.5) : smooth((u-.31)/.33);
    const pair=shot.pair;
    const spread=pair ? 103 : 0;
    // A still of the last sighting dissolves into a remembered photograph.
    if (pair) {
      const together = pair.a.safe===pair.b.safe;
      const trace = reduced || together ? 1 : 1-smooth((u-.09)/.22);
      const approach = reduced || !pair.a.safe || !pair.b.safe ? 0 : smooth(u/.42)*35;
      drawPortrait(g,pair.a,480-spread+approach,590,pair.a.safe?1:trace);
      drawPortrait(g,pair.b,480+spread-approach,pair.b.age<13?455:590,pair.b.safe?1:trace);
    } else drawPortrait(g,p,480,p.chair?535:695);
    if(chapter===14){g.restore();return;}
    g.globalAlpha=cross;
    stillTile(g,shot.photo<12?art.snapshots:art.keepsakes,shot.photo%12);
    g.globalAlpha=1;
  }
  g.restore();
}
function showFilmLabels(shot) {
  const info=el("filmInfo");
  info.hidden=!shot.heading;
  info.classList.toggle("titleCard",!!(shot.final || shot.slate));
  el("filmName").textContent=shot.heading||"";
  el("filmDetail").textContent=shot.detail||"";
  el("filmDetail").lang=shot.final || shot.slate?"ja":document.documentElement.lang;
  el("filmWhere").textContent=shot.where||"";
  el("still").classList.toggle("keepsake",!!shot.heading && !shot.final && !shot.slate);
  el("reel").classList.toggle("inMemory",!!shot.portrait);
}
function openArchive() {
  fx.score?.preload();
  const vault=el("vault"),grid=el("tapes"), copy=filmWords();
  const lib=filmLibrary();
  grid.replaceChildren();
  const lang=document.documentElement.lang;
  const main=document.createElement("section");
  main.className="mainReels";
  const heading=document.createElement("h3");
  heading.textContent=LastCall.label(lang,"archive");
  main.append(heading);
  // The sealed cases share one neutral design. No ending art, names or
  // spoiler-bearing accessibility strings enter the DOM until unlocked.
  const endings=logbook.ending(words) ? logbook.endings.read(words) : [null,null,null];
  let total=0;
  endings.forEach((ending,i)=>{
    const button=document.createElement("button");
    const side=document.createElement("small"), name=document.createElement("span");
    button.disabled=!ending;
    side.textContent=["I","II","III"][i]+"   /   "+(ending ? ending.title : words.locked);
    name.textContent=ending ? LastCall.label(lang,["bad","normal","true"][i]) : "???";
    if(ending){
      total++;
      const poster=document.createElement("canvas");
      poster.width=576;poster.height=288;
      const g=poster.getContext("2d");
      g.scale(.6,.6);
      LastCall.project(g,art,{panel:[12,13,17][i]},0,true);
      button.append(poster);
      button.onclick=()=>replayTape(null,button,ending);
    }
    button.append(side,name);
    main.append(button);
  });
  grid.append(main);
  for (const c of campaign) {
    const row=document.createElement("section");
    const h=document.createElement("h3");
    h.textContent=digits(chapterNumber(c))+"   "+chapters[c].name;
    row.append(h);
    for (const good of [true,false]) {
      const tape=lib.get(c,good);
      const button=document.createElement("button");
      const title=tape?copy.chapters[filmIndex(c)+(good?1:3)]:"???";
      const label=copy.labels[good?1:2];
      button.disabled=!tape;
      const poster=document.createElement("canvas");
      poster.width=288; poster.height=144;
      const g=poster.getContext("2d");
      if (tape) {
        total++;
        if(!singleSwitch(c) && c!==shrineId)g.scale(.3,.3);
        stillTile(g,good?art.reunion:art.absence,reelOrder.indexOf(c));
        button.onclick=()=>replayTape(tape,button);
      } else {
        const pixels=g.createImageData(288,144);
        for(let i=0;i<pixels.data.length;i+=4) {
          const v=12+Math.random()*65;
          pixels.data.set([v,v,v,255],i);
        }
        g.putImageData(pixels,0,0);
      }
      const side=document.createElement("small"),name=document.createElement("span");
      side.textContent=(good?"A":"B")+"  /  "+label;
      name.textContent=title;
      button.append(poster,side,name);
      row.append(button);
    }
    grid.append(row);
  }
  el("vaultTitle").textContent=copy.labels[0]+"   "+digits(total)+" / "+(campaign.length*2+endings.length);
  vault.showModal();
  vault.scrollTop=0;
}
function replayTape(tape,button,ending=null) {
  const previous=chapter, scroll=el("vault").scrollTop;
  el("vault").close();
  el("menu").hidden=true;
  el("game").hidden=false;
  chapter=tape?.c ?? innId;
  fx.init();
  playMemory(ending,tape,()=>{
    chapter=previous;
    state="menu";
    fx.pause();
    el("game").hidden=true;
    el("menu").hidden=false;
    el("vault").showModal();
    el("vault").scrollTop=scroll;
    button.focus({preventScroll:true});
  });
  lastFrame=performance.now();
  draw();
  requestAnimationFrame(frame);
}

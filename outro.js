// Finished rides in rehearsal mode never unlock the player's personal album.
const playerJournal=Chronicle.journal(archiveStorage);
const rideJournal=()=>{
  if(!logbook.testing)return playerJournal;
  return logbook.rideJournal??=Chronicle.journal();
};
const timelineAvailable=()=>logbook.previewArchive || rideJournal().available();
const timeLanguage=()=>document.documentElement.lang;
const cutTitle=cut=>LastCall.label(timeLanguage(),["bad","normal","true"][cut]);
function startTribute(r){
  r.dialog.classList.add("tribute");
  r.lines=Chronicle.copy(timeLanguage());
  r.dialog.classList.add("departed");
  fx.outsideLift();
  r.music?.tribute();
  const ink=el("finalLogo").getContext("2d");
  ink.clearRect(0,0,ink.canvas.width,ink.canvas.height);
  ink.drawImage(el("title"),0,0);
  r.endingTitle=LastCall.endingTitle(timeLanguage(),r.cut);
  r.continued=LastCall.label(timeLanguage(),"continued");
  el("rideWho").textContent="";
  el("rideKeys").hidden=el("stepOut").hidden=true;
}
function finishTribute(){
  const cut=farewell.cut;
  rideJournal().lastCut=cut;
  rideJournal().complete(cut);
  endJourney();
  if(el("vault").open)el("vault").close();
  showChronicle(true,cut);
}

// The contact sheet has two columns and three rows. Keep the inscription
// aligned to the stone even on a narrow screen.
function springStill(g,n,x,y,w,h){
  const sheet=n===6?art.sakura:art.nao;
  const sw=n===6?sheet.width:sheet.width/2,sh=n===6?sheet.height:sheet.height/3;
  const focus=[.37,.60,.51,.49,.42,.51,.49][n];
  const crop=Math.min(sw-6,(sh-6)*w/h),height=crop*h/w;
  const offset=(sw-crop)*focus;
  g.drawImage(sheet,(n===6?0:n%2*sw)+offset,(n===6?0:Math.floor(n/2)*sh)+(sh-height)/2,
    crop,height,x,y,w,h);
  if(n===1){
    g.save();
    g.translate(x+(sw*.59-offset)*w/crop,y+h*(.5+sh*.302/height));
    g.textAlign="center";
    g.font="bold "+Math.round(h*.081)+"px Georgia,serif";
    g.shadowColor="#050302";g.shadowOffsetY=2;
    g.fillStyle="#d6c1a3";g.fillText("1 9 9 8",0,0);
    g.restore();
  }
}
function filmPetals(g,w,h,t){
  if(reduced)return;
  const gust=rideEase((t-40)/3)*(1-rideEase((t-44)/3));
  g.save();
  for(let n=0;n<58;n++){
    const size=1.1+n%5*.64;
    const fall=t*(18+size*8);
    const x=(n*113+fall*.6+16*Math.sin(t+n)+120*gust)%(w+38)-18;
    const y=(n*317+fall+5*Math.cos(n+t*1.3))%(h+32)-16;
    g.save();g.translate(x,y);g.rotate(n+t*1.5);
    g.scale(size,size*(.48+.31*Math.sin(n+t*3)));
    g.fillStyle="rgba(255,224,209,"+(n<12?.61:gust*.82)+")";
    g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.4,-1.3,1.4,-1,.98,0);
    g.bezierCurveTo(1.1,.8,-.26,1,-1,0);g.fill();g.restore();
  }
  g.restore();
}
// Match the pauses in each epilogue. Negative outcomes never cut to the grave.
const unfinishedCuts=[
  [[0,18,"air"],[7,20,"paper"],[13,0],[19,19],[25,12,"pulse"],[32,13,"shut"],[39,14,"bell"],[46,34,"knock"],[55]],
  [[0,13,"air"],[7,19],[13,25,"glass"],[19,26],[25,20,"paper"],[32,13,"steps"],[39,35,"steps"],[46,14,"bell"],[55]]
];
function unfinishedStill(r,t,w){
  const {g,cut,coda}=r,shots=unfinishedCuts[cut];
  const i=shots.findIndex(([at])=>at>t)-1;
  const [at,panel,cue]=shots[i];
  if(r.still!==i){
    r.still=i;
    if(cue)fx.recollection(cue);
  }
  const h=Math.min(496,w*.79),y=(540-h)/2;
  g.save();
  g.beginPath();g.rect(0,y,w,h);g.clip();
  const scale=Math.max(w/960,h/480);
  g.translate(w/2-480*scale,270-240*scale);g.scale(scale,scale);
  LastCall.project(g,art,{panel},0,true);
  g.restore();
  const edge=Math.min(t-at,shots[i+1][0]-t);
  g.fillStyle="rgba(8,6,6,"+(1-rideEase(edge/(i===7?1.65:.86)))+")";
  g.fillRect(0,0,w,540);
  return edge>.82 ? coda.lines[i] : "";
}
function showTribute(r){
  const {g,scene,v,lines:l}=r,t=v.time,w=scene.width;
  const card=el("finalCard"),curtain=el("rideCurtain");
  r.dialog.classList.toggle("creditRoll",t>=55);
  curtain.style.opacity=1-rideEase(t/2.2);
  g.fillStyle="#080606";g.fillRect(0,0,w,540);
  let line="";
  if(r.coda){
    if(t<55)line=unfinishedStill(r,t,w);
  }else{
    if(t>2 && t<7)line="Nao Mizuno   ·   2018";
    if(t>15 && t<18.8)line=l.ask;
    if(t>20 && t<26)line=l.alone;
    if(t>35.6 && t<41.2)line=l.rest;
    if(t>47 && t<53)line=l.thanks;
  }
  if(el("rideLine").textContent!==line)el("rideLine").textContent=line;
  el("rideCaption").hidden=!line;
  card.hidden=t<57;
  if(!r.coda && t<55){
    const cuts=[0,7,10,15,19,26,33,42,47,55];
    const i=cuts.findIndex(s=>s>t)-1;
    const n=[0,-1,1,2,-2,3,4,6,5][i];
    const h=Math.min(496,w*.84),y=(540-h)/2;
    g.save();
    g.beginPath();g.rect(0,y,w,h);g.clip();
    if(n<0){
      g.save();
      const crop=Math.max(w/960,h/480);
      g.translate(w/2-480*crop,270-240*crop);g.scale(crop,crop);
      LastCall.project(g,art,{panel:n===-1?16:20},0,true);
      g.restore();
    }else{
      springStill(g,n,0,y,w,h);
      if(n===6 && t<44){
        g.save();g.globalAlpha=1-rideEase((t-42)/2);
        springStill(g,3,0,y,w,h);g.restore();
      }
      g.translate(0,y);
      if([0,3,4,5,6].includes(n))filmPetals(g,w,h,t);
    }
    g.restore();
    const edge=Math.min(i?t-cuts[i]:5,cuts[i+1]-t);
    g.fillStyle="rgba(8,6,6,"+(1-rideEase(edge/(i===8?1.8:.63)))+")";
    g.fillRect(0,0,w,540);
  }
  if(t>=56 && !r.bell){fx.studio("bell");r.bell=true}
  if(t>=57){
    // The dedication precedes the numbered title. The last note lands at 82 s.
    const creditsAt=Journey.length.tribute-creditDuration;
    const frame=t<creditsAt ? null : creditFrame(t-creditsAt);
    const stage=frame?.card ?? (t<64?"dedication":"numbered");
    const [start,stop]=t<64?[57,64]:[64,creditsAt];
    card.style.opacity=frame?.opacity ?? rideEase((t-start)/1.1)*rideEase((stop-t)/1.2);
    el("finalBrand").hidden=stage!=="logo";
    el("finalMaker").hidden=stage!=="developer";
    const label=stage==="dedication"?l.dedication:stage==="numbered"?r.endingTitle:stage==="continued"?r.continued:"";
    if(el("finalLine").textContent!==label)el("finalLine").textContent=label;
    card.classList.toggle("dedication",stage==="dedication");
    card.classList.toggle("numbered",stage==="numbered");
    el("finalLine").classList.toggle("continued",stage==="continued");
  }
  r.present();
}

function showChronicle(completed=false,requested=rideBranch(true)){
  if(!timelineAvailable() || !Journey.ready(campaign,logbook))return;
  const lang=timeLanguage(),l=Chronicle.copy(lang);
  const endings=logbook.endings.read(words);
  let cut=Chronicle.branch(endings,requested);
  let pages=Chronicle.pages(lang,words,endings,LastCall,cut);
  const dialog=el("chronicle"),rail=el("timeRail"),list=el("timeChapters");
  el("timeHeading").textContent=l.timeline;
  el("timeReturn").querySelector("span").textContent=completed?words.menu:el("vaultName").textContent;
  rail.setAttribute("aria-label",l.timeline);
  rail.replaceChildren();
  list.replaceChildren();
  const scene=document.createElement("canvas");
  scene.width=960;scene.height=480;
  const g=scene.getContext("2d");
  const develop=makeDisplay(el("timePrint"),scene,1.8,true,480);
  function print(panel,title,line,date){
    if(panel==="smile")springStill(g,4,0,0,960,480);
    else if(panel==="lobby")g.drawImage(art.daybreak,0,art.daybreak.height/2,art.daybreak.width,art.daybreak.height/2,0,0,960,480);
    else LastCall.project(g,art,{panel},0,true);
    develop();
    el("timeDate").textContent=date;
    el("timeTitle").textContent=title;
    el("timeLine").textContent=line;
    el("timePage").scrollTop=0;
  }
  for(const [i,c] of campaign.slice(0,18).entries()){
    const b=document.createElement("button");
    b.textContent=digits(i+1);
    b.setAttribute("aria-label",words.chapter(b.textContent)+" · "+chapters[c].name);
    b.title=chapters[c].name;
    b.onclick=()=>{
      for(const item of list.children)item.setAttribute("aria-pressed",String(item===b));
      const memory=LastCall.fragment(lang,c);
      print(memory.panel,chapters[c].name,memory.line,words.chapter(b.textContent));
    };
    list.append(b);
  }
  function follow(index){
    cut=index;
    pages=Chronicle.pages(lang,words,endings,LastCall,cut);
    el("timeStory").textContent=cutTitle(cut);
    for(const [j,item] of [...rail.children].entries()){
      item.classList.toggle("selectedCut",j===8+cut && !!endings[cut]);
      if(j<11)continue;
      item.firstElementChild.textContent=(endings[cut]?"ABC"[cut]+" · ":"")+pages[j].date;
      item.lastElementChild.textContent=pages[j].title;
    }
  }
  function choose(i){
    const page=pages[i];
    if(!page || page.locked)return;
    if(page.branch && i-8!==cut)follow(i-8);
    for(const [j,item] of [...rail.children].entries()){
      item.setAttribute("aria-current",j===i?"step":"false");
      item.tabIndex=j===i?0:-1;
    }
    const b=rail.children[i];
    if(el("vault").open && page.branch)el("rideCut").value=cut;
    b.focus({preventScroll:true});
    b.scrollIntoView({block:"nearest",inline:"nearest"});
    list.hidden=page.n!==6;
    for(const item of list.children)item.setAttribute("aria-pressed","false");
    print(page.panel,page.title,page.line,i>=11?cutTitle(cut)+" · "+page.date:page.date);
  }
  pages.forEach((page,i)=>{
    const b=document.createElement("button"),date=document.createElement("small"),name=document.createElement("span");
    b.disabled=!!page.locked;
    b.classList.toggle("branch",!!page.branch||!!page.locked);
    date.textContent=page.date;
    name.textContent=page.title;
    b.append(date,name);
    if(page.locked)b.insertAdjacentHTML("beforeend",'<svg aria-hidden="true"><use href="#lock"/></svg>');
    b.onclick=()=>choose(i);
    rail.append(b);
  });
  rail.onkeydown=e=>{
    const step={ArrowDown:1,ArrowUp:-1,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!step && e.key!=="Home" && e.key!=="End")return;
    e.preventDefault();
    if(!step)return choose(e.key==="Home"?0:pages.length-1);
    let i=Array.from(rail.children).indexOf(document.activeElement)+step;
    while(pages[i]?.locked)i+=step;
    choose(i);
  };
  follow(cut);
  dialog.showModal();
  choose(completed && endings[cut]?8+cut:0);
}
el("archiveTimeline").onclick=()=>showChronicle();
el("timeReturn").onclick=()=>el("chronicle").close();
el("chronicle").oncancel=e=>{e.preventDefault();el("chronicle").close()};

// No timer runs behind a dialog. On a muted return the subtitle is still
// available and the one-time sound waits for an audible visit to the menu.
let greeting=null;
function resetGreeting(visible){
  el("homeWhisper").hidden=true;
  const journal=rideJournal();
  greeting=visible && (journal.lastCut ?? 2)===2 && journal.pending() && Journey.ready(campaign,logbook) ? {time:0,played:false} : null;
  const screen=el("springMenu");
  screen.hidden=!greeting;
  if(greeting){
    fx.foyerCue("quiet",0);
    const scene=document.createElement("canvas");
    scene.width=960;scene.height=480;
    springStill(scene.getContext("2d"),6,0,0,960,480);
    makeDisplay(screen,scene,1.8,true,480)();
    screen.style.opacity=1;
  }
}
function homeGreeting(dt){
  if(!greeting)return false;
  const node=el("homeWhisper");
  const t=greeting.time+=dt;
  if(t>=6.5){
    el("springMenu").hidden=true;
    fx.foyerCue("hum",0);
    greeting=null;node.hidden=true;
    return false;
  }
  if(!reduced)el("springMenu").style.opacity=rideEase((6.5-t)/1.6);
  if(t>.65){
    if(node.hidden){
      node.textContent=Chronicle.copy(timeLanguage()).home;
      node.hidden=false;
    }
    node.style.opacity=reduced?1:rideEase((t-.65)/1.1)*rideEase((6.5-t)/1.45);
    if(t>1.1 && !greeting.played && t<3 && !muted && fx.homecoming()){
      greeting.played=true;
      rideJournal().heard();
    }
  }
  return true;
}

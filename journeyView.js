// An unscored coda. Never assign its screen number to the active scene.
const rideCopy=()=>JourneyText(document.documentElement.lang);
function rideBranch(archive){
  const requested=archive && el("rideCut").value ? Number(el("rideCut").value) : logbook.ending(words)?.index;
  return Chronicle.branch(logbook.endings.read(words),requested);
}
let farewell=null;
function journeyCard(){
  const copy=rideCopy();
  selected=Journey.id;
  el("story").classList.remove("locked");
  slate("chapterNo",words.chapter("20"),"05:30");
  el("storyArc").textContent=copy.arc;
  el("chapterName").textContent=copy.title;
  el("chapterText").textContent=copy.once+" "+copy.invite;
  el("site").textContent=chapters[0].site;
  el("warning").hidden=el("chapterGuide").hidden=true;
  el("enter").disabled=!ready;
  el("enter").textContent=copy.enter;
  el("record").textContent="";
  setPrint(el("photo"),selected,false);
  filmstrip(false,selected);
  if(!el("story").open){el("story").showModal();startDrizzle()}
  revealChapter();
}

function beginJourney(from){
  if(farewell || !ready || !Journey.ready(campaign,logbook))return;
  const cut=rideBranch(from==="archive");
  if(from==="result")goHome();
  if(from==="story")el("story").close();
  const dialog=el("lastRide"),copy=rideCopy();
  dialog.classList.toggle("unfinished",cut!==2);
  const coda=cut===2 ? null : Chronicle.coda(timeLanguage(),cut);
  if(coda){
    const {dad,door,home,exit,steps,own}=coda;
    Object.assign(copy,{dad,door,home,exit,steps,own});
  }
  el("finalCard").hidden=true;
  const visits=Journey.visit(campaign,filmLibrary(),c=>{
    const slot=scoreSlot(c);
    return slot<0 || milestones[c] ? undefined : logbook.latest[slot]===targets[slot];
  });
  const scene=document.createElement("canvas");
  const r=farewell={dialog,copy,cut,coda,visits,scene,v:Journey.begin(),g:scene.getContext("2d"),
    car:makeElevator(art.lift,art.interiors,art.cover,0),last:0,prints:new Map()};
  fx.init();
  fx.building(0);
  r.music=fx.journeyMusic();
  dialog.append(tools);
  tools.hidden=false;
  for(const [id,label] of [["rideOpen",copy.open],["rideClose",copy.close]]){
    shrineSwitch(id==="rideOpen",el(id).querySelector("canvas"));
    el(id).querySelector("span").textContent=label;
  }
  dialog.showModal();
  dialog.focus({preventScroll:true});
  fitJourney(r);
  renderJourney(r);
  r.frame=requestAnimationFrame(rideFrame);
}
function endJourney(){
  if(!farewell)return;
  const {dialog,frame,music}=farewell;
  farewell=null;
  cancelAnimationFrame(frame);
  music?.stop();
  fx.stopEffects();
  dialog.close();
  dialog.classList.remove("tribute","creditRoll");
  tools.hidden=true;
  el("game").after(tools);
  if(el("vault").open)el("archiveRide").focus({preventScroll:true});
}
function fitJourney(r){
  const {dialog,car,scene,v}=r;
  const w=dialog.clientWidth,h=dialog.clientHeight;
  if(!w || !h)return;
  const f=r.layout=cabinLayout(w,h),s=f.scale;
  const outside=v.stage==="walk" || v.stage==="tribute";
  dialog.classList.toggle("compact",f.tall);
  dialog.classList.toggle("departed",outside);
  function place(id,[x,y,width,height]){
    Object.assign(el(id).style,{left:x*s+"px",top:y*s+"px",width:width*s+"px",height:height*s+"px"});
  }
  if(!outside){
    car.surround(el("rideFrame"),f);
    place("rideClock",f.readout);
    el("rideClock").style.fontSize=f.readout[3]*s*.76+"px";
    dialog.style.setProperty("--sill",(f.bar+11)*s+"px");
    dialog.style.setProperty("--key",(f.tall?50:65)*s+"px");
    Object.assign(el("rideKeys").style,{left:(f.tall?w/2:f.panel*s)+"px",top:(f.tall?h-f.bar*s/2:282*s)+"px"});
  }
  place("rideView",outside?[0,0,f.w,f.h]:f.view);
  scene.width=outside ? Math.round(540*w/h) : 600;
  scene.height=540;
  r.present=makeDisplay(el("rideView"),scene,outside?w/h*.9:f.aspect,true,outside?480:360);
}
function rideCue(r,action){
  if(!action)return;
  if(action==="opening")fx.door(true,Journey.length.opening);
  if(action==="hold")fx.jamClick(true);
  if(action==="closing")fx.door(false,Journey.length.closing);
  if(action==="waiting" && r.v.index!==19)fx.recollection("bell");
  if(action==="knocks")fx.recollection("knock");
  if(action==="walk"){
    r.music?.leave(r.cut);
    fitJourney(r);
  }
  if(action==="tribute")startTribute(r);
  if(action==="end")finishTribute();
}
function rideKey(key){
  const r=farewell;
  if(!r)return;
  rideCue(r,Journey.press(r.v,key));
}
function rideFrame(now){
  const r=farewell;
  if(!r)return;
  if(!document.hidden && now-r.last>=1000/32){
    const dt=r.last?Math.min(.2,(now-r.last)/1000):0;
    const v=r.v;
    rideCue(r,Journey.tick(v,dt));
    if(r!==farewell)return;
    r.music?.tick(v.index);
    if(v.stage==="approach" || (v.stage==="walk" && v.time<10)){
      const step=Math.floor(v.time/(v.stage==="walk"?.86:.59));
      if(step>v.step)fx.streetStep(v.step=step);
    }
    renderJourney(r);
    r.last=now;
  }
  if(r.v.stage!=="end")r.frame=requestAnimationFrame(rideFrame);
}
function rideWords(r){
  const {copy,v,visits}=r,{index,stage,time}=v;
  const visit=visits[index],p=visit?.visitor;
  const name=p?.name ? [p.name,visit.partner?.name].filter(Boolean).join("  ·  ") : "";
  if(stage==="intro")return [copy.arc,time<4?copy.once:copy.invite];
  if(stage==="waiting" && !index)return ["",copy.guide];
  if(v.held)return ["",copy.hold];
  if(stage==="approach" && time>3)return [name,visit?copy.lines[index*2]:copy.dad];
  if(stage==="listen" || stage==="thanks"){
    if(!visit)return ["",time<6?copy.door:copy.home];
    if(stage==="thanks" || time>=7.2)return [name,visit.missing?copy.forgive:copy.thanks];
    return [name,visit.missing && time>=3.6 ? copy.tried : copy.lines[index*2+1]];
  }
  if(stage==="leave")return ["",copy.home];
  if(stage==="walk"){
    if(time>=17 && time<55){
      const {c,visitor,partner}=visits[Math.floor((time-17)/2)];
      return [chapters[c].name,[visitor?.name,partner?.name].filter(Boolean).join("  ·  ")];
    }
    if(time>2 && time<8)return ["",copy.steps];
    if(time>10 && time<16)return ["",copy.own];
    if(time>61 && time<69)return ["",r.coda?.thanks ?? copy.thanks];
    if(time>70 && time<78)return ["",r.coda?.parting ?? copy.home];
  }
  return ["",""];
}
function renderJourney(r){
  const {v,visits,copy,dialog}=r,{index,stage,time}=v;
  const visit=visits[index];
  if(stage==="tribute")return showTribute(r);
  const walking=stage==="walk",intro=stage==="intro";
  const text=(id,value)=>{if(el(id).textContent!==value)el(id).textContent=value};
  text("rideTitle",!visit || intro ? copy.title : chapters[visit.c].name);
  text("rideStamp",words.chapter(!visit || intro?"20":digits(index+1))+" · 05:"+digits(30+Math.floor(index/2)));
  text("rideClock",digits(19-index));
  const [who,line]=rideWords(r);
  text("rideWho",who);
  text("rideLine",line);
  el("rideCaption").hidden=!line && !who;
  const close=stage==="thanks",open=stage==="waiting";
  el("rideKeys").hidden=walking || stage==="leave";
  el("rideOpen").disabled=!open;
  el("rideOpen").classList.toggle("lit",open);
  el("rideClose").disabled=!visit || (!close && !["opening","approach","listen"].includes(stage));
  el("rideClose").classList.toggle("lit",close);
  el("stepOut").hidden=stage!=="leave";
  text("stepOut",copy.exit);
  el("rideCurtain").style.opacity=walking?rideEase((time-76)/6):0;
  if(walking)walkHome(r);
  else rideLanding(r);
  r.present();
}

const rideEase=n=>n<=0?0:n>=1?1:n*n*(3-2*n);
const rideGuests=[2,3,0,0,1,2,3,1,0,2,0,1,0,2,1,0,2,0,1];
function walkingGuest(c,p,step){
  if(!step)return keepsakeFrame(c,p);
  if(p.traveller)return travellerFrame(step);
  if(c===innId)return innSprite(p.role,step%2);
  if(c===ropeId)return ropeSprite(p.role,step%2);
  if(c===14)return shrineSprite(p.role,false,step%2);
  if(c===13)return shinkSprite(p.role,step%2);
  if(c===ventId || (c===dollId && p.role===7))return keepsakeFrame(c,p);
  if(c===17)return metroFrame(p.role,step%2,step);
  if(c===7)return villageFrame(p,step,false,false);
  if(c===shopId)return [p.role<3?art.shopCast:art.shopStaff,...shopperFrames[p.role][[0,1,0,2][step%4]]];
  return p.role==null ? human(p.skin,step,false) : castFrame({...p,cast:c},step);
}
function rideFigure(g,[img,sx,sy,sw,sh,flip],x,feet,h,shadow=0){
  const w=sw*h/sh;
  g.save();
  g.translate(x,feet);
  if(flip)g.scale(-1,1);
  const shade=g.createRadialGradient(0,0,0,0,0,w*.51);
  shade.addColorStop(0,"#0a0503d9");shade.addColorStop(1,"#0a050300");
  g.save();g.scale(1,.135);g.fillStyle=shade;g.fillRect(-w,-w,w*2,w*2);g.restore();
  if(shadow)g.filter="brightness("+(1-shadow*.93)+")";
  g.drawImage(img,sx,sy,sw,sh,-w/2,-h,w,h);
  g.restore();
}
function ridePrint(r,c,street=false){
  const key=c+(street?20:0);
  if(!r.prints.has(key)){
    const plate=document.createElement("canvas");
    plate.width=960;plate.height=640;
    (street?streetPhoto:hallPhoto)(plate.getContext("2d"),c);
    r.prints.clear();
    r.prints.set(key,plate);
  }
  return r.prints.get(key);
}
// Kuroda's lobby and the reverse shot are separate photographic plates.
function ridePlate(g,w,plate,row=0,zoom=1){
  const h=plate.height/(plate===art.daybreak?2:1);
  const scale=Math.max(w/plate.width,540/h)*zoom;
  const width=plate.width*scale,height=h*scale;
  g.drawImage(plate,0,row*h,plate.width,h-1,-width/2,(540-height)/2,width,height);
}
function rideLight(g,w,t,amount){
  g.save();
  g.globalCompositeOperation="screen";
  const dawn=g.createRadialGradient(-w*.22,120,1,-w*.22,120,435);
  dawn.addColorStop(0,"#ffb772");dawn.addColorStop(1,"#c4874a00");
  g.globalAlpha=.05+amount*.27;
  g.fillStyle=dawn;g.fillRect(-w/2,0,w,540);
  g.fillStyle="#ffdf9e";
  for(let i=0;i<45;i++){
    const x=((i*53.4+t*(i%4+1)*1.5)%w)-w/2;
    const y=(i*127.9+640-(t*(i%5+2))%640)%640;
    g.globalAlpha=.18+.14*Math.sin(i+t);
    g.fillRect(x,y,1+i%2,1+i%2);
  }
  g.restore();
}
function flowers(g,x,y){
  g.save();g.translate(x,y);
  for(const [a,b] of [[-15,-22],[15,-28],[0,-38],[-2,-16],[8,-8]]){
    g.strokeStyle="#485238";g.lineWidth=2;g.beginPath();g.moveTo(-5,19);g.lineTo(a,b);g.stroke();
    for(let i=0;i<6;i++){
      g.fillStyle=i===5?"#d39f4a":"#e4d8bc";
      g.beginPath();g.arc(a+(i<5?5*Math.sin(i*1.257):0),b+(i<5?5*Math.cos(i*1.257):0),3.8,0,7);g.fill();
    }
  }
  g.fillStyle="#902f21";g.fillRect(-8,3,14,5);
  g.restore();
}
function rideLanding(r){
  const {g,v,visits,car,layout:f}=r,{stage,time,index,held}=v;
  const visit=visits[index],a=f.aspect,w=600*a;
  const arriving=stage==="approach",far=["waiting","opening","intro","knocks"].includes(stage);
  const near=far?0:arriving?rideEase(time/Journey.length.approach):1;
  const walking=arriving && !reduced;
  const stride=walking?Math.floor(time/.295):0;
  const sun=index/19;
  const step=walking?Math.sin(Math.PI*time/.59):0;
  const floor=297+near*172;
  const open=stage==="opening"?Math.min(1,time/Journey.length.opening):stage==="closing"?1-time/Journey.length.closing:far || stage==="travel"?0:1;
  const grip=held?rideEase((1.9-held)/.38)*rideEase(held/.65):0;
  const gap=open*(1-.38*grip);
  g.save();
  g.translate(300,0);g.scale(1/a,1);
  ridePlate(g,w,visit?ridePrint(r,visit.c):art.daybreak);
  g.fillStyle="rgba(22,14,22,"+(.22*(1-sun))+")";g.fillRect(-w/2,0,w,540);
  if(visit){
    const {c,visitor,partner,missing}=visit;
    const person=visitor??{role:rideGuests[c]};
    const scale=(111+near*230)*(c===ventId?.7:1);
    function draw(p,side){
      const h=scale*(chapters[c].height[p.role]??1)*(side===1?.92:1);
      const x=side*Math.min(w*.21,scale*.235)+step*2;
      rideFigure(g,walkingGuest(c,p,stride),x,floor-Math.abs(step)*2-(side===1?12:0),h,
        missing && !p.safe?1-rideEase((near-.27)*1.5):.08);
    }
    if(partner)draw(partner,1);
    draw(person,partner?-1:0);
    if(index===2 && !far && !arriving){
      const offer=stage==="listen"?rideEase((time-2)/3):1;
      g.save();g.translate(31,327+offer*101);g.scale(1+offer*.67,1+offer*.67);
      flowers(g,0,0);g.restore();
    }
  }else {
    const reaching=stage==="leave" || (stage==="listen" && time>1.2);
    const rect=reaching?[1151,5,213,495]:stride%2?[677,6,204,493]:[198,6,194,490];
    rideFigure(g,[art.homecoming,...rect],2+step*2,floor-Math.abs(step)*2,93+near*194);
  }
  rideLight(g,w,reduced?0:v.age,sun);
  g.restore();
  g.save();g.translate(-180,0);
  car.doors(g,gap,false,reduced,null,null,null,null,null,f);
  car.light(g,v.age,reduced,a,0);
  g.restore();
  // The same gesture returns at 00, this time without a button press.
  const promise=!visit && stage==="listen" ? rideEase(time/1.1)*rideEase((6.5-time)/1.7) : 0;
  if((held && grip>0 && gap>.16) || promise){
    // Her fingertips follow the moving inside edge of the left leaf.
    const edge=-283*panelMotion(gap,-1,reduced)*a;
    const height=Math.min(380,w*.91);
    g.save();g.translate(300,0);g.scale(1/a,1);
    g.globalAlpha=promise || grip;
    rideFigure(g,[art.homecoming,72,512,330,512],edge+149*height/512,486,height);
    g.restore();
  }
  if(stage==="travel" || stage==="intro"){
    g.fillStyle="rgba(8,5,4,"+(stage==="travel"?.42*Math.sin(time*1.208):1-rideEase(time/7.7))+")";
    g.fillRect(0,0,600,540);
  }
}
function walkHome(r){
  const {g,scene,v,visits}=r,w=scene.width,t=v.time;
  const move=reduced?0:1;
  g.save();g.translate(w/2,0);
  if(t<17){
    const out=rideEase(t/15);
    ridePlate(g,w,art.daybreak,0,1+out*move*.25);
    rideFigure(g,[art.homecoming,1151,5,213,495],-w*.37*out,469+out*113,287+out*155);
    rideLight(g,w,t*move,1);
  }else if(t<55){
    // Two seconds for each street on the way back. Keep the actual
    // visitor beside their own address, even when a tape is incomplete.
    const beat=(t-17)/2,n=Math.floor(beat),dt=beat-n;
    const {c,visitor}=visits[n];
    ridePlate(g,w,ridePrint(r,c,true),0,1+dt*move*.04);
    g.fillStyle="#23140e54";g.fillRect(-w/2,0,w,540);
    const p=visitor??{role:rideGuests[c]};
    const scale=c===ventId?246:360;
    rideFigure(g,keepsakeFrame(c,p),w*.16*(n%2?1:-1),469,scale*(chapters[c].height[p.role]??1));
    const partner=visits[n].partner;
    if(partner)rideFigure(g,keepsakeFrame(c,partner),-w*.16*(n%2?1:-1),474,scale*(chapters[c].height[partner.role]??1));
    rideLight(g,w,t*move,.78);
    g.fillStyle="rgba(25,16,11,"+(reduced?0:.56*rideEase(1-Math.min(dt,1-dt)*6))+")";
    g.fillRect(-w/2,0,w,540);
  }else if(t<70){
    ridePlate(g,w,art.daybreak,1,1+move*.18*(1-rideEase((t-55)/15)));
  }else{
    ridePlate(g,w,art.daybreak,0);
    const bow=t<72.7;
    if(r.coda){
      const adult=rideEase((t-71)/2.3);
      g.save();
      g.globalAlpha=1-adult;
      rideFigure(g,[art.homecoming,1151,5,213,495],0,466,279);
      g.globalAlpha=adult;
      rideFigure(g,[art.homecoming,1157,514,210,510],0,466,380);
      g.restore();
    }else{
      rideFigure(g,[art.homecoming,...(bow?[671,537,181,487]:[1157,514,210,510])],Math.min(126,w*.22),462,bow?340:359);
      rideFigure(g,[art.homecoming,1151,5,213,495],-Math.min(88,w*.16),481,279);
      rideLight(g,w,t*move,1);
    }
  }
  if(r.cut===0){
    g.fillStyle="rgba(10,13,25,"+(.27+.34*rideEase((t-72)/6))+")";
    g.fillRect(-w/2,0,w,540);
  }
  const fade=Math.min(...[17,55,70].map(n=>Math.abs(t-n)));
  g.fillStyle="rgba(27,16,9,"+rideEase(1-fade/1.15)+")";
  g.fillRect(-w/2,0,w,540);
  g.restore();
}
el("rideOpen").onclick=()=>rideKey("open");
el("rideClose").onclick=()=>rideKey("close");
el("stepOut").onclick=()=>rideKey("exit");
el("archiveRide").onclick=()=>beginJourney("archive");
el("afterRide").onclick=()=>beginJourney("result");
el("rideMenu").onclick=endJourney;
el("lastRide").oncancel=e=>{e.preventDefault();endJourney()};
document.addEventListener("keydown",e=>{
  if(!farewell || e.altKey || e.metaKey || e.ctrlKey)return;
  const stage=farewell.v.stage;
  const key={ArrowLeft:"open",ArrowRight:"close",Space:stage==="waiting"?"open":
    stage==="leave"?"exit":"close"}[e.code];
  if(!key || (e.code==="Space" && tools.contains(e.target)))return;
  e.stopPropagation();e.preventDefault();
  if(!e.repeat)rideKey(key);
},true);
window.addEventListener("resize",()=>{if(farewell)fitJourney(farewell)});

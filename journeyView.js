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
      const visit=r.visits[v.index],person=rideGuest(visit);
      const crawls=p=>visit?.c===ropeId && p?.role===6 && !p.traveller;
      const follow=(person.chair || crawls(person)) && visit?.partner;
      const step=v.stage==="walk"?Math.floor(v.time/.86):Journey.arrival(v.time,follow||person,!!follow).contact;
      if(step>v.step && !crawls(follow||person))fx.streetStep(v.step=step);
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
// Camera horizon in the 540-unit scene, indexed by original location ID.
// Short corridors and platforms have less visible floor behind the visitor.
const rideHorizon=[234,285,235,280,305,342,302,326,308,356,326,335,214,243,238,214,289,356,316];
const youngNao={age:7};
function rideGuest(visit){
  if(!visit)return youngNao;
  const role=rideGuests[visit.c];
  return visit.visitor??{role,age:visit.c===0 && role===2?9:undefined};
}
function rideStature(c,p){
  if(p.traveller)return .96;
  if(c===ropeId && p.role===6)return .48;
  return chapters[c].height[p.role]??1;
}

// The vent photographs look down from the ceiling and the gondola's first
// column is seated. Use the matching eye-level portraits for this visit.
function walkingGuest(c,p,beat){
  const stride=beat%2;
  if(p.traveller)return travellerFrame(2*stride);
  const role=p.role;
  if(role==null)return human(p.skin,beat,false);
  if(c===ventId || (c===ropeId && role>=2 && role<=4) || (c===innId && (role===2 || role===3))){
    const id=c===ventId?role:role+2;
    const row=id>>1,col=2*(id%2)+stride;
    const edges=[0,319,636,946,1261];
    return [art.visit20,[178,458,767,1059][col]-81,edges[row],162,edges[row+1]-edges[row]];
  }
  if(c===mineId)return minerFrame(p,stride?2:1,false,false);
  if(c===innId && role>=4)return innSprite(role,beat);
  if(c===ropeId || c===innId)return ropeSprite(role,1+stride);
  if(c===shrineId)return shrineSprite(role,false,beat);
  if(c===shinkId)return shinkSprite(role,role>=2 && role<5?beat:stride);
  if(c===metroId)return metroFrame(role,stride);
  if(c===7)return villageFrame(p,stride,false,false);
  if(c===6)return riderPose(role,stride);
  if(c===shopId)return [role<3?art.shopCast:art.shopStaff,...shopperFrames[role][[0,1,0,2][beat]]];
  if(c===dollId){
    const frame=carrierImage(role,[0,1,0,2][beat]);
    if(role!==7)return frame;
    const [img,x,y,w,h]=frame;
    return [img,x+(p.helper?w/2:0),y,w/2,h];
  }
  const phase=p.chair || p.crutch || c===officeId ? 2*stride : beat;
  return castFrame({...p,cast:c},phase);
}

// Measure each photograph once. Atlas margins vary from pose to pose.
// Anchor at the torso and remove the transparent space under the shoes.
const rideBounds=new WeakMap();
function ridePose([img,sx,sy,sw,sh,flip]){
  if(!rideBounds.has(img))rideBounds.set(img,new Map());
  const cache=rideBounds.get(img),key=[sx,sy,sw,sh,flip].join();
  if(cache.has(key))return cache.get(key);
  const canvas=document.createElement("canvas");
  const w=canvas.width=Math.min(128,Math.round(sw)),h=canvas.height=Math.min(360,Math.round(sh));
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.drawImage(img,sx,sy,sw,sh,0,0,w,h);
  const data=g.getImageData(0,0,w,h).data;
  let top=h,bottom=0,total=0,pixels=0;
  for(let y=0;y<h;y++){
    let count=0,sum=0;
    for(let x=0;x<w;x++)if(data[4*(w*y+x)+3]>84){count++;sum+=x}
    if(count<3)continue;
    top=Math.min(top,y);bottom=y+1;
    if(y>h*.28 && y<h*.55){total+=sum;pixels+=count}
  }
  if(bottom<=top){top=0;bottom=h}
  const pose={img,sx,sy:sy+top*sh/h,sw,sh:(bottom-top)*sh/h,flip,
    pivot:pixels?total/pixels/w:.5};
  cache.set(key,pose);
  return pose;
}
function rideFigure(g,frame,x,feet,h,shadow=0,reverse=false,lean=0){
  const {img,sx,sy,sw,sh,flip,pivot}=ridePose(frame);
  const w=sw*h/sh;
  g.save();
  g.translate(x,feet);
  const radius=h*.22;
  const shade=g.createRadialGradient(0,0,0,0,0,radius);
  shade.addColorStop(0,"#0a0503d9");shade.addColorStop(1,"#0a050300");
  g.save();g.scale(1,.15);g.fillStyle=shade;g.fillRect(-radius,-radius,2*radius,2*radius);g.restore();
  g.rotate(lean);
  if(flip)g.scale(-1,1);
  if(shadow)g.filter="brightness("+(1-shadow*.93)+")";
  // Alternate the leading foot in two-pose sets. Never move a bag or
  // a baby into the other arm. Keep the turn below the coat.
  if(reverse){
    const cut=img===art.cast0?.64:.74;
    g.drawImage(img,sx,sy,sw,sh*cut,-w*pivot,-h,w,h*cut+.5);
    g.scale(-1,1);
    g.drawImage(img,sx,sy+sh*cut,sw,sh*(1-cut),-w*pivot,-h*(1-cut),w,h*(1-cut));
  }else g.drawImage(img,sx,sy,sw,sh,-w*pivot,-h,w,h);
  g.restore();
}
// A sprint frame cannot be held through a whole conversation. Change into
// a resting photograph only at the ends of the path, not between strides.
function restingGuest(c,p){
  if(p===youngNao)return [art.homecoming,198,6,194,490];
  if(p.traveller || p.role==null)return walkingGuest(c,p,0);
  if(c===0 || (c===shinkId && p.role>=5)){
    const id=c===0?p.role:p.role-1;
    const row=id>>2,y=[0,321,632,944,1254];
    return [art.still20,[180,478,781,1086][id%4]-99,y[row],198,y[row+1]-y[row]];
  }
  if(c===ropeId && p.role===6)return ropeSprite(6,0);
  if(c===shinkId && p.role===4)return restingGuest(0,{role:1});
  return walkingGuest(c,p,c===1 || c===2 || c===4 || c===5 || c===siteId && !p.crutch?1:0);
}

// Composite short transitions on transparent pixels so the corridor never
// shines through a visitor at mid-step.
let rideBlend;
function rideActor(g,c,p,path,x,h,shade,age,response=0,reach=0){
  const {phase,weight,feet}=path;
  const still=reduced || !weight;
  const motion=landingWeight(phase,false,still,p.crutch || p.age>=65);
  const breath=reduced?0:Math.sin(age*2.1)*.003;
  const nod=reduced?0:response*.036;
  const height=h*(1+breath+motion.rise*weight-nod);
  const center=x+motion.shift*h*weight;
  const beat=Math.floor(phase);
  const next=still?0:rideEase((phase-beat-.36)/.28);
  const walk=still?0:rideEase(weight*1.45);
  const blending=walk>0 && (walk<1 || next>0 && next<1) || reach>0 && reach<1;
  if(blending){
    if(!rideBlend){
      const canvas=document.createElement("canvas");
      canvas.width=576;canvas.height=416;
      rideBlend=canvas.getContext("2d");
    }
    rideBlend.clearRect(0,0,576,416);
    rideBlend.globalCompositeOperation="lighter";
  }
  const brush=blending?rideBlend:g;
  function pose(step,opacity){
    if(!opacity)return;
    let frame;
    if(step==="reach")frame=[art.homecoming,1151,5,213,495];
    else if(step==="rest")frame=restingGuest(c,p);
    else if(p===youngNao)frame=[art.homecoming,...(step%2?[677,6,204,493]:[198,6,194,490])];
    else frame=walkingGuest(c,p,step);
    const reverse=step===3 && !p.chair && !p.crutch && (p===youngNao || p.traveller ||
      c===ventId || c===ropeId && p.role!==6 || c===innId && p.role<4 || c===6 || c===7 ||
      c===metroId || c===0 || c===officeId) || step===2 && c===0 && p!==youngNao;
    brush.save();brush.globalAlpha*=opacity;
    rideFigure(brush,frame,blending?288:center,blending?384:feet,height,shade,reverse,motion.lean*weight+nod*.3);
    brush.restore();
  }
  pose("rest",(1-walk)*(1-reach));
  pose(beat%4,walk*(1-next));
  pose((beat+1)%4,walk*next);
  pose("reach",reach);
  if(blending)g.drawImage(rideBlend.canvas,center-288,feet-384);
}
function ridePrint(r,c,street=false){
  const key=c+(street?20:0);
  if(!r.prints.has(key)){
    const plate=document.createElement("canvas");
    plate.width=960;plate.height=640;
    const g=plate.getContext("2d");
    // Keep a clear lane from the vanishing point to the threshold.
    if(c===ropeId){
      const img=art.ropeStation;
      g.drawImage(img,0,0,1672,736,0,0,960,308);
      g.drawImage(img,0,736,1672,205,0,308,960,332);
      g.drawImage(art.ropeCab,211,42,538,291);
    }else if(street)streetPhoto(g,c);
    else if(c===ventId)g.drawImage(art.wards,...tileRect(art.wards,"wards",1),0,0,960,640);
    else if(c===shopId)g.drawImage(art.shopMall,158,0,938,624,0,0,960,640);
    else if(c===6)g.drawImage(art.city,...tileRect(art.city,"city",4),0,0,960,640);
    else if(c===7)g.drawImage(art.platforms,...tileRect(art.platforms,"platforms",7),0,0,960,640);
    else if(c===metroId)metroPhoto(g,4);
    else if(c===innId)innPhoto(g,0);
    else if(c===shrineId)shrineStill(g,art.shrineYard);
    else hallPhoto(g,c);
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
function rideFlowers(g,x,feet,h,offer,shade){
  // The bouquet travels with its bearer, then passes into the foreground.
  const size=h*(.25+.21*offer);
  g.save();
  g.translate(x+h*.135*(1-offer),feet-h*.355+offer*109);
  g.rotate(-.25+.35*offer);
  g.filter="brightness("+(1-shade*.93)+")";
  g.drawImage(art.visit20,666,970,206,287,-.36*size,-.77*size,.72*size,size);
  g.restore();
}
function rideLanding(r){
  const {g,v,visits,car,layout:f}=r,{stage,time,index,held}=v;
  const visit=visits[index],a=f.aspect,w=600*a;
  const far=["waiting","opening","intro","knocks"].includes(stage);
  const elapsed=far?0:stage==="approach"?time:Journey.length.approach;
  const sun=index/19;
  const open=stage==="opening"?Math.min(1,time/Journey.length.opening):stage==="closing"?1-time/Journey.length.closing:far || stage==="travel"?0:1;
  const grip=held?rideEase((1.9-held)/.38)*rideEase(held/.65):0;
  const gap=open*(1-.38*grip);
  const promise=!visit && stage==="listen" ? rideEase(time/1.1)*rideEase((6.5-time)/1.7) : 0;
  g.save();
  g.translate(300,0);g.scale(1/a,1);
  ridePlate(g,w,visit?ridePrint(r,visit.c):art.daybreak);
  g.fillStyle="rgba(22,14,22,"+(.22*(1-sun))+")";g.fillRect(-w/2,0,w,540);
  if(visit){
    const {c,partner,missing}=visit;
    function draw(p,side){
      const path=Journey.arrival(elapsed,p,side===1,rideHorizon[c]);
      const unit=340*path.depth;
      const h=unit*rideStature(c,p);
      const x=side*Math.min(w*.217,unit*.255);
      const delay=(side===1?.45:0)+(missing?3.6:7.2);
      const nod=stage==="listen"?rideEase((time-delay)/.75)*rideEase((delay+2.3-time)/1.1):0;
      const shade=missing && !p.safe?1-rideEase((path.distance-.27)*1.5):.08;
      rideActor(g,c,p,path,x,h,shade,v.age+side,nod);
      if(index===2 && side!==1){
        const offer=stage==="listen"?rideEase((time-2)/3):Number(["thanks","closing","travel"].includes(stage));
        rideFlowers(g,x,path.feet,h,offer,shade);
      }
    }
    if(partner)draw(partner,1);
    draw(rideGuest(visit),partner?-1:0);
  }else {
    const path=Journey.arrival(elapsed,youngNao,false,324);
    const reach=stage==="leave"?1:stage==="listen"?rideEase((time-1.2)/.42):0;
    const x=path.depth*Math.min(84,w*.27);
    rideActor(g,0,youngNao,path,x,Math.min(256,w*.66)*path.depth,0,v.age,0,reach);
  }
  rideLight(g,w,reduced?0:v.age,sun);
  g.restore();
  g.save();g.translate(-180,0);
  car.doors(g,gap,false,reduced,null,null,null,null,null,f);
  car.light(g,v.age,reduced,a,0);
  g.restore();
  // The same gesture returns at 00, this time without a button press.
  if((held && grip>0) || promise){
    const edge=-283*panelMotion(gap,-1,reduced)*a;
    const height=Math.min(380,w*.99);
    const hand=[art.homecoming,72,512,330,512];
    const pose=ridePose(hand);
    const offset=(pose.pivot*pose.sw-9)*height/pose.sh;
    g.save();g.translate(300,0);g.scale(1/a,1);
    if(grip){g.fillStyle="rgba(14,8,8,"+.48*grip+")";g.fillRect(-w/2,0,w,540)}
    g.globalAlpha=promise || grip*rideEase(gap/.25);
    rideFigure(g,hand,edge+offset,486,height);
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
    const depth=1+out*.68;
    const x=Math.min(84,w*.27)-out*(w*.57+80);
    rideFigure(g,[art.homecoming,1151,5,213,495],x,214+250*depth,256*depth);
    rideLight(g,w,t*move,1);
  }else if(t<55){
    // Two seconds for each street on the way back. Keep the actual
    // visitor beside their own address, even when a tape is incomplete.
    const beat=(t-17)/2,n=Math.floor(beat),dt=beat-n;
    const {c}=visits[n];
    ridePlate(g,w,ridePrint(r,c,true),0,1+dt*move*.04);
    g.fillStyle="#23140e54";g.fillRect(-w/2,0,w,540);
    const {partner}=visits[n];
    const side=n%2?1:-1;
    function portrait(p,direction){
      const path=Journey.arrival(Journey.length.approach,p,p===partner);
      const size=352*path.depth*(1+dt*move*.04);
      const x=direction*Math.min(w*.23,153)*size/352;
      path.feet=214+250*size/352;
      rideActor(g,c,p,path,x,size*rideStature(c,p),.04,v.age+direction);
    }
    if(partner)portrait(partner,-side);
    portrait(rideGuest(visits[n]),side);
    rideLight(g,w,t*move,.78);
    g.fillStyle="rgba(25,16,11,"+(reduced?0:.56*rideEase(1-Math.min(dt,1-dt)*6))+")";
    g.fillRect(-w/2,0,w,540);
  }else if(t<70){
    ridePlate(g,w,art.daybreak,1,1+move*.18*(1-rideEase((t-55)/15)));
  }else{
    ridePlate(g,w,art.daybreak,0);
    const wave=rideEase((t-72.44)/.52);
    if(r.coda){
      const adult=rideEase((t-71)/2.3);
      g.save();
      g.globalAlpha=1-adult;
      rideFigure(g,[art.homecoming,1151,5,213,495],0,466,279);
      g.globalAlpha=adult;
      rideFigure(g,[art.homecoming,1157,514,210,510],0,466,380);
      g.restore();
    }else{
      const x=Math.min(126,w*.24);
      g.save();
      g.globalAlpha=1-wave;
      rideFigure(g,[art.homecoming,671,537,181,487],x,462,340+wave*19);
      g.globalAlpha=wave;
      rideFigure(g,[art.homecoming,1157,514,210,510],x,462,340+wave*19);
      g.restore();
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

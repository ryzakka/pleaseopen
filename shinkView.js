// The steel leaf slides left into a pocket. Its glass stays registered to
// the aisle. Only a passenger who has crossed the sill passes over the jamb.
function shinkPhoto(g,tile){
  ventStill(g,tile,art.shinkansen,g.canvas.width,g.canvas.height);
}
function shinkSprite(role,pose) {
  if(role>=2 && role<5) {
    const [cast,row]=[[1,0],[2,0],[0,1]][role-2];
    return castFrame({cast,role:row},pose).slice(0,5);
  }
  const dead=role>=Shink.civilians;
  const row=dead?role-Shink.civilians:role;
  if(dead && row>=2 || !dead && row>=5) {
    const sheet=dead?art.shinkDead:art.shinkGuests;
    const size=sheet.width/4;
    // Align feet and centre of mass across poses, including the raised suitcase.
    const center=dead?[178,476,782,1095]:[159,468,779,1093];
    return [sheet,center[pose]-142,Math.round((row-(dead?2:5))*size),284,Math.floor(size)];
  }
  const size=art.shinkCast.width/4;
  const castRow=dead?row+2:row;
  return [art.shinkCast,pose*size+2,castRow*size+2,size-4,size-4];
}
function shinkFace(g,role,w,h,time){
  const sheet=art.shinkFaces, face=role-Shink.civilians;
  const col=face%3, row=Math.floor(face/3), side=sheet.width/3;
  const age=reduced?.36:time;
  const jump=smooth(age/.17)+.23*smooth((age-.52)/.07);
  const size=Math.max(w,h)*(1.02+.17*jump);
  g.save();
  g.fillStyle="#050407";g.fillRect(0,0,w,h);
  g.translate(w/2,h/2);
  g.rotate(reduced?0:.08*Math.sin(age*37)*Math.exp(-age*3));
  Fright.portrait(g,age,sheet,col*side+2,row*side+2,side-4,side-4,-size*.5,-size*.48,size,size);
  g.restore();
}
function shinkKeys(open){
  const key=el("key");
  for(const c of [key,el("openKey")]){
    const g=c.getContext("2d");
    g.save();g.scale(c.width/192,c.height/192);
    g.clearRect(0,0,192,192);
    g.beginPath();g.roundRect(0,0,192,192,21);g.clip();
    g.drawImage(art.shinkSteel,631,5,617,617,0,0,192,192);
    g.fillStyle="#0a0d11";g.fillRect(14,14,164,164);
    g.strokeStyle="#aca691";g.lineWidth=2;g.strokeRect(20,20,152,152);
    g.fillStyle=c===key?"#ffb363":"#a1f1d3";g.shadowColor=g.fillStyle;g.shadowBlur=11;
    if(c===key){
      g.fillRect(93,46,6,100);
      for(const sign of [-1,1]){
        g.save();g.translate(96,96);g.scale(sign,1);
        g.fill(new Path2D(open?"M62 0L12 -38V38Z":"M9 0L59 -38V38Z"));g.restore();
      }
    }else{
      g.fill(new Path2D("M68 150 L40 104 Q33 88 48 91 L66 107 V60 Q72 48 79 60 V93 H85 V45 Q92 32 99 45 V91 H105 V52 Q112 39 119 52 V95 H125 V69 Q132 55 139 69 V117 L126 150Z"));
    }
    g.restore();
  }
}
// Match the inside edges of the photographed vestibule to the sliding leaf.
// Crop only the outer edges on phones, keeping the opening in the same place.
function shinkWall(g,w,h,left,alert) {
  const wall=art.shinkCab;
  const side=Math.max(left+2,h*.32);
  g.drawImage(wall,0,0,537,wall.height,left-side,0,side,h);
  g.drawImage(wall,1128,0,544,wall.height,w-left,0,side,h);
  g.drawImage(wall,537,0,591,106,left,0,w-left*2,h*.084);
  if(alert>0){
    const x=w-left+side*.154,y=h*.24,r=h*.28;
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,"rgba(255,155,77,"+alert+")");
    glow.addColorStop(.24,"rgba(255,43,7,"+alert*.57+")");
    glow.addColorStop(1,"#ff300000");
    g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
  }
}
function renderShink(v){
  const g=busFrame.getContext("2d"), w=busFrame.width,h=busFrame.height;
  const a=Shink.actor(v), z=v.phase, age=v.elapsed;
  if(z==="caught" && !v.practice){
    shinkFace(g,a.role,w,h,age);
    g.fillStyle="rgba(10,0,0,"+Fright.fade(age,scareBeat)+")";g.fillRect(0,0,w,h);
    return;
  }
  const cross=z==="cross", fighting=z==="fight", strike=z==="strike";
  const slam=cross && v.slam;
  const shake=reduced?0:v.shake;
  const bump=shake*Math.sin(v.age*67);
  const width=Math.min(w*.955,h*.80), left=(w-width)*.5;
  const top=h*.084, tall=h*.902;
  const recoil=strike?smooth((age-.185)/.405):0;
  const gripPhase=Shink.contact(v)*(1-recoil);
  const lean=gripPhase ? Shink.pressure(v)-.026*bump : 0;
  const opening=smooth(v.open)*(1-lean*gripPhase);
  const slide=left-width*opening;
  const steel=art.shinkSteel;
  g.save();
  g.fillStyle="#060508";g.fillRect(0,0,w,h);
  g.translate(w/2+bump*6,h/2+4*shake*Math.sin(v.age*94));
  const zoom=1+.023*shake+(cross && !reduced?.17*smooth(age/.8):0);
  g.scale(zoom,zoom);g.translate(-w/2,-h/2);
  const danger=fighting || strike || slam || a.panic && v.progress>.44;
  const alert=danger?(reduced?.32:.54+.31*Math.sin(v.age*9)):0;
  shinkWall(g,w,h,left,alert);
  g.fillStyle=danger?"#13050347":"#07111a5c";g.fillRect(0,0,w,h);
  g.shadowColor="#000";g.shadowBlur=19;
  g.fillStyle="#080707";g.fillRect(left-10,top-9,width+20,tall+21);g.shadowBlur=0;
  g.save();g.beginPath();g.roundRect(left,top,width,tall,8);g.clip();
  g.save();g.translate(left,top);ventStill(g,v.car.hall,art.shinkansen,width,tall);g.restore();
  const progress=v.progress;
  const exit=a.kind==="H" && progress>.79 && z==="walk";
  let fingers;
  function person(actor,p,active) {
    const human=actor.kind==="H";
    const hit=active?recoil:0;
    const grip=active?gripPhase:0;
    const rush=human && actor.panic?smooth((p-.41)/.17):0;
    const type=actor.role-Shink.civilians;
    const stride=p*(human?5:8)+rush*.96;
    const sway=reduced?0:Math.sin(stride*Math.PI);
    let pose=Math.floor(stride)%2;
    if(human){
      if(actor.role>=2){
        const beat=Math.floor(stride*2)%4;
        pose=actor.role<5?beat:[0,1,2,1][beat];
      }
      if(actor.panic && p>.45 && p<.59){
        if(actor.role>=5)pose=3;
        else if(actor.role<2)pose=2;
      }
    }else if(hit>.04)pose=3;
    else if(p>.55 || grip>.32 || actor.surge && p>.42 || slam)pose=2;
    const out=human?smooth((p-.79)/.21):0;
    const d=.18+.22*p+.67*p*p+.52*out;
    const pound=!reduced && active && v.dent && !strike?Math.max(0,1-(v.age-v.dent)/.16):0;
    const reach=Math.max(0,.91+.28*p-d)*grip;
    const depth=tall*(d+reach+.055*pound*grip)*(1-.43*hit);
    const size=depth*(human?chapters[shinkId].height[actor.role]:1);
    const foot=top+tall*.39+depth*.78+tall*.51*hit;
    const turn=human?rush*.07:Math.sin(p*Math.PI)*[.07,.12,.04,.10,.045,.085][type];
    // Pull the shoulder into the remaining aperture, leaving the face
    // visible above the fingers curled around the rubber edge.
    const lane=actor.lane*(.048+turn+.98*out**2);
    const reachX=lean-.5+.19;
    const x=w*.5+width*(lane+(reachX-lane)*grip+actor.lane*.45*hit)+sway*size*.013;
    const y=foot-size*.5+Math.abs(sway)*size*.01;
    g.save();g.translate(x,foot);g.scale(1,.15);
    const shade=g.createRadialGradient(0,0,0,0,0,size*.24);
    shade.addColorStop(0,"#000c");shade.addColorStop(1,"#0000");
    g.fillStyle=shade;g.fillRect(-size*.25,-size*.25,size*.5,size*.5);g.restore();
    const tilt=human?rush*.06:bump*.048+turn*Math.sin(stride*1.12);
    const angle=sway*.024+actor.lane*(out*.2+hit*.83+tilt);
    const frame=shinkSprite(actor.role,pose);
    ventFigure(g,frame,x,y,size,angle,1-hit);
    if(grip && pose===2){
      // Local coordinates of the reaching hand in each full-body illustration.
      // Bring only those same fingers in front of the seal, with the body's
      // exact transform so the wrist stays attached through shake and recoil.
      const [dx,dy]=[[-.226,-.284],[-.258,-.32],[-.183,-.123],
        [-.196,-.106],[-.213,-.073],[-.207,-.096]][type];
      fingers=()=>{
        g.save();g.translate(x,y);g.rotate(angle);
        g.beginPath();g.ellipse(dx*size,dy*size,.098*size,.086*size,0,0,Math.PI*2);g.clip();
        ventFigure(g,frame,0,0,size,0,smooth((grip-.72)/.28));
        g.restore();
      };
    }
  }
  const next=v.car.actors[v.pos+1];
  if(next && !cross && z!=="closing"){
    const start=next.chase?.4:.56;
    if(progress>start || strike){
      const follow=smooth((progress-start)/(1-start));
      person(next,(next.chase?.36:.14)*Math.max(follow,recoil),false);
    }
  }
  if(slam)person(a,progress+(1-progress)*smooth(age/.16),true);
  else if(!exit && !cross)person(a,progress,true);
  const flicker=reduced?0:Math.sin(v.age*32)>.7 && Math.sin(v.age*2.7)>.65?.19:0;
  g.fillStyle="rgba(4,9,17,"+(.12+flicker)+")";g.fillRect(left,top,width,tall);
  if(alert){
    const wash=g.createLinearGradient(left,0,left+width,0);
    wash.addColorStop(0,"#be310000");
    wash.addColorStop(1,"rgba(219,45,13,"+alert*.33+")");
    g.fillStyle=wash;g.fillRect(left,top,width,tall);
  }
  if(opening<1) {
    const glass=[slide+width*.155,top+tall*.104,width*.69,tall*.48,18];
    g.save();g.beginPath();g.rect(slide,top,width,tall);g.roundRect(...glass);g.clip("evenodd");
    g.drawImage(steel,632,6,616,614,slide,top,width,tall);
    g.fillStyle="#050b13a1";g.fillRect(slide,top,width,tall);g.restore();
    g.beginPath();g.roundRect(...glass);g.lineWidth=9;g.strokeStyle="#101114";g.stroke();
    g.lineWidth=2;g.strokeStyle="#767870";g.stroke();g.fillStyle="#58716d36";g.fill();
    g.fillStyle="#07090c";g.fillRect(slide+width-7,top,7,tall);
    g.fillStyle="#baa571";g.fillRect(slide+width-9,top,2,tall);
    fingers?.();
    g.font="bold "+Math.round(width*.081)+"px Mincho,serif";g.textAlign="center";g.fillStyle="#dbd6bf";
    g.fillText("自 動 扉",slide+width*.5,top+tall*.7);
  }
  g.restore();
  if(exit)person(a,progress,true);
  if(strike && age<.53) {
    const u=Math.min(1,age/.185), fall=(age-.185)/.345;
    const size=width*(.4-.23*u);
    const target=.5+a.lane*.09+gripPhase*(lean-.31-a.lane*.09);
    const x=.9+(target-.9)*u-recoil*.26;
    const y=.96-.51*u-.18*Math.sin(u*Math.PI)+.68*Math.max(0,fall)**2;
    ventFigure(g,a.heavy?[steel,796,638,295,600]:[steel,35,689,564,524],
      left+width*x,h*y,size,u*4.6+recoil*3);
  }
  if(!reduced && (v.flash || gripPhase)){
    g.fillStyle="rgba(157,17,0,"+(.28*v.flash+gripPhase*(.07+.04*bump))+")";g.fillRect(0,0,w,h);
  }
  const shadow=g.createRadialGradient(w/2,h*.47,width*.22,w/2,h*.47,Math.max(w*.65,h*.62));
  shadow.addColorStop(0,"#0000");shadow.addColorStop(1,"#050307eb");
  g.fillStyle=shadow;g.fillRect(0,0,w,h);
  g.restore();
  if(cross){
    g.save();g.globalAlpha=smooth((age-(slam?.47:.22))/.51);
    if(v.car.floor===1)shinkPhoto(g,3);
    else {
      const move=reduced?0:smooth((age-.22)/1.23);
      g.translate(w*.5,h*.5);g.scale(1+move*.72,1+move*.72);g.translate(-w*.5,-h*.5);
      shinkPhoto(g,v.car.hall);
      g.fillStyle="rgba(0,2,5,"+smooth((age-.87)/.56)+")";g.fillRect(0,0,w,h);
    }
    g.restore();
  }
}

let trainVisit;
function shinkLabel(v){
  return words.shink.car+" "+digits(v.car.floor)+" · "+v.safe+"/"+v.car.people;
}
function shinkControls(v){
  const w=words.shink, z=v.phase, hand=el("railOpen");
  const sealed=z==="sealed", fight=z==="fight", live=fight && !v.lastChance;
  const active=live?Shink.current(v):null;
  const last=fight && (v.lastChance || v.final && !v.force && !v.stage && !v.hit);
  const close=sealed?w.open:w.close;
  if(closeButton.getAttribute("aria-label")!==close){
    closeButton.setAttribute("aria-label",close);shinkKeys(sealed);
  }
  closeButton.disabled=!(sealed || z==="walk" || fight || z==="strike" && v.final);
  hand.disabled=!live;
  cab.classList.toggle("gripping",active?.key==="throw" && !last);
  cab.classList.toggle("pulling",active?.key==="throw" && v.source!=null);
  cab.classList.toggle("ventDanger",last || active?.key==="door");
  if(!v.practice){
    const label=shinkLabel(v);
    if(el("ventNumber").textContent!==label)el("ventNumber").textContent=label;
    if(el("aboard").textContent!==digits(passengers.length))el("aboard").textContent=digits(passengers.length);
  }
  if(live && !last){
    const action=active.wait?"stop":active.hold?v.source==null?"hold":"keep":"tap";
    showCue({icon:active.wait?"stop":active.key==="throw"?"hand":"close",action,
      count:active.n?active.n-v.hit:null,step:v.stage+1,total:v.steps.length,
      fill:active.n?v.hit/active.n:v.held/(active.wait||active.hold),
      life:v.limit/v.budget,segments:active.n||1});
  }else el("cadence").hidden=true;
  const hint=sealed?w.open:last || z==="strike" && v.final?w.close:z==="walk"?w.wait:
    z==="cross" && v.car.floor===1?w.exit:"";
  if(el("hint").textContent!==hint)el("hint").textContent=hint;
}
function shinkSound(name,a){
  if(name==="saved"){
    passengers.push(a);
    fx.board(a.lane,false,true);
  }else if(name==="lost"){
    killer=a;
    beginBreach();
    fx.alarm(null,[1,0,1,0,2,0][a.role-Shink.civilians]);
  }else if(name==="step")fx.step(1.7-trainVisit.progress,a.lane*.53,trainVisit.phase==="fight");
  else fx.express(name,a);
}
function pressShink(left,id){
  const ok=Shink.press(trainVisit,left?"throw":"door",id,shinkSound);
  shinkControls(trainVisit);
  return ok;
}
function enterShink(){
  stop=stops[index];
  trainVisit=Shink.enter(stop);
  shinkControls(trainVisit);
}
function startShink(){
  stops=Shink.route();
  Album.cast(shinkId,stops);
  index=missed=t=0;
  passengers=[];missedFloors=[];
  state="visit";killer=null;shut=Infinity;
  cab.classList.remove("breach");
  closeButton.classList.remove("pushed","stageWait");
  el("capacity").textContent="/"+Shink.goal;
  el("pauseBus").hidden=false;
  el("pauseBus").setAttribute("aria-label",words.bus.pause);
  fx.building(shinkId);
  enterShink();
}
function updateShink(dt){
  t+=dt;
  const v=trainVisit;
  const result=Shink.tick(v,dt,shinkSound);
  if(result==="lost")return finishShink(true);
  if(result==="next"){
    const people=stop.actors.slice(v.pos).filter(a=>a.kind==="H");
    missed+=people.length;
    if(people.length)missedFloors.push({floor:stop.floor,people});
    if(++index===stops.length)return finishShink(false);
    enterShink();
    return;
  }
  if(v.phase==="caught" && scareBeat && v.elapsed-dt<scareBeat.second && v.elapsed>=scareBeat.second)
    fx.aftershock("door",scareBeat.late);
  shinkControls(v);
}
function finishShink(lost){
  fx.stopEffects();state="result";
  const w=words.shink;
  prepareResult(lost,lost?shinkLabel(trainVisit):w.exit);
  el("outcome").textContent=lost?w.lost:missed?w.exit:words.saved;
  el("summary").textContent=words.score(passengers.length,missed);
  el("clue").hidden=false;
  el("clue").textContent=chapters[shinkId][lost?"warning":missed?"waiting":"outside"];
  el("next").hidden=lost;
  el("retry").textContent=lost?words.retry:words.replay;
  el("retry").classList.toggle("primary",lost);
  el("epilogue").hidden=true;
  if(lost)return showResult();
  logbook.complete(shinkId,passengers.length);
  el("epilogue").hidden=!storyEnding(logbook.latest,words);
  menuLabel();
  playMemory(null,recordChapter(shinkId,passengers,missedFloors.flatMap(s=>s.people)));
}

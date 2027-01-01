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
  if(role>=9 && role<Shink.civilians){
    const sheet=role<13?art.shinkRiders:art.shinkVisitors;
    const cell=sheet.width/4;
    return [sheet,pose*cell+4,((role-9)%4)*cell+3,cell-8,cell-6];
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
// Chest centre, crown and sole of each photographed pose. The transparent
// gutters are irregular, especially in the fourth (restrained) column.
const shinkMarks=[
  [[153,849,1114],[424,850,1115],[695,851,1116],[980,850,1116]],
  [[148,1123,1393],[422,1127,1393],[684,1126,1393],[970,1131,1393]],
  [[148,17,282],[422,16,283],[699,17,285],[967,27,284]],
  [[151,295,566],[424,297,569],[690,297,569],[968,295,570]],
  [[149,574,839],[419,577,840],[689,579,839],[966,580,840]],
  [[163,10,310],[470,9,302],[778,11,310],[1080,10,310]],
  [[166,320,625],[474,320,618],[783,321,625],[1101,318,625]],
  [[162,634,937],[472,632,930],[779,635,937],[1070,635,937]],
  [[162,947,1251],[470,943,1244],[780,946,1252],[1116,946,1252]],
  [[160,4,310],[471,4,310],[775,7,310],[1094,4,310]],
  [[156,320,625],[472,318,624],[777,321,624],[1098,317,624]],
  [[157,629,938],[472,628,938],[778,629,938],[1107,631,938]],
  [[156,942,1252],[468,943,1250],[778,944,1252],[1111,943,1252]],
  [[164,4,311],[476,4,309],[786,4,311],[1091,4,313]],
  [[163,315,627],[473,315,627],[789,316,627],[1116,314,627]],
  [[153,630,940],[473,630,937],[784,632,940],[1090,631,939]],
  [[162,945,1254],[474,944,1249],[787,945,1254],[1118,943,1254]]
];
const shinkPoses=new Map();
function shinkRunner(role,beat){
  const key=role*5+beat;
  if(shinkPoses.has(key))return shinkPoses.get(key);
  const col=[0,1,2,1,3][beat];
  const [cx,top,sole]=shinkMarks[role][col];
  const img=role<5?art.shinkEscape:role<9?art.shinkGuests:role<13?art.shinkRiders:art.shinkVisitors;
  const radius=role<5?124:145;
  const h=sole-top;
  const canvas=document.createElement("canvas");
  canvas.width=radius*2;canvas.height=h;
  const g=canvas.getContext("2d");
  const opposite=beat===2 || beat===3;
  // A few of the running sets lead with the same shoe twice. Keep the
  // luggage, straps and hands on their original side on the return step.
  const legWidth={2:.115,5:.14,8:.14,10:.16,12:.135,13:.125,15:.14,16:.14}[role];
  if(opposite && role>=4 && !legWidth){
    g.translate(canvas.width,0);g.scale(-1,1);
  }
  g.drawImage(img,cx-radius,top,radius*2,h,0,0,radius*2,h);
  if(opposite && legWidth){
    // Only replace the centre of the stride. Widen below the bags, where
    // the shoes clear the hem. The soft transition runs through the hips.
    const seam=h*.535,half=h*legWidth;
    g.beginPath();
    g.moveTo(radius-half,seam-12);g.lineTo(radius+half,seam-12);
    g.lineTo(radius+half,h*.80);g.lineTo(radius+h*.22,h);
    g.lineTo(radius-h*.22,h);g.lineTo(radius-half,h*.80);
    g.closePath();g.clip();
    const fade=g.createLinearGradient(0,seam-12,0,seam+12);
    fade.addColorStop(0,"#000");fade.addColorStop(1,"transparent");
    g.globalCompositeOperation="destination-in";g.fillStyle=fade;g.fillRect(0,0,canvas.width,h);
    g.globalCompositeOperation="destination-over";
    g.translate(canvas.width,0);g.scale(-1,1);
    g.drawImage(img,cx-radius,top,radius*2,h,0,0,radius*2,h);
  }
  shinkPoses.set(key,canvas);
  return canvas;
}
// Blend the drawings on a transparent layer before lighting the passenger.
// Otherwise the aisle flashes through the body halfway between steps.
let shinkBlend;
function shinkPassenger(g,v,a,p,active,width,tall,top,w){
  const m=Shink.passengerMotion(v,a,p,active,reduced);
  const depth=tall*m.depth;
  const h=depth*chapters[shinkId].height[a.role]*(1-m.crouch);
  const foot=top+tall*.39+depth*.78;
  const x=w*.5+width*m.shift+m.sway*h+m.pass*(w*.5+h*.53);
  const y=foot-h*m.lift+m.drop*tall*.35;
  if(!shinkBlend){
    const layer=document.createElement("canvas");
    layer.width=layer.height=336;
    shinkBlend=layer.getContext("2d");
  }
  const b=shinkBlend;
  b.clearRect(0,0,336,336);
  b.globalCompositeOperation="lighter";
  function layer(beat,weight,flip=false){
    if(!weight)return;
    const img=shinkRunner(a.role,beat),wide=320*img.width/img.height;
    b.save();b.translate(168,8);if(flip)b.scale(-1,1);
    b.globalAlpha=weight;b.drawImage(img,-wide/2,0,wide,320);b.restore();
  }
  layer(m.beat,(1-m.mix)*(1-m.grip));
  layer((m.beat+1)%4,m.mix*(1-m.grip));
  layer(4,m.grip,[5,7,15].includes(a.role)?a.lane>0:a.lane<0);
  g.save();g.translate(x,foot);g.scale(1,.13);
  const r=h*.24,shade=g.createRadialGradient(0,0,0,0,0,r);
  shade.addColorStop(0,"#030303cc");shade.addColorStop(1,"#03030300");
  g.fillStyle=shade;g.fillRect(-r,-r,2*r,2*r);g.restore();
  // Lean around the hips. Draw outside the door clip only past the sill.
  g.save();g.translate(x,y-h*.56);g.rotate(m.lean);
  g.scale(h/320,h/320);
  g.drawImage(b.canvas,-168,-.44*320-8);
  g.restore();
}
function shinkAttackFrame(type,row){
  const sheet=art.shinkAmbush;
  const [y,h]=[[10,260],[270,258],[530,293],[829,194]][row];
  return [sheet,type*256+5,y,251,h];
}
// Trace the top and aisle edge of the nearest seat in the source photograph.
// Use the same cover crop as ventStill at every aspect ratio.
function shinkSeat(g,hall,left,top,width,tall,side){
  const scale=Math.max(width/(art.shinkansen.width/2-5),tall/(art.shinkansen.height/2-5));
  const unit=scale*art.shinkansen.width/900;
  g.save();g.translate(left+width/2,top+tall/2);g.scale(-side*unit,unit);
  g.beginPath();g.moveTo(-225,-3);g.lineTo(-96,-3);g.quadraticCurveTo(-87,-3,-87,6);
  g.lineTo(-87,85);g.lineTo(-80,86);g.lineTo(-80,225);g.lineTo(-225,225);
  g.closePath();g.clip();
  g.scale(-side/unit,1/unit);g.translate(-width/2,-tall/2);
  ventStill(g,hall,art.shinkansen,width,tall);
  g.restore();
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
  const danger=v.odd || fighting || z==="overrun" || strike || slam || a.panic && v.progress>.44;
  const alert=danger?(reduced?.32:.54+.31*Math.sin(v.age*9)):0;
  shinkWall(g,w,h,left,alert);
  g.fillStyle=danger?"#13050347":"#07111a5c";g.fillRect(0,0,w,h);
  g.shadowColor="#000";g.shadowBlur=19;
  g.fillStyle="#080707";g.fillRect(left-10,top-9,width+20,tall+21);g.shadowBlur=0;
  g.save();g.beginPath();g.roundRect(left,top,width,tall,8);g.clip();
  g.save();g.translate(left,top);
  if(v.odd)zeroAisle(g,v,width,tall);
  else ventStill(g,v.car.hall,art.shinkansen,width,tall);
  g.restore();
  const progress=v.progress;
  const exit=a.kind==="H" && progress>.79 && z==="walk";
  let fingers;
  function person(actor,p,active) {
    if(actor.kind==="H")return shinkPassenger(g,v,actor,p,active,width,tall,top,w);
    const hit=active?recoil:0;
    const grip=active?gripPhase:0;
    const type=actor.role-Shink.civilians;
    const holding=active && v.victim && z!=="overrun";
    const leap=active && actor.attack==="leap" && !v.landed;
    const seat=active && actor.attack==="seat" && v.rise<1;
    const stride=active?v.contacts||0:p*8;
    const sway=reduced?0:Math.sin(stride*Math.PI);
    let pose=Math.floor(stride)%2;
    if(hit>.04)pose=3;
    else if(p>.55 || grip>.32 || actor.surge && p>.42 || slam)pose=2;
    const d=.18+.22*p+.67*p*p;
    const pound=!reduced && active && v.dent && !strike?Math.max(0,1-(v.age-v.dent)/.16):0;
    const reach=Math.max(0,.91+.28*p-d)*grip;
    const depth=tall*(d+reach+.055*pound*grip)*(1-.43*hit);
    const airborne=leap && v.air>.06 && hit<.04;
    const low=hit<.04 && (leap && !airborne || seat && v.rise<.52);
    const sinking=holding && hit>.34;
    const size=depth*(sinking?.57:low?.59:airborne?.81:1);
    const foot=top+tall*.39+depth*.78+tall*.51*hit;
    const turn=Math.sin(p*Math.PI)*[.07,.12,.04,.10,.045,.085][type];
    // Pull the shoulder into the remaining aperture, leaving the face
    // visible above the fingers curled around the rubber edge.
    const lane=actor.lane*(.048+turn);
    const reachX=lean-.5+.19;
    const struggle=reduced?0:Math.sin(v.age*16);
    const shift=holding ? actor.lane*(.126+.014*struggle+.23*hit) :
      seat ? actor.lane*(.42-(.42-Math.abs(lane))*smooth(v.rise)) :
      lane+(reachX-lane)*grip+actor.lane*.45*hit;
    const x=w*.5+width*shift+sway*size*.013;
    const lift=leap && !reduced?.19*Math.sin(Math.PI*v.air):0;
    const y=foot-size*.5+Math.abs(sway)*size*.01+tall*((seat?.25*(1-smooth(v.rise)):0)-lift);
    g.save();g.translate(x,foot);g.scale(1,.15);
    const shade=g.createRadialGradient(0,0,0,0,0,size*.24);
    shade.addColorStop(0,"#000c");shade.addColorStop(1,"#0000");
    g.fillStyle=shade;g.fillRect(-size*.25,-size*.25,size*.5,size*.5);g.restore();
    const tilt=bump*.048+turn*Math.sin(stride*1.12);
    const angle=sway*.024+actor.lane*(hit*.83+tilt);
    const row=sinking?3:holding && hit<.06?2:low?0:airborne?1:-1;
    const frame=row<0?shinkSprite(actor.role,pose):shinkAttackFrame(type,row);
    const mirror=holding && actor.lane<0;
    function figure(){
      g.save();g.translate(x,y);g.rotate(angle);if(mirror)g.scale(-1,1);
      ventFigure(g,frame,0,0,size,0,1-hit);g.restore();
    }
    figure();
    if(seat)shinkSeat(g,v.car.hall,left,top,width,tall,actor.lane);
    if(row===2){
      // Redraw the extended forearm over the victim's shoulder.
      fingers=()=>{
        g.save();g.translate(x,y);g.rotate(angle);if(mirror)g.scale(-1,1);
        g.beginPath();g.ellipse(-size*.232,-size*.19,size*.199,size*.137,-.17,0,Math.PI*2);
        g.clip();ventFigure(g,frame,0,0,size);g.restore();
      };
    }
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
  const next=v.car.actors[v.pos+(v.freed?2:1)];
  if(next && !v.victim && next.attack!=="seat" && !cross && z!=="closing" &&
     (a.attack!=="seat" || v.rise===1 || strike)){
    const snatch=next.attack==="snatch";
    const start=snatch?.25:next.chase?.4:.56;
    if(progress>start || strike){
      const end=snatch?Shink.caughtAt:1;
      const follow=smooth((progress-start)/(end-start));
      const target=Shink.firstPosition(next,1);
      person(next,Math.min(progress,target*Math.max(follow,recoil)),false);
    }
  }
  if(!v.odd && slam)person(a,progress+(1-progress)*smooth(age/.16),true);
  else if(!v.odd && !exit && !cross)person(a,progress,true);
  if(v.victim && !cross){
    person(v.victim,Shink.caughtAt,false);
    fingers?.();fingers=null;
  }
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
    if(v.odd && cross && age>=.16){
      g.save();g.beginPath();g.roundRect(...glass);g.clip();
      zeroProp(g,8,slide+width*.51,top+tall*.35,width*.77,0,.9);
      g.restore();
    }
    g.fillStyle="#07090c";g.fillRect(slide+width-7,top,7,tall);
    g.fillStyle="#baa571";g.fillRect(slide+width-9,top,2,tall);
    fingers?.();
    g.font="bold "+Math.round(width*.081)+"px Mincho,serif";g.textAlign="center";g.fillStyle="#dbd6bf";
    g.fillText("自 動 扉",slide+width*.5,top+tall*.7);
  }
  g.restore();
  if(exit)person(a,progress,true);
  const flight=v.odd?v.age-v.throwAt:strike?age:Infinity;
  if(flight<.53) {
    const u=Math.min(1,flight/.185), fall=(flight-.185)/.345;
    const size=width*(.4-.23*u);
    const aim=v.odd?zeroMotion(v,reduced):null;
    const target=aim?aim.x:.5+a.lane*(v.victim ? .14 : .09)+gripPhase*(lean-.31-a.lane*.09);
    const origin=v.victim && a.lane<0 ? .1 : .9;
    const x=origin+(target-origin)*u-recoil*.26;
    const y=.96+((aim?(top+tall*aim.targetY)/h:.45)-.96)*u-.18*Math.sin(u*Math.PI)+.68*Math.max(0,fall)**2;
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
    if(v.odd){
      g.fillStyle="#030205";g.fillRect(0,0,w,h);
    }else if(v.car.floor===1)shinkPhoto(g,3);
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
  if(v.odd)return words.shink.car+" 00";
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
  }
  if(live && !last){
    const action=active.wait?"stop":active.hold?v.source==null?"hold":"keep":"tap";
    showCue({icon:active.wait?"stop":active.key==="throw"?"hand":"close",action,
      count:active.n?active.n-v.hit:null,step:v.stage+1,total:v.steps.length,
      fill:active.n?v.hit/active.n:v.held/(active.wait||active.hold),
      life:v.limit/v.budget,segments:active.n||1});
  }else el("cadence").hidden=true;
  const hint=z==="rift"?w.odd[v.car.hall]:sealed?w.open:last || z==="strike" && v.final?w.close:z==="walk"?w.wait:
    z==="cross" && v.car.floor===1?w.exit:"";
  if(el("hint").textContent!==hint)el("hint").textContent=hint;
}
function shinkSound(name,a){
  if(name==="saved"){
    passengers.push(a);
    showCount(passengers.length);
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
  fx.building(shinkId);
  enterShink();
}
function updateShink(dt){
  t+=dt;
  const v=trainVisit;
  const result=Shink.tick(v,dt,shinkSound);
  if(result==="lost")return finishShink(true);
  if(result==="next"){
    if(!v.odd){
      const people=Shink.leftBehind(v);
      missed+=people.length;
      if(people.length)missedFloors.push({floor:stop.floor,people});
      if(stop.detour){
        trainVisit=Shink.oddCar(stop.detour,false,reduced);
        shinkControls(trainVisit);
        return;
      }
    }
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
  el("epilogue").hidden=!logbook.ending(words);
  menuLabel();
  playMemory(null,recordChapter(shinkId,passengers,missedFloors.flatMap(s=>s.people)));
}

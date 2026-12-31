// Opaque bounds of the original winter poses. All motion is anchored at the soles.
const ropeCells=[
[[159,40,116,283],[506,10,133,317],[897,12,138,317],[1233,16,180,312]],
[[140,376,149,291],[507,344,129,330],[892,348,140,321],[1241,345,173,329]],
[[148,726,131,278],[513,693,130,318],[854,772,199,234],[1223,691,247,328]],
[[148,38,136,215],[527,4,100,249],[880,4,147,248],[1251,3,158,250]],
[[149,297,137,211],[523,257,110,252],[876,262,144,246],[1249,260,170,249]],
[[151,552,142,212],[523,513,107,251],[872,515,152,249],[1239,514,182,251]],
[[149,810,142,211],[524,770,106,252],[870,781,151,240],[1226,773,233,251]],
[[134,7,136,332],[516,7,169,334],[896,8,164,332],[1280,8,189,333]],
[[103,364,196,302],[433,341,284,332],[828,366,282,311],[1217,341,290,331]],
[[116,692,175,328],[491,688,168,332],[883,688,167,332],[1272,688,162,332]],
];
function ropeSprite(role,pose,ghost=false){
  const row=ghost?(role?6:2):[0,1,3,4,5,7,8,9][role];
  return [row<3?art.ropeGuests:row<7?art.ropeFamily:art.ropeWinter,...ropeCells[row][pose]];
}
function ropeDial(g,x,y,r,key){
  const img=art.ropeDial,d=img.width/2;
  g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.clip();
  g.drawImage(img,key?d:0,0,d,img.height,-r,-r,r*2,r*2);
  g.restore();
}
function ropeKey(open,recall=false,fill=0){
  const g=el("key").getContext("2d");
  g.clearRect(0,0,192,192);
  ropeDial(g,96,96,96,true);
  g.save();g.translate(96,96);
  g.fillStyle=g.shadowColor=recall?"#ffe4a5":open?"#bcffd1":"#ffdb94";g.shadowBlur=10;
  if(recall){
    g.lineWidth=8;g.strokeStyle=g.fillStyle;g.beginPath();
    g.arc(0,0,29,-2.28,2.16);g.stroke();
    g.beginPath();g.moveTo(-36,-6);g.lineTo(-30,-43);g.lineTo(-2,-11);g.fill();
  }else for(const side of [-1,1]){
    const a=side*(open?6:40),b=side*(open?41:7);
    g.beginPath();g.moveTo(a,-26);g.lineTo(b,0);g.lineTo(a,26);g.fill();
  }
  if(!recall)g.fillRect(-2,-30,4,60);
  g.strokeStyle="#ffeeb6";g.lineWidth=9;
  g.beginPath();g.arc(0,0,80,-Math.PI/2,Math.PI*(fill*2-.5));g.stroke();g.restore();
}
function ropeClock(g,x,y,r,hour){
  g.save();g.translate(x,y);
  g.fillStyle="#110e0d";g.shadowColor="#000";g.shadowBlur=7;
  g.beginPath();g.arc(0,0,r+.5,0,7);g.fill();g.shadowBlur=0;
  ropeDial(g,0,0,r,false);
  for(const [speed,length,width] of [[1/12,.49,.085],[1,.69,.05]]){
    g.save();g.rotate(hour*speed*Math.PI*2);g.fillStyle="#251810";
    g.fillRect(-width*r*.5,-r*length,r*width,r*(length+.09));g.restore();
  }
  g.restore();
}
function ropeFace(g,role,t){
  const w=g.canvas.width,h=g.canvas.height,img=art.ropeFaces,d=img.width/2;
  const k=reduced?1:1+.16*smooth(t*7)+.025*Math.sin(33*t);
  const size=Math.max(w,h)*k;
  g.save();g.translate(w/2,h/2);
  if(!reduced)g.rotate(.06*Math.sin(21*t)*Math.exp(-2*t));
  g.drawImage(img,(t>.17?d:0)+1,role*d+1,d-2,d-2,-size/2,-size*.46,size,size);
  g.restore();
}
// Cache soft silhouettes at a common resolution. No color or face is
// projected through a closed pane, including on browsers without filters.
const ropeShadows=new Map();
function ropeFigure(g,role,pose,ghost,x,y,h,shadow,flip=false){
  const [img,sx,sy,sw,sh]=ropeSprite(role,pose,ghost);
  const w=h*sw/sh;
  g.save();g.translate(x,y);if(flip)g.scale(-1,1);
  if(shadow){
    const id=role*10+pose+Number(ghost)*100;
    if(!ropeShadows.has(id)){
      const mask=document.createElement("canvas");
      mask.width=Math.ceil(100*sw/sh)+8;mask.height=108;
      const c=mask.getContext("2d");
      c.drawImage(img,sx,sy,sw,sh,4,4,mask.width-8,100);
      c.globalCompositeOperation="source-in";c.fillStyle="#100e11";c.fillRect(0,0,mask.width,108);
      ropeShadows.set(id,mask);
    }
    g.drawImage(ropeShadows.get(id),-w*.5-h*.04,-1.04*h,w+h*.08,h*1.08);
  }else g.drawImage(img,sx,sy,sw,sh,-w/2,-h,w,h);
  g.restore();
}
function ropeOccupant(g,v,a,shadow){
  const ghost=a.kind==="G",step=v.walk-a.start,phase=v.age+a.phase;
  const release=v.mode==="escape";
  const victim=v.level.rescue && !ghost && a===v.level.actors.at(-2);
  const leaving=v.lastExit?.actor===a;
  const crossing=leaving?1:ghost?v.danger:victim && release?clamp(v.time/.62):clamp(step/(a.at-a.start));
  const stride=(step+(leaving?v.age-v.lastExit.at:0))*(a.move==="panic"?17:12),sway=Math.sin(phase*2);
  const moving=step>=0 || ghost && crossing>0;
  const mask=shadow && a.mask!=null;
  const role=mask?a.mask:a.role;
  const p=ghost?crossing:crossing**2;
  const lane=a.lane===0?-.22:a.lane;
  const glitch=smooth((Math.sin(phase*2.9)-.38)/.62);
  const lift=ghost && !moving?(a.move==="float"?49:14)*glitch:0;
  const base=lane*(v.level.actors.length>3?207:183);
  let x=426+base*(1-smooth(crossing/.6))+sway*3;
  let y=416-lift+195*p;
  const rise=a.seated && !ghost?smooth(step/.27):1;
  const sitting=a.seated && (!moving || rise<.45);
  const bent=ghost && a.move==="crawl" && !a.role && moving && p<.7;
  const height=(a.injured?142:bent?170:sitting && ghost?193:193+71*rise)*(1+.91*p);
  let pose=sitting?0:1,flip=false;
  if(moving && !ghost){
    x+=5*Math.sin(stride)+((lane<0?-1:1)*(role>=2&&role<=4?555:368))*p;
    y-=Math.abs(Math.sin(stride))*5;
    if(sitting)pose=0;
    else if(role>=2 && role<=4){
      pose=p>.065?2+Number(Math.sin(stride)>0):1;flip=lane<0;
    }else if(role===7)pose=2+Number(Math.sin(stride)>0);
    else pose=(a.move==="panic" && p>.36 || a.injured && p>.57)?3:1+Number(Math.sin(stride)>0);
  }else if(ghost && !mask){
    if(p>.64)pose=3;
    else if(bent || moving && role)pose=2;
    else if(!moving && a.move==="knock" && glitch>.78)pose=3;
    if(a.move==="roof" && moving)y-=155*Math.sin(Math.PI*p);
    if(a.move==="under" && moving)y+=68*(1-p);
  }
  if(leaving){
    const glide=v.age-v.lastExit.at;
    // Match the rightward escape pose of the paired rescue photograph.
    if(victim){x=539;pose=3;}
    x+=(!victim && lane<0?-1:1)*glide*955;y+=glide*161;
  }
  if(victim && release)pose=role<2?3:pose;
  if(ghost && release){
    x=426+22*(1-p);y+=23*(1-p);pose=p<.3?2:3;
  }
  if(!moving && !ghost && a.move==="cold")x+=Math.sin(v.age*26)*1.7;
  if(a.injured && !moving)pose=0;
  g.save();g.translate(x,y);
  const twist=ghost && !moving?glitch*(a.move==="twist"?.32:.17):0;
  g.rotate(twist+.016*sway-.09*Math.sin(rise*Math.PI));
  if(!shadow && moving){
    g.fillStyle="#02020980";g.beginPath();g.ellipse(0,0,height*.21,height*.027,0,0,7);g.fill();
  }
  if(!shadow)g.filter="brightness("+(.78+.22*p)+")";
  const zoom=ghost&&release?.62+.38*smooth(p/.45):1;
  ropeFigure(g,role,pose,ghost&&!mask,0,0,height*zoom*(1+.006*sway),shadow,flip);
  g.restore();
  if(shadow && !ghost){
    const fade=Math.max(0,Math.sin(phase*2.55));
    const mist=g.createRadialGradient(x,y-height*.82,1,x,y-height*.82,12+fade*22);
    mist.addColorStop(0,"rgba(231,219,199,"+.52*fade+")");mist.addColorStop(1,"#d6dad100");
    g.fillStyle=mist;g.fillRect(x-36,y-height,72,80);
  }
}
// The arm and fracture negatives are registered to each sliding pane.
function ropeKnock(g,v,side){
  if(v.open>0)return;
  const elapsed=v.age-(v.knock??-20),l=v.level;
  const crowd=l.odd==="crowd",broken=v.event==="break" || v.event==="return" || crowd && v.danger>.34;
  if(elapsed<.96 || crowd || v.mode==="recall"){
    const human=l.actors[0]?.kind==="H";
    const reach=v.mode==="recall" || crowd || !human;
    const knocks=elapsed<.32?elapsed%.16:elapsed-.51;
    const hit=smooth(1-Math.abs(knocks)/.13);
    if(crowd || side===(l.actors[0]?.lane>0?1:-1)){
      g.save();g.globalAlpha=crowd?.66:.46+.24*hit;
      g.filter="brightness(.24) blur(1px)";
      const size=126+hit*10;
      g.drawImage(art.ropeClash,reach?0:512,0,512,424,426+side*81-size*.5,296-size*.74,size,size*.84);
      g.restore();
    }
  }
  if(broken){
    g.save();g.globalAlpha=.95;g.filter="none";
    g.drawImage(art.ropeClash,1024,0,512,424,426+side*85-111,120,222,198);g.restore();
  }
}
function ropeClash(g,v){
  const fleeing=v.mode==="escape";
  const pose=fleeing?2:v.time<.36?0:1;
  const burst=fleeing?smooth(v.time/.61):0;
  const h=301+burst*172+v.danger*90;
  g.save();g.translate(429+burst*135,445+burst*138);
  if(!reduced)g.rotate(Math.sin(v.time*18)*.025);
  g.filter="brightness(.83)";
  g.drawImage(art.ropeClash,pose*512,430,512,594,-.43*h,-h,.86*h,h);
  g.restore();
}
function ropeDoors(g,v,actors){
  if(v.open>=1)return;
  const img=art.ropeDoors,d=img.width/2;
  g.save();g.beginPath();g.rect(260,98,333,338);g.clip();
  for(const side of [-1,1]){
    const x=426.5+(side<0?-166.5:0)+side*v.open*167;
    g.drawImage(img,side<0?0:d,0,d,img.height,x,98,167,338);
    g.save();g.beginPath();g.roundRect(x+(side<0?17:6),116,127,210,14);g.clip();
    g.fillStyle="#cdc5a63b";g.fillRect(x,110,167,225);
    g.globalAlpha=.83-v.level.heat*.085;
    g.filter="blur(1.35px)";
    for(const a of actors)ropeOccupant(g,v,a,true);
    ropeKnock(g,v,side);
    g.restore();
  }
  g.restore();
}
function ropeCar(g,v){
  const l=v.level,odd=l.odd;
  if(odd==="tracks")return;
  const rush=v.mode==="fight",d=v.danger;
  g.save();
  if(odd==="inverted"){g.translate(853,501);g.rotate(Math.PI);}
  if(odd==="free" || odd==="inverted") {
    g.beginPath();g.rect(0,72,853,391);g.clip();
  }
  g.drawImage(art.ropeCab,0,0,853,461);
  g.fillStyle="#231510";g.font="bold 21px Mono";g.textAlign="center";
  g.fillText(digits(l.number),144,126);g.fillText("黒岳",708,125);
  const actors=l.actors.filter(a=>!v.entered.includes(a)).reverse();
  const paired=v.event==="rescue" && (rush || v.mode==="escape" && v.time<.62);
  const moving=a=>a.kind==="G" ? d>0 || v.event : v.walk>=a.start;
  // Once the operator cuts off a crossing, the moving panels occlude
  // the person and only their silhouette remains on the frosted glass.
  const inside=actors.filter(a=>!moving(a) || v.mode==="shut" || v.mode==="depart");
  if(v.open>0){
    g.save();g.beginPath();g.rect(262,101,329,334);g.clip();
    for(const a of inside)ropeOccupant(g,v,a,false);
    g.restore();
  }
  ropeDoors(g,v,inside);
  if(l.dark){
    g.fillStyle="rgba(0,7,15,"+(.45+.14*Math.sin(v.age*12))+")";g.fillRect(262,104,328,328);
  }
  if(odd==="crowd"){
    for(const x of [30,615]){
      g.save();g.beginPath();g.roundRect(x,141,205,151,17);g.clip();
      for(let i=0;i<6;i++)ropeFigure(g,i%2,1,true,x+24+i%3*78,447+Math.floor(i/3)*62,307,!rush);
      g.restore();
    }
  }
  if(v.lastExit && v.age-v.lastExit.at<.74)ropeOccupant(g,v,v.lastExit.actor,false);
  if(paired){
    ropeClash(g,v);
  }else if(v.open>.25){
    for(const a of actors)if(!inside.includes(a))ropeOccupant(g,v,a,false);
  }
  g.restore();
  if(rush && v.event!=="rescue"){
    const roof=odd==="free" || odd==="inverted",side=v.event==="break"?1:odd==="return"?-1:0;
    const x=426+side*174*(1-d),y=roof?121+d*338:423+d*182;
    if(v.event==="echo" && d<.42){
      g.save();g.globalAlpha=smooth(d*7);
      ropeFigure(g,v.threat.mask,1,false,428,427,250+d*200,false);
      g.restore();return;
    }
    g.save();g.translate(x,y);
    if(roof)g.rotate(Math.PI*(1-smooth(d/.63)));
    if(odd==="crowd")g.translate(35*Math.sin(d*17),-45*Math.abs(Math.sin(d*15)));
    ropeFigure(g,v.threat.role,d<.52?2:3,true,0,roof?140:0,140+530*d*d,false);
    g.restore();
  }
}
function ropeSnow(g,w,h,t,heat,near){
  const count=(near?35:106)*(1+heat*1.67);
  g.fillStyle=near?"#e3eff77d":"#cbdeed92";
  for(let i=0;i<count;i++){
    const a=grainAt(i,71),b=grainAt(i,4);
    const speed=(near?82:34)*(1+a);
    const y=(a*h*1.26+t*speed)%h;
    const x=(w*b+t*speed*(.34+heat)+7*Math.sin(t+i)+9)%w;
    g.fillRect(x,y,near?1.85:.95,near?2.3:1.2);
  }
}
function ropeScene(g,v,shot){
  const {width:w,height:h}=g.canvas,l=v.level;
  const at=v.mode,time=v.age;
  const still=!!shot,soft=still||reduced,close=shot==="close";
  const hRatio=w/h;
  const scale=Math.min(h*.748/461,w*(close?1.65:hRatio<.78?1.55:1.08)/853);
  const line=h*(hRatio<.85?.678:.787),top=line-scale*453;
  const heave=soft?0:Math.sin((time-v.impact)*76)*Math.exp(-10*(time-v.impact));
  const x=w/2+v.x*(w/2+458*scale),y=top+(soft?.2:1)*v.sag*scale;
  const phase=at==="arrive"?.24*v.time/l.approach:at==="depart"?.72+.28*v.time/l.departure:
    at==="dawn"?1:.24+.48*(1-Math.exp(-Math.max(0,v.age-l.approach)/5));
  const hour=at==="dawn"?6:1+5*l.heat+l.span*phase;
  const day=shot==="dawn"?1:smooth((hour-5.2)/.8);
  const snowTime=soft?1:(v.timeline??time);
  g.save();
  g.fillStyle="#09090b";g.fillRect(0,0,w,h);
  g.translate(heave*6,heave*8);
  const img=art.ropeStation;
  const bw=Math.max(w,1.24*h),bx=(w-bw)/2;
  // Keep the line, sill and pulley at fixed physical registration even
  // when a portrait crop needs much more mountain above the platform.
  const beam=Math.min(top+scale*32,h*.111);
  g.drawImage(img,0,0,1672,165,bx,0,bw,beam+1);
  g.drawImage(img,0,165,1672,571,bx,beam,bw,line-beam+1);
  g.drawImage(img,0,736,1672,205,bx,line,bw,h-line);
  if(day){
    const dawn=g.createLinearGradient(0,beam,0,h);
    dawn.addColorStop(0,"rgba(255,188,137,"+day*.6+")");
    dawn.addColorStop(.68,"rgba(237,208,167,"+day*.45+")");
    dawn.addColorStop(1,"rgba(150,179,205,"+day*.13+")");
    g.fillStyle=dawn;g.fillRect(0,beam,w,h-beam);
  }
  if(!still && at!=="dawn"){
    g.save();g.globalAlpha=.58;
    const far=w*(1.1-(snowTime*.03)%1.2),remoteY=h*.347+.068*(far-w*.5);
    g.strokeStyle="#12131a";g.lineWidth=.78;
    g.beginPath();g.moveTo(0,h*.347-.034*w);g.lineTo(w,h*.347+.034*w);g.stroke();
    g.drawImage(art.ropeCab,far-w*.024,remoteY,w*.048,w*.026);g.restore();
  }
  ropeSnow(g,w,line,snowTime,l.heat,false);
  if(at!=="dawn" && l.odd!=="tracks"){
    g.save();
    g.fillStyle="#02030780";g.beginPath();g.ellipse(x,line+7,410*scale,18*scale,0,0,7);g.fill();
    if(!["free","inverted"].includes(l.odd)){
      g.strokeStyle="#141214";g.lineWidth=14*scale;
      g.beginPath();g.moveTo(x,beam*.41);g.lineTo(x,y+24*scale);g.stroke();
      g.strokeStyle="#64534a";g.lineWidth=2*scale;g.stroke();
    }
    g.translate(x,y);g.scale(scale,scale);g.rotate(v.angle*(soft?.19:1));g.translate(-426.5,0);
    ropeCar(g,v);g.restore();
  }
  if(v.open>0 && v.walk<1.83 && !soft){
    g.save();g.globalAlpha=.17*v.open*(1-v.walk/1.83);
    for(let i=0;i<7;i++){
      const px=x+Math.sin(i*21)*v.walk*130*scale,py=line-(v.walk*54+grainAt(i,7)*110)*scale;
      const r=scale*(43+v.walk*69),mist=g.createRadialGradient(px,py,0,px,py,r);
      mist.addColorStop(0,"#c5dfef");mist.addColorStop(1,"#dae3eb00");g.fillStyle=mist;g.fillRect(px-r,py-r,2*r,2*r);
    }
    g.restore();
  }
  if(l.odd==="tracks" && ["omen","fight","caught"].includes(at)){
    const n=at==="omen"?Math.floor(v.time*2):3+Math.floor(10*v.danger);
    for(let i=0;i<Math.min(12,n);i++){
      g.fillStyle="#100c0ce0";g.beginPath();
      g.ellipse(w/2+(-1)**i*(6+i*1.5),line+h*.016*i,3+.4*i,2+.28*i,.18,0,7);g.fill();
    }
    if(v.danger>.67)ropeFigure(g,v.threat.role,3,true,w/2,h*1.06,h*(.4+v.danger*.67),false);
  }
  if(shot==="dawn"){
    for(let i=0;i<6;i++)ropeFigure(g,[1,0,3,2,4,7][i],1,false,w*(.2+.12*i),h*(.94+i%2*.06),h*(.51+i%2*.08),false);
  }
  ropeSnow(g,w,h,snowTime,l.heat,true);
  if(!still)ropeClock(g,w/2,h*.087,Math.min(w*.091,h*.072),hour);
  if(!soft && (at==="omen"||at==="fight")){
    const dark=at==="omen" && (v.time<.22 || v.time>.46 && v.time<.54);
    g.fillStyle=dark?"#010207e6":"rgba(131,15,6,"+(.06+.06*Math.sin(time*10)+v.danger*.12)+")";
    g.fillRect(0,0,w,h);
  }
  g.restore();
  if(at==="caught"){
    if(!soft && v.time<.088){g.fillStyle="#080607";g.fillRect(0,0,w,h);}
    else ropeFace(g,v.threat.role,v.time-.09);
  }
}
function renderRope(v){
  ropeScene(busFrame.getContext("2d"),v);
}
function ropePhoto(g,kind="station"){
  const actors=kind==="empty"?[]:[0,1].map((role,i)=>({kind:"H",lane:i?.46:-.46,role,start:1,at:2,phase:i}));
  const v=Rope.visit({actors,number:7,heat:.23,span:.25,approach:2});
  v.x=0;v.mode=kind==="dawn"?"dawn":"inspect";
  ropeScene(g,v,kind);
}

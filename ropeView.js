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
  const shock=reduced?1:smooth((t-(role?.18:.12))/.096);
  const k=reduced?1.06:1.04+.19*shock+.035*Math.sin(36*t)*Math.exp(-3*t)+.09*smooth(t- .3);
  const size=Math.max(w,h)*k;
  const tilt=role?1:-1;
  g.save();g.translate(w/2+(reduced?0:tilt*w*.07*(1-shock)),h/2);
  if(!reduced)g.rotate(tilt*(.13*(1-shock)+.07*Math.sin(21*t)*Math.exp(-2*t)));
  g.drawImage(img,(shock>.45?d:0)+1,role*d+1,d-2,d-2,-size/2,-size*.46,size,size);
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
// The feet transfer from the swinging cabin to the fixed platform, then
// take the operator's perspective. Keep the head free to follow the stride.
function ropePlant(g,v,weight){
  g.translate(426.5,0);
  g.rotate(-v.angle*(reduced?.19:1)*weight);
  g.translate(-426.5,-v.sag*(reduced?.2:1)*weight);
}
function ropeOccupant(g,v,a,shadow){
  const ghost=a.kind==="G",step=v.walk-a.start,phase=v.age+a.phase;
  const release=v.mode==="escape" || (v.event==="rescue" && ["shut","depart"].includes(v.mode));
  const victim=v.level.rescue && !ghost && a===v.level.actors.at(-2);
  const leaving=v.lastExit?.actor===a;
  const crossing=leaving?1:ghost?v.danger:victim && release?clamp(v.time/.62):clamp(step/(a.at-a.start));
  const stride=(step+(leaving?v.age-v.lastExit.at:0))*Math.PI*Rope.gait(a)/(a.at-a.start);
  const sway=Math.sin(phase*2);
  const reach=shadow && v.knock!=null?1-smooth((v.age-v.knock)/.95):0;
  const moving=step>=0 || ghost && crossing>0;
  const mask=shadow && a.mask!=null;
  const role=mask?a.mask:a.role;
  const closing=(v.mode==="shut" || v.mode==="depart");
  // A lunging ghost stays against the glass. Only interrupted passengers
  // step back from the closing door, and only once the gap has narrowed.
  const cut=closing && !leaving && !ghost?smooth(v.open/.55):1;
  const depth=ghost?crossing:crossing/(2.15-1.15*crossing);
  const p=depth*cut;
  const lane=a.lane===0?-.22:a.lane;
  const glitch=smooth((Math.sin(phase*2.9)-.38)/.62);
  const lift=ghost && !moving?(a.move==="float"?49:14)*glitch:0;
  const base=lane*(v.level.actors.length>3?207:183);
  let x=426+base*(1-smooth(crossing/.6)*cut)+sway*3;
  let y=416-lift+195*p;
  const rise=a.seated && !ghost?smooth(step/.27):1;
  const sitting=a.seated && (!moving || rise<.45);
  const bent=ghost && a.move==="crawl" && !a.role && moving && p<.7;
  const crawl=ghost && a.move==="crawl" && !role && moving?1-smooth((p-.49)/.25):0;
  const height=(a.injured?142:sitting && ghost?193:193+71*rise-94*crawl)*(1+.91*p);
  let pose=sitting?0:1,flip=false;
  if(moving && !ghost){
    // Allow a short straight step over the sill before turning to either side.
    const sideView=role>=2 && role<=4;
    const turn=smooth((p-.09)/.25);
    const distance=sideView?462:341;
    x+=4*Math.cos(stride)+(lane<0?-1:1)*distance*p*(.22+.78*turn);
    y-=Math.abs(Math.cos(stride))*(a.injured?3:a.move==="panic"?12:7);
    y+=12*Math.sin(Math.PI*smooth(p/.36));
    if(sitting)pose=0;
    else if(role>=2 && role<=4){
      pose=p>.16?2+Number(Math.cos(stride)>0):1;flip=lane<0;
    }else if(role===7)pose=2+Number(Math.cos(stride)>0);
    else pose=(a.move==="panic" && p>.72 || a.injured && p>.74)?3:1+Number(Math.cos(stride)>0);
  }else if(ghost && !mask){
    if(p>.64)pose=3;
    else if(bent || moving && role)pose=2;
    else if(!moving && a.move==="knock" && glitch>.78)pose=3;
    if(moving){
      const arc=Math.sin(Math.PI*p),side=lane<0?-1:1;
      if(a.move==="roof"){y-=152*arc;x+=side*87*arc;}
      if(a.move==="under")y+=95*Math.sin(2*Math.PI*p)*(1-p);
      if(a.move==="crawl"){x+=11*Math.sin(p*18)*arc;y-=12*Math.abs(Math.sin(p*18))*arc;}
      if(a.move==="float")y-=(65+12*sway)*arc;
      if(a.move==="rush" || a.move==="knock")y-=83*Math.sin(Math.PI*smooth((p-.19)/.74));
      if(a.move==="twist")x+=side*63*Math.sin(2*Math.PI*p)*arc;
    }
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
  g.save();
  if(!shadow && moving)ropePlant(g,v,smooth((p-.05)/.32));
  g.translate(x+reach*5,y);
  const twist=ghost && !moving?glitch*(a.move==="twist"?.32:.17):
    ghost && a.move==="twist"?.26*Math.sin(p*10):!ghost && moving?.021*Math.sin(stride):0;
  g.rotate(twist+.016*sway-.09*Math.sin(rise*Math.PI));
  if(!shadow && moving){
    g.fillStyle="#02020980";g.beginPath();g.ellipse(0,416+195*p-y,height*.21,height*.027,0,0,7);g.fill();
    if(!ghost && p>.07 && p<.69){
      g.save();g.scale(1,-.55);g.globalAlpha*=.12*(1-smooth(p/.69));
      ropeFigure(g,role,pose,false,0,0,height,false,flip);g.restore();
    }
  }
  if(!shadow)g.filter="brightness("+(.78+.22*p)+")";
  const zoom=ghost && release?.62+.38*smooth(p/.45):1;
  ropeFigure(g,role,pose,ghost&&!mask,0,0,height*zoom*(1+.006*sway+.047*reach),shadow,flip);
  g.restore();
  if(shadow && !ghost){
    const fade=Math.max(0,Math.sin(phase*2.55));
    g.save();g.translate(8*fade,-6*fade);
    const mist=g.createRadialGradient(x,y-height*.82,1,x,y-height*.82,12+fade*22);
    mist.addColorStop(0,"rgba(231,219,199,"+.52*fade+")");mist.addColorStop(1,"#d6dad100");
    g.fillStyle=mist;g.fillRect(x-36,y-height,72,80);g.restore();
  }
}
// The arm and fracture negatives are registered to each sliding pane.
function ropeKnock(g,v,side){
  if(v.open>0)return;
  const elapsed=v.age-(v.knock??-20),l=v.level;
  const crowd=l.odd==="crowd",collision=v.seal>0 && v.danger>.32 && v.age-v.impact<.65;
  const broken=v.event==="break" || v.event==="return" || crowd && v.danger>.34 || v.seal>0 && v.danger>.72 && side===(v.threat.lane>0?1:-1);
  if(elapsed<.96 || crowd || collision || v.mode==="recall"){
    const human=l.actors[0]?.kind==="H";
    const reach=v.mode==="recall" || crowd || collision || !human;
    const knocks=elapsed<.32?elapsed%.16:elapsed-.51;
    const hit=smooth(1-Math.abs(knocks)/.13);
    if(crowd || collision || side===(l.actors[0]?.lane>0?1:-1)){
      g.save();g.globalAlpha=crowd?.66:.46+.24*hit;
      g.filter="brightness(.24) blur(1px)";
      const size=collision?151+12*Math.exp(-14*(v.age-v.impact)):126+hit*10;
      if(collision)g.globalAlpha=.85*(1-smooth((v.age-v.impact)/.65));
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
  const wrench=reduced?0:Math.exp(-7*(v.age-v.surge));
  const h=301+burst*172+(fleeing?0:v.danger*90)+wrench*51;
  g.save();ropePlant(g,v,burst);
  g.translate(429+burst*135+8*wrench,445+burst*138);
  if(!reduced)g.rotate(Math.sin(v.time*18)*.025);
  g.filter="brightness(.83)";
  g.drawImage(art.ropeClash,pose*512,430,512,594,-.43*h,-h,.86*h,h);
  g.restore();
}
function ropeDoors(g,v,actors){
  if(v.open>=1)return;
  const img=art.ropeDoors,d=img.width/2;
  const gap=reduced?v.open:v.open+.026*Math.sin(v.open*12)*Math.sin(Math.PI*v.open);
  g.save();g.beginPath();g.rect(260,98,333,338);g.clip();
  for(const side of [-1,1]){
    const x=426.5+(side<0?-166.5:0)+side*gap*167;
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
      for(let i=0;i<6;i++){
        const twitch=reduced?0:Math.sin(v.age*(rush?7:1.4)+i*8+x);
        const move=rush && d>.37 && twitch>.45;
        ropeFigure(g,i%2,move?3:1,true,x+24+i%3*78+twitch*8,447+Math.floor(i/3)*62+twitch*9,307,!rush);
      }
      g.restore();
    }
  }

  if(paired){
    ropeClash(g,v);
  }else if(v.open>.25){
    for(const a of actors)if(!inside.includes(a))ropeOccupant(g,v,a,false);
  }
  g.restore();
  if(v.lastExit && v.age-v.lastExit.at<.74)ropeOccupant(g,v,v.lastExit.actor,false);
  if(rush && v.event!=="rescue"){
    const roof=odd==="free" || odd==="inverted",side=v.event==="break"?1:odd==="return"?-1:0;
    const plunge=smooth((d-.55)/.41),lunge=reduced?0:Math.exp(-6*(v.age-v.surge));
    const x=426+side*174*(1-d)+(roof?95*Math.sin(d*6):0);
    const y=roof?121+d*338:423+d*182-88*Math.sin(plunge*Math.PI);
    if(v.event==="echo" && d<.42){
      g.save();g.globalAlpha=smooth(d*7);
      ropeFigure(g,v.threat.mask,1,false,428,427,250+d*200,false);
      g.restore();return;
    }
    g.save();g.translate(x,y);
    if(roof)g.rotate(Math.PI*(1-smooth(d/.63)));
    if(odd==="crowd")g.translate(35*Math.sin(d*17),-45*Math.abs(Math.sin(d*15)));
    const size=v.event==="echo"?334+336*smooth((d-.42)/.58):140+530*d*d;
    ropeFigure(g,v.threat.role,d<.52?2:3,true,0,roof?140:0,size+67*lunge,false);
    g.restore();
  }
}
// The cable and sheaves follow displacement, including reverse travel on a recall.
// The central support and the horizontal wire stay in front of the spinning rim.
function ropeMachinery(g,bx,bw,beam,v){
  if(v.level.odd==="tracks")return;
  g.save();g.translate(bx,0);g.scale(bw/1672,beam/165);
  const img=art.ropeStation;
  for(const cx of [272,491,1195,1414]){
    g.save();g.translate(cx,74);
    g.beginPath();g.arc(0,0,54,0,Math.PI*2);g.clip();
    g.rotate(v.travel*23);g.drawImage(img,cx-56,18,112,112,-56,-56,112,112);g.restore();
    g.drawImage(img,cx-58,60,116,34,cx-58,60,116,34);
  }
  g.restore();
}
function ropeGlow(g,x,y,w,h,color,alpha){
  if(alpha<=0)return;
  g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha*=alpha;
  const halo=g.createRadialGradient(0,0,0,0,0,1);
  halo.addColorStop(0,color);halo.addColorStop(1,color+"00");
  g.fillStyle=halo;g.fillRect(-1,-1,2,2);g.restore();
}
let ropeFog;
function ropeValley(g,bx,bw,beam,line,t,wind,day){
  // Cache the uneven edge of a cloud bank. Only its position changes.
  if(!ropeFog){
    ropeFog=document.createElement("canvas");ropeFog.width=384;ropeFog.height=90;
    const c=ropeFog.getContext("2d");
    for(let i=0;i<39;i++)
      ropeGlow(c,45+grainAt(i,18)*294,28+grainAt(i,26)*32,42,13+grainAt(i,3)*15,"#b0c1cc",.31);
  }
  const depth=line-beam;
  g.save();g.beginPath();g.rect(bx+bw*.068,beam,bw*.864,depth);g.clip();
  for(let i=0;i<3;i++){
    const drift=.096*Math.sin(.17*t+3*i),lift=.013*Math.cos(.45*t+i);
    g.globalAlpha=(.135+wind*.135)*(1-.44*day);
    g.drawImage(ropeFog,bx+bw*(.052+i*.069+drift),beam+depth*(.085+.226*i+lift),bw*.73,depth*(.28+i*.036));
  }
  g.restore();
  ropeGlow(g,bx+bw*.659,beam+depth*.148,bw*.135,depth*.36,"#c0d6e9",.1+.095*wind);
  ropeGlow(g,bx+bw*.157,beam+depth*.188,11,10,"#ff3724",.17+.59*Math.max(0,Math.cos(2.24*t))**6);
}
function ropeLights(g,v,bx,bw,beam,line,x,y,scale,t,soft){
  const depth=line-beam,age=v.age-v.impact;
  const emergency=v.mode==="fight" || v.mode==="omen";
  const brake=v.mode==="arrive" || v.mode==="depart" || v.mode==="recall";
  const pulse=soft?.32:.5+.5*Math.cos(t*(emergency?6:3));
  const red=emergency?.32+.33*pulse:brake?.17+.26*pulse:.09;
  for(const side of [-1,1]){
    const lamp=bx+bw*(.5+side*.47);
    ropeGlow(g,lamp,beam+depth*.066,bw*.061,depth*.17,"#ff3118",red);
    ropeGlow(g,lamp,line+depth*.18,bw*.038,depth*.25,"#ee3016",red*.53);
    const tube=bx+bw*(.5+side*.213);
    const flicker=soft?1:1-.75*Math.exp(-10*age);
    const lampPower=(.21+.042*Math.sin(4*t+side))*flicker;
    ropeGlow(g,tube,beam+depth*.046,bw*.125,depth*.124,"#d3faff",lampPower);
    g.save();
    const source=beam+.047*depth;
    const shaft=g.createLinearGradient(0,source,0,line);
    shaft.addColorStop(0,"#c6e9f9");shaft.addColorStop(.48,"#a2bbcb37");shaft.addColorStop(1,"#a2bbcb00");
    g.fillStyle=shaft;g.globalAlpha=lampPower*.52;
    g.beginPath();
    g.moveTo(tube-.058*bw,source);g.lineTo(tube+.058*bw,source);
    g.lineTo(tube+.145*bw,line);g.lineTo(tube-.145*bw,line);g.fill();g.restore();
    if(v.level.odd==="tracks" || v.mode==="dawn")continue;
    // Stationary fluorescent streaks travel over the glass as the car brakes.
    const pane=x+side*290*scale;
    const beamX=Math.max(-85,Math.min(85,(tube-pane)/scale*.56));
    ropeGlow(g,pane+beamX*scale,y+183*scale,48*scale,105*scale,"#c2e1f8",.05+.072*(1-Math.abs(v.x)));
    ropeGlow(g,x+side*401*scale,y+302*scale,66*scale,156*scale,"#f52d16",red*.42);
  }
  if(!soft && age<.32){
    g.fillStyle="rgba(4,8,14,"+(.49*Math.exp(-9*age))+")";
    g.fillRect(0,0,g.canvas.width,g.canvas.height);
  }
}
function ropeReflection(g,x,line,scale,t,open){
  // Render from the painted steel instead of sampling the main canvas.
  // A crossing passenger can never overwrite or switch off this reflection.
  const img=art.ropeCab,span=853*scale,left=x-span/2;
  const end=Math.min(g.canvas.height-line,scale*168);
  g.save();
  for(let i=0;i<end;i+=4){
    const depth=i/end,offset=Math.sin(i*32+t)*3+Math.sin(i*2.1+t*.5)*2;
    g.globalAlpha=.46*(1-depth)**1.6;
    const src=(.968-depth*.57)*img.height;
    g.drawImage(img,0,src,img.width,Math.max(2,2.3*img.height/end),left+offset,line+i,span,4);
  }
  if(open)ropeGlow(g,x,line,scale*166,end*.96,"#ffb858",.21*open);
  g.restore();
}
function ropePowder(g,v,x,y,scale){
  const dt=v.age-v.shed;
  if(dt<0 || dt>1.04 || v.level.odd==="inverted")return;
  g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(v.angle);
  g.fillStyle="#d3e2e9";
  for(let i=0;i<54;i++){
    const a=grainAt(i,10),b=grainAt(i,17);
    const s=dt-.13*b;if(s<0)continue;
    const px=(a-.5)*737+(b-.4)*134*s,py=76-105*s*b+334*s*s;
    g.globalAlpha=.7*(1-smooth(s/.89));
    g.fillRect(px,py,1+3*b,1+2*b);
  }
  g.restore();
}
function ropeSnow(g,w,h,t,heat,near){
  const count=(near?33:108)*(1+heat*1.33);
  const drift=.54*t+.32/.83*Math.sin(.83*t)+.14/2.91*Math.sin(2.91*t);
  g.fillStyle=near?"#e3eff77d":"#cbdeed92";
  for(let i=0;i<count;i++){
    const a=grainAt(i,71),b=grainAt(i,4);
    const speed=(near?84:36)*(1+a);
    const y=(a*h*1.26+t*speed)%h;
    const x=(w*b+drift*speed*(.7+heat)+7*Math.sin(t+i)+9)%w;
    g.fillRect(x,y,near?1.1+b*1.64:.95,near?1.7+a*1.35:1.2);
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
  if(!soft)ropeMachinery(g,bx,bw,beam,v);
  ropeValley(g,bx,bw,beam,line,snowTime,Rope.weather(snowTime),day);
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
    ropeReflection(g,x,line+5,scale,snowTime,v.open);
    g.fillStyle="#02030780";g.beginPath();g.ellipse(x,line+7,410*scale,18*scale,0,0,7);g.fill();
    if(!["free","inverted"].includes(l.odd)){
      g.strokeStyle="#141214";g.lineWidth=14*scale;
      g.beginPath();g.moveTo(x,beam*.41);g.lineTo(x,y+24*scale);g.stroke();
      g.strokeStyle="#64534a";g.lineWidth=2*scale;g.stroke();
    }
    g.translate(x,y);g.scale(scale,scale);g.rotate(v.angle*(soft?.19:1));g.translate(-426.5,0);
    // Leave the platform reflection below figures that have stepped outside.
    ropeCar(g,v);g.restore();
    if(!soft)ropePowder(g,v,x,y,scale);
  }
  ropeLights(g,v,bx,bw,beam,line,x,y,scale,snowTime,soft);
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
    const n=at==="omen"?Number(v.time>=.25)+Number(v.time>=.82):2+Math.floor(v.danger*13);
    for(let i=0;i<Math.min(12,n);i++){
      const side=i%2?-1:1;
      g.save();g.translate(w/2+side*(6+i*1.5),line+h*.016*i);
      g.scale(1+i*.125,.54+i*.07);g.rotate(-.25*side);
      g.fillStyle="#0b0a0bd9";g.beginPath();g.ellipse(0,0,3.2,5,0,0,7);g.fill();
      g.fillRect(-2.3,5.2,4.6,2.8);g.restore();
    }
    if(v.danger>.67){
      const spring=smooth((v.danger-.67)/.17);
      ropeFigure(g,v.threat.role,spring<.55?2:3,true,w/2,h*1.06,h*(.22+.57*spring+.29*v.danger),false);
    }
  }
  if(shot==="dawn"){
    for(let i=0;i<6;i++)ropeFigure(g,[1,0,3,2,4,7][i],1,false,w*(.2+.12*i),h*(.94+i%2*.06),h*(.51+i%2*.08),false);
  }
  ropeSnow(g,w,h,snowTime,l.heat,true);
  if(!still)ropeClock(g,w/2,h*.087,Math.min(w*.091,h*.072),hour);
  if(!soft && (at==="omen"||at==="fight")){
    const dark=at==="omen" && (v.time<.22 || v.time>.46 && v.time<.54);
    const shock=Math.exp(-6*(time-v.surge));
    g.fillStyle=dark?"#010207e6":"rgba(131,15,6,"+(.05+.04*Math.sin(time*6)+v.danger*.09+shock*.18)+")";
    g.fillRect(0,0,w,h);
    const edge=g.createRadialGradient(w/2,h*.48,h*.21,w/2,h*.48,Math.max(w,h)*.61);
    edge.addColorStop(0,"#10050a00");edge.addColorStop(1,"#10050ac9");
    g.fillStyle=edge;g.globalAlpha=.34+.53*v.danger;g.fillRect(0,0,w,h);
  }
  g.restore();
  if(at==="caught"){
    if(!soft && v.time<.088){g.fillStyle="#080607";g.fillRect(0,0,w,h);}
    else ropeFace(g,v.threat.role,v.time-.09);
  }
}
function renderRope(v){
  if(v.level.inn)return innScene(busFrame.getContext("2d"),v);
  ropeScene(busFrame.getContext("2d"),v);
}
function ropePhoto(g,kind="station"){
  const actors=kind==="empty"?[]:[0,1].map((role,i)=>({kind:"H",lane:i?.46:-.46,role,start:1,at:2,phase:i}));
  const v=Rope.visit({actors,number:7,heat:.23,span:.25,approach:2});
  v.x=0;v.mode=kind==="dawn"?"dawn":"inspect";
  ropeScene(g,v,kind);
}

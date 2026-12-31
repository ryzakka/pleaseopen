// Akatsuki shares the responsive full-screen stage and the retro display pass.
function shrineStill(g,img,alpha=1,w=g.canvas.width,h=g.canvas.height){
  const scale=Math.max(w/img.width,h/img.height);
  g.save();g.globalAlpha*=alpha;
  g.drawImage(img,(w-img.width*scale)/2,(h-img.height*scale)/2,img.width*scale,img.height*scale);
  g.restore();
}
function shrineSprite(role,spirit,frame){
  const image=spirit?art.shrineSpirits:role>=4?art.shrineGuests:art.shrinePeople;
  const cx=(spirit?[163,473,786,1097]:[173,456,741,1026])[frame];
  const row=role%4;
  const edges=spirit?[0,317,625,943,1254]:role>=4?[0,326,650,982,1312]:[0,328,655,982,1312];
  return [image,cx-120,edges[row]+2,240,edges[row+1]-edges[row]-4];
}
function shrineLesson(g){
  const w=g.canvas.width,h=g.canvas.height;
  shrineStill(g,art.shrineYard);
  sprite(shrineSprite(0,false,0),w*.31,h*1.69,h*1.59,.85,g);
  sprite(shrineSprite(0,true,0),w*.69,h*1.69,h*1.59,.85,g);
}
function shrineOutcome(g,good){
  const w=g.canvas.width,h=g.canvas.height;
  shrineStill(g,good?art.shrineDawn:art.shrineYard);
  if(good)for(const [i,r] of [2,5,4,6,1,7,3,0].entries()){
    const side=i%2?1:-1,depth=Math.floor(i/2);
    sprite(shrineSprite(r,false,i%4),w*(.5+side*(.07+.105*depth)),h*(.79+.11*depth),h*(.32+.16*depth),.91,g);
  }
}
// The first blow and the unmasking share the same clock as the sound cues.
// A frozen result card always shows the transformed attacker.
function shrineFace(g,role,t,scare){
  const w=g.canvas.width,h=g.canvas.height;
  const still=reduced || !scare;
  const age=still?.9:t;
  const cut=Shrine.unmask(role,scare),after=age-cut;
  const strike=smooth(after/.095);
  const jerk=still?0:Math.sin(age*49)*Math.exp(-age*6)+Math.sin(after*62)*Math.exp(-Math.abs(after)*9);
  const z=still?1.02:1.04+.21*(1-smooth(age/.28))+[.34,.22,.58,.31][role]*strike+.055*jerk;
  const zoom=Math.max(w,h)*z;
  const side=role===3?-1:1;
  const approach=still?0:1-smooth(age/.14);
  const turn=still?0:[.07,-.42,.02,.36][role]*(1-strike);
  const x=w/2-zoom*[.545,.54,.52,.54][role]+zoom*(.08*approach*side+jerk*.021);
  const y=h/2-zoom*[.47,.411,.414,.483][role]+zoom*(.09*approach+jerk*.017);
  g.save();g.fillStyle="#050204";g.fillRect(0,0,w,h);
  g.translate(w/2,h/2);
  g.rotate(turn+jerk*.064);
  g.translate(-w/2,-h/2);
  function face(image,time){
    const s=image.width/2;
    Fright.portrait(g,still?null:time,image,role%2*s+4,Math.floor(role/2)*s+4,s-8,s-8,x,y,zoom,zoom);
  }
  if(after<0)face(art.shrineFaces,age);
  else if(role===2 && after<.18){
    face(art.shrineFaces,age);
    g.beginPath();
    const open=smooth(after/.18);
    g.ellipse(x+zoom*.52,y+zoom*.413,zoom*(.16+.6*open),zoom*.84*open*open,0,0,Math.PI*2);
    g.clip();face(art.shrineReveal,after);
  }else face(art.shrineReveal,after);
  g.restore();
  if(still)return;
  const dark=(scare==="ambush"?.96:.56)*smooth((after+.15)/.115)*(1-smooth(after/.045));
  g.fillStyle="rgba(4,2,2,"+Math.max(dark,smooth((age-1.16)/.22))+")";
  g.fillRect(0,0,w,h);
}
function shrineKey(){
  shrineSwitch(false);
  shrineSwitch(true);
}
function shrineSwitch(open,canvas=el(open?"openKey":"key")){
  const g=canvas.getContext("2d");
  g.save();g.clearRect(0,0,192,192);g.translate(96,96);
  g.beginPath();g.arc(0,0,96,0,2*Math.PI);g.clip();
  g.drawImage(art.shrineClock,-96,-96,192,192);
  const lacquer=g.createRadialGradient(-24,-36,2,0,0,77);
  lacquer.addColorStop(0,open?"#578778":"#ad4826");lacquer.addColorStop(.85,open?"#10352e":"#60190f");lacquer.addColorStop(1,"#240903");
  g.fillStyle=lacquer;g.strokeStyle="#bf945f";g.lineWidth=3;
  g.beginPath();g.arc(0,0,73,0,2*Math.PI);g.fill();g.stroke();
  g.shadowColor="#160300";g.shadowBlur=6;g.shadowOffsetY=3;
  g.fillStyle="#ffe2a0";g.font="bold 89px Mincho, Japanese, serif";
  g.textAlign="center";g.textBaseline="middle";g.fillText(open?"開":"閉",0,5);
  g.restore();
}
// Fixed zodiac dial, gold sweep from rooster (west) via rat (north) to hare (east).
function shrineClock(g,x,y,r,night,curse){
  g.save();g.translate(x,y);g.scale(r/100,r/100);
  g.beginPath();g.arc(0,0,99,0,2*Math.PI);g.fillStyle="#100902";g.shadowColor="black";
  g.shadowBlur=9;g.fill();g.shadowBlur=0;g.clip();
  g.drawImage(art.shrineClock,-100,-100,200,200);
  g.fillStyle="#10090047";g.fillRect(-100,-100,200,200);
  g.font="bold 22px Mincho, Japanese, serif";g.textAlign="center";g.textBaseline="middle";
  for(const [i,c] of [...Shrine.hours+"辰巳午未申"].entries()){
    const a=Math.PI*(1+i/6);
    g.fillStyle=i===6?"#ffe69e":i<=6?"#eed8ad":"#9b8164";
    g.fillText(c,66*Math.cos(a),66*Math.sin(a)+1);
  }
  if(curse){
    g.fillStyle="rgba(135,10,0,"+curse*.42+")";
    g.fillRect(-100,-100,200,200);
  }
  const angle=Math.PI*(1+night);g.strokeStyle=curse?"#e34420":"#ef8f47";g.lineWidth=4;
  g.beginPath();g.arc(0,0,82,Math.PI,angle,night<0);g.stroke();
  g.rotate(angle);g.fillStyle="#ffcf77";g.shadowColor="#0a0400";g.shadowBlur=4;
  g.fill(new Path2D("M-18 -2 L43 -3 L53 0 L43 3 L-18 2 Z"));
  g.beginPath();g.arc(0,0,6,0,2*Math.PI);g.fill();
  g.restore();
}
// Pick a full-body cel. Feet are registered to the wet stone, including the
// low crawl and bows. The airborne poses use a separate arc above that mark.
function shrinePose(a,p,role,reveal,step){
  const walking=shrineSprite(role,reveal,Math.floor(step*2)%4);
  if(!reveal && a.panic && p>=a.panic*.75){
    // A single glance back. Alternate the two leads thereafter.
    const glance=p<a.panic*.75+.14;
    const lead=Math.floor(step)%2;
    // Keep a pilgrim's staff, basket or lantern on the same side.
    const carrying=role===2 || role===5 || role===7;
    const col=(role>=4?2:0)+(glance || (carrying && lead===1)?0:1);
    return {rect:[art.shrineRun,314*col+5,314*(role%4)+3,303,307],
      height:.94,mirror:!carrying && !glance && lead===1,lean:glance?.08:0};
  }
  if(!reveal || p<a.strike || a.strike==null)return {rect:walking,height:1};
  const u=Shrine.unit((p-a.strike)/(1-a.strike));
  const reach=smooth((u-.72)/.28);
  const phase=Math.floor(step*2)%2;
  let frame=0,lift=0,side=0,lean=0,height=1;
  if(role===0){
    frame=u<.18?0:u<.83?1+phase:3;
    height=.76+.19*smooth(u/.25);
    lift=.14*Math.sin(reach*Math.PI);
  }else if(role===1){
    frame=u<.18?0:u<.8?1+phase:3;
    height=.58+.32*reach;
    side=.08*Math.sin(3*Math.PI*u);
    lift=.13*reach;
  }else if(role===2){
    frame=u<.18?0:u<.38?1:u<.8?2:3;
    height=.56+.45*smooth((u-.1)/.36);
    lift=.21*Math.sin(Math.PI*u);
    lean=.12*Math.sin(2*Math.PI*u);
  }else{
    frame=u<.15?0:u<.48?1:u<.79?2:3;
    side=.24*a.lane*Math.sin(u*2*Math.PI)*(1-reach);
    height=.68+.21*smooth(u/.25);
    lift=.19*Math.abs(Math.sin(2*Math.PI*u));
    lean=side*.63;
  }
  const top=[[61,7,3,1],[374,350,334,317],[722,669,631,639],[1011,940,942,940]][role][frame];
  const bottom=[[305,311,305,305],[598,612,619,625],[902,920,936,934],[1243,1244,1247,1252]][role][frame];
  return {rect:[art.shrineAttack,frame*314+3,top,307,bottom-top],height,lift,side,lean};
}

function shrineFigure(g,a,age,width,h,approach){
  if(age<a.start)return;
  const p=approach ?? Shrine.progress(a,age);
  const ghost=a.kind==="G";
  const reveal=ghost && (!a.disguise || age>=a.reveal);
  const role=ghost && !reveal?[0,1,6,3][a.role]:a.role;
  const past=ghost?0:Shrine.unit((age-a.at)/.62);
  if(past>=1)return;
  const depth=1/(1+4.45*(1-p));
  const scale=ghost?1:chapters[shrineId].height[role];
  const size=h*(.95*depth+past*1.08)*scale;
  const step=p*(ghost?10:9)+past*1.7;
  const pose=shrinePose(a,p,role,reveal,step);
  const sway=reduced?0:Math.sin(Math.PI*step);
  const stride=(a.panic || reveal) ? .031 : .018;
  const lane=a.lane*((a.callAt ? .063 : .052+.078*p)+past*1.08);
  const x=width*(.5+lane+(pose.side||0))+size*stride*sway;
  const ground=h*(.533+.48*depth+past*.64);
  const y=ground-(pose.lift||0)*size;
  const rect=pose.rect;
  const tall=size*(pose.height-stride*Math.abs(sway));
  const wide=size*pose.height*rect[3]/rect[4];
  g.save();g.globalAlpha*=smooth((age-a.start)/.36);
  if(ghost && a.disguise && !reduced && Math.abs(age-a.reveal)<.073)g.globalAlpha*=.2;
  if(role===7 && !ghost){
    const flame=g.createRadialGradient(x,y-size*.48,0,x,y-size*.48,size*.48);
    flame.addColorStop(0,"#ff8b2860");flame.addColorStop(1,"#ec752000");
    g.fillStyle=flame;g.fillRect(x-size/2,y-size,size,size);
  }
  g.save();g.translate(x,ground+.65*(ground-y));
  g.scale(pose.mirror?-1:1,-.65);g.globalAlpha*=.15;
  g.drawImage(...rect,-wide/2,-tall,wide,tall);g.restore();
  g.fillStyle="#07050299";g.beginPath();g.ellipse(x,ground-size*.012,size*.17,size*.035,0,0,Math.PI*2);g.fill();
  g.translate(x,y);
  if(!reduced)g.rotate((pose.lean||0)*a.lane+sway*stride*.69);
  if(pose.mirror)g.scale(-1,1);
  g.filter="brightness("+(.47+.5*Math.sqrt(depth))+")";
  g.drawImage(...rect,-wide/2,-tall,wide,tall);
  g.restore();
}
// Keep the dial and the cue readable even when all the lanterns go out.
function cursedLight(v){
  const o=v.odd,t=v.age;
  const fade=smooth((t-.45)/.5)*(1-smooth((t-v.seal-.34)/.63));
  const eclipse=smooth((t-.86)/.18)*(1-smooth((t-o.start+.21)/.2));
  const back=reduced?.44:1.6+Shrine.unit((t-o.start)/6);
  const rewind=smooth((t-.45)/1.21)*back*(1-smooth((t-v.seal-.28)/.72));
  const dark=o.kind==="procession"?eclipse:o.kind==="toll" && !reduced?
    .65*smooth((o.progress*4%1-.35)/.38)*(1-smooth((t-v.seal)/.35)):0;
  return {fade,dark,rewind};
}
function shrineHaunting(g,v,w,h,light){
  const a=v.level.actors[0],o=v.odd,t=v.age;
  const p=o.progress+(1-o.progress)*smooth((t-v.seal)/.32);
  const u=smooth((t-.62)/1.3);
  const active=1-smooth((t-v.seal)/.4);
  g.save();
  g.fillStyle="rgba(7,4,13,"+.45*light.fade+")";g.fillRect(0,0,w,h);
  g.globalAlpha=active;
  if(o.kind==="procession" || o.kind==="mirrors"){
    const crowd=o.kind==="procession";
    // Separate silhouettes follow the wet path. Each uses its own gait.
    for(const i of crowd?[-3,3,-2,2,-1,1]:[-1,1]){
      const row=Math.abs(i);
      const side=Math.sign(i);
      const f=crowd?.24+.46*p-.045*row:.35+.38*p;
      const offset=crowd?row*(.125+.032*p):.1+.33*(1-u)+.16*p;
      g.save();
      g.globalAlpha*=crowd?.92:.84*(1-smooth((p-.3)/.36));
      g.translate(w*side*offset,0);
      shrineFigure(g,{...a,role:crowd?(a.role+i+4)%4:a.role,strike:null,lane:0,start:crowd?o.start-.12:.6},t,w,h,f);
      g.restore();
    }
  }
  if(o.kind==="siege" && t<o.start){
    for(const side of [-1,1]){
      const burst=1-Math.abs(t-(side<0?.81:1.42))/.35;
      if(burst<=0)continue;
      g.save();g.globalAlpha*=burst;
      g.translate(side*w*.27,0);
      shrineFigure(g,{...a,start:0,lane:0},t,w,h,.82);
      g.restore();
    }
  }
  const approach={procession:.35,mirrors:.42,toll:.3,siege:.55}[o.kind];
  const lane=a.lane*(1-p)*(o.kind==="mirrors"?Math.cos(p*7)*2.8:.65);
  shrineFigure(g,{...a,lane,start:o.start-.24},t,w,h,approach+(1-approach)*p);
  g.restore();
}
// Uneven gutters in the painted cels. Anchor each rip to the moving leaf,
// but project the figures in courtyard coordinates behind the lattice.
function paperCel(row,col){
  const y=[0,316,629,929,1246];
  const x=[[0,298,600,894,1263],[0,312,626,932,1263],
    [0,304,600,910,1263],[0,324,618,921,1263]][row];
  return [art.shrinePaper,x[col],y[row],x[col+1]-x[col],y[row+1]-y[row]];
}
// The same upraised hand signals a real visitor and a false plea.
// Its recoil follows the actual knock times, not a looping animation.
function callerShadow(g,v,w,h){
  const a=v.level.actors[0],side=a.lane;
  const t=v.age-a.start;
  if(t<0 || v.entered.length || (v.fight && !isFinite(v.seal)))return;
  const retreat=v.age-(v.leftTimes[0] ?? v.seal);
  const fade=1-smooth((retreat-.11)/.65);
  const approach=smooth(t/(v.level.knocks[0]-a.start));
  const pulse=reduced?0:Math.exp(-19*(v.age-v.rapAt));
  const sway=reduced?0:Math.sin(t*4)*.018;
  const size=h*(.47+.21*approach);
  g.save();
  g.globalAlpha=fade*smooth(t/.25)*(.52+.34*approach)*(1-.83*smooth(v.gap/.55));
  g.filter="brightness(.16) blur("+(1.6+3*(1-approach))+"px)";
  g.translate(w*(.5+side*(.115+.026*approach)),h*(.3-.21*approach+.19*(1-fade)));
  g.scale(side,1);
  if(isFinite(v.faceAt)){
    // A palm stays pressed to the paper, then slips down after the impact.
    const fall=smooth(retreat/.65);
    g.translate(w*.093,h*(.075+.34*fall));
    g.rotate(.92+fall*.44);
    g.drawImage(...paperCel(2,3),-size*.24,-size*.24,size*.48,size*.48);
  }else{
    g.scale(-1,1);
    g.rotate(sway-.048*pulse);
    g.drawImage(...paperCel(3,2),-size*.5,size*(.014*sway-.015*pulse),size,size);
  }
  g.restore();
}

// Register one eye at the seam. The door masks the portrait so a narrow
// opening shows the stare immediately, with the mouth revealed on widening.
function callerFace(g,v,w,h){
  const t=v.age-v.faceAt;
  const {role,lane}=v.level.actors[0];
  const eyeX=[0,.424,.525,.616][role],eyeY=[0,.28,.415,.37][role];
  const surge=reduced?0:smooth(t/.075)+.06*Math.sin(32*t)*Math.exp(-6*t);
  const size=Math.max(w,h)*(1.18+.21*surge);
  const turn=reduced?0:.12*Math.sin(6*t)*Math.exp(-2*t);
  const image=art.shrineReveal,s=image.width/2;
  g.save();
  g.fillStyle="#060406";g.fillRect(0,0,w,h);
  g.translate(w*.5,h*(.33+.035*turn));
  g.scale(lane,1);g.rotate(turn);
  Fright.portrait(g,reduced?null:t,image,role%2*s+4,Math.floor(role/2)*s+4,
    s-8,s-8,-size*eyeX,-size*eyeY,size,size);
  g.restore();
}

function paperShadows(g,v,w,h,gap){
  if(gap>=w*.473)return;
  const age=v.age,scene=v.level.scene;
  g.save();
  g.beginPath();
  for(const side of [-1,1]){
    const x=side<0?w*.026-gap:w*.526+gap;
    for(let i=0;i<6;i++)for(let j=0;j<7;j++)
      g.rect(x+i*w*.0754,h*(.031+j*.082),w*.069,h*.075);
  }
  g.clip();
  g.globalCompositeOperation="multiply";
  if(v.fight?.rescue && v.fight.launched)shrineRescue(g,v,w,h,null);
  else if(v.level.knocks)callerShadow(g,v,w,h);
  else for(const a of v.level.actors){
    if(age<a.start || v.entered.includes(a))continue;
    const ghost=a.kind==="G",since=age-a.at;
    if(ghost && v.left.length && age-v.leftTimes[0]<.59)continue;
    const lostAt=v.leftTimes[v.left.indexOf(a)];
    const snatched=lostAt!=null && v.level.actors.at(-1).kind==="G";
    const fade=ghost?1-smooth((since-.17)/.66):lostAt==null?1:1-smooth((age-lostAt-.17)/.64);
    if(!fade)continue;
    const u=Shrine.progress(a,age),depth=.27+.73*u*u;
    const step=u*(ghost?10:9);
    const tilt=reduced?0:Math.sin(step*Math.PI);
    const knock=v.level.plead && !ghost && since>-1.26;
    const armor=ghost && scene==="stretch";
    const neck=armor?smooth((since+2.45)/.48):0;
    const silhouette=armor || knock || snatched;
    const size=h*(.33+.64*depth);
    const x=w*(.5+a.lane*(.09+.115*depth))+.014*size*tilt;
    const y=h*(.325-.24*depth)+Math.abs(tilt)*size*.014;
    const cast=ghost && (!a.disguise || age>=a.reveal);
    const role=ghost && !cast?[0,1,6,3][a.role]:a.role;
    const pic=silhouette?paperCel(3,armor?Number(neck>.42):snatched?3:2):
      shrineSprite(role,cast,Math.floor(step*2)%4);
    const height=size*(armor?.83:knock?.74:1);
    const width=height*pic[3]/pic[4];
    g.save();
    g.globalAlpha=(.48+.44*depth)*(1-.65*smooth(gap/(w*.16)))*fade*smooth((age-a.start)/.25);
    g.filter="brightness(.16) blur("+(1+(1-depth)*3)+"px)";
    g.translate(x,y-.105*neck*h+(snatched?(age-lostAt)*h*.4:0));
    if(snatched)g.rotate(-a.lane*(age-lostAt)*.82);
    else if(knock)g.rotate(.053*Math.sin(21*since));
    // Keep the shoulders still while the helmet climbs past the paper ribs.
    if(armor && neck>.42){
      const [img,sx,sy,sw,sh]=pic;
      const base=height*.26+.12*h*neck;
      g.drawImage(img,sx,sy,sw,sh*.2,-width/2,0,width,height*.2);
      g.drawImage(img,sx,sy+sh*.2,sw,sh*.18,-width/2,height*.2-1,width,base-height*.2+2);
      g.drawImage(img,sx,sy+sh*.38,sw,sh*.62,-width/2,base,width,height*.62);
    }else g.drawImage(...pic,-width/2,0,width,height);
    g.restore();
  }
  g.restore();
}
function shojiFace(g,v,w,h,gap){
  const t=v.age-v.peekAt,pry=v.odd?.kind==="pry";
  if(!pry && (t<0 || t>1.03 || !gap))return;
  const u=pry?v.odd.progress:Shrine.unit(t/.61);
  const frame=Math.min(3,Math.floor(u*4));
  const size=h*(pry?.73+u*.4:.55+.1*u);
  const side=v.level.actors.at(-1).lane;
  const lunge=pry?1:smooth(t/.11)*(1-smooth((t-.69)/.34));
  g.save();
  g.globalAlpha=lunge;
  g.fillStyle="#050406dc";g.fillRect(0,0,w,h);
  g.translate(w/2+side*w*(.11+.14*(1-lunge)),h*(.34+.025*Math.sin(u*8)));
  g.scale(side,1);g.rotate(-.06+.1*u);
  g.drawImage(...paperCel(1,frame),-size*.5,-size*.5,size,size);
  g.restore();
}
function shojiClaws(g,v,w,h,gap){
  const side=v.level.actors.at(-1)?.lane;
  const t=v.age-v.ripAt;
  if(t>=0){
    const f=t<.17?0:t<.32?1:t<.44?2:t<.88?3:t<1.04?2:t<1.16?1:0;
    const s=Math.min(w*.39,h*.34)*(1+(reduced?0:.04*Math.sin(15*t)));
    g.save();
    g.translate(w/2+side*(gap+w*.139),h*.315);
    g.scale(side,1);
    g.shadowColor="#0c0505";g.shadowBlur=5;
    g.drawImage(...paperCel(0,f),-s*.5,-s*.51,s,s);
    g.restore();
  }
  const grip=v.odd || (v.fight && !v.fight.rescue?v.fight:null);
  if(!grip)return;
  const pry=!!v.fight || grip.kind==="pry",time=v.age-(v.fight?grip.start:pry?grip.start-.32:.32);
  if(time<0 || (!pry && time>1.08))return;
  for(const dir of [-1,1]){
    const u=time-(dir<0?0:.11);
    if(u<0)continue;
    const f=u<.085?0:u<.16?1:u<.3?2:pry && grip.progress>.58?3:2;
    const reach=1-smooth((v.age-v.seal)/.23);
    const s=h*(.22+(pry?.12*grip.progress:0))*reach;
    const jerk=reduced?0:.014*Math.sin(u*24);
    g.save();
    g.globalAlpha=pry?1:1-smooth((time-.69)/.39);
    g.translate(w/2+dir*gap,h*((dir>0?.52:.31)+jerk));
    g.scale(dir,1);
    g.shadowColor="#090403";g.shadowBlur=6;
    g.drawImage(...paperCel(2,f),-s*[.4,.29,.27,.18][f],-s*.5,s,s);
    g.restore();
  }
}

// The paired poses share a foot line. At the shove the visitor continues
// inside the hall, while the spirit keeps its own position outside.
function shrineRescue(g,v,w,h,entering){
  const a=v.level.actors[0],f=v.fight;
  if(!f){
    if(v.gap && !v.left.length)shrineFigure(g,a,v.age,w,h);
    return;
  }
  if(entering && v.entered.length)entering.push(a);
  const t=v.age-f.shove;
  const elapsed=v.age-f.start;
  const tug=reduced?0:Math.sin(elapsed*14)*.009+Math.sin(elapsed*5)*.012;
  const leap=isFinite(f.shove)?Shrine.unit(1-(f.end-v.age)/.52):0;
  const lift=Math.sin(Math.PI*leap);
  let row=a.role===1?0:1;
  let frame=t>=0?3:f.progress>.64?2:f.progress>.23?1:0;
  let size=.87+.045*f.progress,side=tug,ground=.973,lean=tug;
  if(t>=.24){
    row=leap>0?3:2;
    frame=leap>0?Math.min(3,Math.floor(leap*4)):t<.36?0:t<.51?1:t<.65?2:3;
    side=.23*(1-smooth((t-.24)/.47))-.056*lift;
    size=.84-.18*smooth((t-.24)/.32)+.91*leap*leap;
    ground=.97-.105*smooth((t-.24)/.24)-.13*lift+.36*leap*leap;
    lean=-.17*(1-smooth((t-.24)/.32));
  }
  const sx=[0,314,627,938,1254],sy=[0,314,627,939,1254];
  const rect=[art.shrineStruggle,sx[frame]+1,sy[row]+1,sx[frame+1]-sx[frame]-2,sy[row+1]-sy[row]-2];
  const span=size*h,x=w*(.5-a.lane*side),y=h*ground;
  g.save();
  g.translate(x,y);g.scale(-a.lane,1);
  // Project the same lunge onto the translucent panes, even on a
  // successful early seal. The body slides down after hitting the frame.
  if(!entering){
    const fall=smooth((v.age-f.end-.06)/.64);
    g.globalAlpha=.94*leap*(1-fall);
    g.filter="brightness(.09) blur("+(1.3+4*(1-leap))+"px)";
    g.drawImage(...rect,-span/2,h*.57*fall-span,span,span);
    g.restore();
    return;
  }
  g.fillStyle="#08050699";g.beginPath();g.ellipse(0,0,span*.26,span*.036,0,0,Math.PI*2);g.fill();
  g.save();g.scale(1,-.48);g.globalAlpha=.13;
  g.drawImage(...rect,-span/2,-span,span,span);g.restore();
  g.rotate(lean);
  g.filter="brightness("+(.88+.12*leap)+")";
  g.drawImage(...rect,-span/2,-span,span,span);
  g.restore();
}

function renderShrine(v){
  const g=busFrame.getContext("2d"),w=busFrame.width,h=busFrame.height;
  const age=v.age;
  if(v.caught)return shrineFace(g,v.caught.role,age-v.caught.at,v.caught.scare);
  const tall=layout.tall;
  const night=Shrine.clock(v);
  const dawn=smooth((night-.82)/.18);
  const width=Math.round(Math.min(w*(tall?.91:.72),h*.94));
  const left=(w-width)/2,top=Math.round(h*(tall?.154:.139)),bottom=tall?Math.round(h*.805):h;
  const high=bottom-top,wall=art.shrineHall;
  const hit=reduced || !isFinite(v.impact)?0:Math.sin((age-v.impact)*71)*Math.exp(-12*(age-v.impact));
  const light=v.odd && v.odd.kind!=="pry" && cursedLight(v);
  const aperture=Shrine.open(v);
  const gap=width*.477*aperture;
  g.save();g.fillStyle="#0d0907";g.fillRect(0,0,w,h);
  const rap=reduced || !isFinite(v.rapAt)?0:Math.sin((age-v.rapAt)*94)*Math.exp(-25*(age-v.rapAt));
  g.translate(hit*6,hit*3+rap*1.75);
  // Continue the wood on either side of the lintel on wide displays.
  const flank=Math.min(Math.max(left,h*.286),h*.48);
  if(left>flank){
    g.drawImage(wall,0,0,66,1024,0,0,left-flank+1,bottom);
    g.drawImage(wall,1470,0,66,1024,w-left+flank-1,0,left-flank+1,bottom);
  }
  g.drawImage(wall,0,0,302,1024,left-flank,0,flank,bottom);
  g.drawImage(wall,1235,0,301,1024,w-left,0,flank,bottom);
  g.drawImage(wall,302,0,933,142,left,0,width,top+1);
  if(tall){
    g.drawImage(wall,308,700,920,316,0,bottom,w,h-bottom);
    g.fillStyle="#100a06a0";g.fillRect(0,bottom,w,h-bottom);
  }
  if(light){
    g.fillStyle="rgba(2,1,6,"+((.8+.2*light.dark)*light.fade)+")";g.fillRect(0,0,w,h);
  }
  g.save();g.translate(left,top);g.beginPath();g.rect(0,0,width,high);g.clip();
  shrineStill(g,art.shrineYard,1,width,high);
  if(dawn)shrineStill(g,art.shrineDawn,dawn,width,high);
  const flash=age-v.level.lightning;
  if(!reduced && flash>0 && flash<.34){
    g.fillStyle=flash<.12?"#ceddf270":"#03050a85";g.fillRect(0,0,width,high);
  }
  if(!reduced && dawn<1){
    g.strokeStyle="rgba(216,228,234,"+(.16*(1-dawn))+")";g.beginPath();
    for(let i=0;i<135;i++){
      const y=(grainAt(i,45)*high+age*(290+grainAt(i,32)*250))%high;
      const x=grainAt(i,30)*(width+60)-y*.08;
      g.moveTo(x,y);g.lineTo(x-1,y+10);
    }
    g.stroke();
    // Short reflections break up where the rain strikes the path.
    for(let i=0;i<24;i++){
      const r=(age*1.65+grainAt(i,132))%1;
      const x=width*(.19+.62*grainAt(i,43)),y=high*(.65+.35*grainAt(i,95));
      g.strokeStyle="rgba(205,216,220,"+(.22*(1-r)*(1-dawn))+")";
      g.beginPath();g.ellipse(x,y,12*r,2.3*r,0,0,Math.PI*2);g.stroke();
    }
  }
  const entering=[];
  if(light)shrineHaunting(g,v,width,high,light);
  else if(v.level.scene==="rescue")shrineRescue(g,v,width,high,entering);
  else for(let i=v.level.actors.length-1;i>=0;i--){
    const a=v.level.actors[i];
    if(a.kind==="H" && v.entered.includes(a))entering.push(a);
    else if(gap>0 && v.level.scene==="mimic"){
      if(isFinite(v.faceAt))callerFace(g,v,width,high);
      else shrineFigure(g,{...a,kind:"H",role:3},age,width,high);
    }else if(!v.odd && gap>0){
      const left=v.leftTimes[v.left.indexOf(a)];
      if(left!=null){
        const u=smooth((age-left)/.58);
        g.save();g.globalAlpha=1-u;
        g.translate(a.lane*width*u*.3,high*u*.22);
        shrineFigure(g,a,a.at,width,high,1-u*.33);
        g.restore();
      }else shrineFigure(g,a,Math.min(age,a.at),width,high);
    }
  }
  shojiFace(g,v,width,high,gap);
  g.shadowColor="#000";g.shadowBlur=14;
  g.drawImage(wall,302,143,467,881,-gap,0,width/2+.6,high);
  g.drawImage(wall,769,143,466,881,width/2+gap,0,width/2+.6,high);
  g.shadowBlur=0;
  if(!light)paperShadows(g,v,width,high,gap);
  shojiClaws(g,v,width,high,gap);
  const shock=age-v.impact;
  if(!reduced && shock<.32){
    g.fillStyle=shock<.045?"#fee4b537":"rgba(10,1,0,"+(.54*(1-smooth(shock/.32)))+")";
    g.fillRect(-w,-h,w*3,h*3);
  }
  if(light){
    // The last rush hits the paper from outside. Only the translucent
    // upper panes catch the silhouette, never the wooden kickboard.
    const since=age-v.seal;
    if(since>.21 && since<1.22){
      const ghost=v.level.actors[0];
      const rect=shrineSprite(ghost.role,true,2);
      const size=high*1.13,span=size*rect[3]/rect[4];
      g.save();
      g.beginPath();g.rect(0,0,width,high*.606);g.clip();
      g.globalAlpha=.8*smooth((since-.21)/.13)*(1-smooth((since-.5)/.72));
      g.filter="brightness(0) blur(4px)";
      g.drawImage(...rect,(width-span)/2,high*(.025+.2*smooth((since-.45)/.76)),span,size);
      g.restore();
    }
    const shock=1-smooth((age-v.odd.fault)/.34);
    if(shock){
      g.fillStyle="rgba(127,19,4,"+shock*.4+")";g.fillRect(0,0,width,high);
    }
    if(light.dark){
      g.fillStyle="rgba(1,1,4,"+light.dark+")";g.fillRect(0,0,width,high);
    }
  }
  g.restore();
  // Having crossed the sill, a guest passes in front of the panels.
  g.save();g.translate(left,top);
  for(const a of entering){
    const crossed=v.entryTimes[v.entered.indexOf(a)];
    shrineFigure(g,a,a.at+age-crossed,width,high);
  }
  g.restore();g.restore();
  const radius=tall?Math.min(w*.137,h*.083):Math.min(left*.416,h*.126);
  shrineClock(g,tall?w*.5:left-Math.min(left/2,h*.24),tall?h*.902:h*.44,radius,night-(light?.rewind??0),light?.fade);
}

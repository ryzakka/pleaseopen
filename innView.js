// The hall, sliding screens and both guest rooms share a square negative.
function innTile(g,tile,x,y,w,h){
  const img=art.inn,d=img.width/2;
  g.drawImage(img,(tile%2)*d+2,Math.floor(tile/2)*d+2,d-4,d-4,x,y,w,h);
}
function innPhoto(g,tile,scale=1){
  const {width:w,height:h}=g.canvas,side=Math.max(w,h)*scale;
  innTile(g,tile,(w-side)/2,(h-side)/2,side,side);
}
// The four rows of the inn atlas have separate foot lines and hand spans.
// Crop each pose by its own height to keep heads level through a stride.
const innPoses=[
  [[89,0,159,310],[386,0,183,310],[650,0,259,310]],
  [[40,350,244,260],[343,345,263,266],[644,323,285,295]],
  [[93,626,151,311],[384,626,183,311],[638,626,273,311]],
  [[91,940,140,314],[371,940,193,314],[633,940,299,314]]
];
function innFace(g,role,t,scare){
  if(role<4)return shrineFace(g,role,t,scare);
  const {width:w,height:h}=g.canvas,i=role-4,still=reduced||!scare;
  const delay=Inn.hit(i,scare),age=t-delay;
  g.save();g.fillStyle="#050304";g.fillRect(0,0,w,h);
  if(!still && age<0){
    // A moment of recognition, then the cut lands on the cry.
    const u=t/delay,H=h*(i===1?.88:1.32);
    innFigure(g,{kind:"G",role},w/2,h*(i===1?1.04:1.45),H,2,false,0,true);
    g.fillStyle="rgba(5,2,1,"+(.23+.77*smooth((u-.44)/.54))+")";g.fillRect(0,0,w,h);
  }else{
    const j=still?0:Math.exp(-age*6)*Math.sin(age*60);
    const hit=still?0:1-smooth(age/.21);
    const punch=still?0:smooth((age-.28)/.1)*(1-smooth((age-.39)/.44));
    const z=Math.max(w*.94,h)*(1.06+.21*hit+punch*[.2,.36,.18,.29][i]);
    g.translate(w*.5+j*w*.024,h*.5+hit*h*[.09,.26,-.15,.04][i]);
    g.rotate(j*.074+hit*[.07,-.1,.31,-.19][i]);
    Fright.portrait(g,still?null:age,art.innHaunts,942,[0,314,628,942][i],312,309,
      -z*[.5,.49,.54,.5][i],-z*[.48,.49,.41,.54][i],z,z);
    if(!still){
      g.fillStyle="rgba(4,1,1,"+smooth((t-1.15)/.3)+")";g.fillRect(-2*w,-2*h,4*w,4*h);
    }
  }
  g.restore();
}
function innSprite(role,frame,ghost=false,attack=false){
  if(ghost && role>=4)return [art.innHaunts,...innPoses[role-4][attack?2:frame%2]];
  return ghost || role>=4?shrineSprite(ghost?role:[2,3,5,7][role-4],ghost,frame):ropeSprite(role,frame);
}
function innKey(open,recall,fill=0){
  shrineSwitch(open||recall,el("key"));
  if(fill||recall){
    const g=el("key").getContext("2d");
    g.save();g.lineWidth=9;g.strokeStyle="#ffdda2";
    g.beginPath();g.arc(96,96,82,-Math.PI/2,(2*(recall?1:fill)-.5)*Math.PI);g.stroke();g.restore();
  }
}
function innFigure(g,a,x,feet,h,phase,shadow=false,tilt=0,attack=false){
  const ghost=a.kind==="G";
  const frame=shadow?1:Math.floor(phase)%4;
  const [sheet,sx,sy,sw,sh]=innSprite(a.role,frame,ghost,attack);
  const w=h*sw/sh;
  g.save();
  const stride=reduced?0:Math.sin(phase*Math.PI*.5);
  g.translate(x+w*.025*stride,feet-h*.016*Math.abs(stride));
  if(tilt)g.rotate(tilt);
  if(shadow){
    g.globalAlpha*=ghost?.81:.65;
    g.filter="brightness(0) blur(3px)";
  }else{
    g.save();g.scale(h*.23,h*.035);
    const shade=g.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,"#090503e0");shade.addColorStop(1,"#09050300");
    g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
    g.filter="brightness(.88) sepia(.13)";
  }
  g.drawImage(sheet,sx,sy,sw,sh,-w/2,-h,w,h);
  g.restore();
}
// Stage a sighting before the player reaches the next door. Only this
// corridor clock advances here. Room timers don't start behind a blackout.
function innHall(g,l,u){
  const {width:w,height:h}=g.canvas,par=l.passage;
  const scale=reduced?1:1.04+(par?.29:.64)*u;
  if(!par){innPhoto(g,0,scale);return;}
  const {kind,lane}=par;
  const side=Math.max(w,h)*scale;
  const span=Math.min(w,h*1.42);
  const body=Math.min(h,w*1.68);
  const pulse=(t,d=.1)=>smooth((u-t)/.031)*(1-smooth((u-t-.046)/d));
  const j=reduced?0:pulse(.67,.12)*Math.sin(u*154);
  g.save();
  g.translate(span*.013*j,h*.022*j);
  innPhoto(g,0,scale);
  const black=level=>{
    g.fillStyle="rgba(3,2,6,"+level+")";g.fillRect(-10,-10,w+20,h+20);
  };
  const rise=smooth((u-.07)/.14),end=1-smooth((u-.7)/.089);
  const dash=smooth((u-.44)/.285);
  const near=reduced?.39:dash;
  const vanish=rise*end;
  const floor=h*.5+side*.05;
  function figure(role,x,size,p,attack=false,alpha=1,angle=0){
    size*=body/h;
    const a={kind:"G",role},feet=floor+size*(role===5?.83:.47);
    g.save();g.globalAlpha*=alpha*vanish;
    // The same painted pose is broken into the polished boards below.
    g.save();g.translate(0,feet);g.scale(1,-.47);g.globalAlpha*=.21;
    innFigure(g,a,x,0,size,p,false,angle,attack);
    g.restore();
    innFigure(g,a,x,feet,size,p,false,angle,attack);
    g.restore();
  }
  black(.22*vanish);
  if(kind==="paper"){
    for(const [i,time] of [.13,.27,.43,.61].entries()){
      const dir=i<2?lane:-lane;
      const power=smooth((u-time)/.035)*(1-smooth((u-time-.103)/.125));
      if(!power)continue;
      const size=span*(.14+i*.044);
      g.save();g.globalAlpha=.82*power;
      g.translate(w*.5+dir*span*(.31+i*.02),h*(i%2?.39:.56));
      g.scale(dir,1);g.rotate(.22);g.filter="brightness(.04) blur(2px)";
      g.drawImage(...paperCel(0,i),-size/2,-size/2,size,size);g.restore();
    }
    if(u>.53)figure(4,w*.5-lane*span*(.32-.29*near),h*(.54+near*.47),u*12,true,smooth((u-.53)/.11),-.17*lane);
  }else if(kind==="guests"){
    for(const [i,role] of [2,4,0,6,3].entries()){
      const p=clamp((u-.06*i-.07)/.48);
      if(p>0 && p<1)figure(role,w*.5+lane*span*(p-.5)*.59,h*(.26+.084*i),p*8,false,Math.sin(Math.PI*p),lane*.08);
    }
    if(u>.48)figure(7,w*.5,h*(.27+.84*near*near),u*18,u>.62,smooth((u-.48)/.12));
  }else if(kind==="crawl"){
    const p=smooth((u-.1)/.58),z=body*(.12+.24*p+.87*near*near);
    g.save();g.globalAlpha=vanish;
    const x=w*.5+lane*span*.08*Math.sin(11*u);
    // The palms land on the beam and the head passes over the lens.
    innFigure(g,{kind:"G",role:5},x,floor-z*.93,z,16*u,false,Math.PI,u>.607);
    g.restore();
  }else if(kind==="drowned"){
    const step=reduced?.25:u<.36?0:u<.58?.25:1;
    figure(6,w*.5+lane*span*(step===.25?.14:-.035),h*(.22+.62*step+.45*near),1,u>.63);
    if(!reduced)black(Math.max(pulse(.29),pulse(.51)));
  }else if(kind==="porter"){
    // A grin appears against the post at the edge of the player's vision.
    const x=w*.5+lane*span*(.58-.25*smooth((u-.17)/.17)-.32*near);
    figure(7,x,h*(.78+.68*near),u*13,u>.535,1,-lane*.25*(1-near));
  }else{
    const p=1/(1+4*(1-near));
    figure(4,w*.5+lane*span*(.15-.19*p),h*(.08+p*1.17),u*10+near*4,u>.57,1,lane*.06);
  }
  if(!reduced)black(Math.max(.22*pulse(.17),pulse(.695,.069)));
  g.restore();
}
// Back through a side doorway, keeping the actual pursuer in view until
// the paper screens meet. No room occupants are staged inside the refuge.
function innPursuit(g,v){
  const {width:w,height:h}=g.canvas,{mode:m,time:t,age,level:l}=v;
  const {actor,start}=l.chase,dir=actor.lane;
  const incoming=m==="arrive",duck=m==="duck",running=incoming||m==="chase";
  const bracing=m==="fight",won=m==="repelled";
  const step=running?age:0;
  const enter=running?0:duck?smooth(t/.39):1;
  const swing=duck?smooth((t-.21)/.33):running?0:1;
  const hit=age-v.impact,shock=reduced?0:Math.exp(-hit*10)*Math.cos(hit*51);
  const pulse=bracing && !v.p.done && v.p.time>=v.p.start;
  const wave=pulse?v.p.stages[v.p.index]:null;
  const force=wave?1-v.p.hits/wave.n:0;
  const pressure=bracing?.025+.077*v.danger+.068*force:0;
  const forced=m==="forced"?(.16+.64*smooth(t/.28)):0;
  const width=Math.min(w*.97,h*.99),height=Math.min(h*.96,width*1.46);
  const top=(h-height)*.42;
  const gap=(w*.57)*(1-swing)+width*(pressure+forced)*.5;
  const centre=w*.5+(reduced?0:dir*w*.14*Math.sin(enter*Math.PI));
  g.save();
  g.fillStyle="#070504";g.fillRect(0,0,w,h);
  if(!reduced){
    const bob=Math.sin(step*23)*(incoming?.004:.011);
    g.translate(w*.5+shock*5,h*(.5+Math.abs(bob))+shock*4);
    g.rotate(.014*shock+dir*(bob+.074*Math.sin(enter*Math.PI)));
    g.translate(-w*.5,-h*.5);
  }
  if(enter){
    innPhoto(g,l.hall===2?3:2);
    g.fillStyle="#12070570";g.fillRect(0,0,w,h);
    g.save();g.beginPath();
    const frame=width+(w-width)*(1-enter);
    g.rect(centre-frame*.5,top*enter,frame,h-(h-height)*enter);g.clip();
  }
  const p=incoming?0:running?v.danger:duck?v.danger+(1-v.danger)*smooth(t/.55):1;
  const z=reduced?1:1.19-.13*p+.06*enter;
  innPhoto(g,0,z);
  const span=Math.min(h,w*1.65);
  const crawl=actor.role===5;
  const depth=1/(1+4.7*(1-p));
  const size=span*(crawl?.82:1.29)*depth;
  const floor=h*.5+.05*Math.max(w,h)+size*(crawl?.74:.45);
  const lean=actor.role===6?.14:actor.role===7?-.1:.035;
  const x=centre+dir*width*(1-p)*(.18+.066*Math.sin(p*11));
  if(swing<1){
    const phase=incoming?0:Math.max(0,age-start)*9+3*p;
    g.save();g.globalAlpha=smooth((age-.08)/.41);
    innFigure(g,actor,x,floor,size,phase,false,dir*lean*(1-p),p>.76);
    g.restore();
    if(!reduced && !incoming){
      const dusk=.21*depth+.48*(1-smooth(t/.18))*(running?1:0);
      g.fillStyle="rgba(17,0,2,"+dusk+")";g.fillRect(0,0,w,h);
    }
  }else{
    // The eye and jaw behind the widening slit belong to the same actor.
    const face=actor.role-4;
    const push=forced?smooth(t/.28):0;
    const d=width*(.59+.08*v.danger)+height*.7*push;
    const y=top+height*(crawl?.36:.09)*(1-push)-height*.13*push+shock*6;
    g.fillStyle="#0b0303ce";g.fillRect(0,0,w,h);
    g.save();g.filter="brightness(.74)";
    g.drawImage(art.innHaunts,942,[0,314,628,942][face],312,309,
      centre-d*(.5+dir*.085*(1-push)),y,d,d);
    const shade=g.createLinearGradient(0,y,0,y+d);
    shade.addColorStop(0,"#090404");shade.addColorStop(.16,"#09040400");
    shade.addColorStop(.71,"#09040400");shade.addColorStop(1,"#090404");
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    g.restore();
  }
  if(enter)g.restore();
  if(enter){
    // Each impact displaces the leaves. The next burst pushes them apart
    // again and every correct tap counters part of that pressure.
    const d=art.inn.width/2;
    const stress=bracing || forced ? v.danger : 0;
    for(const side of [-1,1]){
      const edge=centre+side*(gap+width*.012*shock);
      g.save();
      g.beginPath();g.rect(centre-width/2,top,width,height);g.clip();
      const left=edge+(side<0?-width*.5:0);
      g.drawImage(art.inn,d+(side<0?1:d/2),2,d/2-1,d-4,left,top,width*.5+1,height);
      g.beginPath();g.rect(left,top,width*.5,height);g.clip();
      g.fillStyle="rgba(35,6,0,"+(.16+stress*.31)+")";
      g.fillRect(left,top,width*.5,height);
      if(swing>.75){
        g.globalAlpha=(won?1-smooth(t/.48):1)*smooth((swing-.75)/.25);
        innFigure(g,actor,centre,top+height*1.28,height*1.11,1,true,0,true);
        g.translate(edge,top);g.scale(side,1);
        const grip=Math.min(3,Math.floor(stress*4)+Number(pulse));
        const sz=width*(.23+.056*stress+.025*shock);
        if(side===dir)g.drawImage(...paperCel(0,grip),width*.075,height*.39-sz*.5,sz,sz);
      }
      g.restore();
      if(side!==dir && (bracing || forced)){
        const sz=width*(.165+.044*stress);
        g.save();g.translate(edge,top+height*.54);g.scale(-side,1);
        g.drawImage(...paperCel(2,Math.min(3,1+Math.floor(stress*3))),-sz*.43,-sz*.5,sz,sz);
        g.restore();
      }
    }
  }
  if(won){
    g.fillStyle="rgba(5,2,1,"+smooth((t-.32)/.33)+")";g.fillRect(0,0,w,h);
  }
  g.restore();
}
function innScene(g,v){
  const {width:w,height:h}=g.canvas,l=v.level,m=v.mode,t=v.time;
  if(m==="caught")return innFace(g,v.threat.role,t,v.threat.scare);
  if(l.chase && (["arrive","chase","duck","forced"].includes(m) ||
    m==="fight" || (m==="repelled" && t<.65)))return innPursuit(g,v);
  const moving=m==="arrive",u=moving?t/l.approach:1;
  const turn=l.passage?.78:.58;
  const approach=moving?smooth((u-turn)/(1-turn)):m==="depart"?1-smooth(t/l.departure):m==="dawn"?0:1;
  const step=moving&&!reduced?Math.sin((l.passage?12:6)*Math.PI*u):0;
  g.save();g.fillStyle="#080506";g.fillRect(0,0,w,h);
  g.translate(step*2,Math.abs(step)*3);
  if(moving)innHall(g,l,u);
  else innPhoto(g,0,reduced?1:1.04);
  if(m==="dawn"){
    g.fillStyle="rgba(255,215,156,"+.55*smooth(t/3)+")";g.fillRect(0,0,w,h);
  }
  if(!approach){g.restore();return;}
  const tall=w/h<1.07;
  const W=Math.min(h*.88,w*.97),H=tall?Math.min(h*.692,W*1.32):h*.88;
  const top=(h-H)*(tall?.36:.75),left=(w-W)/2;
  g.globalAlpha=approach;
  const shock=reduced?0:Math.exp(-9*(v.age-v.impact))*Math.sin(v.age*67);
  g.translate(w*.5+shock*5,h*.5+shock*3);
  if(!reduced){
    const zoom=1+.12*(approach-1);
    g.scale(zoom,zoom);g.translate((l.number%2?1:-1)*w*.32*(1-approach),0);
  }
  g.translate(-w*.5,-h*.5);
  // Use the outside posts and paper leaves as the sliding wall pockets.
  const d=art.inn.width/2,span=Math.max(left,W*.48);
  g.fillStyle="#110905";g.fillRect(-w,-h,w*3,h*3);
  for(const x of [left-span,left+W])innTile(g,1,x,top,span,H);
  const floor=Math.max(1,h-top-H);
  g.drawImage(art.inn,2,d*.78,d-4,d*.215,0,top+H,w,floor);
  g.fillStyle="#100805c9";g.fillRect(0,0,w,h);
  g.translate(left,top);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  const curse=m==="fight"||m==="omen";
  const opening=v.open;
  const gap=W*.48*opening;
  const inside=Math.max(W,H);
  innTile(g,l.hall,(W-inside)/2,(H-inside)*.55,inside,inside);
  if(l.dark){
    g.fillStyle="rgba(3,4,10,"+(.19+(reduced?0:.12*Math.sin(v.age*8)))+")";
    g.fillRect(0,0,W,H);
  }
  if(!curse && !v.defeated && opening>0){
    for(const a of l.actors.slice().reverse()){
      if(v.entered.includes(a))continue;
      const ghost=a.kind==="G";
      const p=ghost?v.danger:clamp((v.walk-a.start)/(a.at-a.start));
      const depth=1/(1+3.4*(1-p));
      const lunge=ghost && a.role>=4 && p>.72;
      const rush=reduced?0:smooth((p-.72)/.18);
      const swerve=!ghost||reduced?0:a.role===7?.17*(1-rush):a.role===5?.063*Math.sin(p*15):0;
      const x=W*(.5+a.lane*(.12-.07*p+swerve));
      const crawl=ghost && a.role===5;
      const size=H*depth*(ghost?(crawl?.55:.98):.93);
      const lean=ghost && a.role===6 ? a.lane*.13*(1-rush):0;
      const pace=ghost?(crawl?13:a.role===6?5:9):2*Rope.gait(a);
      innFigure(g,a,x,H*(.57+.44*depth),size,p*pace,false,lean,lunge);
    }
  }
  const seam=W/2;
  const shake=shock*W*.022;
  for(const side of [-1,1]){
    const sx=d+(side<0?1:d/2);
    const x=seam+(side<0?-seam:0)+side*(gap+shake);
    g.drawImage(art.inn,sx,2,d/2-1,d-4,x,0,seam+1,H);
  }
  if(!opening&&!v.defeated && m!=="shut"){
    g.save();g.beginPath();g.rect(0,0,W,H*.802);g.clip();
    for(const [i,a] of l.actors.entries()){
      const lane=(i-(l.actors.length-1)*.5)*.235;
      const sway=reduced?0:Math.sin(v.age*2+i)*.01;
      const ghost=a.kind==="G",high=ghost&&l.odd==="rafters"&&!reduced;
      const size=H*(ghost?(a.role===5?.53:.91):.78);
      innFigure(g,a,W*(.5+lane+sway),high?0:H*(1.03+sway),size,v.age*2,true,high?Math.PI:0);
    }
    g.restore();
  }
  if(curse&&opening>0){
    const p=v.danger;
    // Rotate around the body centre as the figure drops from the beam.
    const drop=l.odd==="rafters" ? smooth((p-.53)/.09) : 1;
    const angle=reduced ? 0 : Math.PI*(1-drop);
    const size=H*(.28+.85*p*p)*(v.threat.role===5?.62:1);
    const x=W*(.5+(l.odd==="returning"?.25*Math.sin(14*p)*(1-p):0));
    g.save();g.beginPath();g.rect(seam-gap,0,2*gap,H);g.clip();
    const mid=(size*.5+H*.01)*(1-drop)+(H*(.67+.43*p)-size*.5)*drop;
    const reach=size*.5;
    innFigure(g,v.threat,x-reach*Math.sin(angle),mid+reach*Math.cos(angle),size,p*16,false,angle,p>.78);
    g.restore();
  }
  if(l.odd==="blackout" && m==="omen" && t>.14 && t<1.43){
    g.fillStyle="#030206ed";g.fillRect(0,0,W,H);
  }
  g.restore();
  // Once across the sill, the guest passes in front of the sliding leaves.
  if(v.lastExit){
    const a=v.lastExit.actor,p=clamp((v.age-v.lastExit.at)/.53);
    if(p<1)innFigure(g,a,W*(.5+a.lane*(.05+1.21*smooth(p))),H*(1.01+.75*p),H*(.93+1.21*p),2*Rope.gait(a)+p*3);
  }
  g.fillStyle="#150e09";g.fillRect(-4,-6,W+8,8);
  const tag=Math.min(top*.76,W*.115);
  g.fillStyle="#301e12";g.fillRect(seam-tag*1.56,-tag*1.13,tag*3.12,tag);
  g.strokeStyle="#997048";g.strokeRect(seam-tag*1.56,-tag*1.13,tag*3.12,tag);
  g.textAlign="center";g.textBaseline="middle";g.font="bold "+tag*.8+"px Mono";
  g.fillStyle="#dfc395";g.fillText(String(l.number),seam,-tag*.62);
  if(m==="repelled"){
    g.fillStyle="rgba(5,2,1,"+(1-smooth((t-.65)/.47))+")";
    g.fillRect(-left,-top,w,h);
  }
  g.restore();
}

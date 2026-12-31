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
  const g=el("key").getContext("2d");
  g.save();g.clearRect(0,0,192,192);g.translate(96,96);
  g.beginPath();g.arc(0,0,96,0,2*Math.PI);g.clip();
  g.drawImage(art.shrineClock,-96,-96,192,192);
  const lacquer=g.createRadialGradient(-24,-36,2,0,0,77);
  lacquer.addColorStop(0,"#ad4826");lacquer.addColorStop(.85,"#60190f");lacquer.addColorStop(1,"#240903");
  g.fillStyle=lacquer;g.strokeStyle="#bf945f";g.lineWidth=3;
  g.beginPath();g.arc(0,0,73,0,2*Math.PI);g.fill();g.stroke();
  g.shadowColor="#160300";g.shadowBlur=6;g.shadowOffsetY=3;
  g.fillStyle="#ffe2a0";g.font="bold 89px Mincho, Japanese, serif";
  g.textAlign="center";g.textBaseline="middle";g.fillText("閉",0,5);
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
  const lane=a.lane*(.052+.078*p+past*1.08);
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
  const light=v.odd && cursedLight(v);
  const aperture=smooth(Shrine.open(v));
  const gap=width*.477*aperture;
  g.save();g.fillStyle="#0d0907";g.fillRect(0,0,w,h);
  g.translate(hit*6,hit*3);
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
  if(v.odd)shrineHaunting(g,v,width,high,light);
  else for(let i=v.level.actors.length-1;i>=0;i--){
    const a=v.level.actors[i];
    if(a.kind==="H" && v.entered.includes(a))entering.push(a);
    else if(isFinite(v.seal) && age>v.seal+Shrine.slide)continue;
    else shrineFigure(g,a,Math.min(age,v.seal),width,high);
  }
  g.shadowColor="#000";g.shadowBlur=14;
  g.drawImage(wall,302,143,467,881,-gap,0,width/2+.6,high);
  g.drawImage(wall,769,143,466,881,width/2+gap,0,width/2+.6,high);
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
  for(const a of entering)shrineFigure(g,a,age,width,high);
  g.restore();g.restore();
  const radius=tall?Math.min(w*.137,h*.083):Math.min(left*.416,h*.126);
  shrineClock(g,tall?w*.5:left-Math.min(left/2,h*.24),tall?h*.902:h*.44,radius,night-(light?.rewind??0),light?.fade);
}

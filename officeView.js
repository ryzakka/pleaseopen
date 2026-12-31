// Frames stay in atlas pixels. The bottom row of the rear sheet is the
// accounting desk, before and after the heads turn.
function officeFrame(role,phase,ghost=false,rear=false) {
  const step=Math.floor(phase/2)%2;
  if(ghost && role===4)return [art.shinjoCargo,632+step*313,840,304,411];
  if(role>=6) {
    // Each new apparition has two poses of its own, split across the
    // bottom strips of the front and rear sheets.
    const back=ghost ? role>=9 : rear;
    return [back ? art.shinjoBack : art.shinjoShift,
      (role%3*2+step)*209+3,(ghost ? 2 : role>=9 ? 1 : 0)*418+6,203,409];
  }
  const col=ghost ? role : role%3*2+step;
  const row=ghost ? 2 : Math.floor(role/3);
  return [rear && !ghost ? art.shinjoRear : art.shinjoStaff,col*209+3,row*418+6,203,409];
}
function officePhoto(g,hall,w=g.canvas.width,h=g.canvas.height) {
  const sw=410*Math.min(1,w/h),sh=410*Math.min(1,h/w);
  g.drawImage(art.shinjoRooms,(hall%3+.5)*418-sw/2,(Math.floor(hall/3)+.5)*418-sh/2,
    sw,sh,0,0,w,h);
}
function officeLesson(g) {
  const {width:w,height:h}=g.canvas;
  officePhoto(g,0);
  g.save();
  const [img,x,y,sw,sh]=officeFrame(6,0);
  g.drawImage(img,x,y,sw,sh,w*.54,h*.045,h*.54,h*1.09);
  const [mask,mx,my,mw,mh]=officeFrame(6,0,true);
  const pane=[w*.45,h*.16,h*.18,h*.27];
  g.fillStyle="#091114";g.fillRect(...pane);
  g.beginPath();g.rect(...pane);g.clip();
  g.globalAlpha=.76;
  g.drawImage(mask,mx,my,mw,mh,w*.45-h*.08,h*.175,h*.34,h*.68);
  g.strokeStyle="#8d8467";g.lineWidth=8;g.strokeRect(...pane);
  g.restore();
}
function officeWindows(level,age) {
  const hall=level.hall;
  const time=reduced ? 0 : age;
  if([0,1,4,6,8].includes(hall)) {
    const y=[165,130,0,0,156,0,86,0,185][hall];
    for(let i=0;i<112;i++) {
      const u=(grainAt(i,41)+time*(1.7+i%4*.23))%1;
      const x=300+grainAt(45,i)*356-6*u;
      ctx.fillStyle="#ccddee4a";
      ctx.fillRect(x,y+u*(279-y),1,6+i%6);
      if(i%9===0) {
        ctx.fillStyle="rgba(255,170,85,"+(.32+.31*Math.sin(i+time*2))+")";
        ctx.fillRect(x+6*u,235+grainAt(33,i)*37,2,3);
      }
    }
  }
  if(hall===1)oddGlow(544,165,18,"#ff5a3d89");
  if(hall===5)for(const x of [236,722])oddGlow(x,111,111,"#fd281185");
  if(hall===0 || hall===6) {
    for(const x of [283,673])oddGlow(x,306,74,"#30e8b237");
  }
  if(!reduced) {
    const cycle=(time+level.floor*.73)%6.33;
    if(cycle<.29) {
      ctx.fillStyle="rgba(2,3,8,"+(.32*(1-cycle/.29))+")";
      ctx.fillRect(180,0,600,540);
    }
  }
}

// Background incidents only. None crosses the lift threshold or counts as
// a passenger. Each action has a visible lead-in and one audible contact.
function officeIncident(level,time) {
  const event=level.officeEvent;
  if(!event || time<0 || time>3.75)return;
  const turn=time>=1.84;
  const progress=smooth((time-.88)/1.1);
  const after=smooth((time-1.84)/.66);
  ctx.save();
  ctx.globalAlpha=smooth((3.75-time)/.77);
  const figure=(frame,x,feet,height,light)=>{
    ctx.save();
    ctx.translate(x,0);
    ctx.scale(1/layout.aspect,1);
    sprite(frame,0,feet,height,light);
    ctx.restore();
  };
  if(event==="typing") {
    for(const dir of [-1,1]) {
      ctx.save();
      ctx.translate(480,312);
      ctx.scale(dir,1);
      ctx.filter="brightness("+ (turn?.82:.54) +")";
      ctx.drawImage(art.shinjoRear,turn?630:2,899,620,353,9,-100,170,100);
      ctx.restore();
      oddGlow(480+dir*137,263,63,turn?"#e435234d":"#4ffff332");
    }
  } else if(event==="copier") {
    oddGlow(293,233,144,"#75ffde9c");
    ctx.fillStyle="#cdfdec";
    ctx.fillRect(225,213+progress*31,126,4);
    for(let i=0;i<3;i++) {
      const u=smooth((time-.81-i*.34)/1.9);
      if(!u)continue;
      ctx.save();
      ctx.translate(275+(reduced?70:89*u)+i*16,260+u*u*171);
      ctx.rotate((i-1)*.42+(reduced?0:Math.sin(u*7)*.22));
      const r=21+u*13;
      ctx.fillStyle="#c2c1b5";
      ctx.fillRect(-r,-r,r*2,r*2.4);
      ctx.filter="grayscale(1) brightness(3.2) contrast(.83)";
      ctx.drawImage(art.shinjoFear,5+627*(i%2),5+627*(i>>1),617,617,-r*.9,-r*.9,r*1.8,r*1.8);
      ctx.fillStyle="#191d1d";ctx.fillRect(-r*.72,r,r*1.41,2);
      ctx.font="bold 9px Mono";ctx.textAlign="center";
      ctx.fillText("操作員  02:46",0,r*1.24,r*1.7);
      ctx.restore();
    }
  } else if(event==="phones") {
    for(let i=0;i<6;i++) {
      const x=480+(i%2?1:-1)*(150-17*Math.floor(i/2));
      const y=325-19*Math.floor(i/2);
      if(!reduced && Math.sin(time*11+i*2)<0)continue;
      oddGlow(x,y,52,"#ff3517cd");
      ctx.fillStyle="#ffbc78";ctx.fillRect(x-4,y,8,4);
    }
  } else if(event==="watchers" && turn) {
    // Keep the skyline visible through the windows. Figures appear
    // behind the mullions, their feet obscured by the far window sill.
    ctx.save();
    ctx.beginPath();ctx.rect(314,141,332,128);ctx.clip();
    for(let i=0;i<9;i++) {
      const x=333+i*37;
      if(!reduced && time<1.84+Math.abs(i-4)*.08)continue;
      figure(officeFrame(i,0,true),x,306,95+grainAt(23,i)*37,.81);
    }
    ctx.fillStyle="#071d2d4f";ctx.fillRect(314,141,332,128);
    ctx.fillStyle="#050b10";
    for(const x of [359,480,601])ctx.fillRect(x-3,141,6,128);
    ctx.restore();
  } else if(event==="archive") {
    // The fluorescent lights die one bank at a time. A line of records
    // clerks is waiting in the dark on both sides of the aisle.
    const dark = reduced ? .55 : progress*(1-.73*after);
    ctx.fillStyle="rgba(0,4,9,"+dark*.78+")";
    ctx.fillRect(180,0,600,540);
    if(turn) {
      for(let i=0;i<3;i++)for(const side of [-1,1]) {
        const h=74+i*41;
        const x=480+side*(h*.84);
        figure(officeFrame(6+i+(side>0?3:0),0,true),x,281+.76*h,h,.43+.46*after);
      }
    }
  } else if(event==="reverse") {
    for(const i of [-2,-1,0,1,2]) {
      const u=reduced?.43:progress;
      const h=(101+u*38)*(1-.09*Math.abs(i));
      figure(officeFrame(i+8,16-time*4,turn,!turn),480+i*(46+17*u),281+h*.76,h,turn?.76:.46);
    }
  }
  if(!reduced && turn && after<1) {
    ctx.fillStyle="rgba(104,0,0,"+(.34*(1-after))+")";
    ctx.fillRect(180,0,600,540);
  }
  ctx.restore();
}

// One tarnished inspection mirror. Project both lanes into the same pane,
// keeping the near shoulders below the reflected face of the next visitor.
function officeMirror(level,time) {
  const w=104,h=132;
  ctx.save();
  ctx.translate(261,154);
  ctx.fillStyle="#05080ae6";ctx.fillRect(-w/2-6,-h/2-4,w+12,h+13);
  ctx.strokeStyle="#635a47";ctx.lineWidth=3;
  ctx.strokeRect(-w/2-2,-h/2-2,w+4,h+4);
  ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();
  ctx.scale(-1,1);
  ctx.globalAlpha=.39;
  ctx.drawImage(art.shinjoRooms,level.hall%3*418+72,Math.floor(level.hall/3)*418+84,265,204,-w/2,-h/2,w,h);
  const visible=level.actors.filter(a=>a.at>time);
  const lanes=new Set();
  for(const actor of visible) {
    const lane=Math.sign(actor.lane);
    if(lanes.has(lane))continue;
    lanes.add(lane);
    const m=Office.pose(actor,time);
    const size=Math.min(207,standingProjection(m.distance).height*.81);
    const offset=visible.length===1 ? 0 : lane*25;
    const feet=size*.755+(lanes.size-1)*11;
    ctx.save();
    ctx.translate(offset,feet);
    ctx.scale(1/layout.aspect,1);
    ctx.globalAlpha=m.distorted?.78:.6;
    const w=actor===level.breach ? level.wedge : null;
    if(actor.cargo && (!w || time<w.toss+.34)) {
      const load=officeLoad(actor,{m,x:0,feet:0,h:size},w,time);
      const [img,...rect]=officeCarrier(load.cart,load.frame);
      const width=size*rect[2]/rect[3];
      ctx.drawImage(img,...rect,-width/2,-size,width,size);
      if(!w || time<w.toss)officeItem(ctx,load.cart,load.x,load.base,load.size,.84);
    } else {
      const [img,x,y,sw,sh]=officeFrame(actor.role,m.phase,m.distorted);
      const width=size*sw/sh;
      ctx.drawImage(img,x,y,sw,sh,-width/2,-size,width,size);
    }
    ctx.restore();
  }
  ctx.globalAlpha=1;
  const patina=ctx.createLinearGradient(-42,-67,43,65);
  patina.addColorStop(0,"#050f18a8");patina.addColorStop(.4,"#77989619");
  patina.addColorStop(1,"#0910158c");ctx.fillStyle=patina;
  ctx.fillRect(-w/2,-h/2,w,h);
  ctx.strokeStyle="#b3dedb27";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-53,55);ctx.lineTo(-14,-66);ctx.stroke();
  ctx.restore();
}

function officeCarrier(cart,frame) {
  return [art.shinjoCargo,Math.round(frame*313.5)+4,cart?424:6,304,409];
}
function officeItem(g,cart,x,base,height,light,angle=0,yaw=1) {
  const rect=cart ? [339,900,258,322] : [37,942,243,214];
  const width=height*rect[2]/rect[3];
  g.save();
  g.translate(x,base-height/2);
  g.rotate(angle);
  g.scale(yaw,1);
  g.filter="brightness("+light+")";
  g.drawImage(art.shinjoCargo,...rect,-width/2,-height/2,width,height);
  g.restore();
}
function officeBody(a,time) {
  const m=Office.pose(a,time);
  const {height,feet}=standingProjection(m.distance);
  const stride=reduced ? 0 : Math.sin(m.phase*Math.PI*.5);
  // Once the load is loose, follow it into the shrinking gap. Blend by
  // distance so a missed beat also advances the lateral part of the step.
  const lane=projectLane(a).lane;
  const alignment=a.approachPath ? smooth((2*m.distance-2.5)/(a.remaining-2.5)) : 1;
  const x=480+lane*alignment*(height*.235+15*(1-height/552))+stride*height*.014;
  return {m,x,feet,h:height*chapters[officeId].height[a.role]*(1-.013*Math.abs(stride))};
}

// Both genuine employees and impostors can bring these items. The same
// grip supplies the launch position, in the actor's uncompressed space.
function officeLoad(a,body,w,time) {
  const {m,x,feet,h}=body;
  const cart=a.cargo==="trolley";
  const wind=w ? smooth((time-w.launch)/(w.toss-w.launch)) : 0;
  const reach=smooth((wind-.70)/.3);
  const frame=wind>.84 ? 3 : wind>.12 ? 2 : Math.floor(m.phase/2)%2;
  const grip=cart ? 0 : [-.128,-.14,-.22,-.15][frame];
  const size=h*(cart ? .58 : .227);
  const base=cart ? feet+h*(.018+.026*reach) : feet+h*([-.4,-.42,-.46,-.53][frame])+size;
  return {cart,frame,x:x+grip*h,base,size};
}
function paintOfficeActor(g,a,body,w,time,light) {
  const {m,x,feet,h}=body;
  if(a.cargo && (!w || time<w.toss+.34)) {
    const load=officeLoad(a,body,w,time);
    sprite(officeCarrier(load.cart,load.frame),x,feet,h,light,g);
    if(!w || time<w.toss)officeItem(g,load.cart,load.x,load.base,load.size,light);
  } else sprite(officeFrame(a.role,m.phase,m.attack),x,feet,h,light,g);
}
function officeBoarding(g,a,clock,anchor,light) {
  const body=officeBody(a,a.at);
  body.x=anchor;
  body.m.phase+=(clock-a.at)*5.4;
  paintOfficeActor(g,a,body,null,clock,light);
}

// The door edges are 283 canvas units from center at full opening.
// Keep them against the luggage, then drop it clear on the last stroke.
function officeGrip(f,w,time) {
  f.cart=w.kind==="trolley";
  f.travel=clamp((time-w.toss)/(w.impact-w.toss));
  f.height=f.cart ? 192 : 109;
  f.yaw=1-.32*f.crush+.015*f.kick;
  const width=f.height*(f.cart ? 258/322 : 243/214)*f.yaw;
  const gap=Math.min(.78,width/(566*layout.aspect));
  const close=smooth((time-w.impact+.29)/.29);
  f.aperture=(1-close+gap*close)*(1-f.snap);
  const hit=reduced || time<w.impact ? 0 : recoil(time-w.impact,39,9);
  f.y=hit*6-1.6*f.kick;
  f.x=hit*3;
  f.dim=Math.abs(hit)*.55+f.kick*.1;
}

function officeProjectile(f,level,time) {
  const w=level.wedge,a=level.breach;
  if(time<w.toss || f.snap>=1)return;
  const start=officeLoad(a,officeBody(a,w.toss),w,w.toss);
  const p=f.travel;
  // Constant floor velocity projects faster near the sill. The case
  // follows a ballistic arc while the trolley keeps its wheels grounded.
  const u=p/(1+(1-p)*(f.height/start.size-1));
  const x=480+(start.x-480)*(1-u);
  const size=start.size+(f.height-start.size)*u;
  const y=start.base+(486-start.base)*u;
  const age=Math.max(0,time-w.impact);
  const bounce=reduced ? 0 : Math.abs(Math.sin(19*age))*Math.exp(-age*8)*13;
  const lift=f.cart ? 0 : (reduced?42:122)*4*p*(1-p)+bounce;
  const turn=reduced ? 0 : Math.sign(a.lane)*(f.cart ? .023*Math.sin(7*p) : .51*Math.sin(2*Math.PI*p));
  ctx.save();
  actorSpace();
  ctx.fillStyle="rgba(0,0,0,"+(.56*u)+")";
  ctx.beginPath();ctx.ellipse(x,y,size*(f.cart?.49:.7),size*.058,0,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=1-f.snap;
  officeItem(ctx,f.cart,x,y-lift+f.snap*size-.8*f.kick,size,.94,turn,f.yaw);
  ctx.restore();
}
function officeLanding(floor) {
  const level=floor===stop.floor ? stop : stops[index+1];
  const age=level===stop ? Math.min(state==="travel" ? shut+closing : t,shut+seal) : 0;
  ctx.save();
  ctx.drawImage(art.shinjoRooms,...tileRect(art.shinjoRooms,"shinjoRooms",level.hall),180,0,600,540);
  officeWindows(level,age);
  if(floor===1) {
    if(state==="exit"){actorSpace();lobby()}
    ctx.restore();
    return;
  }
  const shade=ctx.createRadialGradient(480,290,5,480,280,343);
  shade.addColorStop(0,"#09101a20");shade.addColorStop(1,"#0305088a");
  ctx.fillStyle=shade;ctx.fillRect(180,0,600,540);
  officeIncident(level,age);
  officeMirror(level,age);
  ctx.save();
  actorSpace();
  for(const a of level.actors.slice().reverse()) {
    if(age>=a.at && a.kind==="H")continue;
    const now=Math.min(age,a.at);
    const body=officeBody(a,now);
    paintOfficeActor(ctx,a,body,a===level.breach ? level.wedge : null,now,body.m.attack?1.05:.94);
  }
  ctx.restore();
  ctx.restore();
}

function officeScare(actor,shake) {
  const i=officePortrait(actor.role);
  const hit=scareBeat ? t-scareBeat.second : -1;
  if(hit>-.086 && hit<0)return;
  // Hold the eyes in frame through both audio hits. The jaw moves
  // independently, with a brief recoil on the second impact.
  const recoil=hit<0 ? 0 : Math.sin(hit*64)*Math.exp(-hit*11);
  ctx.translate(480+shake*.54,270+recoil*7);
  Fright.portrait(ctx,t,art.shinjoFear,4+i%2*627,4+(i>>1)*627,619,619,
    -278,-278,556,556);
  const fade=ctx.createLinearGradient(-279,0,279,0);
  for(const u of [0,1])fade.addColorStop(u,"#090203");
  for(const u of [.18,.82])fade.addColorStop(u,"#09020300");
  ctx.fillStyle=fade;ctx.fillRect(-280,-280,560,560);
}

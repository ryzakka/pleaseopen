// Frames stay in atlas pixels. The bottom row of the rear sheet is the
// accounting desk, before and after the heads turn.
function officeFrame(role,phase,ghost=false,rear=false) {
  const step=Math.floor(phase/2)%2;
  const col=ghost ? role : role%3*2+step;
  const row=ghost ? 2 : Math.floor(role/3);
  return [rear ? art.shinjoRear : art.shinjoStaff,col*209+3,row*418+6,203,409,ghost && !!step];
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
  g.fillStyle="#06141e99";
  g.fillRect(w*.57,0,w*.43,h);
  g.fillStyle="#87a8a9";
  g.fillRect(.57*w,0,3,h);
  for(const ghost of [false,true]) {
    const [img,x,y,sw,sh]=officeFrame(0,0,ghost);
    g.drawImage(img,x,y,sw,sh,(ghost?.74:.35)*w-.42*h,h*.03,h*.84,h*1.7);
  }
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
      ctx.translate(287+(reduced?89:119*u)+i*18,272+u*u*170);
      ctx.rotate((i-1)*.42+(reduced?0:Math.sin(u*7)*.22));
      const r=19+u*42;
      ctx.fillStyle="#c2c1b5";
      ctx.fillRect(-r,-r,r*2,r*2.4);
      ctx.filter="grayscale(1) contrast(1.64) brightness(1.37)";
      ctx.drawImage(art.shinjoFear,5,5,617,617,-r*.9,-r*.9,r*1.8,r*1.8);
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
    for(let i=0;i<12;i++) {
      const x=314+i%6*56,y=148+Math.floor(i/6)*60;
      ctx.fillStyle="#080e15";
      ctx.fillRect(x,y,53,57);
      ctx.drawImage(art.shinjoFear,9+i%2*627,10+(i%3===0?627:0),609,609,x+2,y+1,49,53);
    }
    oddGlow(480,198,161,"#ed594127");
  } else if(event==="ceiling") {
    const u=reduced?.5:smooth((time-.64)/1.56);
    ctx.translate(480+level.side*(78-118*u),-48+65*u);
    ctx.rotate(Math.PI);
    const h=116+327*u;
    sprite(officeFrame(5,time*7,true),0,0,h,.64+.41*u);
  } else if(event==="reverse") {
    for(const i of [-2,-1,0,1,2]) {
      const u=reduced?.43:progress;
      const h=(112+u*76)*(1-.09*Math.abs(i));
      sprite(officeFrame(i+2,14-time*4,turn,!turn),480+i*(53+32*u),272+h*.7,h,turn?.79:.45);
    }
  }
  if(!reduced && turn && after<1) {
    ctx.fillStyle="rgba(104,0,0,"+(.34*(1-after))+")";
    ctx.fillRect(180,0,600,540);
  }
  ctx.restore();
}

// Keep the near side mirror in the same lane as its owner. The image
// grows with the body but the pane clips it at the brass frame.
function officeMirror(level,side,time) {
  const x=480+side*229;
  const h=353;
  ctx.save();
  ctx.beginPath();
  ctx.translate(x,0);
  ctx.scale(.82,1);
  ctx.rect(-74,87,148,h);
  ctx.clip();
  ctx.globalAlpha=.24;
  ctx.fillStyle="#021519";ctx.fillRect(-74,87,148,h);
  ctx.scale(-1,1);
  ctx.drawImage(art.shinjoRooms,level.hall%3*418+96,Math.floor(level.hall/3)*418+57,174,302,-74,87,148,h);
  ctx.globalAlpha=1;
  ctx.fillStyle="#04131a49";ctx.fillRect(-74,87,148,h);
  const a=level.actors.find(actor=>Math.sign(actor.lane)===side && actor.at>time);
  if(a) {
    const m=Office.pose(a,time);
    const disturbed=time>=a.tell;
    const height=Math.min(426,standingProjection(m.distance).height*1.23+49);
    const surge=disturbed && !reduced ? smooth((time-a.tell)/.16) : 0;
    const size=height+surge*52;
    const [img,sx,sy,sw,sh]=officeFrame(a.role,m.phase,disturbed);
    ctx.save();
    ctx.globalAlpha=disturbed?.98:.70;
    ctx.filter=disturbed?"brightness(1.32)":"brightness(.78)";
    ctx.drawImage(img,sx,sy,sw,sh,-size*.248,258-size*.37,size*.496,size);
    ctx.restore();
    if(disturbed)oddGlow(0,186,109,"#9d1c162f");
  }
  ctx.fillStyle="#9ae9f813";ctx.fillRect(-74,87,148,h);
  ctx.strokeStyle="#a8d8dd33";ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(-60,439);ctx.lineTo(24,88);ctx.stroke();
  ctx.restore();
  ctx.strokeStyle="#141612";ctx.lineWidth=7;ctx.strokeRect(x-61,87,122,h);
  ctx.strokeStyle="#b7af907b";ctx.lineWidth=1.5;ctx.strokeRect(x-59,89,118,h-4);
}
function officeLanding(floor) {
  const level=floor===stop.floor ? stop : stops[index+1];
  const age=state!=="travel" ? t : level===stop ? shut+closing+t : 0;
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
  for(const side of [-1,1])officeMirror(level,side,age);
  ctx.save();
  actorSpace();
  for(const a of level.actors.slice().reverse()) {
    if(age>=a.at && a.kind==="H")continue;
    const now=Math.min(age,a.at);
    const m=Office.pose(a,now);
    const {height,feet}=standingProjection(m.distance);
    const k=chapters[officeId].height[a.role];
    const stride=reduced ? 0 : Math.sin(m.phase*Math.PI*.5);
    const lane=projectLane(a).lane;
    const x=480+lane*(height*.21+11)+stride*height*.014;
    sprite(officeFrame(a.role,m.phase,m.attack),x,feet,height*k*(1-.013*Math.abs(stride)),m.attack?1.16:.90);
  }
  ctx.restore();
  ctx.restore();
}

function officeScare(actor,zoom,shake) {
  const i=[0,1,2,1,0,3][actor.role];
  const hit=scareBeat ? t-scareBeat.second : -1;
  if(hit>-.086 && hit<0)return;
  const snap=smooth(hit/.07)*(1-.58*smooth((hit-.11)/.39));
  const size=reduced?660:574+145*zoom+235*snap;
  ctx.translate(480+shake,270+snap*39);
  ctx.rotate(reduced?0:actor.lane*(.18*(1-zoom)-.14*snap));
  Fright.portrait(ctx,t,art.shinjoFear,4+i%2*627,4+(i>>1)*627,619,619,
    -size/2,-size/2,size,size);
}

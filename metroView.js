// The two side windows and the door panes see one continuous panorama.
// Keep the dimmer foreground wires moving faster than the distant lights.
function metroSkyline(level,moving,u,travelX) {
  const next=moving ? stops[index+1] : level;
  const span=travelX/3072;
  const mix=smooth((u-.51)/.37);
  function city(row,x) {
    ctx.drawImage(art.metroCity,0,342*row+2,1536,336,x,94,1570,346);
  }
  ctx.save();
  city(level.road,-182-406*span);
  if (moving) {
    ctx.globalAlpha=mix;
    city(next.road,reduced ? -182 : -182*span);
    ctx.globalAlpha=1;
  }
  ctx.fillStyle="#04112535";
  ctx.fillRect(0,94,960,346);
  // Wet guard rail along the viaduct.
  ctx.fillStyle="#080e14";
  ctx.fillRect(0,302,960,23);
  ctx.fillStyle="#696c6d";
  ctx.fillRect(0,302,960,2);
  for(let i=0;i<9;i++) {
    const x=148*i-travelX%148;
    ctx.fillStyle="#121618";
    ctx.fillRect(x,287,4,23);
  }
  if (moving && !reduced) {
    for(let i=0;i<5;i++) {
      const x=408*i-travelX%408;
      ctx.strokeStyle="#080a0ed4";
      ctx.lineWidth=1.6;
      for(const y of [163,169,273]) {
        ctx.beginPath();
        ctx.moveTo(x-407,y);
        ctx.quadraticCurveTo(x-198,y+29,x,y);
        ctx.stroke();
      }
      ctx.fillStyle="#0c1013";
      ctx.fillRect(x,80,12,304);
      ctx.fillStyle="#6e6559";
      ctx.fillRect(x+1,110,2,245);
      ctx.fillStyle="#272324";
      ctx.fillRect(x-9,189,27,46);
      ctx.fillStyle="#f7b676";
      ctx.fillRect(x-3,195,15,7);
      oddGlow(x+5,199,46,"#ff863b9a");
    }
  }
  ctx.restore();
}

// Painted city travel posters from the two districts served by this line.
let metroPrints;
function metroPosters() {
  if (!metroPrints) {
    metroPrints=document.createElement("canvas");
    metroPrints.width=120;
    metroPrints.height=130;
    const paper=metroPrints.getContext("2d");
    for (const x of [201,699]) {
      paper.setTransform(1,0,0,1,x===201 ? -201 : -639,-162);
      paper.fillStyle="#b1a082";
      paper.fillRect(x,162,60,130);
      paper.drawImage(art.metroLandmarks,x===201?148:665,x===201?49:483,132,231,x+3,182,54,94);
      paper.fillStyle="#32170e";
      paper.textAlign="center";
      paper.font="bold 12px serif";
      paper.fillText(x===201 ? "黄泉川線" : "夜の街",x+30,176);
      paper.font="bold 8px Mono";
      paper.fillText(x===201 ? "YOMIKAWA" : "中央駅",x+30,287);
      paper.fillStyle="#160f095a";
      paper.fillRect(x,162,60,130);
      for(let i=0;i<180;i++) {
        paper.fillStyle=i%2 ? "#dbceb529" : "#18090335";
        paper.fillRect(x+grainAt(1,i)*58,163+grainAt(x,i)*127,2,1);
      }
    }
  }
  ctx.save();
  ctx.globalAlpha=.91;
  ctx.drawImage(metroPrints,0,0,60,130,201,162,60,130);
  ctx.drawImage(metroPrints,60,0,60,130,699,162,60,130);
  ctx.restore();
}

function metroWeather(level,clock) {
  const hall=level.hall;
  const time=reduced ? 0 : clock;
  ctx.save();
  if(hall===9 || hall===16){
    const tower=hall===9;
    ctx.globalAlpha*=reduced ? .6 : .24+.74*Math.pow(.5+.5*Math.cos(3*time),3);
    oddGlow(tower?495:578,tower?132:209,23,"#fc4735c9");
  } else if(hall===12){
    // Lights chase the rim of the wheel, not the rigid supports.
    for(let i=0;i<28;i++) {
      const a=i*Math.PI/14;
      ctx.fillStyle=Math.cos(3*a-time*1.7)>.2 ? "#ffc997ce" : "#bd72c19a";
      ctx.fillRect(576+46*Math.cos(a),239+42*Math.sin(a),2.4,2.4);
    }
  } else if(hall===13 || hall===10) {
    ctx.globalAlpha*=.65+.24*Math.sin(time*2.1);
    oddGlow(571,226,88,"#f6353d6b");
    oddGlow(368,238,73,"#ff5f2d63");
  } else if(hall===17) {
    for(const x of [327,633])oddGlow(x,259,92,"#ffb65e79");
  }
  ctx.restore();
  if (hall===2 || hall===11) return;
  metroRain(time,level.terminal ? 30 : 106);
}

function metroRain(time,count) {
  ctx.save();
  for(let i=0;i<count;i++) {
    const v=(grainAt(i,11)+time*(1.2+i%4*.19))%1;
    const x=308+grainAt(i,72)*351-v*10;
    ctx.fillStyle=i%3 ? "#bdd2dc4a" : "#a1b3cc33";
    ctx.fillRect(x,127+v*306,.9,8+i%6);
    if(i%4===0) {
      const p=(grainAt(i,41)+time*1.26)%1;
      ctx.strokeStyle="rgba(209,218,219,"+(.38*(1-p))+")";
      ctx.lineWidth=.86;
      ctx.beginPath();
      ctx.ellipse(x,373+grainAt(i,24)*70,1+p*10,.5+p*2,0,0,2*Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Rain on the four side panes catches light from the city. The motor
// and the glass have separate clocks when the player waits to open.
function metroCabin(level,moving,u,age,closed,clock) {
  const time=reduced ? 0 : clock;
  const incoming=moving && level.ride==="brake";
  const hue=level.forest || incoming ? "#ed3d25" : ["#608ac9","#e96450","#ea964d"][level.road];
  const light=moving ? .4+.57*Math.sin(u*Math.PI) : .46;
  ctx.save();
  ctx.globalCompositeOperation="screen";
  ctx.globalAlpha=light;
  for(const side of [-1,1]) {
    const x=480+side*375;
    oddGlow(x,261,206,hue+"46");
    oddGlow(480+side*176,312,100,hue+"30");
    if(moving && !reduced) {
      const beam=(u*4.7+(side+1)*.19)%1;
      oddGlow(x+340*(.5-beam),223,124,hue+"59");
    }
  }
  ctx.restore();
  ctx.save();
  for(let i=0;i<90;i++) {
    const x=(i%2 ? 20 : 774)+grainAt(i,38)*166;
    const v=(grainAt(i,17)+time*(.03+grainAt(i,19)*.09))%1;
    const y=164+v*128;
    if(y>213 && y<236)continue;
    ctx.fillStyle="#080e1666";
    ctx.fillRect(x,y,2,3);
    ctx.fillStyle="#afbfd53d";
    ctx.fillRect(x,y-3,1,5);
  }
  if(!level.forest && !moving && !level.terminal && !level.pursuer && age>0 && closed<1) {
    // Warm light spills through the opening onto the threshold.
    ctx.globalAlpha=.42*(1-closed);
    ctx.translate(480,475);
    ctx.scale(1,.25);
    oddGlow(0,0,180,hue+"46");
  }
  if(incoming) {
    // A sweep of emergency lights during braking foreshadows the halt.
    const press=smooth((u-.39)/.39);
    ctx.globalAlpha=press;
    ctx.fillStyle="#05020c82";
    ctx.fillRect(0,0,960,540);
    for(const x of [306,654]) oddGlow(x,78,176,"#ed241690");
  }
  ctx.restore();
}

// These four landscapes appear only at anonymous stops. The random door
// fault is independent of the sighting, just as on the Aone line.
const metroOmens=["train","glass","march","dark"];
function metroLostPhoto(g,omen,x,y,w,h) {
  const i=metroOmens.indexOf(omen);
  const sw=619*Math.min(1,w/h),sh=619*Math.min(1,h/w);
  g.drawImage(art.metroLost,(i%2+.5)*627-sw/2,((i>>1)+.5)*627-sh/2,sw,sh,x,y,w,h);
}

function metroLostPlatform(e,time,visiting) {
  const n=metroOmens.indexOf(e.omen);
  const color=["#ff3c16","#8fdbcc","#fd7c23","#546f36"][n];
  // The platform continues into the side windows instead of exposing
  // the regular skyline behind a wall or a tunnel.
  ctx.save();
  ctx.fillStyle="#030506";
  ctx.fillRect(-100,98,1160,380);
  for(const side of [-1,1]) {
    ctx.save();
    ctx.translate(480+386*side,284);
    ctx.scale(-1,1);
    ctx.globalAlpha*=.46;
    metroLostPhoto(ctx,e.omen,-193,-193,386,386);
    ctx.restore();
  }
  metroLostPhoto(ctx,e.omen,287,91,386,386);
  if (visiting) {
    const clock=reduced ? 0 : time;
    if(n===1 || n===3)metroRain(clock,55);
    ctx.globalCompositeOperation="screen";
    ctx.globalAlpha*=.58+.16*Math.sin(clock*2.6);
    oddGlow(480,134,114,color+"86");
    for(const side of [-1,1])oddGlow(480+side*135,306,115,color+"87");
    if(n!==1) {
      ctx.globalCompositeOperation="source-over";
      for(let i=0;i<55;i++) {
        const v=(grainAt(45,i)+clock*(.11+.13*grainAt(i,43)))%1;
        const x=317+grainAt(i,91)*322+14*Math.sin(v*6+i);
        ctx.fillStyle=i%3 ? "#fa9e5489" : "#f3de98ac";
        ctx.fillRect(x,355-v*196,1+i%2,1+i%3);
      }
    }
  }
  ctx.restore();
}

// A wet negative behind a pane, cropped to cover it without stretching faces.
function metroPane(i,x,y,w,h,alpha,zoom=1) {
  if(alpha<=0)return;
  const span=Math.min(w,h)/Math.max(w,h);
  const sw=617*(w<h?span:1)/zoom,sh=617*(h<w?span:1)/zoom;
  ctx.save();
  ctx.globalAlpha*=alpha;
  ctx.beginPath();
  ctx.roundRect(x-w/2,y-h/2,w,h,Math.min(10,w/10));
  ctx.clip();
  ctx.drawImage(art.metroGlass,(i%2+.5)*627-sw/2,((i>>1)+.5)*627-sh/2,sw,sh,x-w/2,y-h/2,w,h);
  ctx.restore();
}

function metroOmen(e,time) {
  const [first,second]=Metro.beats[e.omen];
  const t=time-first.at, hit=time-second.at;
  const fade=smooth((e.release-1-time)/.44);
  if(t<-.32 || !fade)return;
  ctx.save();
  ctx.globalAlpha*=fade;
  if(e.omen==="train") {
    // The windows of the dead express line up for a beat before it
    // accelerates past. The doors of the player's train are still shut.
    const rush=reduced ? 0 : e.side*1350*(smooth((hit-.13)/.91)-smooth((.81-t)/.97));
    ctx.translate(480+rush,0);
    ctx.globalAlpha*=smooth((t+.25)/.4)*smooth((1.08-hit)/.49);
    ctx.drawImage(art.metroCars,0,704,1536,262,-831,94,1662,296);
    for(let i=-4;i<=4;i++) {
      const x=i*171;
      ctx.fillStyle="#101012";
      ctx.fillRect(x-81,147,162,175);
      metroPane(i===0?3:Math.abs(i)%3,x,234,151,165,1);
      ctx.fillStyle="#160808b5";
      ctx.fillRect(x-75,190,150,4);
    }
    ctx.fillStyle="#680f0daa";
    ctx.fillRect(-830,332,1660,22);
    ctx.globalCompositeOperation="screen";
    oddGlow(0,224,290,"#fd23195b");
  } else if(e.omen==="march") {
    const run=reduced ? 0 : smooth((hit+.04)/.47);
    const turn=hit>=0;
    for(let i=-4;i<=4;i++) {
      const walk=Math.max(0,t+.3);
      const depth=1+.26*walk+.53*run;
      const x=480+(i+.5)*95*depth;
      // Skip entire figures beyond the last visible pane.
      if(x+71*depth<14 || x-71*depth>946)continue;
      const y=340+45*depth;
      const pose=turn ? 5 : Math.floor(walk*4+Math.abs(i))%2;
      const h=177*depth;
      sprite(metroFrame((i+4)%4,pose),x,y,h,.18+.56*smooth((t+.3)/.7)+.3*run);
    }
  } else if(e.omen==="dark") {
    const step=reduced ? .4 : smooth((t+.12)/.91);
    const approach=65+230*step;
    ctx.globalAlpha*=smooth((t+.24)/.6);
    forestSpirit(e,step<.6?0:2,480-e.side*66,329+87*step,approach,.68);
  }
  ctx.restore();
}

function metroSparks(x,y,side,age) {
  if(reduced || age<0 || age>.76)return;
  ctx.save();
  ctx.globalCompositeOperation="screen";
  ctx.globalAlpha*=1-smooth(age/.73);
  oddGlow(x,y,95,"#ff9b3c91");
  ctx.globalCompositeOperation="lighter";
  for(let i=0;i<45;i++) {
    const a=age-.12*grainAt(i,11);
    if(a<0)continue;
    const vx=side*(grainAt(i,15)*340-74),vy=grainAt(i,95)*286-112;
    const px=x+a*vx,py=y+a*vy+416*a*a;
    ctx.strokeStyle=i%3?"#ff932ccf":"#fff6bede";
    ctx.lineWidth=1+i%2*.58;
    ctx.beginPath();ctx.moveTo(px,py);
    ctx.lineTo(px+vx*.033,py+(vy+832*a)*.033);
    ctx.stroke();
  }
  ctx.restore();
}

function metroFracture(x,y,side,age) {
  if(age<0)return;
  const grow=reduced ? 1 : smooth(age/.17);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(side,1);
  ctx.strokeStyle="#c3dde2b8";
  ctx.lineWidth=.95;
  for(let i=0;i<19;i++){
    const angle=i*2.4;
    const r=(39+113*grainAt(14,i))*grow;
    ctx.beginPath();ctx.moveTo(0,0);
    for(let j=1;j<=6;j++) {
      const a=angle+.18*grainAt(i,j);
      ctx.lineTo(r*j/6*Math.cos(a),r*j/6*Math.sin(a));
    }
    ctx.stroke();
  }
  ctx.restore();
}

// This layer sits on the cabin side of the panes. The switch, LED readout
// and arrows are composited later so none of the contact cues are hidden.
function metroHaunt(e,now) {
  const [first,second]=Metro.beats[e.omen];
  const hit=now-second.at, age=now-e.release;
  const side=e.side;
  const fade=smooth((e.end-now)/.4);
  const preview=smooth((now-first.at+.27)/.32)*smooth((-age-.72)/.55);
  const active=smooth((age+1.32)/.52);
  ctx.save();
  ctx.globalAlpha*=fade;
  if (preview) {
    ctx.save();
    ctx.globalAlpha*=preview;
    if (e.omen==="glass") {
      for(const dir of [side,-side]) {
        const dt=now-(dir===side ? first.at : second.at);
        if(dt<0) continue;
        const x=480+dir*79;
        metroPane(dir===side?0:2,x,236,116,207,.94,reduced?1:1+.09*smooth(dt/.32));
        metroFracture(x,258,dir,dt);
      }
    } else if(e.omen==="dark") {
      const appear=smooth((hit+.05)/(reduced ? .48 : .095));
      metroPane(3,480+side*79,236,116,207,appear,reduced ? 1 : 1.18-.15*smooth(hit/.3));
      metroPane(2,480-side*79,236,116,207,.76*appear);
    }
    const index={train:1,glass:0,march:3,dark:2}[e.omen];
    for(const dir of [-1,1]) {
      const x=480+dir*377;
      const amount=smooth((hit+.28+dir*side*.22)/.33);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x-89,161,178,64);ctx.rect(x-89,235,178,70);ctx.clip();
      metroPane(index,x,233,178,151,amount*.87);
      ctx.restore();
    }
    ctx.restore();
  }
  // Pressure wave at each timed blow and a pair of shorted door motors.
  const impact=reduced ? 0 : Metro.shock(e,now)/6;
  ctx.globalCompositeOperation="screen";
  ctx.globalAlpha*=.6*active+.24*preview+.15;
  for(const dir of [-1,1]) {
    const x=480+dir*174;
    const pulse=reduced ? .72 : .51+.39*Math.sin(now*4.6+dir*1.56);
    const color=e.omen==="glass" && !active ? "#6cdae9" : "#fa2a10";
    ctx.save();
    ctx.globalAlpha*=pulse+impact*.42;
    oddGlow(x,99,206,color+"c9");
    oddGlow(x,426,154,color+"87");
    ctx.fillStyle=color+"d8";
    ctx.fillRect(x-9,93,18,4);
    ctx.restore();
  }
  ctx.restore();
  if(e.omen==="train" || e.omen==="march") metroSparks(480-side*164,108,side,hit);
  metroSparks(480+side*156,100,-side,age+.52);
  metroSparks(480-side*156,100,side,age+.41);
  if(e.bounce!=null)metroSparks(480+side*83,160,-side,now-e.bounce);
}

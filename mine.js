// Kuroiwa measures depth below the surface. Zero is the only exit.
// Convert real-time reaction margins to actor time once, at scheduling.
function mineRoute(seal, reduced, random = Math.random) {
  function shuffle(list) {
    for (let i=list.length-1; i>0; i--) {
      const j=Math.floor(random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  function cycle() {
    let bag=[], last;
    return () => {
      if (!bag.length) {
        bag=shuffle([0,1,2]);
        if (bag[2]===last) bag.reverse();
      }
      return last=bag.pop();
    };
  }
  const tunnel=cycle(), miner=cycle(), spirit=cycle();
  const count=33+Math.floor(random()*3);
  const depths=[50,...shuffle(Array.from({length:48},(_,i)=>i+2))
    .slice(0,count-2).sort((a,b)=>b-a),1];
  // Five broken hoist relays, spaced apart. The final ratchet is always at B01.
  const jams=[3,10,17,24].map(i=>i+Math.floor(random()*3)).concat(count-1);
  const calls=shuffle(Array.from({length:count-2},(_,i)=>i+1).filter(i=>!jams.includes(i)));
  const doubles=calls.slice(0,5), empty=calls.slice(22);
  const safe=calls.filter(i=>!empty.includes(i)&&i<count-4).slice(0,5);
  const levels=depths.map((floor,i)=>{
    const heat=i/(count-1), rate=1.12+.21*heat;
    const side=random()<.5?-1:1;
    const level={chapter:10,floor,hall:tunnel(),side,rate,actors:[],name:"B"+String(floor).padStart(2,"0")};
    const jam=jams.includes(i);
    const people=jam||empty.includes(i)?0:doubles.includes(i)?2:1;
    let arrival=3.15+random()*.74-.56*heat;
    for (let n=0;n<people;n++) {
      if (n) arrival+=.98+random()*.34;
      const role=miner();
      level.actors.push({kind:"H",role,skin:role,cast:10,lane:(n?-side:side)*.42,at:arrival*rate});
    }
    if (!i || safe.includes(i)) return level;
    const role=spirit();
    const margin=(.31-.14*heat)+random()*.047+(reduced ? .36 : 0);
    const mask=people && random()<.53;
    const reveal=people ? arrival-(mask ? .13 : .42) : 1.38+random()*.72;
    const rush=jam ? 1.64 : reveal;
    const at=jam ? rush+5.3 : (people ? arrival : reveal)+seal+margin;
    const ghost={kind:"M",cast:10,role,skin:role,form:"pit",lane:side*(mask ? (people===2 ? -.42 : .42) : -.67),
      at:at*rate, reveal:(jam?1.22:reveal)*rate, rushAt:rush*rate,
      pit:{jam, reduced, depth:jam?4.6:people?1.6:2.65,side,rate,collapse:floor===1}};
    level.actors.push(ghost);
    level.breach=ghost;
    if (jam) {
      level.wedge={kind:"winch",launch:.94,release:rush,deadline:at,
        needed:1,strokes:[],end:Infinity,lastTap:-Infinity};
    }
    return level;
  });
  levels.push({chapter:10,floor:0,hall:3,actors:[],terminal:true,rate:1});
  return levels;
}

// One half of the expanding steel lattice. The rails pass downwards
// behind it on the ascent, and stay visible through the closed diamonds.
function makeMineGate(surface,grad,bolt) {
  const p=surface(38,540), rail=p.canvas;
  p.fillStyle=grad(p,0,0,38,0,["#090b0a","#6a7061","#252e29","#121510","#474839","#0b0b09"]);
  p.fillRect(0,0,38,540);
  for (let y=16;y<540;y+=57) bolt(p,19,y);
  for (let y=0;y<540;y+=3) {
    p.fillStyle=y%5?"#08070423":"#b4723531";
    p.fillRect(2,y,34,1);
  }
  return (g,progress,shutting,soft,hit,play,aperture)=>{
    for (const side of [-1,1]) {
      const stroke=panelMotion(progress,side,soft);
      const open=aperture ?? (shutting?1-stroke:stroke);
      const span=300-267*clamp(open)+(hit?.flex ?? 0)*.18;
      g.save();
      g.translate(480-300*side,0);
      g.scale(side,1);
      g.fillStyle="#050a0959";
      g.fillRect(0,0,span,540);
      for (const row of [0,1]) for (let i=0;i<6;i++) {
        const dx=(span-16)/6, x=i*dx;
        g.beginPath();
        for (let j=-1;j<6;j++) {
          const y=j*108;
          g.moveTo(x,y+row*108);
          g.lineTo(x+dx,y+(1-row)*108);
        }
        for (const [width,color] of [[10,"#080807"],[7,"#48483c"],[3,"#242821"]]) {
          g.strokeStyle=color;g.lineWidth=width;g.stroke();
        }
        if (row) for(let y=54;y<540;y+=108) bolt(g,x+dx/2,y);
      }
      g.drawImage(rail,span-36,play||0);
      g.fillStyle="#111410";g.fillRect(span-31,232,25,76);
      g.fillStyle="#ba8035";
      for(let i=0;i<4;i++) {
        g.beginPath();g.moveTo(span-29,247+i*15);g.lineTo(span-9,237+i*15);
        g.lineWidth=6;g.strokeStyle="#ba8035";g.stroke();
      }
      g.restore();
    }
  };
}

function mineAir(g,level,time,soft) {
  if (level.hall===3) return;
  const n=level.floor;
  const pulse=soft ? 0 : Math.sin(time*3+n)*.035;
  const glow=g.createRadialGradient(480,118,5,480,154,344);
  glow.addColorStop(0,["#ffa34126","#8ef4ef24","#e14f2e26"][level.hall]);
  glow.addColorStop(1,"#00000000");
  g.fillStyle=glow;g.fillRect(180,0,600,540);
  if (level.breach && !soft && (level.wedge || level.floor%3===0)) {
    const age=time-level.breach.reveal/level.rate;
    if (age>-.22 && age<0) {
      g.fillStyle="rgba(0,0,0,"+.59*Math.sin((age+.22)*Math.PI/.22)**2+")";
      g.fillRect(180,0,600,540);
    }
  }
  g.save();
  for (let j=0;j<64;j++) {
    const drip=level.hall===1 && j%4===0;
    const u=(grainAt(j,n)+(soft?0:time)*(drip?1.37:.04+.04*grainAt(n,j)))%1;
    g.globalAlpha=.24+pulse;
    g.fillStyle=drip?"#ccdeda":"#dec295";
    g.fillRect(180+600*grainAt(j,18+n)+Math.sin(9*u)*(drip?0:17),540*u,1.2,drip?11:1.6);
  }
  g.restore();
}

// Cut by the silhouette bounds of each pose, keeping boots on one baseline.
const minerColumns=[65,289,543,796,1017,1274,1536];
function minerFrame(a,phase,ghost,rear) {
  const step=Math.floor(phase/2)%4;
  const col=rear?3:ghost?4+step%2:phase===0?0:1+step%2;
  const x=minerColumns;
  const y=[1,341,684], h=[333,335,339];
  return [art.miners,x[col],y[a.role],x[col+1]-x[col],h[a.role],step>=2 && (rear||ghost)];
}

// Follow the head on each stride. The helmets lean off centre in a sprint.
function minerHead(actor,frame) {
  const [,sx,,w,h,flip]=frame;
  const column=minerColumns.indexOf(sx);
  const center=[
    [157,402,663,899,1154,1431],
    [157,411,658,900,1162,1431],
    [152,400,656,904,1161,1435]
  ][actor.role][column];
  return {x:(center-sx-w/2)/h*(flip?-1:1),y:.115};
}

// Blend the coal seam into the helmet and shoulders during the last ascent.
let coalMask;
function coalFace() {
  if (coalMask) return coalMask;
  coalMask=document.createElement("canvas");
  coalMask.width=coalMask.height=256;
  const g=coalMask.getContext("2d"), w=art.mineFaces.width/2;
  g.drawImage(art.mineFaces,w,w,w,w,0,0,256,256);
  const falloff=g.createRadialGradient(128,118,60,128,118,118);
  falloff.addColorStop(0,"#000");
  falloff.addColorStop(1,"#0000");
  g.globalCompositeOperation="destination-in";
  g.fillStyle=falloff;
  g.fillRect(0,0,256,256);
  return coalMask;
}

function drawMiner(g,a,m,x,y,h,light) {
  const c=m.ghost && a.pit?.jam ? counterPose(stop.wedge) : null;
  const depth=counterDepth(c,.57);
  const reach=(560-h)*depth;
  x=480+(x-480)*(1-depth);
  y+=.76*reach;
  h+=reach;
  const beat=Math.sin(m.phase*Math.PI/2);
  const ghost=m.ghost&&!m.rear;
  if (ghost && !reduced) {
    const arc=Math.sin(Math.PI*m.u);
    if (a.role===1) y-=.24*h*arc**4;
    if (a.role===0 && !a.pit.jam && m.u>.34 && m.u<.51) return;
  }
  x+=h*(.016*beat+(c?.dx??0));
  y+=h*((c?.dy??0)-.024*Math.abs(beat));
  const frame=minerFrame(a,c?.active?c.step*2:m.phase,ghost,m.rear);
  g.save();
  if (c?.active) {
    g.globalAlpha*=c.alpha;
    g.translate(x,y-.6*h);
    g.rotate(c.roll);
    g.translate(-x,.6*h-y);
  }
  sprite(frame,x,y,h,light*(ghost?1.22:1.07),g);
  const headX=x+minerHead(a,frame).x*h;
  const lampY=y-h*.95;
  if (!m.rear && !ghost) {
    const glow=g.createRadialGradient(headX,lampY,0,headX,lampY,h*.18);
    glow.addColorStop(0,"#ffffd6fa");glow.addColorStop(.17,"#ffde99aa");glow.addColorStop(1,"#ffc87100");
    g.fillStyle=glow;g.fillRect(headX-h*.18,lampY-h*.18,h*.36,h*.36);
  } else if (ghost && a.pit.collapse) {
    const size=h*(.29+.16*m.u+.09*depth);
    g.drawImage(coalFace(),headX-size/2,y-h*.86-size/2,size,size);
  }
  g.restore();
}

if (typeof module!=="undefined") module.exports={mineRoute};

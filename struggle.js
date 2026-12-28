// A paired encounter runs on the same real-time clock as the closing doors.
// Only the last passenger and their pursuer take part. All earlier passengers
// keep their own boarding times, including when the player leaves early.
const Struggle = (() => {
  const locations = {
    7:  {moves:["ankle","bite"], role:0, gap:1.45, light:"#ed5641"},
    3:  {moves:["bite","ankle"], role:1, gap:1.37, light:"#9dd9c4"},
    5:  {moves:["lift","bite"], role:2, gap:1.26, light:"#ff8a31"},
    9:  {moves:["lift","ankle"], role:3, gap:1.16, light:"#ffe2aa"},
    10: {moves:["ankle","bite"], role:2, gap:1.06, light:"#afc9cc"},
  };
  const ramp = x => Math.max(0,Math.min(1,x));
  const ease = x => ramp(x)**2*(3-2*ramp(x));
  const breakFree = 1.55, run = 2.16;

  function plan(levels, id, baseRate, soft, haunting, random = Math.random) {
    const theme = locations[id];
    if (!theme) return;
    const pool = [];
    for (let i=1;i<levels.length-1;i++) {
      const s = levels[i];
      if (s.clash || s.terminal || s.forest || s.odd || s.phantom || s.snare ||
          s.wedge || s.snag || s.hand || s.bait || s.pursuer || s.incident || s.scare ||
          s.mutant || (haunting && [haunting.index,haunting.echo,haunting.index+1].includes(i))) continue;
      if (s.actors.some(a=>a.panic || a.leap || a.mutation || a.omen || a.hunt || a.grab || a.trip || a.seat ||
          a.trick || a.signal || a.approach || a.act || a.watchAt!=null || a.crutch ||
          a.trail || a.falseReflection || a.mask || a.bind || a.form==="breach" || a.pass || a.tail)) continue;
      const pos = s.actors.findLastIndex(a=>a.kind==="H");
      if (pos<0 || s.actors[pos].role==null || s.actors[pos].chair || pos<s.actors.length-2 ||
          s.actors.slice(0,pos).some(a=>a.kind!=="H")) continue;
      pool.push({i,pos});
    }
    const moves = theme.moves.slice();
    if (random()<.38) moves.reverse();
    const count = id===7 || soft ? 1 : random()<.65 ? 2 : 1;
    for (let n=0;n<count && pool.length;n++) {
      const {i,pos} = pool[Math.floor(random()*pool.length)];
      const s = levels[i], v = s.actors[pos], old = s.actors[pos+1];
      const rate = s.rate ?? baseRate;
      const side = random()<.5 ? -1 : 1;
      const lead = s.actors[pos-1];
      const hit = Math.max(2.32+random()*.5,lead ? lead.at/rate+.42 : 0, v.at/rate-3.3);
      const safe = hit + run + (id===10 ? 1.06 : 1.32);
      const danger = safe + Math.max((old?.at-v.at)/rate || 0, theme.gap+(soft ? .45 : 0));
      const role = v.role;
      const human = {kind:"H",cast:id,role,skin:role,lane:-side*.42,at:safe*rate,
        start:hit-1.9,runAt:hit+run,heat:v.heat,paired:true,reveal:Infinity};
      const spirit = {kind:"G",cast:id,role:theme.role,skin:theme.role,lane:side*.56,
        start:hit-.12,at:danger*rate,runAt:hit+run,heat:v.heat,reveal:hit*rate,rushAt:(safe-.28)*rate,paired:true};
      s.actors.splice(pos,s.actors.length-pos,human,spirit);
      if (old && s.breach===old) delete s.breach;
      delete s.dimAt;
      s.clash = {id,human,spirit,side,hit,safe,danger,move:moves[n],soft};
      for (let k=pool.length-1;k>=0;k--) if (Math.abs(pool[k].i-i)<4) pool.splice(k,1);
    }
  }

  // Pose events are shared by both bodies. The grip follows the same joint
  // until release, so a turn or kick cannot disconnect the hand.
  function pose(c, now) {
    const t = now-c.hit;
    const ankle = c.move==="ankle", lift = c.move==="lift";
    const grab = ease((t-.06)/.29);
    const pull = ease((t-.38)/.24)-.46*ease((t-.69)/.23)+.59*ease((t-1)/.18);
    const fight = Math.sin(18*t)*Math.sin(7*t)*grab*(c.soft ? .15 : 1);
    const kick = ease((t-1.26)/.22)-ease((t-1.53)/.32);
    const release = ease((t-breakFree)/.25);
    const recover = ease((t-1.62)/(run-1.62));
    const grip = grab*(1-release);
    const drop = ankle ? ease((t+.12)/.42) : lift ? ease((t-1.47)/.24) : .44*grab;
    const down = drop*(1-recover);
    const rise = lift ? (34+27*pull)*grip : 0;
    const tilt = ((ankle ? -1.02 : lift ? .22 : -.35)*down +
      (lift ? -.24 : -.13)*grip + .08*fight*(1-release) - kick*.22);
    const x = -20 + (ankle ? 45 : 29)*pull*(1-recover) - 14*kick;
    const hip = [x,-101+down*(ankle ? 77 : 50)-rise+4*fight*grip];
    const joint = (u,v) => [hip[0]+u*Math.cos(tilt)-v*Math.sin(tilt),
      hip[1]+u*Math.sin(tilt)+v*Math.cos(tilt)];
    const foot = [hip[0]+14+61*down+14*grip-12*kick,-7-rise*.84-ankle*grip*(30+16*pull)];
    const target = ankle ? foot : joint(17,-64);
    const chase = ramp((t-run)/(c.danger-c.hit-run));
    return {t,grip,down,rise,tilt,hip,joint,foot,target,kick,fight,pull,release,
      dash:ramp((t-run)/(c.safe-c.hit-run)),rush:chase*(.63+.37*chase)};
  }
  return {plan,pose,locations,breakFree,run};
})();
if (typeof module!=="undefined") module.exports = Struggle;

// The same cast atlas supplies the walking poses, clothing and faces. In
// contact poses work in a 200-unit standing figure with y=0 at the soles.
function struggleFrame(a, phase, ghost, running) {
  if (a.cast===5 && running && !ghost) return escapeFrame(a,phase);
  return a.cast===7 ? villageFrame(a,phase,ghost,running) :
    castFrame(a,a.cast===10 ? phase*2 : phase,ghost);
}

function struggleBody(g, c, m) {
  const {hip,foot,joint,grip,down,kick,fight,tilt} = m;
  const body = struggleFrame(c.human,0,false,false);
  const monster = struggleFrame(c.spirit,0,true,true);
  const ankle = c.move==="ankle", bite = c.move==="bite";
  const offset = c.id===10 ? [-10,-17,-5][c.human.role] : 0;
  const skin = "#ab9079";
  const cloth = c.id===3 ? "#a5a49b" : c.id===7 ? "#554845" :
    c.id===9 && !c.human.role ? "#995029" : "#53524d";
  function piece(frame,x,y,w,h,dx,dy,dw,dh) {
    const [im,sx,sy,sw,sh] = frame, u = sh/200;
    g.drawImage(im,sx+sw/2+x*u,sy+y*u,w*u,h*u,dx,dy,dw,dh);
  }
  function limb(a,b,r,t,color,fabric) {
    const length = Math.hypot(b[0]-a[0],b[1]-a[1]);
    g.save();
    g.translate(...a);
    g.rotate(Math.atan2(a[0]-b[0],b[1]-a[1]));
    g.beginPath();
    g.moveTo(-r,-2);
    g.quadraticCurveTo(0,-r*1.2,r,-2);
    g.lineTo(t,length);
    g.quadraticCurveTo(0,length+t*1.33,-t,length);
    g.closePath();
    g.fillStyle=color;
    g.fill();
    if (fabric) {
      g.save();
      g.clip();
      piece(body,offset-10,fabric==="legs" ? 99 : 44,20,47,-r,-4,2*r,length+10);
      g.restore();
    }
    const fold=g.createLinearGradient(-r,0,r,0);
    fold.addColorStop(0,"#0a0809ae");
    fold.addColorStop(.28,"#ffe6bf12");
    fold.addColorStop(.57,"#120b0854");
    fold.addColorStop(1,"#080606d6");
    g.fillStyle=fold;
    g.fill();
    g.strokeStyle="#0e090966";
    g.lineWidth=.9;
    g.stroke();
    for (let i=1;!fabric && i<5;i++) {
      g.beginPath();
      g.moveTo(-t,length*i/5);
      g.lineTo(t*.7,length*i/5+(i%2?3:-4));
      g.stroke();
    }
    g.restore();
  }
  // Solve a two-link joint in the image plane. Extend the apparition's
  // forearms once the victim plants a boot and pulls against the grip.
  function bend(a,b,span,side) {
    const x=b[0]-a[0], y=b[1]-a[1], d=Math.hypot(x,y)||1;
    const arc=side*Math.sqrt(Math.max(0,span*span-d*d*.25))/d;
    return [(a[0]+b[0])*.5-y*arc,(a[1]+b[1])*.5+x*arc];
  }
  const lunge=smooth((m.t+.34)/.66), off=m.release;
  const attack=lunge*(1-off);
  const gx=84 + 92*(1-lunge) - (ankle ? -13 : bite ? 28 : 8)*attack + fight*5*grip - 13*off;
  const gy=-12 - (1-lunge)*(c.move==="lift"?160:28) - 6*attack;
  const aim=m.target;
  const headX=gx+(aim[0]+(bite ? 8 : 3)-gx)*(bite ? grip : .13*attack);
  const headY=gy-162+(ankle ? 107 : 0)*attack+fight*4*grip;
  const neck=[headX,headY+(aim[1]-headY)*grip*(bite ? 1 : .12)];
  const shoulder=[neck[0]+6,neck[1]+26];
  const appear=smooth((m.t+.12)/.27);
  g.save();
  g.globalAlpha*=appear;
  if (c.id===9) {
    // The old safety line is still fastened to the harness.
    g.strokeStyle="#17120e";
    g.lineWidth=4;
    g.beginPath();g.moveTo(128,-475);g.lineTo(...shoulder);g.stroke();
    g.strokeStyle="#857763";
    g.lineWidth=1;
    g.stroke();
  }
  // The spine pitches forward before the jaw reaches the shoulder.
  g.save();
  g.translate(gx,gy);
  const angle=Math.atan2(neck[0]-gx,gy-neck[1]);
  g.rotate(angle);
  const length=Math.hypot(neck[0]-gx,gy-neck[1]);
  const width=monster[3]*200/monster[4];
  piece(monster,-width/2,40,width,160,-width*.44,18-length,width*.88,length-18);
  g.restore();
  function claw(target,far) {
    const elbow=bend(shoulder,target,39,far?-1:1);
    limb(shoulder,elbow,10,6,"#393031");
    limb(elbow,target,6,3,"#665958");
    for(let i=-2;i<=2;i++) {
      const point=[target[0]-9+i,target[1]+i*3];
      limb(target,point,1.9,1.2,"#937e70");
      limb(point,[point[0]-1,point[1]+5],1,.4,"#b9aa91");
    }
  }
  const wrist=[gx-26+(aim[0]+5-gx+26)*grip,gy-74+(aim[1]-gy+74)*grip];
  if(grip>0) claw(wrist,true);
  g.restore();
  const farFoot=[hip[0]-14-down*14-30*kick,-7-m.rise*.78-43*kick-7*grip*fight];
  for (const [leg,end] of [[-1,farFoot],[1,foot]]) {
    const root=[hip[0]+leg*11,hip[1]-4];
    const knee=bend(root,end,49,leg===1 ? -1 : 1);
    const pants=c.id===3 && c.human.role>0 ? "#9d9990" : "#3f3d3c";
    limb(root,knee,13,10,pants,"legs");
    limb(knee,end,10,7,pants,"legs");
    limb(end,[end[0]-leg*3-4,end[1]+3],7,5,"#201b19");
  }
  g.save();
  g.translate(...hip);
  g.rotate(tilt);
  // Crop inside the sleeves so the elbows can brace against the floor.
  g.beginPath();
  g.moveTo(-24,10);g.lineTo(-19,-52);g.lineTo(-26,-69);
  g.lineTo(0,-85);g.lineTo(26,-69);g.lineTo(19,-50);g.lineTo(24,10);
  g.clip();
  piece(body,offset-30,19,60,92,-30,-82,60,92);
  g.restore();
  for (const side of [-1,1]) {
    const root=joint(side*19,-61);
    const brace=side<0 && ankle ? down : 0;
    const reach=side===1 ? 1 : .4;
    const hand=[root[0]+side*(9+24*grip+9*fight*grip)-27*brace,
      (root[1]+61-grip*(50+24*reach+fight*12))*(1-brace)-brace*5];
    const elbow=bend(root,hand,32,side);
    limb(root,elbow,9,6,cloth,"sleeve");
    limb(elbow,hand,6,4,cloth,"sleeve");
    const palm=[hand[0]+side*3,hand[1]+(grip>.5 && !brace ? -6 : 3)];
    limb(hand,palm,4.8,3.5,skin);
    for(let i=-1;i<=2;i++) limb([palm[0]+i*1.6,palm[1]],
      [palm[0]+side*3+i*2,palm[1]+(grip>.5&&!brace ? -5 : 2)],1,.65,skin);
  }
  g.save();
  g.translate(...joint(0,-69));
  g.rotate(tilt-.43*grip+.16*fight*grip);
  piece(body,offset-23,0,46,36,-23,-32,46,36);
  g.restore();
  // Clench and release the jaw independently from the body.
  g.save();
  g.globalAlpha*=appear;
  g.translate(...neck);
  g.rotate(-.22-(bite ? .65 : .28)*grip+.11*fight*grip);
  const cx=c.id===5?-10:c.id===9?-9:c.id===7?-9:0;
  piece(monster,cx-24,0,48,42,-29,-30,58,51);
  if(bite && grip>.04) {
    const gap=3+10*(1-smooth((m.t-.33)/.13)) + 3*Math.sin(m.t*21)**2;
    g.fillStyle="#1b0808";
    g.beginPath();g.ellipse(0,1,8,gap,0,0,Math.PI*2);g.fill();
    for(let i=-2;i<=2;i++) {
      g.fillStyle="#c8b390";
      g.fillRect(i*2.6-1,2-gap+Math.abs(i),1.6,3);
    }
  }
  g.restore();
  if(grip>0) {
    g.save();
    g.globalAlpha*=smooth(grip*3);
    claw([wrist[0]+3,wrist[1]+(ankle?2:9)],false);
    g.restore();
  }
}

function struggleLight(g,c,m) {
  const tint=Struggle.locations[c.id].light, t=m.t;
  const strength=smooth((t+.72)/.5)*(1-smooth((t-1.94)/.7));
  if (!strength) return;
  const arc = c.soft ? 0 : Math.sin(4*t+c.id);
  const blink=c.soft ? 0 : Math.exp(-Math.abs(t-.3)*7)+.55*Math.exp(-Math.abs(t-1.55)*11);
  g.save();
  g.globalAlpha=strength;
  g.fillStyle="rgba(3,3,8,"+(.2+.38*blink)+")";
  g.fillRect(170,0,620,540);
  const rail=c.id===7, mine=c.id===10;
  const cx=480+c.side*(rail ? arc*94 : c.id===9 ? arc*62 : mine ? 26*arc : 0);
  const y=rail ? 155 : mine ? 303+arc*24 : 86;
  const glow=g.createRadialGradient(cx,y,3,cx,y,rail?139:216);
  glow.addColorStop(0,tint+"c0");glow.addColorStop(.3,tint+"58");glow.addColorStop(1,tint+"00");
  g.globalCompositeOperation="screen";
  g.fillStyle=glow;g.fillRect(170,0,620,540);
  g.globalAlpha=strength*(.8-.38*blink);
  g.save();
  g.translate(cx,y);
  g.rotate((cx-480)*.004);
  g.scale(1,3.9);
  const spill=g.createRadialGradient(0,51,0,0,51,73);
  spill.addColorStop(0,tint+"47");spill.addColorStop(.64,tint+"21");spill.addColorStop(1,tint+"00");
  g.fillStyle=spill;
  g.fillRect(-74,-23,148,148);
  g.restore();
  if (!c.soft && (mine || c.id===5 || c.id===9)) {
    const hot=c.id===5;
    for(let j=0;j<41;j++){
      const u=(t-.1)*.81-grainAt(23,j)*.66;
      if(u<0||u>1)continue;
      const x=483+c.side*87+(grainAt(j,9)-.5)*u*304;
      g.fillStyle=hot?(j%2?"#ffc379":"#ee5e2b"):"#dbcaaa88";
      g.fillRect(x,150+345*u*u,1+j%2,hot?4+9*u:2+j%3);
    }
  }
  g.restore();
}

// Composite the two figures once, before dimming them and reflecting them
// together in the tiles. Avoid applying a canvas filter to individual joints.
let struggleLayer;
function strugglePair(g,c,m) {
  if (!struggleLayer) {
    struggleLayer=document.createElement("canvas");
    struggleLayer.width=480;
    struggleLayer.height=464;
  }
  const layer=struggleLayer.getContext("2d");
  layer.setTransform(1,0,0,1,200,448);
  layer.clearRect(-200,-448,480,464);
  struggleBody(layer,c,m);
  g.save();
  g.scale(107,12);
  const shadow=g.createRadialGradient(0,0,0,0,0,1);
  shadow.addColorStop(0,"#070509dc");shadow.addColorStop(1,"#07050900");
  g.fillStyle=shadow;
  g.fillRect(-1,-1,2,2);
  g.restore();
  g.save();
  g.scale(1,-.78);
  g.globalAlpha*=.11;
  g.drawImage(struggleLayer,-200,-448);
  g.restore();
  g.filter="brightness("+(c.soft ? .86 : .86-.22*Math.exp(-9*Math.abs(m.t-.28)))+")";
  g.drawImage(struggleLayer,-200,-448);
}

function drawStruggleScene(c, seconds) {
  if (seconds<c.human.start) return;
  const g=ctx, rail=c.id===7;
  const {side,human,spirit}=c;
  const floor=rail ? 414 : 435, scale=rail ? .88 : 1;
  const late=Number.isFinite(shut) && blocked(human);
  const lost=late ? smooth((seconds-shut-.08)/.9) : 0;
  if(lost===1) return;
  // When abandoned, disappear behind the closing doors in the current
  // struggle instead of recovering and running through a sealed doorway.
  const m=Struggle.pose(c,late ? Math.min(seconds,shut+.26,c.safe-.01) : seconds);
  g.save();
  if(rail) {
    g.beginPath();g.rect(287,91,386,386);g.clip();
  } else actorSpace();
  struggleLight(g,c,m);
  g.globalAlpha*=1-lost;
  g.translate(480,floor);
  g.scale(side*scale,scale);
  const h=chapters[c.id].height[human.role];
  const time=m.t;
  const start=-.12;
  if (time>=start && time<Struggle.run) {
    g.save();
    g.translate(lost*57,-lost*22);
    g.scale(1-.24*lost,1-.24*lost);
    strugglePair(g,c,m);
    g.restore();
  } else {
    if (time>=Struggle.run && !(impact?.actor===spirit && seconds>=c.danger)) {
      // Footfalls advance with distance. The pursuer is already moving
      // while the passenger is escaping, even on a stop with a long gap.
      const p=m.rush, phase=p*18, bob=Math.sin(phase*Math.PI/2);
      const size=rail ? 195+205*p*p : 195/(1-.69*p);
      const arc=c.soft ? 0 : Math.sin(Math.PI*p);
      const swing=c.id===9 ? -53*arc : rail ? 37*arc : 0;
      const lurch=c.id===10 ? 19*arc : c.id===5 ? -20*arc : 0;
      const x=72*(1-p)+swing+7*bob;
      const y=-12+(rail ? 74*p*p : (size-195)*.72)+lurch-(c.soft ? 0 : 7*Math.abs(bob));
      g.save();
      g.translate(x,y);
      g.rotate((c.soft ? 0 : .044*bob)-.11*(1-p)+(c.id===3 ? .16*arc*bob : 0));
      sprite(struggleFrame(spirit,phase,true,true),0,0,size,.78+.32*p);
      g.restore();
    }
    if (seconds<c.safe || late) {
      const early=time<start;
      const u=early?smooth((time+1.9)/1.78):m.dash;
      const phase=early ? u*8 : u*13;
      const size=early?200/(2.36-1.36*u):rail?200+181*u*u:200/(1-u*.638);
      const y=early?(size-200)*(rail ? .38 : .76):rail?66*u*u:(size-200)*.76;
      const x=early?-20-18*(1-u):rail?-20*(1-u):-size*.10;
      const rect=struggleFrame(human,phase,false,!early);
      g.globalAlpha*=early?smooth(u*5):1;
      sprite(rect,x+2*Math.sin(phase*1.57),y-3*Math.abs(Math.sin(phase*1.57)),size*h,.51+.39*(early?u:1));
    }
  }
  g.restore();
}

function struggleAudio(c,prev,now) {
  const elapsed=now-c.hit;
  const cross = t => prev-c.hit<t && elapsed>=t;
  if(cross(-.71)) {
    if(c.id===7) fx.railWarning("flank",c.side);
    else if(c.id===3) fx.dimLamp();
    else if(c.id===5) fx.vent(c.side);
    else if(c.id===9) fx.hoistTooth(1);
    else fx.wetStep(2,c.side);
  }
  if(cross(-.48)) fx.gasp(-c.side);
  if(cross(-.12)) fx.stumble(-c.side,.42,false);
  if(cross(.3)) {
    if(c.move==="bite") fx.snap();
    else if(c.move==="lift") fx.chain(false);
    else fx.drag(c.side);
  }
  if(cross(.94)) fx.plea(-c.side);
  if(cross(Struggle.breakFree)) fx.drop();
  if(cross(c.safe-c.hit-.28)) fx.rush();
  if(elapsed<-.12 || elapsed>=Struggle.run) {
    const running=elapsed>0;
    const speed=running ? 5.2 : 2.1;
    if(prev>=c.human.start && Math.floor(prev*speed)!==Math.floor(now*speed))
      fx.step(Math.max(.2,(c.safe-now)*1.1),now<c.safe?-c.side:c.side,running);
  }
}

// A paired encounter runs on the same real-time clock as the closing doors.
// Only the last passenger and their pursuer take part. All earlier passengers
// keep their own boarding times, including when the player leaves early.
const Struggle = (() => {
  const locations = {
    7:  {moves:["ankle","bite"], human:2, role:0, gap:1.45, light:"#ed5641"},
    3:  {moves:["bite","ankle"], human:0, role:1, gap:1.37, light:"#9dd9c4"},
    5:  {moves:["lift","bite"], human:0, role:2, gap:1.26, light:"#ff8a31"},
    9:  {moves:["lift","ankle"], human:0, role:3, gap:1.16, light:"#ffe2aa"},
    10: {moves:["ankle","bite"], human:0, role:2, gap:1.06, light:"#afc9cc"},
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
          s.actors.slice(0,pos).some(a=>a.kind!=="H" || a.role===theme.human)) continue;
      pool.push({i,pos});
    }
    const moves = theme.moves.slice();
    if (random()<.38) moves.reverse();
    const count = id===7 || soft ? 1 : random()<.65 ? 2 : 1;
    for (let n=0;n<count && pool.length;n++) {
      // Prefer an existing match. Cast the entire walk, struggle, boarding
      // and ending together so nobody changes uniform halfway through.
      const matches = pool.filter(slot=>levels[slot.i].actors[slot.pos].role===theme.human);
      const choices = matches.length ? matches : pool;
      const {i,pos} = choices[Math.floor(random()*choices.length)];
      const s = levels[i], v = s.actors[pos], old = s.actors[pos+1];
      const rate = s.rate ?? baseRate;
      const side = random()<.5 ? -1 : 1;
      const lead = s.actors[pos-1];
      const hit = Math.max(2.32+random()*.5,lead ? lead.at/rate+.42 : 0, v.at/rate-3.3);
      const safe = hit + run + (id===10 ? 1.06 : 1.32);
      const danger = safe + Math.max((old?.at-v.at)/rate || 0, theme.gap+(soft ? .45 : 0));
      const role = theme.human;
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

  // Both characters share a single full-body sprite during contact.
  // The final two frames show the passenger breaking free and running.
  const sequences = {
    ankle: [[-.12,0],[.09,1],[.30,2],[.55,3],[.86,2],[1.10,3],[breakFree,4],[1.93,5]],
    lift:  [[-.12,0],[.11,1],[.30,2],[.62,3],[.92,2],[1.18,3],[breakFree,4],[1.92,5]],
    bite:  [[-.12,0],[.26,1],[.56,2],[.85,3],[1.10,2],[1.31,3],[breakFree,4],[1.91,5]],
  };

  function pose(c, now) {
    const t=now-c.hit, chase=ramp((t-run)/(c.danger-c.hit-run));
    const strip=sequences[c.move];
    const frame=strip.findLast(([at])=>t>=at)?.[1] ?? 0;
    const pull=ease((t-.28)/.42) + .6*ease((t-1)/.38) - .4*ease((t-.70)/.22);
    const grip=ease((t+.12)/.42)*(1-ease((t-breakFree)/.36));
    const drag=c.move==="ankle";
    if (drag) {
      // Keep the two locally costumed figures together through a first
      // pull, a planted palm, a second pull and the sprint out of reach.
      const resist = ease((t-.59)/.25);
      const tug = ease((t-.30)/.25) - .62*resist + .93*ease((t-.89)/.25);
      const release = ease((t-breakFree)/(run-breakFree));
      const skid = tug * (1-release);
      const kick = Math.sin(Math.PI*release);
      return {
        t,frame,
        x: -20 + 27*skid - (c.soft ? 4 : 12)*kick,
        y: -14*skid - 4*kick,
        scale: 1 - .065*skid,
        dash: ramp((t-run)/(c.safe-c.hit-run)), rush: chase*(.63+.37*chase),
      };
    }
    const strain=c.soft ? 0 : Math.sin(t*21)*grip;
    return {
      t,frame,
      x:20+(5*pull-6)*grip+2*strain,
      y:0,
      dash:ramp((t-run)/(c.safe-c.hit-run)), rush:chase*(.63+.37*chase),
    };
  }
  return {plan,pose,locations,breakFree,run};
})();

function struggleFrame(a, phase, ghost, running) {
  if ((a.cast===3 || a.cast===5) && running && !ghost) return escapeFrame(a,phase);
  return (a.cast===7 || a.cast===17) ? villageFrame(a,phase,ghost,running) :
    castFrame(a,a.cast===10 ? phase*2 : phase,ghost);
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

// Source rectangles include the complete silhouettes. Ground the pair at
// the lower edge of each drawing, using its own scale for a crouch or fall.
const struggleStrips = {
  10: {
    ankle: [
      [21,26,323,309,199], [384,113,291,224,135], [727,103,333,244,129],
      [17,447,330,257,133], [372,397,358,306,164], [757,375,319,328,198],
    ],
    bite: [
      [62,733,262,338,199], [417,739,263,329,194], [768,766,279,302,157],
      [52,1104,265,328,166], [367,1101,325,331,182], [739,1102,334,339,199],
    ],
  },
  3: {
    ankle: [
      [16,25,318,314,199], [374,116,328,222,135], [733,121,329,230,129],
      [8,448,344,254,133], [370,442,340,253,164], [763,388,309,324,198],
    ],
    bite: [
      [71,734,224,349,199], [434,734,224,346,194], [790,780,268,299,157],
      [53,1113,265,325,166], [386,1117,323,324,182], [753,1103,306,340,199],
    ],
  },
  5: {
    lift: [
      [78,21,235,343,208], [407,25,262,338,204], [760,15,276,345,222],
      [29,368,309,353,228], [365,379,331,348,198], [746,389,289,338,198],
    ],
    bite: [
      [54,729,277,357,199], [387,741,334,344,194], [769,763,305,326,157],
      [42,1102,306,344,166], [361,1101,344,343,182], [713,1116,369,326,199],
    ],
  },
  7: {
    ankle: [
      [33,20,304,313,199], [381,94,311,225,135], [730,89,333,251,129],
      [22,416,315,276,133], [375,416,332,267,164], [751,385,316,311,198],
    ],
    bite: [
      [73,742,212,333,199], [416,740,245,334,194], [767,785,279,276,157],
      [54,1113,267,323,166], [375,1124,336,312,182], [749,1102,308,335,199],
    ],
  },
  9: {
    lift: [
      [65,12,263,346,208], [405,16,271,342,204], [767,3,279,354,222],
      [59,365,261,354,228], [369,380,354,341,198], [753,416,324,306,198],
    ],
    ankle: [
      [22,743,319,325,199], [362,832,338,234,135], [738,811,332,250,129],
      [17,1171,325,254,133], [364,1163,349,255,164], [762,1106,309,324,198],
    ],
  },
};

if (typeof module!=="undefined") module.exports = {...Struggle, strips:struggleStrips};

function strugglePair(g,c,m) {
  const [sx,sy,w,h,height]=struggleStrips[c.id][c.move][m.frame];
  const rect=[art["grip"+c.id],sx,sy,w,h];
  const dip=c.soft ? 0 : .19*Math.exp(-9*Math.abs(m.t-.28));
  sprite(rect,m.x,m.y,height*(m.scale ?? 1),.83-dip,g);
}

function queueStruggle(layers,c,seconds) {
  const lens=c.id===7?Perspective.rail:Perspective.lift;
  const contact=Perspective.atHeight(c.id===7?176:200,lens);
  const progress=smooth((seconds-c.hit+1.9)/1.78);
  const plane=Perspective.approach(progress,contact.height/2.36,
    {...lens,height:contact.height});
  layers.add(plane.feet,()=>drawStruggleScene(c,seconds,lens,contact));
}
function drawStruggleScene(c,seconds,lens,contact) {
  if (seconds<c.human.start) return;
  const g=ctx, rail=c.id===7;
  const {side,human,spirit}=c;
  const floor=contact.feet, scale=contact.height/200;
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
      const plane=Perspective.approach(p,195*scale,lens);
      const size=plane.height/scale;
      const arc=c.soft ? 0 : Math.sin(Math.PI*p);
      const swing=c.id===9 ? -53*arc : rail ? 37*arc : 0;
      const lurch=c.id===10 ? 19*arc : c.id===5 ? -20*arc : 0;
      const x=72*(1-p)+swing+7*bob;
      const y=(plane.feet-floor)/scale+lurch-(c.soft ? 0 : 5*Math.abs(bob));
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
      const plane=early ? Perspective.atHeight(contact.height/(2.36-1.36*u),lens)
        : Perspective.approach(u,contact.height,lens);
      const size=plane.height/scale;
      const y=(plane.feet-floor)/scale;
      const x=early?-20-18*(1-u):rail?-20*(1-u):-size*.10;
      if (early && time>-.54) {
        const lunge=smooth((time+.54)/.42);
        g.save();
        g.globalAlpha*=lunge;
        const stalk=Perspective.atHeight((121+58*lunge)*scale,lens);
        sprite(struggleFrame(spirit,4*lunge,true,true),123-54*lunge,
          (stalk.feet-floor)/scale,stalk.height/scale,.52+.22*lunge);
        g.restore();
      }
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
  if(c.move==="ankle" && cross(.89)) fx.scuff(c.side);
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

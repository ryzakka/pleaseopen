// A last-second escape is scheduled before Album.cast. The door, boarding,
// impact and ending systems all see the same people and arrival times.
const Rescue = (() => {
  // Internal scene ID -> probability per eligible stop, then real seconds
  // remaining to PRESS close after the last person clears the threshold.
  const rules = {
    1:[.12,1.5,2], 2:[.20,1.1,1.5], 4:[.28,.85,1.2],
    3:[.35,.65,.95], 5:[.35,.65,.95], 9:[.35,.65,.95], 10:[.4,.5,.8]
  };
  const durations = {rise:1.68, crawl:1.91, back:2.25, ankle:2.72, freeze:1.79, help:2.57};
  const unit = x=>Math.max(0,Math.min(1,x));
  const ease = x=>unit(x)**2*(3-2*unit(x));
  const pick = (list,r)=>list[Math.floor(r()*list.length)];
  const work = id=>id===5 || id===9 || id===10;

  function eligible(s) {
    if (s.clash || s.terminal || s.odd || s.phantom || s.snare || s.wedge ||
        s.snag || s.hand || s.bait || s.incident || s.scare || s.mutant || s.rescue) return false;
    if (s.actors.some(a=>a.leap || a.mutation || a.omen || a.hunt || a.grab ||
        a.trip || a.seat || a.chair || a.crutch || a.approach || a.act || a.paired ||
        a.watchAt!=null || a.trail || a.falseReflection || a.bind || a.pass ||
        a.tail || a.form==="breach" || a.entry?.type==="ceiling")) return false;
    return /^(H{1,2}G?|G)$/.test(s.actors.map(a=>a.kind==="H"?"H":"G").join(""));
  }

  function stage(s,id,rate,seal,kind,soft,random) {
    const [,lo,hi]=rules[id], side=random()<.5 ? -1 : 1;
    const worker=work(id), pair=kind==="help", mimic=kind==="mimic";
    const count=s.actors.filter(a=>a.kind==="H").length;
    const keep=count-(pair?2:mimic?0:1);
    const prior=s.actors[keep-1];
    const hit=Math.max(3.18+random()*.8,prior ? prior.at/rate+1.25 : 0);
    const extra=soft ? .52:0;
    const safe=mimic ? null : hit+durations[kind];
    const warning=hit+1.13;
    const danger=mimic ? warning+seal+Math.max(.72,lo)+extra :
      safe+seal+lo+random()*(hi-lo)+extra;
    const person=(role,skin,lane)=>({kind:"H",cast:id,role,skin,lane,
      at:safe*rate,paired:true,rescuing:true,reveal:Infinity});
    const human=mimic ? null : person(worker ? 0 : undefined,worker?0:1,side*(pair ? .48:.21));
    const friend=pair ? person(({1:3,2:2,3:1,4:2,5:2,9:1,10:1})[id],0,-side*.48) : null;
    const role=mimic || kind==="ankle" ? (worker ? 0 : 1) : pick(id===10 ? [0,1,2] : [0,1,2,3],random);
    const spirit={kind:mimic?"M":"G",cast:id,role,skin:role,form:"resident",
      at:danger*rate,lane:-side*.54,paired:true,rescuing:true,
      reveal:(mimic?warning:hit-1.35)*rate,rushAt:(mimic?warning:safe-.35)*rate};
    if (mimic && !worker) Object.assign(spirit,{role:undefined,form:"grin"});
    if (kind==="ankle" && !worker) spirit.cast=3;
    s.actors.splice(keep,s.actors.length-keep,...[friend,human,spirit].filter(Boolean));
    delete s.breach;
    delete s.dimAt;
    s.rescue={id,side,kind,human,friend,spirit,worker,hit,safe,danger,warning,soft};
  }

  function plan(levels,id,baseRate,seal,soft,haunting,random=Math.random,previous) {
    if (!rules[id]) return;
    const candidates=[], pool=[], used=new Set();
    const limit=soft || id===1 ? 1 : 2;
    for (let i=1;i<levels.length-1;i++) {
      const s=levels[i];
      if (!eligible(s) || haunting && [haunting.index,haunting.echo,haunting.index+1].includes(i)) continue;
      const humans=s.actors.filter(a=>a.kind==="H").length;
      if (!humans && (id<3 || random()>.38)) continue;
      candidates.push({i,humans});
    }
    // A long mine route has 20+ ordinary stops. Draw at most five lots
    // without replacement so a long route can still have no incident.
    for (let roll=0;roll<5 && candidates.length;roll++) {
      const slot=Math.floor(random()*candidates.length);
      const [{i,humans}]=candidates.splice(slot,1);
      if (random()>=rules[id][0]) continue;
      const s=levels[i];
      // Give pairs a chance before using a single-person slot. Prefer
      // unobstructed corridors to replacing a regular room entrance.
      const help=humans===2 && random()<.32;
      pool.push({i,humans,help,order:random()+(help?1:0)-(s.actors.some(a=>a.entry) ? .27:0)});
    }
    pool.sort((a,b)=>b.order-a.order);
    const selected=[];
    for (const {i,humans,help} of pool) {
      if (selected.length===limit) break;
      if (selected.some(n=>Math.abs(n-i)<5)) continue;
      const s=levels[i];
      let kinds=humans ? Object.keys(durations).filter(k=>k!=="help") : ["mimic"];
      if (help && !used.has("help")) kinds=["help"];
      const choices=kinds.filter(k=>!used.has(k) && k!==previous);
      if (!choices.length) continue;
      const kind=pick(choices,random);
      stage(s,id,s.rate??baseRate,seal,kind,soft,random);
      selected.push(i);
      used.add(kind);
    }
  }

  // One physical trajectory for the pursuing body and its footsteps.
  // Keep gaining ground during the fall. The last strides cover the
  // remaining distance when the survivor slips past the camera.
  function pose(c,time) {
    const a=time-c.hit, mimic=c.kind==="mimic";
    const end=mimic?c.warning:c.safe;
    const u=unit((time-c.hit)/(end-c.hit));
    const advance=unit(1+a/2.94);
    const sprint=unit((time-end)/(c.danger-end));
    const charge=unit((time-(end-.39))/(c.danger-end+.39));
    const depth= (1-advance)*5 + (1-u)*1.54 + (1-charge)*(c.kind==="freeze"?1.6:1.24);
    const size=552/(1+depth);
    const push=ease((a-.5)/.2)-.57*ease((a-.75)/.19)+.8*ease((a-1.02)/.22);
    const drag=c.kind==="ankle" ? push*(1-ease((a-1.36)/.57)) : 0;
    const low=["back","ankle","crawl","mimic"].includes(c.kind);
    const path=c.kind==="freeze" ? ease((a-.99)/.8) : c.kind==="help" ? unit((a-1.69)/.88) :
      c.kind==="rise" ? unit((a-1.04)/.64) : unit((a-.29)/(end-c.hit-.29));
    const near=low ? 284 : 306;
    const height=near/(1+(1-advance)*2.88-.43*path+.113*drag);
    const feet=281+.76*height;
    const base=feet-(Math.max(0,feet-507)*ease(a/.28)*(low?1:1-ease(path)));
    return {a,advance,path,sprint,charge,depth,size,drag,height,base};
  }

  // Use the existing late slider visits at the supermarket. No extra
  // visitors, fake doubles or automatic changes to the player's controls.
  function shop(queue,random=Math.random) {
    const slots=queue.filter(v=>v.slider!=null && !v.ghost && !v.double && !v.jumper);
    if (!slots.length || random()>=.2*slots.length) return;
    pick(slots,random).scramble=pick(["crawl","rise","freeze"],random);
  }
  return {plan,pose,shop,rules,durations,eligible};
})();
if (typeof module!=="undefined") module.exports=Rescue;

// Hand-registered bounds, inclusive of planted palms, boots and elbows.
// 0–3 seated, 4–7 crawling, 8–15 turn, reach, support and stagger.
const refugeRects = [
  [[17,25,293,268],[337,14,267,288],[650,13,267,292],[996,8,240,295],
   [5,383,301,230],[320,373,296,239],[647,332,287,267],[975,316,279,304],
   [0,630,309,310],[324,657,293,280],[625,680,316,257],[947,659,307,280],
   [5,951,301,303],[350,945,235,309],[666,945,231,309],[975,939,274,315]],
  [[6,30,305,261],[344,23,262,285],[643,11,271,298],[949,18,293,281],
   [5,382,303,218],[349,355,256,248],[671,330,249,279],[985,332,259,286],
   [12,622,295,316],[317,633,301,304],[622,656,316,274],[951,623,296,312],
   [14,942,282,312],[349,941,234,313],[647,934,251,320],[961,936,279,318]]
];
function refugeFrame(c,n) {
  return [c.worker ? art.pitReach : art.lastReach,...refugeRects[+c.worker][n]];
}

function rescueRun(c,phase) {
  if (c.worker) return castFrame({cast:mineId,role:0},phase*2);
  return panicFrame(1,{frame:2+Math.floor(phase)%3,flip:Math.floor(phase/3)%2===1});
}

// Each strip is timed to the weight shift. Do not interpolate between two
// silhouettes: the near hand or foot remains planted through each exposure.
function rescueBody(c,m,inside=0) {
  const {a,path,height:h}=m;
  const pose=(rect,size,lean=0,dx=0)=>({rect,size,lean,dx});
  const cell=(n,ratio,lean=0,dx=0)=>pose(refugeFrame(c,n),h*ratio,lean,dx);
  const fall=(n,ratio)=>pose(c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,n)] :
    [art.trip,...Recovery.crop("trip",1,n)],h*ratio);
  const run=(step)=>pose(rescueRun(c,step),h,.024*Math.sin(step*2));
  if (a<0) return run(17*m.advance);
  if (c.kind==="freeze") {
    if (a>=.99) return run(path*8);
    const turn=smooth(a/.27)*(1-smooth((a-.73)/.24));
    const tremble=c.soft ? 0 : Math.sin(a*47)*.016;
    const frame=c.worker ? castFrame({cast:mineId,role:0},0,false,turn>.64) :
      panicFrame(1,{frame:turn>.49?1:0,flip:false});
    return pose(frame,h,-turn*.081+tremble,h*tremble);
  }
  if (c.kind==="help" && a>=.23) {
    const step=Math.floor((a-1.69)*7.5);
    const n=a<.51?8:a<.77?9:a<1.05?10:a<1.29?11:a<1.5?12:a<1.69?13:14+(step&1);
    const weight=Math.sin(Math.max(0,a-1.69)*23);
    return cell(n,[1,.86,.74,.76,.83,.91,.94,.94][n-8],weight*.029,h*.016*weight);
  }
  if (a<.094) return fall(0,.86);
  if (a<.205 || c.kind==="help") return fall(1,.69);
  if (c.kind==="back") {
    const scoot=2*Math.PI*(a-.44)/.55;
    const n=a<.45?0:a<.71?1:a<1.15?2:a<1.48?1:a<1.74?3:a<1.98?2:3;
    if (a>2.08) return cell(0,.45,.14+inside*2.8,inside*h*.64);
    return cell(n,.49+.023*Math.cos(scoot),.054*Math.sin(scoot),h*.025*Math.sin(scoot));
  }
  if (c.kind==="rise") {
    if (a<.4) return cell(4,.265);
    if (a<.54) return cell(5,.31);
    if (a<.72) return cell(7,.43);
    if (a<.91) return fall(c.worker?9:4,.68);
    if (a<1.04) return fall(c.worker?10:5,.87);
    return run(path*6.4);
  }
  if (c.kind==="ankle" && a>=.4 && a<1.51) {
    const grip=Recovery.grip((a-.4)/1.11,c.soft);
    const rect=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,4+grip.frame)] :
      [art.ankle,...Recovery.crop("ankle",1,grip.frame)];
    rect[5]=true; // The attacker approaches from the left in local space.
    return pose(rect,h*(c.worker ? .59:.44),0,-h*.15);
  }
  const crawl=a-(c.kind==="ankle"?1.22:0);
  if (crawl<.41) return cell(4,.29);
  if (crawl<.56) return cell(5,.32);
  const cycle=(crawl-.56)*3.2;
  const n=[6,5,7,5][Math.floor(cycle*2)%4];
  const weight=Math.sin(cycle*Math.PI);
  const p=cell(n,n===5 ? .357:n===6 ? .395:.43,.04*weight,h*.031*weight);
  // Plant alternating hands as the shoulders pass over them.
  if (Math.floor(cycle)%2) p.rect[5]=true;
  return p;
}

function paintRescueBody(g,c,m,x,y,light,inside=0) {
  const p=rescueBody(c,m,inside);
  g.save();
  g.translate(x+p.dx,y);
  g.rotate(c.soft ? 0 : p.lean);
  sprite(p.rect,0,0,p.size,light,g);
  g.restore();
}

function rescuePursuer(c,m) {
  if (c.kind==="ankle" && m.a>=.4 && m.a<1.51) return;
  const {size,depth,charge}=m, step=(8-depth)*3.15+4*charge;
  const ghost=c.spirit;
  let frame=castFrame(ghost,c.id===10?step*2:step,true);
  if (!c.worker && charge>.12) {
    const sprint=chaseFrame(ghost.cast,ghost.role,step*1.65);
    frame=[art[sprint.sheet],...sprint.rect,sprint.flip];
  }
  const bob=Math.sin(step*Math.PI/2);
  const flank=Math.min(103,layout.aspect*134);
  const between=c.friend ? smooth((m.a+.7)/.65)*(1-smooth((m.a-.98)/.72)) : 0;
  const join=c.kind==="ankle" ? smooth((m.a-.12)/.28)*(1-smooth((m.a-1.51)/.48)) : 0;
  const x=-flank*(1-charge)*(1-between)*(1-join)-join*89;
  // Match the crouching attacker baked into the shared grip frames.
  if (join>.34) frame=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,12),true] :
    [art.grip3,576,130,132,182,true];
  const crouch=c.worker ? 163 : 121;
  ctx.save();
  ctx.translate(x,(281+.76*size)*(1-join)+(m.base-21*m.drag-13)*join);
  ctx.rotate(c.soft?0:.047*bob+.09*charge);
  sprite(frame,0,0,size*(1-join)+crouch*join,.64+.36*charge,ctx,null,c.soft?0:Math.abs(bob)*size*.022);
  ctx.restore();
}

function falseCrawl(c,m,time) {
  const age=time-c.warning,u=m.sprint;
  if (age<0) return paintRescueBody(ctx,c,m,0,m.base,.88);
  if (!c.worker) {
    const step=Math.floor(age*(9+u*9));
    const n=age<.14?7:step%2?8:7;
    const r=[art.crawl1,...crawlFrames[1][n],step%4>=2];
    const size=181/(1-u*.79);
    sprite(r,Math.sin(age*14)*12,507+u*106,size,.86+.24*u);
  } else {
    const size=345/(1-.46*u);
    const stand=smooth(age/.24);
    const r=castFrame(c.spirit,age*15,true);
    sprite(r,Math.sin(age*14)*10,507+.31*size*stand,size*(.48+.52*stand),.88+.2*u);
  }
}

function drawRescue(c,seconds) {
  const failed=c.human && blocked(c.human);
  // Early closure leaves the entire pair outside. Never play their
  // boarding or a second unrelated capture behind the panes.
  const time=failed ? Math.min(seconds,shut+.24,c.safe-.001) : Math.min(seconds,c.danger);
  if (time<c.hit-2.94) return;
  const m=Rescue.pose(c,time);
  ctx.save();
  actorSpace();
  ctx.translate(480,0);
  ctx.scale(c.side,1);
  ctx.globalAlpha=smooth(m.advance*5)*(failed ? 1-smooth((seconds-shut-.27)/.77) : 1);
  const light=.5+.43*m.advance;
  if (!c.human) falseCrawl(c,m,time);
  else {
    if (time<c.danger || !impact) rescuePursuer(c,m);
    if (time<c.safe) {
      const h=m.height;
      const x=c.friend ? .2*h*(1-smooth((m.a-.1)/.19)) :
        h*(.074+.045*m.drag);
      if (c.friend && m.a<.23) {
        const turn=smooth((m.a+.46)/.65);
        const size=h*(1.24-.24*turn);
        const helper=castFrame(c.worker?{cast:mineId,role:1}:{cast:1,role:0},
          26*m.advance,false,turn>.5);
        ctx.save();
        ctx.translate(-h*(.29-.075*turn),281+.76*size);
        ctx.scale(1-.53*Math.sin(Math.PI*turn),1);
        sprite(helper,0,0,size,light);
        ctx.restore();
      }
      const gait=m.a<0?Math.abs(Math.sin(m.advance*27))*5:0;
      paintRescueBody(ctx,c,m,x,m.base-gait-21*m.drag,light);
    }
  }
  ctx.restore();
}

// Continue the same low pose across the sill, below the player's line
// of sight. A supported pair stays together until both pass the camera.
function rescueBoarding(g,c,age,unit,canvas) {
  const low=["back","crawl","ankle"].includes(c.kind);
  const u=age/(low ? .41:.55);
  if (u<0 || u>=1) return false;
  const m=Rescue.pose(c,c.safe+age);
  g.save();
  g.translate((canvas.width*layout.center)/layout.w,281*unit);
  const scale=unit/(1-.68*u);
  g.scale(c.side*scale,scale);
  g.globalAlpha=1-smooth((u-.44)/.56);
  paintRescueBody(g,c,m,(c.friend ? 0 : .074*m.height)+u*u*195,
    m.base-281+(low?u*80:0),.94-.65*u,age);
  g.restore();
  return true;
}

function rescueShock(c,time) {
  if (!c || c.soft) return;
  const elapsed=time-c.hit;
  const contact=c.kind==="freeze" ? .98 : .26;
  const recoilAt=t=>t<0?0:Math.sin(t*43)*Math.exp(-t*10);
  const bump=recoilAt(elapsed-contact)+(c.kind==="ankle" ? .7*recoilAt(elapsed-1.05):0);
  if (Math.abs(bump)<.004) return;
  return {x:bump*c.side*3.2,y:bump*6.3,dim:Math.abs(bump)*.48};
}

function rescueAudio(c,prev,now) {
  const a=now-c.hit, side=c.side;
  const cross=at=>prev-c.hit<at && a>=at;
  if (cross(-.44)) fx.gasp(side);
  if (c.kind!=="freeze" && cross(0)) fx.stumble(side,.26,false);
  if (c.kind==="help" && cross(.64)) fx.plea(-side);
  if (c.kind==="back" && cross(.78)) fx.plea(side);
  if (c.kind==="ankle") {
    if (cross(.53)) fx.drag(side);
    if (cross(1.04)) fx.scuff(side);
    if (cross(1.36)) fx.drop();
  }
  if (!c.human && cross(1.13)) fx.snap();
  if (cross((c.safe??c.warning)-c.hit-.35)) fx.rush();
  if (a<-2.94) return;
  const m=Rescue.pose(c,now), last=Rescue.pose(c,prev);
  if (c.human && Math.floor(last.depth*1.6)!==Math.floor(m.depth*1.6))
    fx.step(m.depth,-side,m.charge>.05);
  if (a>=0 && (c.kind==="crawl" || c.kind==="ankle" || c.kind==="back" || !c.human)) {
    if (a>.4 && !(c.kind==="ankle" && a<1.51) && Math.floor(a*3.2)!==Math.floor((prev-c.hit)*3.2))
      fx.step(1-m.path,side,false,true);
  } else if ((a<0 || m.path>0) && now<(c.safe??c.warning) && Math.floor(now*4)!==Math.floor(prev*4))
    fx.step(Math.max(0,-a),side,true);
}

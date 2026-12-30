// A last-second escape is scheduled before Album.cast. The door, boarding,
// impact and ending systems all see the same people and arrival times.
const Rescue = (() => {
  const lens=typeof module==="undefined" ? Perspective : require("./entrances.js").Perspective;
  const pursuits=["close","flank","snatch"];
  // Internal scene ID -> probability per eligible stop, then real seconds
  // remaining to PRESS close after the last person clears the threshold.
  const rules = {
    1:[.12,1.04,1.34], 2:[.20,.78,1.04], 4:[.28,.62,.85],
    3:[.35,.48,.68], 5:[.35,.45,.65], 9:[.35,.42,.62], 10:[.4,.36,.54]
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

  function stage(s,id,rate,seal,kind,soft,random,pursuit) {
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
    const role=mimic || kind==="ankle" ? (worker ? 0 : 1) :
      pursuit==="snatch" && worker ? (id===5 ? 1 : 0) :
      pick(id===10 ? [0,1,2] : [0,1,2,3],random);
    const spirit={kind:mimic?"M":"G",cast:id,role,skin:role,form:"resident",
      at:danger*rate,lane:-side*.54,paired:true,rescuing:true,
      reveal:(mimic?warning:hit-1.35)*rate,rushAt:(mimic?warning:safe-.35)*rate};
    if (mimic && !worker) Object.assign(spirit,{role:undefined,form:"grin"});
    if (kind==="ankle" && !worker) spirit.cast=3;
    s.actors.splice(keep,s.actors.length-keep,...[friend,human,spirit].filter(Boolean));
    delete s.breach;
    delete s.dimAt;
    s.rescue={id,side,kind,pursuit,human,friend,spirit,worker,hit,safe,danger,warning,soft};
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
      const help=humans===2 && random()<.48;
      pool.push({i,humans,help,order:random()+(help?1:0)-(s.actors.some(a=>a.entry) ? .27:0)});
    }
    pool.sort((a,b)=>b.order-a.order);
    const selected=[], available=pursuits.slice();
    for (const {i,humans,help} of pool) {
      if (selected.length===limit) break;
      if (selected.some(n=>Math.abs(n-i)<5)) continue;
      const s=levels[i];
      let kinds=humans ? Object.keys(durations).filter(k=>k!=="help") : ["mimic"];
      if (help && !used.has("help")) kinds=["help"];
      const choices=kinds.filter(k=>!used.has(k) && k!==previous &&
        (k!=="ankle" || available.includes("snatch")));
      if (!choices.length) continue;
      const kind=pick(choices,random);
      // The ankle strip already contains the attacker. A lone mimic
      // has no one to pursue. Only roll for a real, independent chase.
      const pursuit=kind==="ankle" ? "snatch" : kind==="mimic" ? null : pick(available,random);
      if (available.includes(pursuit)) available.splice(available.indexOf(pursuit),1);
      stage(s,id,s.rate??baseRate,seal,kind,soft,random,pursuit);
      selected.push(i);
      used.add(kind);
    }
  }

  // Position in world space, independent of the drawing currently used
  // (standing, down on the tiles, or supporting the second passenger).
  function pose(c,time) {
    const a=time-c.hit, end=c.safe??c.warning, duration=end-c.hit;
    const u=unit(a/duration), advance=unit(1+a/2.94);
    const sprint=unit((time-end)/(c.danger-end));
    const low=["back","ankle","crawl","mimic"].includes(c.kind);
    const start=({freeze:.99,help:1.55,rise:.91,ankle:1.5})[c.kind]??.29;
    const run=unit((a-start)/(duration-start));
    const path=run*run*(2-run);
    const near=low ? 280 : 294;
    const distance=(lens.lift.height/near-1)*(1-path)+(1-advance)*5.35;
    const {height,feet}=lens.project(distance);
    // The ground used for sorting is the feet under a standing figure.
    // Keep the palms in view as the prone figure passes below the lens.
    const base=low ? Math.min(507,feet) : feet;
    const style=c.pursuit??"close";
    const pass=style==="flank", grab=style==="snatch";
    const peak=pass ? .62 : grab ? .55 : .59;
    const windup=grab ? .235 : 0;
    const lunge=ease((u-windup)/(peak-windup));
    const charge=ease(u/peak);
    const reach=grab ? ease((u-.34)/.21)*(1-ease((u-.59)/.23)) : 0;
    // A flank crosses the passenger's plane for a fraction of a step.
    // The survivor then accelerates past it. Both keep moving forward.
    const gap=(1-lunge)*3.18+(pass ? -.14 : grab ? .08 : .26);
    const atPeak=unit((peak*duration-start)/(duration-start));
    const meet=lens.approach(atPeak*atPeak*(2-atPeak),near);
    const release=unit((height-meet.height)/(lens.lift.height-meet.height));
    const contact=lens.behind(Math.min(height,meet.height),gap);
    const chase=contact+(408-contact)*release;
    const depth=(lens.lift.height/chase-1)*(1-sprint);
    const pursuer=lens.project(depth);
    const stride=2.94*advance*2.56+Math.max(0,a)*3.38+.76*charge+.92*sprint;
    const push=ease((a-.5)/.2)-.57*ease((a-.75)/.19)+.8*ease((a-1.02)/.22);
    const drag=c.kind==="ankle" ? push*(1-ease((a-1.36)/.57)) : 0;
    return {a,u,advance,path,sprint,charge,lunge,reach,stride,depth,drag,height,base,
      ground:feet, size:pursuer.height, ghostGround:pursuer.feet};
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

// Each ratio is a registration against the illustrated head/helmet span.
// A new exposure changes posture, never the aspect ratio or camera distance.
const reachScale = [
  [.49,.53,.535,.49, .334,.338,.395,.445, 1,.839,.742,.819,.893,.966,.962,.982],
  [.48,.521,.541,.506, .33,.36,.422,.439, 1,.931,.838,.964,.972, .99,.99,.99]
];
function rescueBody(c,m,inside=0) {
  const {a,path,height:h}=m;
  const pose=(rect,ratio,lean=0,x=0,y=0)=>({rect,size:h*ratio,lean,dx:h*x,dy:h*y});
  const cell=(n,lean=0,x=0,y=0)=>pose(refugeFrame(c,n),reachScale[+c.worker][n],lean,x,y);
  const fall=(n,ratio,lean=0)=>pose(c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,n)] :
    [art.trip,...Recovery.crop("trip",1,n)],ratio,lean);
  const run=step=>{
    const beat=step*Math.PI/3;
    return pose(rescueRun(c,step),1,.022*Math.sin(beat),.012*Math.sin(beat),-.014*Math.sin(beat)**2);
  };
  if (a<0) return run(17*m.advance);
  if (c.kind==="freeze") {
    if (a>=.99) return run(path*8);
    const turn=smooth(a/.27)*(1-smooth((a-.73)/.24));
    const tremble=c.soft ? 0 : Math.sin(a*33)*.006;
    const frame=c.worker ? castFrame({cast:mineId,role:0},0,false,turn>.64) :
      panicFrame(1,{frame:turn>.49?1:0,flip:false});
    return pose(frame,1,-turn*.081+tremble,tremble);
  }
  // Hands slap the tile at .26. Let the elbows buckle before the chest
  // reaches the floor, using the intermediate poses from the fall strip.
  if (a<.075) return fall(0,.89,.046*smooth(a/.075));
  if (a<.157) return fall(1,c.worker ? .665 : .801,.046-.036*smooth((a-.075)/.082));
  if (a<.235) return fall(3,c.worker ? .442 : .57,.01);
  if (c.kind==="help") {
    const runTime=Math.max(0,a-1.65);
    const n=a<.46?8:a<.69?9:a<.94?10:a<1.15?11:a<1.39?12:a<1.65?13:14+(Math.floor(runTime*6)&1);
    const weight=Math.sin(runTime*6*Math.PI);
    const shift=smooth((a-.25)/.86);
    const dip=smooth((a-.26)/.38)-smooth((a-.64)/.96);
    const push=smooth((a-.94)/.46)-smooth((a-1.4)/.3);
    // The kneeling images have their centre of mass to the right of
    // the standing ones. Follow the load as it moves onto the helper.
    return cell(n,.018*weight+.043*dip-.028*push,
      .026*shift*(1-path)+.012*weight,.024*dip-.021*push-.012*weight*weight);
  }
  if (c.kind==="back") {
    const scoot=2*Math.PI*(a-.38)/.62;
    const n=a<.5?0:a<.86?1:a<1.36?2:a<1.78?1:3;
    const roll=smooth((a-1.98)/.56);
    return cell(n,.034*Math.sin(scoot)+roll*.79,
      .021*Math.sin(scoot)+inside*.52,.016*Math.cos(scoot)+roll*.12);
  }
  if (c.kind==="rise") {
    if (a<.41) return cell(4);
    if (a<.54) return cell(5);
    if (a<.685) return cell(7);
    if (a<.8) return fall(c.worker?9:3,c.worker ? .576:.64);
    if (a<.925) return fall(c.worker?10:4,c.worker ? .76:.793);
    if (a<1.04) return fall(c.worker?11:5,.935);
    return run(path*6.4);
  }
  if (c.kind==="ankle" && a>=.4 && a<1.51) {
    const grip=Recovery.grip((a-.4)/1.11,c.soft);
    const rect=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,4+grip.frame)] :
      [art.ankle,...Recovery.crop("ankle",1,grip.frame)];
    rect[5]=true;
    return pose(rect,c.worker ? .55:.41,0,-.15);
  }
  const crawl=a-(c.kind==="ankle"?1.22:0);
  if (crawl<.41) return cell(4);
  if (crawl<.56) return cell(5);
  // Alternate supporting arms. Keep the reaching shoulder on the same
  // side until the palm is planted. Reach up only on the last stroke.
  const beat=(crawl-.56)*3.16;
  const side=Math.floor(beat)%2 ? -1:1;
  const weight=Math.sin(beat*Math.PI);
  const n=path>.81 ? 7 : beat%1<.5 ? 6:5;
  const p=cell(n,.034*weight,.022*weight+(n===6?.04*side:0),-.012*weight*weight);
  p.rect[5]=side<0 && n!==7;
  return p;
}

function paintRescueBody(g,c,m,x,y,light,inside=0) {
  const p=rescueBody(c,m,inside);
  // Keep one opaque silhouette. Carry the runner's weight into the next
  // drawing instead of superimposing two faces across the transition.
  g.save();
  g.translate(x+p.dx,y+p.dy);
  g.rotate(c.soft ? 0 : p.lean);
  sprite(p.rect,0,0,p.size,light,g);
  g.restore();
}

function rescuePursuer(c,m) {
  const {a,size,stride,charge,lunge,sprint,reach}=m;
  const ankle=c.kind==="ankle";
  if (ankle && a>=.4 && a<1.51) return;
  const ghost=c.spirit, pass=c.pursuit==="flank", snatch=c.pursuit==="snatch";
  // Select a real reaching stride during the swipe. Keep the broken
  // neck tilted the same way instead of flipping the head each step.
  const phase=reach>.56 ? 1 : stride*2;
  let frame=castFrame(ghost,c.id===10?phase*2:phase,true);
  if (!c.worker && a>-.46) {
    const running=chaseFrame(ghost.cast,ghost.role,phase);
    frame=[art[running.sheet],...running.rect];
  }
  frame[5]=snatch;
  const beat=Math.sin(stride*Math.PI);
  const arc=smooth((m.u-.28)/.25)*(1-smooth((m.u-.78)/.22));
  const shoulder=c.friend ? .43 : .29;
  const flank=Math.min(size*shoulder,layout.aspect*210);
  const meet=c.friend ? smooth((a+.9)/.75)*(1-smooth((m.u-.54)/.31)) : 0;
  const lane=pass ? .75+.26*arc : snatch ? .89-.36*reach : .83-.76*meet-.07*lunge;
  const offset=c.soft ? 0 : beat*.012*size;
  const x=(-flank*lane+offset)*(1-sprint);
  const join=ankle ? smooth((a+.04)/.44)*(1-smooth((a-1.51)/.51)) : 0;
  // Both characters are painted together during the ankle grip.
  if (join>.68) frame=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,12),true] :
    [art.grip3,576,130,132,182,true];
  else if (join>.24) frame=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,14),true] :
    [art.grip3,936,453,139,226,true];
  const crouch=c.worker ? 149 : 108;
  const feet=m.ghostGround;
  const lift=c.soft?0:size*.018*beat*beat*(1-join);
  const crown=(feet-size)*(1-join)+(m.base-21*m.drag-13-crouch)*join;
  const drawn=join>.68 ? crouch*(1+.29*(1-join)) :
    join>.24 ? size*(.88-.43*join) : size*(1-.18*join);
  ctx.save();
  ctx.translate(x*(1-join)-join*84,crown+drawn);
  ctx.rotate(c.soft ? .04*reach : .026*beat+.05*sprint+.22*reach-.04*arc);
  sprite(frame,0,0,drawn,.67+.32*charge,ctx,null,lift);
  ctx.restore();
}

function falseCrawl(c,m,time) {
  const age=time-c.warning,u=m.sprint;
  if (age<0) return paintRescueBody(ctx,c,m,0,m.base,.88);
  if (!c.worker) {
    const step=Math.floor(age*(9+u*9));
    const n=age<.14?7:step%2?8:7;
    const r=[art.crawl1,...crawlFrames[1][n],step%4>=2];
    const size=215/(1-u*.74);
    sprite(r,Math.sin(age*14)*12,507+u*106,size,.86+.24*u);
  } else {
    const size=345/(1-.46*u);
    const stand=smooth(age/.24);
    const r=castFrame(c.spirit,age*15,true);
    sprite(r,Math.sin(age*14)*10,507+.31*size*stand,size*(.64+.36*stand),.88+.2*u);
  }
}

function queueRescue(layers,c,seconds) {
  const failed=c.human && blocked(c.human);
  const time=failed ? Math.min(seconds,shut+.24,c.safe-.001) :
    Math.min(seconds,c.danger,c.betrayal ? shut+seal : Infinity);
  if (time<c.hit-2.94) return;
  const m=Rescue.pose(c,time), h=m.height;
  const light=.5+.43*m.advance;
  const add=(ground,paint)=>layers.add(ground,()=>{
    ctx.save();
    actorSpace();
    ctx.translate(480,0);
    ctx.scale(c.side,1);
    ctx.globalAlpha*=smooth(m.advance*5)*(failed ? 1-smooth((seconds-shut-.27)/.77) : 1);
    paint();
    ctx.restore();
  });
  if (!c.human) return add(m.ground,()=>falseCrawl(c,m,time));
  if (c.betrayal) {
    if (queueBetrayal(add,c,m)) return;
  } else if (time<c.danger || !impact) add(m.ghostGround,()=>rescuePursuer(c,m));
  if (time>=c.safe) return;
  const turning=c.friend && m.a<.235;
  if (turning) {
    const turn=smooth((m.a+.39)/.52);
    const size=h*(1+.16*(1-smooth((m.a+.52)/.52)));
    const feet=Perspective.atHeight(size).feet;
    add(feet,()=>{
      const helper=!c.worker && turn>.17 && turn<.77
        ? [art.turn0,...roomSteps[1][0][turn<.41?1:0]]
        : castFrame(c.worker?{cast:mineId,role:1}:{cast:1,role:0},
            26*m.advance,false,turn>.48);
      ctx.translate(-h*(.307-.064*turn),feet);
      ctx.rotate(c.soft?0:.055*Math.sin(turn*Math.PI));
      sprite(helper,0,0,size,light);
    });
  }
  // A shoulder dodge clears the passing lane, then settles back on
  // the boarding anchor. Occlusion itself comes only from floor depth.
  const evade=c.pursuit==="flank" ? smooth((m.u-.36)/.2)*(1-smooth((m.u-.75)/.25)) : m.reach;
  const x=c.friend ? (turning ? .2*h : 0) : h*(.074-.042*m.drag);
  const dodge=Math.min(h*.085,layout.aspect*44)*evade*(c.soft ? .46 : 1);
  add(m.ground,()=>paintRescueBody(ctx,c,m,x+dodge,m.base-21*m.drag,light));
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
  if (c.betrayal) {
    const p=Betrayal.escape(Betrayal.cross);
    betrayalRunner(g,c,Betrayal.cross+age,p.x+u*u*195,p.feet-281,p.height);
  } else paintRescueBody(g,c,m,(c.friend ? 0 : .074*m.height)+u*u*195,
    m.base-281+(low?u*80:0),.94-.65*u,age);
  g.restore();
  return true;
}

function rescueShock(c,time) {
  if (!c || c.soft) return;
  const elapsed=time-c.hit;
  const contact=c.kind==="freeze" ? .98 : .26;
  const recoilAt=t=>t<0?0:Math.sin(t*43)*Math.exp(-t*10);
  let bump=recoilAt(elapsed-contact)+(c.kind==="ankle" ? .7*recoilAt(elapsed-1.05):0);
  if (c.betrayal) {
    const {rise,land}=c.betrayal;
    bump+=.52*recoilAt(elapsed-1.81)+1.06*recoilAt(elapsed-2.44)+
      .65*recoilAt(elapsed-3.06)+.57*recoilAt(elapsed-rise-.48)+1.37*recoilAt(elapsed-land);
  }
  if (Math.abs(bump)<.004) return;
  return {x:bump*c.side*3.2,y:bump*6.3,dim:Math.abs(bump)*.48};
}

function rescueAudio(c,prev,now) {
  const a=now-c.hit, side=c.side;
  const cross=at=>prev-c.hit<at && a>=at;
  if (cross(-.44)) fx.gasp(side);
  if (c.kind!=="freeze" && cross(0)) fx.stumble(side,.26,false);
  if (c.kind==="help" && cross(.64)) fx.plea(-side);
  if (c.betrayal && a>=Betrayal.shove) return betrayalAudio(c,prev-c.hit,a);
  if (c.kind==="back" && cross(.78)) fx.plea(side);
  if (c.kind==="ankle") {
    if (cross(.53)) fx.drag(side);
    if (cross(1.04)) fx.scuff(side);
    if (cross(1.36)) fx.drop();
  }
  if (c.human && c.kind!=="ankle") {
    const peak=c.pursuit==="flank" ? .54 : c.pursuit==="snatch" ? .43 : .28;
    if (cross((c.safe-c.hit)*peak)) fx.scuff(-side);
  }
  if (!c.human && cross(1.13)) fx.snap();
  if (cross((c.safe??c.warning)-c.hit-.35)) fx.rush();
  if (a<-2.94) return;
  const m=Rescue.pose(c,now), last=Rescue.pose(c,prev);
  if (c.human && Math.floor(last.stride)!==Math.floor(m.stride) &&
      !(c.kind==="ankle" && a>.25 && a<1.7))
    fx.step(m.depth,c.pursuit==="close" && c.friend ? -side*(1-m.lunge) : -side,a>-.46);
  if (a>=0 && (c.kind==="crawl" || c.kind==="ankle" || c.kind==="back" || !c.human)) {
    if (a>.4 && !(c.kind==="ankle" && a<1.51) && Math.floor(a*3.2)!==Math.floor((prev-c.hit)*3.2))
      fx.step(1-m.path,side,false,true);
  } else if ((a<0 || m.path>0) && now<(c.safe??c.warning) && Math.floor(now*4)!==Math.floor(prev*4))
    fx.step(Math.max(0,-a),side,true);
}

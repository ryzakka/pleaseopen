// A last-second escape is scheduled before Album.cast. The door, boarding,
// impact and ending systems all see the same people and arrival times.
const Rescue = (() => {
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

  // Depth, gait and sound share a clock. The attacker breaks into a run
  // during the fall and closes the last gap as the survivor crosses the sill.
  function pose(c,time) {
    const a=time-c.hit, end=c.safe??c.warning;
    const u=unit(a/(end-c.hit)), advance=unit(1+a/2.94);
    const sprint=unit((time-end)/(c.danger-end));
    const lunge=ease((a+.13)/Math.min(1.26,(end-c.hit)*.68));
    const charge=unit((u+.11)/.84);
    const near=1.19-.55*lunge-.34*u;
    const depth=5.6*(1-advance)+near*(1-sprint);
    const size=552/(1+depth);
    // Count heel strikes independently of projection, including while
    // the attacker is almost hidden by the pair in the doorway.
    const stride=2.94*advance*2.56+Math.max(0,a)*3.38+1.25*lunge+.92*sprint;
    const push=ease((a-.5)/.2)-.57*ease((a-.75)/.19)+.8*ease((a-1.02)/.22);
    const drag=c.kind==="ankle" ? push*(1-ease((a-1.36)/.57)) : 0;
    const low=["back","ankle","crawl","mimic"].includes(c.kind);
    const start=({freeze:.99,help:1.55,rise:.91,ankle:1.5})[c.kind]??.29;
    const run=unit((a-start)/(end-c.hit-start));
    const path=run*run*(2-run);
    // One camera scale for all poses. Draw the struggle as a pull along
    // the floor. No repeated change in focal length with each tug.
    const height=(low?280:294)/(1+(1-advance)*2.88-.45*path);
    const feet=281+.76*height;
    const base=low?Math.min(507,feet):feet;
    return {a,advance,path,sprint,charge,lunge,stride,depth,size,drag,height,base};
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
  const {a,size,stride,charge,lunge,sprint}=m;
  const ankle=c.kind==="ankle";
  if (ankle && a>=.4 && a<1.51) return;
  const ghost=c.spirit;
  let frame=castFrame(ghost,c.id===10?stride*4:stride*2,true);
  if (!c.worker && a>-.46) {
    const running=chaseFrame(ghost.cast,ghost.role,stride*2);
    frame=[art[running.sheet],...running.rect];
  }
  // Maintain the direction of the broken neck across alternating strides.
  frame[5]=false;
  // Cut in behind the fallen passenger, then slip around the shoulder
  // just as the helper takes their weight. Keep the face in the aperture.
  const flank=Math.min(103,layout.aspect*153);
  const cross=c.friend ? smooth((a+.96)/.78)*(1-smooth((a-.82)/.78)) : 0;
  const lane=c.friend ? -1+1.38*cross : -.91+.42*lunge;
  const dash=smooth((a-.03)/.34)*(1-smooth((a-.37)/.52));
  const join=ankle ? smooth((a+.04)/.44)*(1-smooth((a-1.51)/.51)) : 0;
  const beat=Math.sin(stride*Math.PI);
  const offset=c.soft?0:beat*.017*size;
  const x=(flank*lane+offset)*(1-sprint);
  // The grip strip contains both bodies. Match its scale and side at
  // contact and hold the ghost low while the survivor kicks free.
  if (join>.68) frame=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,12),true] :
    [art.grip3,576,130,132,182,true];
  else if (join>.24) frame=c.worker ? [art.shiftFall,...Recovery.crop("shiftFall",0,14),true] :
    [art.grip3,936,453,139,226,true];
  const crouch=c.worker ? 149 : 108;
  const feet=281+.76*size-22*lunge;
  const lift=c.soft?0:size*.018*beat*beat*(1-join);
  // Follow the crown down to the victim's ankle, then back up when
  // the grip breaks. The three drawings keep their own head sizes.
  const crown=(feet-size)*(1-join)+(m.base-21*m.drag-13-crouch)*join;
  const drawn=join>.68 ? crouch*(1+.29*(1-join)) :
    join>.24 ? size*(.88-.43*join) : size*(1-.18*join);
  ctx.save();
  ctx.translate(x*(1-join)-join*84,crown+drawn);
  ctx.rotate(c.soft?0:.03*beat+.095*dash+.045*sprint);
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
      const x=c.friend ? (m.a<.235 ? .2*h : 0) :
        h*(.074-.042*m.drag);
      if (c.friend && m.a<.235) {
        // A profile drawing bridges the turn; never squash the helper
        // horizontally. They brake as the other runner catches up.
        const turn=smooth((m.a+.39)/.52);
        const size=h*(1+.16*(1-smooth((m.a+.52)/.52)));
        const helper=!c.worker && turn>.17 && turn<.77
          ? [art.turn0,...roomSteps[1][0][turn<.41?1:0]]
          : castFrame(c.worker?{cast:mineId,role:1}:{cast:1,role:0},
              26*m.advance,false,turn>.48);
        ctx.save();
        ctx.translate(-h*(.307-.064*turn),281+.76*size);
        ctx.rotate(c.soft?0:.055*Math.sin(turn*Math.PI));
        sprite(helper,0,0,size,light);
        ctx.restore();
      }
      paintRescueBody(ctx,c,m,x,m.base-21*m.drag,light);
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
  if (c.human && cross(.15) && c.kind!=="ankle") fx.scuff(-side);
  if (!c.human && cross(1.13)) fx.snap();
  if (cross((c.safe??c.warning)-c.hit-.35)) fx.rush();
  if (a<-2.94) return;
  const m=Rescue.pose(c,now), last=Rescue.pose(c,prev);
  if (c.human && Math.floor(last.stride)!==Math.floor(m.stride) &&
      !(c.kind==="ankle" && a>.25 && a<1.7))
    fx.step(m.depth,-side,a>-.46);
  if (a>=0 && (c.kind==="crawl" || c.kind==="ankle" || c.kind==="back" || !c.human)) {
    if (a>.4 && !(c.kind==="ankle" && a<1.51) && Math.floor(a*3.2)!==Math.floor((prev-c.hit)*3.2))
      fx.step(1-m.path,side,false,true);
  } else if ((a<0 || m.path>0) && now<(c.safe??c.warning) && Math.floor(now*4)!==Math.floor(prev*4))
    fx.step(Math.max(0,-a),side,true);
}

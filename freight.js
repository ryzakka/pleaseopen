// Kasumi's crews have their own arrival schedule. All cue times below are in
// actor seconds. Convert the real reaction window only once, at scheduling.
function freightRoute(reduced, random = Math.random, previous) {
  function mix(deck) {
    for (let i = deck.length - 1; i > 0; --i) {
      const n = Math.floor(random() * (i + 1));
      [deck[n], deck[i]] = [deck[i], deck[n]];
    }
    return deck;
  }
  function cycle(values) {
    let last, bag = [];
    return () => {
      if (!bag.length) {
        bag = mix(values.slice());
        if (bag.at(-1) === last) bag.unshift(bag.pop());
      }
      return last = bag.pop();
    };
  }
  const deck = cycle([0,1,2,4,5,6,7,8]);
  const workers = cycle([0,1,2,3]), spirits = cycle([0,1,2,3]);
  const wind = ["rebar","gust","rig","rain","gust","gust","timber","rig","pipe"];
  const count = 30 + Math.floor(random() * 3);
  // Reserve empty decks before assigning people. Even a free fall must
  // stop short of the next scheduled landing, including on a packed run.
  const slots = [4 + Math.floor(random()*5), count-8 + Math.floor(random()*5)];
  if (random() < .43) slots.splice(1,0,13 + Math.floor(random()*4));
  function incidents(pool, last) {
    const choices = mix(pool.slice());
    if (choices[0] === last) choices.push(choices.shift());
    if (choices[2] === pool[0] && slots.length === 2)
      [choices[1],choices[2]] = [choices[2],choices[1]];
    return choices;
  }
  const faults = incidents(["fall","counterweight","cut"],previous?.first);
  const attacks = incidents(["climb","swing","rush"],previous?.attack);
  const roles = mix([0,1,3]);
  const drop = 3 + Math.floor(random()*3);
  const falling = slots[faults.indexOf("fall")];
  const floors = mix(Array.from({length:48-drop}, (_,i) => i+2))
    .slice(0,count-1).sort((a,b)=>b-a)
    .map((floor,i)=>i<falling ? floor+drop : floor);
  floors.unshift(50);
  // Split 26 people across calls. Interleave empty crew slots (ghosts alone)
  // with occupied floors so the last few stops never become predictable.
  const pairs = 4 + Math.floor(random()*3);
  const people = mix([
    ...Array(pairs).fill(2), ...Array(25-2*pairs).fill(1),
    ...Array(count-26+pairs).fill(0),
  ]);
  people.unshift(1);
  // Keep the throwing attack separate from rescues and shaft incidents.
  // Choose opposite ends of the vacant deck list, with at least two between.
  const vacant = people.flatMap((n,i)=>!n && !slots.includes(i) ? [i] : []);
  const span = Math.floor((vacant.length-2)/2);
  const throws = [vacant[Math.floor(random()*span)], vacant.at(-1-Math.floor(random()*span))];
  const singles = mix(people.flatMap((n,i)=>i && n===1 && !slots.includes(i) ? [i] : []));
  const injured = singles.slice(0,2 + Math.floor(random()*2));
  const hazard = cycle(["split","fold","runner","accident","accident"]);
  let lastDanger = -2, lastDip = -3;
  const route = floors.map((floor,i) => {
    const hall = deck(), side = random()<.5 ? -1 : 1;
    const progress = i/(count-1);
    const rate = (reduced ? .97 : 1.05) + progress * .16;
    const level = {
      floor, hall, chapter:9, rate, side, actors:[], ambience:wind[hall],
      light: [1,5,7].includes(hall) ? "moon" : "amber",
    };
    const crew = people[i];
    let arrival = 4.05 + random() * 1.15;
    for (let n=0; n<crew; n++) {
      const role = workers();
      if (n) arrival += 1.45 + random()*.48;
      level.actors.push({kind:"H", cast:9, role, skin:role, at:arrival,
        lane: crew===1 ? side*.24 : side*(n ? -.72 : .72)});
    }
    const armed = throws.includes(i);
    if (armed || injured.includes(i)) {
      // Same approach, clothes and crutch cadence on either side of the bluff.
      const approach = 5.4 + random()*.6;
      const worker = {kind:"H", cast:9, role:0, skin:0, lane:side*.29, at:approach,
        crutch:true, pace:rate};
      if (armed) {
        const launch = (approach-2.42)/rate;
        const release = launch+.48;
        const needed = 21 + Math.min(2,Math.floor(progress*3)) + Math.floor(random()*2);
        const deadline = release + needed/(reduced ? 2.65 : 3.92) + .48;
        level.wedge = {launch,release,deadline,needed,strokes:[],end:Infinity,lastTap:-Infinity};
        Object.assign(worker,{kind:"M",form:"throw",portrait:1,reveal:launch*rate,
          at:deadline*rate,rushAt:release*rate});
        lastDanger = i;
      }
      level.actors = [worker];
    } else if (i && (!crew || i-lastDanger >= 3 || random() < .37 + progress*.4)) {
      const form = hazard();
      const lead = level.actors.at(-1);
      const role = form==="accident" ? spirits() : form==="fold" ? 1 : 0;
      // Time is measured from the last safe boarding, not the door command.
      const extra = reduced ? .82 : 0;
      const gap = 1.045 - progress*.13 + extra + random()*.14;
      const at = lead ? arrival + rate*gap : arrival;
      const hidden = lead && random() < .51;
      const lane = hidden ? lead.lane : lead ? -Math.sign(lead.lane)*.81 : side*.23;
      const ghost = {kind:"M", cast:9, form, role, skin:role, at, lane, pace:rate};
      if (form==="accident") {
        ghost.reveal = Math.max(rate*1.46, at-rate*(1.35+extra+random()*.63));
        ghost.stride = {start:ghost.reveal, boost:[.96,.42,1.26,.73][role]};
        if (role===2 || role===0) ghost.rushAt = ghost.reveal+.22;
        if (!hidden && random()<.24) ghost.falseReflection = true;
      } else if (form==="runner") {
        ghost.portrait = 0;
        ghost.reveal = .01;
        ghost.rushAt = at-rate*(1.94+random()*.46+extra);
        ghost.tail = lead?.at;
      } else {
        ghost.portrait = form==="split" ? 2 : 3;
        ghost.reveal = at-rate*(lead ? gap : .99+random()*.18+extra);
        ghost.rushAt = ghost.reveal + .18*rate;
      }
      level.actors.push(ghost);
      lastDanger = i;
    }
    if (!reduced && !armed && i >= 2 && i-lastDip >= 3 && random()<.28) {
      level.dimAt = rate * (1.2 + random()*.35);
      lastDip = i;
    }
    return level;
  });
  route.push({floor:1, hall:3, chapter:9, actors:[], ambience:"rain", side:1});
  slots.forEach((i,n)=>{
    const level = route[i];
    const fault = faults[n], attack = attacks[n];
    const role = roles[n], side = random()<.5 ? -1 : 1;
    const jam = fault==="fall" ? 2.08 : fault==="cut" ? 1.36 : 1.81;
    const release = jam + 1.88 + random()*.8;
    const window = 4.85 - n*.38 + (reduced ? 1.65 : 0);
    const caughtAt = level.floor - (fault==="fall" ? drop : 0) - .42;
    level.snag = {
      fault, attack, side, jam, release, caughtAt, deadline:release+window,
      from:level.floor, to:route[i+1].floor,
      figure:{kind:"M",cast:9,form:"accident",role,skin:role,lane:0,snag:true},
      needed:8+n+Math.floor(random()*2), strokes:[], end:Infinity, restart:Infinity, lastTap:-Infinity,
    };
  });
  // Reserve the two-handed attacks for unoccupied decks. A worker can
  // never be stranded by a scripted jam, even on a paired landing.
  const empty = mix(vacant.filter(i => !throws.includes(i)));
  const locks = mix([2,3]);
  const chosen = [];
  function breach(i, role, bind) {
    const level = route[i], {rate,side,actors} = level;
    if (actors.at(-1).kind === "M") actors.pop();
    const lead = actors.at(-1);
    const gap = 1.045 - i/count*.13 + random()*.14 + (reduced ? .82 : 0);
    const reveal = lead ? lead.at - (.18 + random()*.14)*rate : (2.04 + random()*.74)*rate;
    const depth = bind ? 2.24 : lead ? 1.13 : 1.46;
    const a = {
      kind:"M", form:"breach", cast:9, role, skin:role, reveal, depth, pace:rate, reduced,
      lane:lead ? -Math.sign(lead.lane)*.77 : side*.43,
      rushAt:reveal + rate*(bind ? .46 : .2),
      at:lead ? lead.at+rate*gap : reveal+rate*(1.41+random()*.27+(reduced ? .82 : 0)),
    };
    if (role===1) a.facing = Math.sign(a.lane);
    if (bind) {
      const launch = reveal/rate, release = launch+.46;
      const needed = (role===2 ? 10 : 13) + Math.floor(3*i/count);
      const deadline = release + .62 + needed/(reduced ? 2.5 : 3.86);
      a.at = deadline*rate;
      a.bind = role===2 ? "blades" : "cable";
      level.wedge = {kind:a.bind, launch, release, needed, deadline,
        strokes:[], end:Infinity, lastTap:-Infinity};
    }
    delete level.dimAt;
    level.breach = a;
    actors.push(a);
    chosen.push(i);
  }
  const clearOfJam = i => throws.every(j => Math.abs(i-j)>1) && !slots.includes(i-1);
  const first = empty.find(i => i>=3 && clearOfJam(i)) ?? empty.at(-1);
  breach(first, locks.pop(), true);
  const second = empty.find(i => i>=3 && clearOfJam(i) && Math.abs(i-first)>=6);
  if (second != null && random()<.6) breach(second,locks.pop(),true);

  // Retain an example of each older disguise. Spread the other changes
  // across the building, with a chance of one encore late in the descent.
  const keep = new Set();
  const candidates = mix(route.flatMap((s,i) => {
    if (i<2 || s.snag || s.wedge || s.actors[0]?.crutch || s.floor===1) return [];
    const form = s.actors.at(-1).form;
    if (form && !keep.has(form)) { keep.add(form); return []; }
    return [i];
  }));
  for (const role of mix([0,1,...locks])) {
    const distance = i => Math.min(...chosen.map(j=>Math.abs(j-i)));
    const i = candidates.find(i=>distance(i)>=4) ?? candidates.find(i=>distance(i)>=2)
      ?? candidates.find(i=>distance(i)>0);
    breach(i,role,false);
  }
  const late = candidates.find(i=>i>=count*.55 && chosen.every(j=>Math.abs(i-j)>=4));
  if (late!=null && random()<.53) {
    const order = chosen.slice().sort((a,b)=>a-b);
    const adjacent = [order.filter(i=>i<late).at(-1), order.find(i=>i>late)];
    const role = mix([0,1,2,3]).find(r=>!adjacent.some(i=>route[i]?.breach.role===r));
    breach(late,role,false);
  }
  return route;
}

// Counterweighted leaves meet at one reinforced sill. A brief take-up of
// chain slack precedes the main stroke and a short rebound against the stop.
function freightGap(progress, shutting, reduced) {
  const p = Math.max(0,Math.min(1,progress));
  const u = Math.max(0, Math.min(1, (p-.06)/.86));
  const slide = u*u*(3-2*u);
  const travel = reduced ? p : slide + .009*Math.sin(29*p)*Math.sin(p*Math.PI)
    - .013*Math.sin(Math.PI*Math.max(0,p-.92)/.08);
  return Math.max(0,Math.min(1,shutting ? 1-travel : travel));
}
if (typeof module !== "undefined") module.exports = { freightRoute, freightGap, breachGate };

function makeFreightGate(metal, surface, grad, bolt, caution) {
  function leaf(top) {
    const g = surface(600,270);
    g.fillStyle="#0e110f42";
    g.fillRect(0,0,600,270);
    // Welded mesh and doubler bars, lit from the top work light.
    for (const [shade,offset] of [["#a49478a6",1.5],["#12100ef5",0]]) {
      g.fillStyle=shade;
      for(let x=0;x<600;x+=24) g.fillRect(x+offset,0,3.1,270);
      for(let y=0;y<270;y+=19) g.fillRect(0,y+offset,600,2);
    }
    function beam(x,y,w,h) {
      g.save();
      g.fillStyle = grad(g,x,y,w>h?0:w,w>h?h:0,
        ["#170d09","#985032","#693020","#452319","#1c1311"]);
      g.fillRect(x,y,w,h);
      g.globalCompositeOperation="hard-light";
      g.globalAlpha=.71;
      g.drawImage(metal, 1350,25,300,796,x,y,w,h);
      g.restore();
      g.fillStyle="#bd968555";
      g.fillRect(x,y,w,1.4);
      g.fillStyle="#070606c7";
      g.fillRect(x,y+h-3,w,3);
    }
    for(const x of [0,135,443,572]) beam(x,0,x===0||x===572?28:22,270);
    beam(0,top?0:224,600,46);
    beam(0,top?224:0,600,46);
    const joint = top?247:22;
    for(const x of [13,146,454,586]) {
      for(const y of [23,247]) bolt(g,x,y);
    }
    for(const x of [30,360]) caution(g,x,joint-9,210,18);
    beam(249,joint-18,102,36);
    bolt(g,261,joint);
    bolt(g,339,joint);
    g.fillStyle="#110e0c";
    g.fillRect(273,joint-7,54,14);
    g.fillStyle=grad(g,0,joint-4,0,10,["#a99472","#4d4136","#171512"]);
    g.fillRect(277,joint-4,46,9);
    if (!top) {
      beam(0,147,600,123);
      g.fillStyle="#181210a1";
      for (let i=0;i<18;i++) g.fillRect(i*34,160,9,93);
      g.fillStyle="#b8a177";
      g.font="bold 24px Mono";
      g.textAlign="center";
      g.fillText("KSM   /   10",300,200);
    }
    return g.canvas;
  }
  const upper=leaf(true), lower=leaf(false);
  return (g,progress,shutting,reduced,hit,play,aperture)=>{
    const gap = (aperture ?? freightGap(progress,shutting,reduced))*266;
    const jitter = reduced ? 0 : play*390 + (hit?.y ?? 0)*.38;
    g.save();
    g.translate(180,jitter);
    g.drawImage(upper,0,-gap);
    g.drawImage(lower,0,270+gap);
    for (const x of [0,582]) {
      g.fillStyle=grad(g,x,0,18,0,["#18110d","#7f7260","#060505","#524731","#110c09"]);
      g.fillRect(x,-12,18,570);
      g.fillStyle="#100d0b";
      for(let i=-1;i<35;i++) g.fillRect(x+4,i*17-gap%17,9,10);
    }
    g.restore();
  };
}

function drawSiteWeather(g, level, time, reduced) {
  const {hall, floor} = level;
  const outside = [1,3,5,7].includes(hall);
  g.save();
  if (outside && !reduced) {
    g.fillStyle = "#adc8da45";
    for(let i=0;i<82;i++){
      const x=180 + grainAt(floor,i)*600;
      const y=((time+30)*(215+i%5*33)+grainAt(9,i)*530)%530;
      if (hall===3 && Math.abs(x-480)>123) continue;
      g.fillRect(x-y*.048,y,.9,6+i%8);
    }
  }
  // A crane beacon glances off the puddles on the two exposed decks.
  if (hall===1 || hall===5) {
    const x=hall===1 ? 553 : 282;
    const pulse=reduced ? .35 : Math.pow(.5+.5*Math.sin(3*time),4);
    const flare=g.createRadialGradient(x,79,1,x,79,43);
    flare.addColorStop(0,"#ffb484");
    flare.addColorStop(.12,"#ff310dd9");
    flare.addColorStop(1,"#ce040000");
    g.fillStyle=flare;
    g.globalAlpha=pulse;
    g.fillRect(x-44,35,88,88);
    g.fillStyle="#fb552a77";
    for(let i=0;i<28;i++)g.fillRect(x+Math.sin(i*31)*10,420+i*4,3+i%13,1.7);
  }
  if (!outside && !reduced) {
    g.fillStyle="#e0bd8480";
    for (let i=0; i<42; i++) {
      const y=((time+30)*(16+i%5*5)+i*113)%540;
      g.fillRect(235+(i*97)%490+Math.sin(y*.017)*22,y,1+i%2,1.8);
    }
  }
  g.restore();
}

// Face marks follow both planted poses. No false white eyes on a welding mask.
function accidentTrace(g, actor, frame, phase, size, clock) {
  const mark = faceMark(actor, frame, phase);
  const pulse = reduced ? .6 : .68+.32*Math.sin(clock*11);
  g.save();
  g.translate(mark.x*size,(mark.y-1)*size);
  g.scale(size/350,size/350);
  if (actor.role === 2) {
    g.shadowBlur=10;
    g.fillStyle=g.shadowColor="#ff5e1f";
    g.fillRect(-13,-2,26,4);
    g.fillStyle="#ffe4a4";
    g.fillRect(-10,-1,20*pulse,2);
    if (!reduced) {
      for (let i=0; i<16; i++) {
        const age = ((clock-actor.reveal)*1.7 + grainAt(3,i))%1;
        g.globalAlpha=1-age;
        g.fillRect((grainAt(1,i)-.5)*135*age, age*age*152,1.6,2+5*age);
      }
    }
  } else if (actor.role===1) {
    g.rotate((phase%4<2?-1:1)*.47);
    g.fillStyle="#0a0608d4";
    for (const x of [-8,8]) {
      g.fillRect(x-4,-3,8,5);
      g.fillRect(x-1,0,2,18+pulse*11);
    }
  } else {
    if (actor.role===3) g.rotate(phase%4<2?-.67:.66);
    g.shadowBlur=5;
    g.fillStyle=g.shadowColor="#fff5da";
    for (const x of [-7,7]) {
      g.beginPath();
      g.arc(x,0,1.5+pulse,0,2*Math.PI);
      g.fill();
    }
  }
  g.restore();
}

// The same worker appears at the landing, crossing into the cab, and at
// the evacuation. Only the third pose has let go of the crutch.
function crutchFrame(phase, ghost, rear) {
  const column = rear ? 3 : ghost ? 2 : (Math.floor(phase/2)&1);
  return [art.rescue, [241,676,1117,1564][column]-127, 0, 254, 437];
}
function runnerFrame(phase) {
  const beat = Math.floor(phase)&3;
  return [art.rescue,[228,666,1107,1551][beat]-116,465,232,[404,416,407,416][beat]];
}

function drawCasualty(g,a,clock,m,x,y,h,light) {
  const age = (clock-a.reveal)/a.pace;
  const wave = Math.sin(m.phase*Math.PI/2);
  g.save();
  const c = m.ghost && counterPose(stop?.wedge);
  if (c) {
    // Push off the good foot or swing into the grille on the jammed cable.
    const depth = counterDepth(c,.46);
    x = 480+(x-480)*(1-depth) + h*c.dx*.7;
    const reach = Math.max(0,520-h)*depth;
    y += reach*.76+h*c.dy;
    h += reach;
    // Keep the face between the two freight shutters during the jump.
    y = Math.max(y, h+129*c.force);
    g.translate(x,y-h*.52);
    g.rotate(c.roll);
    g.translate(-x,h*.52-y);
  }
  // The surveyor doubles over into the opening even on a narrow phone.
  if (a.form==="fold" && m.ghost)
    x -= smooth(age/.24)*(x-480+h*.19);
  // Keep the extended neck inside the narrower mobile opening.
  if (a.facing && m.ghost) {
    const room = 264*layout.aspect - .33*h;
    x -= a.facing*smooth(age/.18)*Math.max(0,(x-480)*a.facing-room);
  }
  g.translate(x,y);
  if (a.form==="breach") {
    drawBreach(g,a,m,h,light);
  } else if (a.crutch) {
    const p = (m.hop ?? m.phase/4)%1;
    const lift = m.ghost ? 4*p*(1-p) : 0;
    const lean = m.ghost ? .065*Math.sin(Math.PI*m.hop) : .024*wave;
    if (m.ghost) {
      g.fillStyle="#0907067d";
      g.beginPath();
      g.ellipse(0,-h*.015,h*.165,h*.036,0,0,Math.PI*2);
      g.fill();
    }
    g.translate(0,-h*lift*.095);
    g.rotate(lean);
    const bend = m.ghost ? .065*(1-lift)**3 : .015*wave;
    const size=h*(1-bend);
    const frame = crutchFrame(m.phase,m.ghost,false);
    if (m.ghost) {
      // Rotate the forearm about the shoulder, keeping the other hand
      // extended toward the gate. Cut out the resting position first.
      g.save();
      g.scale(size/437,size/437);
      g.filter="brightness("+light+")";
      const arm = new Path2D("M-127 -437 H-51 V-324 L-75 -278 H-127Z");
      const rest = new Path2D(arm);
      rest.rect(-127,-437,254,437);
      g.save();
      g.clip(rest,"evenodd");
      g.drawImage(frame[0],frame[1],0,254,437,-127,-437,254,437);
      g.restore();
      g.translate(-51,-324);
      g.rotate(-.25*wave);
      g.translate(51,324);
      g.clip(arm);
      g.drawImage(frame[0],frame[1],0,254,437,-127,-437,254,437);
      g.restore();
    } else sprite(frame,0,0,size,light,g);
    if (m.ghost) {
      g.fillStyle="#fff2d5";
      for (const eye of [-1,1]) g.fillRect(size*(.004+eye*.026),-size*.906,size*.013,size*.008);
    }
  } else if (a.form==="runner") {
    g.rotate(.044*wave);
    sprite(runnerFrame(m.phase),0,0,h*(.844+.018*wave*wave),light,g);
  } else {
    const frame = castFrame(a,m.phase);
    const size = h*(1+.014*Math.sin(m.phase*Math.PI));
    g.rotate(.008*wave);
    if (m.ghost && a.form==="fold") {
      drawFold(g,frame,size,light,age,wave);
    } else {
      sprite(frame,0,0,size,light,g);
      if (m.ghost) drawSplit(g,size,age);
    }
  }
  g.restore();
}

// Split the helmet's shadow down the centre. The two halves slide apart,
// uncovering an iris and two rows of teeth from the actual loss portrait.
function drawSplit(g,size,age) {
  const open = smooth(age/.17);
  const jaw = smooth((age-.08)/.22);
  g.save();
  g.scale(size/349,size/349);
  g.translate(2,-304);
  g.globalAlpha *= open;
  g.beginPath();
  g.ellipse(0,5,20+open*7,23+jaw*9,0,0,2*Math.PI);
  g.clip();
  g.filter="brightness(1.6)";
  const gap = open*(7+2*Math.sin(age*18));
  for (const d of [-1,1])
    g.drawImage(art.rescueFaces,d<0?102:305,93+512,106,303,
      d<0?-gap-20:gap,-18,20,53);
  g.drawImage(art.rescueFaces,214,598,90,330,-gap,-18,2*gap,43+14*jaw);
  g.fillStyle="#e8ddc2";
  g.fillRect(-1,-3,2,2.5);
  g.restore();
}

function drawFold(g,frame,size,light,age,wave) {
  const [img,x,y,w,h] = frame;
  const bend = smooth(age/.205);
  const snap = smooth((age-.09)/.15);
  g.save();
  g.scale(size/h,size/h);
  g.filter="brightness("+light+")";
  // Hips stay above the planted leg. Fold at the belt, then at the neck.
  g.translate(0,-174);
  g.drawImage(img,x+34,y+h-185,w-68,185,34-w/2,-11,w-68,185);
  g.rotate(bend*(1.04+.12*wave));
  g.drawImage(img,x,y+55,w,h-55-151,-w/2,55+174-h,w,h-55-151);
  g.translate(0,174+60-h);
  g.rotate(snap*(1.62+.15*wave));
  g.drawImage(img,x,y,w,68,-w/2,-60,w,68);
  g.globalAlpha *= snap;
  g.fillStyle="#120a0a";
  g.beginPath();
  g.ellipse(0,-10,8,5+4*wave,0,0,Math.PI*2);
  g.fill();
  g.fillStyle="#fff2d8";
  for (const eye of [-1,1]) g.fillRect(eye*7-2,-24,5,4);
  g.restore();
}

// This jam runs on the landing clock in real seconds, independent of the
// floor's NPC speed. Share the cage pawl's buffered input and seal deadline.
function updateWedge(s,prev,now) {
  if (!s.kind && prev<s.launch) fx.throwCrutch();
  if (prev<s.release && now>=s.release) fx.chain(true);
  for (const [i,step] of s.strokes.entries())
    if (prev<=step.start && now>step.start) fx.hoistTooth(i%5);
  if (s.kind==="cable") {
    const snap=s.strokes[Math.floor(s.needed/2)-1]?.end;
    if (prev<snap && now>=snap) fx.steelSlam(stop.side,1);
  }
  const left = s.needed-s.strokes.length;
  closeButton.disabled = now<s.release || !left;
  closeButton.classList.toggle("pushed",now-s.lastTap<.085);
  el("hint").textContent = now<s.release ? words.jam : left ? words.strain(left) : "";
  if (snagOutcome(s,now)==="sealed") {
    // The final stroke already closed the gate. Only the latch remains.
    shut = s.end-seal;
    departure = {type:"leave",hold:0};
    fx.latch();
  }
}
function wedgeFrame(s,now,reduced) {
  const flight = clamp((now-s.launch)/(s.release-s.launch));
  let teeth=0, kick=0;
  for (const step of s.strokes) {
    const u = clamp((now-step.start)/(step.end-step.start));
    teeth += smooth(u);
    if (!reduced) kick += Math.sin(Math.PI*u);
  }
  const crush = clamp(teeth/s.needed);
  const snap = smooth(teeth-s.needed+1);
  const age = Math.max(0,now-s.release);
  const snapAge = now-(s.strokes[Math.floor(s.needed/2)-1]?.end ?? Infinity);
  const backlash = s.kind==="cable" && snapAge>=0 ? recoil(snapAge,35,8) : 0;
  const strike = reduced ? 0 : Math.sin(age*35)*Math.exp(-7*age)+backlash;
  return {flight,crush,snap,age,kick,kind:s.kind,broken:teeth>=Math.floor(s.needed/2),
    aperture:s.kind ? breachGate(s.kind,teeth,s.needed,flight,kick,reduced) : (1-.41*smooth(flight)-.285*crush+.016*kick)*(1-snap),
    x:4*strike,y:7*strike-1.7*kick,dim:Math.abs(strike)+kick*.17};
}

function drawWedge(g,f,side,aspect) {
  if (f.kind) return drawBinding(g,f);
  if (f.snap>=1) return;
  const {flight:p,crush,age,kick,snap}=f;
  const dx = side*(139-23*crush);
  const from = (side*15+27)/aspect;
  const x = 480+from*(1-p)+dx*p;
  const y = 270+90*(1-p)-107*4*p*(1-p)+snap*175;
  // Both rubber stops bear against a moving rail. The rod tips as the
  // gap narrows, then drops clear the moment the final tooth lets go.
  const gap = (.59-.285*crush+.016*kick)*532;
  const length = 117*(1-p)+330*p;
  const angle = side*(Math.acos(gap/330)*p+snap*1.4);
  g.save();
  g.translate(x,y);
  g.rotate(angle+(reduced ? 0 : Math.PI*2*(p-1)));
  g.scale(Math.min(1.35,1/aspect),1);
  g.shadowBlur=6;
  g.shadowColor="#060403";
  g.shadowOffsetX=3;
  const steel=g.createLinearGradient(-8,0,8,0);
  ["#211a14","#857565","#d1c4ac","#675f56","#211c17"].forEach((c,i)=>steel.addColorStop(i/4,c));
  g.fillStyle=steel;
  g.fillRect(-8,-length/2,16,length);
  g.shadowBlur=0;
  g.shadowOffsetX=0;
  for (const end of [-1,1]) {
    g.save();
    g.translate(0,end*length/2);
    g.fillStyle="#1c1511";
    g.fillRect(-13,-10,26,20);
    g.fillStyle="#766957";
    g.fillRect(-12,-8,24,3);
    if (!reduced && p===1 && age<.34) {
      g.fillStyle="#ffd897";
      g.globalAlpha=1-age/.34;
      for(let i=0;i<14;i++)
        g.fillRect((grainAt(i,2)-.5)*age*480,age*(410*age-145*grainAt(i,8)),2,4);
    }
    g.restore();
  }
  g.fillStyle="#27231e";
  g.fillRect(-10,-length*.27,20,47);
  for(let i=0;i<6;i++) g.fillRect(-2,20+9*i,4,4);
  g.fillStyle="#b9975e";
  for(let i=0;i<3;i++) g.fillRect(-10,-length*.27+4+i*6,20,3);
  g.restore();
}

// The change starts at the helmet and runs down through the harness.
// Clip both poses on the same irregular seam to keep the planted feet.
function drawBreach(g,a,m,h,light) {
  const {age,phase,arc,u} = m;
  const wave = Math.sin(phase*Math.PI/2);
  const born = smooth(age/(reduced ? .26 : .19));
  const row = Math.floor(phase/2)&1;
  const [left,right] = [[6,372],[376,741],[743,1143],[1146,1535]][a.role];
  const form = [art.kasumi,left,row*512+2,right-left,507,a.facing===1];
  const lift = !reduced && a.role===3 ? h*arc*.18 : 0;
  const lean = reduced ? 0 : [wave*.03,arc*.046*(a.facing ?? 1),0,-arc*.14][a.role]*born;
  const size = h*(1+.014*Math.sin(phase*Math.PI));
  const seam = (1-born)*size;
  g.save();
  g.translate(0,-lift);
  g.rotate(lean+.008*wave);
  if (born<1) {
    g.save();
    g.beginPath();
    g.rect(-h,-seam,h*2,h);
    g.clip();
    sprite(castFrame(a,phase),0,0,size,light,g);
    g.restore();
  }
  if (born>0) {
    g.save();
    if (born<1) {
      g.beginPath();
      g.moveTo(-h,-h*1.3);
      for(let i=0;i<=20;i++)
        g.lineTo(h*(i/10-1),-seam+h*(i%2?.045:.005));
      g.lineTo(h,-h*1.3);
      g.clip();
    }
    // Weight drops onto the front boot, then the upper body surges.
    const reach = 1+.025*wave*wave+.08*u;
    sprite(form,0,0,size*reach,light*1.1,g);
    if (!reduced && a.role===2) {
      for (const side of [-1,1]) {
        const x = side*size*.32;
        oddGlow(x,-size*.58,22,"#f1832a48");
        for(let i=0;i<9;i++) {
          const p = (age*3+i*.317)%1;
          g.fillStyle=i%3 ? "#c06327af" : "#ffdb9a";
          g.fillRect(x+side*39*p*Math.sin(i*8),-size*.58+109*p*p-26*p,1,2+p*3);
        }
      }
    }
    g.restore();
  }
  g.restore();
}

// As the first cable breaks, its partner takes up the load. The gate
// springs back, but every valid stroke still advances the ratchet.
function breachGate(kind, teeth, count, flight, kick, reduced) {
  const ease = value => {
    const t = Math.max(0,Math.min(1,value));
    return t*t*(3-2*t);
  };
  const p=teeth/count;
  const cable=kind==="cable";
  const load=Math.floor(count/2);
  const pull=cable ? ease((teeth-load+1)/.7)*(1-ease((teeth-load)/3)) : 0;
  const gap=1-.21*ease(flight)-.50*p+.19*pull;
  return (gap+(reduced?0:kick*.012))*(1-ease(teeth-count+1));
}

function drawBinding(g,f) {
  if (f.snap>=1) return;
  const cable=f.kind==="cable", p=smooth(f.flight);
  const gap=f.aperture*266;
  g.save();
  g.globalAlpha=p*(1-f.snap);
  for(const sign of [-1,1]) {
    if (cable && sign<0 && f.broken) continue;
    const x=480+sign*(55+151*p);
    const y=270-gap, bottom=270+gap;
    if (cable) {
      const line=new Path2D();
      const tension=37*(1-p)+5*f.kick;
      line.moveTo(x+sign*47,y-18);
      line.bezierCurveTo(x-sign*41,y-31,x-sign*36,y+14,x,y+10);
      line.quadraticCurveTo(x+sign*(86+tension),270,x-sign*20,bottom+12);
      line.bezierCurveTo(x+sign*14,bottom+30,x+sign*21,bottom-18,x-sign*15,bottom-8);
      line.quadraticCurveTo(x+sign*tension,270,480+sign*(39+f.crush*42),245);
      g.lineCap="round";
      for(const [width,color] of [[12,"#0a0807"],[8,"#423428"],[5,"#8d704d"],[3,"#251e18"]]){
        g.lineWidth=width;
        g.strokeStyle=color;
        g.setLineDash(width===5?[2,4]:[]);
        g.stroke(line);
      }
    } else {
      // Opposing barbs bite into the top and bottom rails.
      for(const d of [-1,1]) {
        g.save();
        g.translate(x,270);
        g.scale(sign,d);
        const steel=g.createLinearGradient(-35,0,39,0);
        for(const [at,c] of [[0,"#231d19"],[.36,"#836550"],[.5,"#372620"],[.8,"#11100f"],[1,"#5a5043"]])
          steel.addColorStop(at,c);
        g.fillStyle=steel;
        g.strokeStyle="#100d0c";
        g.lineWidth=4;
        g.beginPath();
        g.moveTo(-35,-11);
        g.quadraticCurveTo(46,gap*.52,3,gap+31);
        g.quadraticCurveTo(72,gap*.5,15,-15);
        g.closePath();g.stroke();g.fill();
        g.strokeStyle="#c59b74";
        g.lineWidth=1.5;
        g.beginPath();g.moveTo(-35,-11);g.quadraticCurveTo(46,gap*.52,3,gap+31);g.stroke();
        if (!reduced) {
          oddGlow(14,gap,31+f.kick*19,"#dc611052");
          for(let i=0;i<9;i++) {
            const q=(f.age*3+.173*i)%1;
            g.fillStyle=i%2?"#ffac52":"#ffdd93";
            g.fillRect(15-q*61*Math.sin(i),gap-29*q+58*q*q*d,1.5,4);
          }
        }
        g.restore();
      }
    }
  }
  g.restore();
}

// A blown work lamp cues the foreman. The surveyor throws a long shadow
// across the hoist before her neck snaps back towards the doorway.
function breachLight(a,time) {
  const age=(time-a.reveal)/a.pace;
  if (age<-.37 || age>1.2) return;
  const strength=smooth((age+.37)/.25)*(1-smooth((age-.26)/.94));
  ctx.save();
  ctx.globalAlpha=strength*(reduced?.35:1);
  if (a.role===0) {
    ctx.fillStyle="rgba(2,2,5,"+(.75*(1-smooth((age+.08)/.14)))+")";
    ctx.fillRect(180,0,600,540);
    oddGlow(480,128,293,"#b3361670");
    oddGlow(490,483,142,"#a6382136");
  } else if (a.role===1 && !reduced) {
    const p=smooth((age+.33)/.82);
    const x=480+Math.sign(a.lane)*(495-990*p);
    ctx.filter="brightness(.05) blur(3px)";
    ctx.globalAlpha*=.68;
    ctx.drawImage(art.kasumi,376,2,365,507,x-200,35,400,580);
  }
  ctx.restore();
}

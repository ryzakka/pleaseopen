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
    if (i && (!crew || i-lastDanger >= 3 || random() < .28 + progress*.32)) {
      const role = spirits();
      const lead = level.actors.at(-1);
      const margin = (reduced ? .42 : 0) + 1.14 - progress*.37;
      // Even a pursuer hidden behind the last hard hat leaves time to seal.
      const at = arrival + (lead ? rate*(.56 + margin + random()*.68) : 0);
      const reveal = Math.max(rate*1.46, at - rate*(.56 + margin + random()*.85));
      const hidden = lead && random() < .32;
      const ghost = {
        kind:"M", cast:9, form:"accident", role, skin:role, at, reveal,
        lane:hidden ? lead.lane : lead ? -Math.sign(lead.lane)*.79 : side*.18,
        stride:{start:reveal, boost:[.96,.42,1.26,.73][role]},
      };
      if (role === 2 || role === 0) ghost.rushAt = reveal + .28;
      // Never put two identical helmets in exactly the same lane.
      if (lead?.role === role && hidden) ghost.lane = -Math.sign(lead.lane)*.79;
      if (!hidden && random() < .24) ghost.falseReflection = true;
      level.actors.push(ghost);
      lastDanger = i;
    }
    if (!reduced && i >= 2 && i-lastDip >= 3 && random()<.28) {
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
if (typeof module !== "undefined") module.exports = { freightRoute, freightGap };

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

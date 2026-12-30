// Reserve one ghost-only call after the introductory floors, before
// assigning shaft hauntings or other jams. Keep the whole rescue roster.
function planTwins(stops, chapter, reduced, random = Math.random) {
  if (chapter !== 0 && chapter !== 1) return;
  const choices = [];
  for (let i=4; i<stops.length-1; i++) {
    const s = stops[i];
    if (s.snare?.kind==="cart") return;
    if (!s.actors.length || s.snare || s.phantom || s.actors.some(a=>a.kind==="H")) continue;
    const cost = (s.scare ? 4 : 0) + (s.incident ? 2 : 0) +
      (s.actors.some(a=>a.entry || a.trail || a.falseReflection) ? 1 : 0);
    choices.push({i,cost});
  }
  if (!choices.length) return;
  const cost = Math.min(...choices.map(c=>c.cost));
  const pool = choices.filter(c=>c.cost===cost);
  const {i} = pool[Math.floor(random()*pool.length)];
  const {floor,hall,light,ambience,tier} = stops[i];
  const side = random()<.5 ? -1 : 1;
  const push = 1.48 + random()*.42;
  const contact = push+.44;
  const deadline = contact + (chapter===0 ? 3.6 : 3.45) + (reduced ? 1.55 : 0);
  stops[i] = {
    floor,hall,light,ambience,tier,chapter,side,rate:1,
    actors:[
      {kind:"G",form:"cartGirl",lane:side*.65,at:Infinity},
      {kind:"G",form:"cartBoy",lane:0,at:deadline},
    ],
    snare:{
      kind:"cart",push,contact,release:contact,deadline,side,
      required:chapter===0 ? 13 : 15,
      taps:0,lastTap:-Infinity,end:Infinity,
      strokes:[{start:push+.09,end:contact,from:0,to:.5}],
    },
  };
}

// Start at the vanishing point as soon as the girl shoves the cart.
// One path drives projection and sound.
const boySteps = 21;
// At the cart both children use the same floor, including the last
// bound. Past the cart the boy rises toward the player's eye line.
function childFloor(height) {
  return 253+.92*height-95*(Math.max(0,height-175)/441)**2;
}
function boyPath(progress,side) {
  // Compress the distant stretch of the hall. The last few strides take
  // the boy right past the cart and up to the eye line of the player.
  const height = 32 + 98*progress + 486*progress**3;
  const floor = childFloor(height);
  const lane = -side*Math.sin(Math.PI*progress)**2;
  return {height,floor,lane};
}

function twinMotion(s,time,depth=0) {
  const now = Math.min(time,isFinite(s.end) ? s.lastTap : s.deadline);
  const run = Math.max(0,now-s.contact);
  const u = Math.max(0,now-s.push)/(s.deadline-s.push);
  // Advance along the same path used by the shoes, footsteps and shadow.
  const path = s.path;
  const approach = path && now >= path.start
    ? 1 - path.sample(now).left / path.length : u*(.85+.15*u);
  const progress = approach + (1-approach)*depth;
  const stride = boySteps*progress;
  const walk = Math.max(0,now-s.contact-.62);
  const distance = 8.6*(1-progress);
  return {now,run,stride,walk,distance,...boyPath(progress,s.side)};
}
if (typeof module!=="undefined") module.exports = {planTwins,twinMotion};

function updateTwins(s,prev,now) {
  const crossed = time => prev<time && time<=now;
  if (crossed(s.push)) fx.toyRoll(s.side);
  if (crossed(s.contact-.12)) fx.toyLaugh(s.side);
  if (crossed(s.contact)) fx.toyImpact();
  if (isFinite(s.end)) return;
  const m = twinMotion(s,now), before = twinMotion(s,prev);
  if (Math.floor(m.stride)>Math.floor(before.stride))
    fx.step(m.distance,m.lane*.53,true);
  if (Math.floor(m.walk/.61)>Math.floor(before.walk/.61))
    fx.step(3.75-m.walk*.26,s.side*.67);
}

const girlFrames = [[59,22,212,436],[380,5,195,456],[696,6,193,459],[1011,6,183,460]];
const boyFrames = [[55,475,237,442],[357,475,245,455],[668,475,245,455],[977,475,249,458]];
function drawBoy(s,m) {
  const {now,height,floor,lane,stride} = m;
  if (now<=s.push) return;
  const radius = Math.min(46,layout.aspect*70);
  const beat = Math.floor(stride);
  const phase = stride-beat;
  const foot = beat%2 ? 1 : -1;
  // The two planted sneaker frames alternate with the two high knees.
  // Hold the foot on its tile through stance, then spring off it.
  const frame = (beat*2+1+(phase>=.39 ? 1 : 0))%4;
  const planted = boyPath(beat/boySteps,s.side);
  const stance = (1-smooth((phase-.17)/.35))*(1-smooth((height-160)/135));
  const air = clamp((phase-.24)/.76);
  const lift = 4*air*(1-air)*Math.min(9,.044*height);
  const feet = floor-(floor-planted.floor)*stance-lift;
  const sway = foot*Math.cos(Math.PI*phase);
  const x = radius*(lane+(planted.lane-lane)*stance)+height*.015*sway;
  ctx.save();
  ctx.globalAlpha = smooth((now-s.push)/.12);
  // The wet marks remain on the floor as he passes under each lamp.
  for (let i=Math.max(1,beat-5); i<=beat; i++) {
    const p = boyPath(i/boySteps,s.side);
    if (p.floor>540) break;
    const sign = i%2 ? 1 : -1;
    const size = p.height/405;
    const age = stride-i;
    ctx.save();
    ctx.translate(radius*p.lane+sign*size*19,p.floor-3*size);
    ctx.scale(sign*size,size*.47);
    ctx.globalAlpha *= .67*(1-smooth(age/6));
    ctx.drawImage(wetSole(i%4),-20,-38);
    ctx.restore();
  }
  const pool = .5+.5*Math.cos(stride*Math.PI/2.8);
  const light = .61+.48*clamp(height/300)+(reduced ? 0 : .18*(pool-.5));
  // Bank into the bend and straighten for the final dash.
  const lean = -s.side*.095*Math.sin(2*Math.PI*stride/boySteps);
  ctx.translate(x,feet-height*.55);
  const c = m.attack;
  if (c) ctx.globalAlpha *= c.alpha;
  ctx.rotate(lean + (c?.roll ?? 0));
  ctx.translate(0,height*.55);
  sprite([art.twins,...boyFrames[c && c.dy < -.15 ? (c.side>0 ? 2 : 0) : frame]],0,0,height,light);
  ctx.restore();
}

function drawTwins(s,time) {
  const c = counterPose(s);
  const motion = twinMotion(s,time);
  const ground=motion.floor;
  if (c) {
    // Clear the rim of the toy cart in one bound, knees up on takeoff.
    motion.floor += motion.height*c.dy;
    motion.lane = motion.lane*(1-c.force) + 2*c.dx;
    motion.attack = c;
  }
  const {now,run,walk} = motion;
  const flight = clamp((now-s.push)/.44);
  const laugh = now>=s.contact-.12 && walk===0;
  const step = walk/.61;
  const shove = smooth((now-s.push+.24)/.24);
  const girlHeight = 147+13*shove+walk*15;
  const lane = Math.min(46,layout.aspect*85);
  const gx = s.side*(lane+walk*4+3*Math.sin(step*Math.PI));
  const gy=childFloor(girlHeight);
  const pose = laugh ? 1 : now<s.push-.18 || walk>0 ? 2+Math.floor(step)%2 : 0;
  ctx.save();
  actorSpace();
  ctx.translate(480,0);
  function girl() {
    const bounce = laugh && !reduced ? 2.7*Math.sin(31*(now-s.contact)) : 0;
    sprite([art.twins,...girlFrames[pose]],gx,gy+bounce+.9*Math.sin(step*6.28),girlHeight,
      .72+walk*.065);
  }
  const layers=Perspective.layers();
  layers.add(gy,girl);
  layers.add(ground,()=>drawBoy(s,motion));
  layers.draw();
  // Keep the handle level with the palms before release. Perspective
  // foreshortens the first half of the roll. The rim tips on impact.
  const reach = flight/(2.05-1.05*flight);
  const tip = smooth(run/.18);
  const pressure = clamp((ratchetPosition(s,time,reduced)-.5)/.5);
  const fall = smooth((time-s.end+.23)/.23);
  const height = 87+(Math.min(174,layout.aspect*350)-87)*reach;
  const cx = gx*(1-reach);
  const cy = (gy+6)*(1-reach)+532*reach+fall*117;
  ctx.save();
  ctx.translate(cx,cy);
  // Rotate around a front wheel, swapping to the fallen pose at impact.
  ctx.rotate(s.side*(.044*Math.sin(flight*Math.PI*5)+(run<.085 ? tip : tip-1)*.52));
  if (run<.085) {
    sprite([art.twins,34,941,249,313],0,0,height,.83+.24*reach);
  } else {
    const kick = reduced ? 0 : Math.max(0,1-(time-s.lastTap)/.12);
    const w = Math.min(201,layout.aspect*292);
    ctx.scale(1-pressure*.43,.89+.08*kick);
    sprite([art.twins,321,1011,301,239],0,0,w*239/301,1.02);
  }
  ctx.restore();
  ctx.restore();
}

function twinScare(g,z,shake) {
  g.save();
  g.translate(480+shake,270);
  const turn=reduced?0:smooth((t-.35)/.13)*(1-smooth((t-.62)/.18));
  const offset=layout.tall?74:171;
  const size=(layout.tall?394:490)+z*180;
  const girl=()=>{
    g.save();
    g.translate(-offset*(1-turn),-38+turn*102);
    g.rotate(-.19*turn);
    g.filter="brightness("+(.66+.54*turn)+")";
    const h=size*(.81+.26*turn);
    g.drawImage(art.twins,946,940,308,314,-h*.49,-h*.47,h*.98,h);
    g.restore();
  };
  if(turn<.52)girl();
  g.filter="brightness(1.18)";
  Fright.portrait(g,t,art.twins,631,941,306,313,
    offset*(.31+turn)-size*.5,-size*.46,size,size*313/306);
  if(turn>=.52)girl();
  g.restore();
}

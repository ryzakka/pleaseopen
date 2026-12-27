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

// Real time drives both shoes and their audio contacts. The girl continues
// walking after the laugh, while the boy cuts past her into the centre.
function twinMotion(s,time) {
  const now = Math.min(time,isFinite(s.end) ? s.lastTap : s.deadline);
  const run = Math.max(0,now-s.contact);
  const u = run/(s.deadline-s.contact);
  const stride = run*(5.6+u*1.45);
  const walk = Math.max(0,now-s.contact-.62);
  const distance = 4.85*(1-u)/(1+1.75*u);
  return {now,run,u,stride,walk,distance};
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
    fx.step(m.distance,-s.side*(1-m.u)*.53,true);
  if (Math.floor(m.walk/.61)>Math.floor(before.walk/.61))
    fx.step(3.75-m.walk*.26,s.side*.67);
}

const girlFrames = [[59,22,212,436],[380,5,195,456],[696,6,193,459],[1011,6,183,460]];
const boyFrames = [[55,475,237,442],[357,475,245,455],[668,475,245,455],[977,475,249,458]];
function drawTwins(s,time) {
  const {now,run,stride,u,walk,distance} = twinMotion(s,time);
  const flight = clamp((now-s.push)/.44);
  const laugh = now>=s.contact-.12 && walk===0;
  const step = walk/.61;
  const shove = smooth((now-s.push+.24)/.24);
  const girlHeight = 147+13*shove+walk*15;
  const lane = Math.min(46,layout.aspect*85);
  const gx = s.side*(lane+walk*4+3*Math.sin(step*Math.PI));
  const gy = 267+girlHeight*.94;
  const pose = laugh ? 1 : now<s.push-.18 || walk>0 ? 2+Math.floor(step)%2 : 0;
  const boyHeight = 397/(1+distance*.84);
  const emerge = smooth((flight-.34)/.66);
  const bx = s.side*lane*((1-emerge)-emerge*(1-u)) +
    .021*boyHeight*Math.sin(stride*Math.PI);
  ctx.save();
  actorSpace();
  ctx.translate(480,0);
  function girl() {
    const bounce = laugh && !reduced ? 2.7*Math.sin(31*(now-s.contact)) : 0;
    sprite([art.twins,...girlFrames[pose]],gx,gy,girlHeight+bounce+.9*Math.sin(step*6.28),
      .72+walk*.065);
  }
  function boy() {
    if (!emerge) return;
    const frame = Math.floor(stride*2)%4;
    const lift = Math.sin(Math.PI*(stride%1));
    ctx.save();
    ctx.globalAlpha = emerge;
    const feet = 270+boyHeight*.88;
    sprite([art.twins,...boyFrames[frame]],bx,feet,
      boyHeight*(1+.034*lift),.51+.57*Math.min(1,boyHeight/294));
    ctx.restore();
  }
  if (boyHeight<girlHeight) { boy(); girl(); }
  else { girl(); boy(); }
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
  g.filter="brightness(.62)";
  g.drawImage(art.twins,946,940,308,314,-375,-246,495,505);
  const size = 405+z*318;
  g.filter="brightness(1.23)";
  g.drawImage(art.twins,631,941,306,313,23-size*.5,-size*.46,size,size*313/306);
  g.restore();
}

// Distances are 75 cm floor intervals,
// timestamps are real seconds, including on lifts with a faster NPC clock.
const Leap = (() => {
  const unit = x => Math.max(0,Math.min(1,x));
  const ease = x => unit(x)**2 * (3 - 2*unit(x));

  // Each pair follows campaign order. The regular walk and the cloth
  // on the rig both use the same uniform. Portrait indices are independent.
  const look = (role, portrait, shape, center=.5, width=.86, height=.98) =>
    ({role,portrait,shape,center,width,height});
  const local = (row,role,shape) => look(role,["last",role,row,4,5],shape);
  const outfits = [
    [local(0,0,"hair"),local(0,1,"bare")],
    [local(1,0,"wave"),local(1,1,"helmet")],
    [look(0,["shopFaces",0,1,3,3],"hair"),look(3,["shopMasks",0,1,3,2],"cap")],
    [local(2,0,"wave"),local(2,3,"cap")],
    [look(0,["lastBus",0,0,4,2],"hood"),look(7,["lastBus",3,1,4,2],"cap")],
    [local(4,0,"hair"),local(4,1,"wave")],
    [look(1,["railGhosts",1,0,2,2],"straw",.5,.97),look(2,["railGhosts",0,1,2,2],"cap")],
    [look(0,["minatoFaces",0,0,2,2],"lamp",.47,.77,.74),
     look(1,["minatoFaces",1,0,2,2],"nurse",.49,.76,.83)],
    [look(2,["kuroganeFaces",0,1,2,2],"steel",.5,.76,.93),
     look(0,["kuroganeFaces",1,0,2,2],"gear",.5,.71)],
    [look(0,["siteFaces",0,0,2,2],"helmet",.49,.69,.89),
     look(3,["siteFaces",1,1,2,2],"wrap",.54,.85,.82)],
    [look(1,["mineFaces",1,0,2,2],"torch",.54,.87),
     look(2,["mineFaces",0,1,2,2],"mask",.5,.95)],
  ];

  // Width from the centreline, ceiling height, exposed approaches and
  // attacks from the floor. A walking impostor must start on the floor.
  // Repeated entries weight the draw. Roll once, never per frame.
  const locations = [
    [.84,1.44, ["wall","wall","ceiling"],    ["straight","bank","skim"]],  // old flats
    [.96,1.53, ["wall","ceiling"],           ["bank","bank","vault","straight"]],
    [1.03,1.55,["wall","wall","ceiling"],    ["skim","skim","bank","straight"]], // shelves
    [1.18,1.78,["ceiling","wall"],           ["vault","cross","bank","vault"]],
    [0,0,      [],                           ["cross","cross","skim","vault"]], // street
    [.89,1.55, ["wall","ceiling","ceiling"], ["bank","skim","straight"]],
    [0,0,      [],                           ["vault","cross","skim","vault"]], // platform
    [.94,1.44, ["ceiling","ceiling","wall"], ["skim","bank","skim","straight"]],
    [1.06,1.7, ["ceiling","wall"],           ["bank","bank","skim","vault"]],
    [1.1,1.82, ["wall","ceiling"],           ["vault","bank","cross"]],
    [.79,1.36, ["wall","ceiling","ceiling"], ["skim","bank","straight"]],
  ];
  const rebound = .38;
  function flight(bab, side, soft, launch, random = Math.random, hall) {
    const heat = (bab - 1) / 10;
    const span = 8 + Math.floor(random()*3);
    const identity = outfits[bab-1][Math.floor(random()*2)];
    const mimic = random() < .32 + heat*.27;
    const [width,height,surfaces,ground] = locations[bab-1];
    // Only the first three bus stops have benches. Never cling to open air.
    const floor = bab===5 && hall < 3 ? ["vault","vault","cross","skim"] :
      bab===7 && [1,5,7].includes(hall) ? ["cross","skim","cross","vault"] : ground;
    const roll = random();
    const cling = !mimic && !soft && surfaces.length && roll<.76;
    const pool = soft ? ["straight","skim","vault"] : cling ? surfaces : floor;
    const bias = mimic || soft || !surfaces.length ? roll :
      cling ? roll/.76 : (roll-.76)/.24;
    const path = pool[Math.min(pool.length-1,Math.floor(bias*pool.length))];
    // At the shutter the aisle only becomes visible once the rescue ends.
    if (bab === 3 && mimic) launch += 1.89;
    const start = launch - (mimic ? 2.28 : 1.78);
    const air = .52 - .12*heat + (soft ? .14 : 0);
    const land = launch + air;
    const resume = land + .30 - .11*heat + (soft ? .24 : 0);
    const charge = (bab < 6 ? 2/3 : .5) + (soft ? .12 : 0);
    return {bab, identity, mimic, path, width, height, start, side, soft, span, launch, land, resume, at:resume+charge};
  }

  // The rig rolls about its chest in 3D. Keep its palms on the supporting
  // plane until push-off, then bring every route back to the same floor tile.
  function trajectory(j, approach, fly, arc) {
    const {path,side,width,height} = j;
    let lane = (1-fly)*(.35+.24*approach);
    let roll=0, elevation=0, air=arc, brace=0, reach=0, tuck=0;
    if (path==="wall") {
      const grip = 1-ease(fly/.72);
      lane = (width-.32)*(1-fly) - .38*arc;
      elevation = (.61-.38*approach)*(1-fly);
      roll = Math.PI/2*grip - .26*arc;
      air *= .73;
      reach = arc;
    } else if (path==="ceiling") {
      const grip = 1-ease((fly-.07)/.78);
      lane *= 1.21;
      elevation = (height-.64)*(1-fly*fly);
      roll = Math.PI*grip;
      air *= .45;
      tuck = arc;
    } else if (path==="bank") {
      // Break the lateral velocity at the wall, without stopping depth travel.
      const toWall = fly<=rebound;
      const push = toWall ? fly/rebound : (1-fly)/(1-rebound);
      brace = ease((push-.46)/.54);
      lane = (toWall ? lane*(1-push) : -.3*arc*(1-push)) + (width-.32)*push;
      roll = Math.PI/2*brace;
      elevation = .54*push;
      air *= 1-brace;
      reach = arc*(1-brace);
    } else if (path==="skim") {
      air *= .43;
      reach = arc;
      roll = -.36*arc;
      lane *= 1+.72*arc;
    } else if (path==="cross") {
      lane = ((width ? .68 : .96)+.18*approach)*(1-fly) - .92*arc;
      roll = .56*arc;
      reach = arc;
    } else if (path==="vault") {
      air *= 1.38;
      tuck = arc;
      roll = -.21*arc;
    }
    if (j.soft) {
      air = Math.max(air*.45,arc*.41);
      roll = 0;
      reach *= .4;
      tuck *= .4;
    }
    // Rotate around the moving ribcage, not the origin at the feet.
    const pivot=.32+.47*air;
    const c=Math.cos(roll), s=side*Math.sin(roll);
    const axis=roll || elevation ? {c,s,x:pivot*s,y:elevation+pivot*(1-c),angle:side*roll} : null;
    return {lane:side*lane,axis,elevation,air,brace,
      reach:side*reach,tuck};
  }

  function pose(j, time) {
    const {span, launch, land, resume, at} = j;
    const approach = unit((launch - .28 - time)/(launch-.28-j.start));
    const disguise = j.mimic && time < launch-.24;
    const stand = j.mimic ? 1-ease((time-launch+.24)/.22) : 0;
    const fly = unit((time-launch)/(land-launch));
    const arc = 4*fly*(1-fly);
    const run = unit((time-resume)/(at-resume));
    const spring = ease((time-launch+.28)/.19) * ease((launch-time)/.09);
    const impact = ease((time-land)/.065) * ease((resume-time)/(resume-land-.065));
    // Different acceleration profiles, same depth and time at touchdown.
    const bias = j.soft ? 0 : j.path==="ceiling" ? -.14 : j.path==="bank" ? -.1 :
      j.path==="skim" ? .15 : j.path==="wall" ? .08 : 0;
    const steps = 4*approach + (span-2)*(1-fly-bias*arc) + 2*(1-run);
    const phase = (1-approach)*2 + run;
    const motion = trajectory(j,approach,fly,arc);
    const grip = j.path==="wall" || j.path==="ceiling"
      ? ease((time-launch+.24)/.18)*(1-ease(fly/.18)) : motion.brace;
    return {
      left:steps/2, phase, crawl:!disguise, ghost:!disguise, stand,
      walk:(1-approach)*8, identity:j.identity,
      span:.84, until:steps/2, windup:spring, rush:run,
      surge:.018*Math.sin(phase*4*Math.PI),
      ...motion, impact,
      plant:Math.max(grip,ease((fly-.7)/.3)*(1-ease(run/.21))),
      visible:time>=j.start,
    };
  }

  // Reserve an ordinary encounter once per route. Do not take a slot
  // from a jam, a masked chase, a story beat or a platform signal.
  function plan(stops, bab, soft, baseRate, haunting, random = Math.random) {
    const slots = [];
    for (let i=2;i<stops.length-1;i++) {
      const s = stops[i];
      if (!s.actors.length || s.terminal || s.pursuer || s.echo || s.snare ||
          s.odd || s.forest || s.phantom || s.wedge || s.snag || s.bait ||
          s.mutant || s.incident || s.scare || s.hand ||
          (haunting && [haunting.index,haunting.echo].includes(i))) continue;
      const last = s.actors.at(-1);
      if (s.actors.slice(0,-1).some(a=>a.kind!=="H")) continue;
      if (s.actors.some(a=>a.hunt || a.omen || a.act || a.trip || a.grab ||
          a.trail || a.pass || a.crutch || a.falseReflection || a.watchAt!=null)) continue;
      if (last.kind!=="H" && (last.entry || last.panic || last.tail || last.approach?.borrow ||
          last.trick || last.seat || last.mask || last.form==="breach")) continue;
      slots.push(s);
    }
    if (!slots.length) return;
    const stop = slots[Math.floor(random()*slots.length)];
    const rate = stop.rate ?? baseRate;
    if (stop.actors.at(-1).kind !== "H") stop.actors.pop();
    const lead = stop.actors.at(-1);
    const side = -Math.sign(lead?.lane || stop.side || 1);
    // Wait for the last passenger to clear the threshold. The opposite
    // lane keeps the wind-up readable as they turn into the cabin.
    const launch = lead ? lead.at/rate+.08+random()*.26 : 3.15+random()*.88;
    const leap = flight(bab,side,soft,launch,random,stop.hall);
    const actor = {kind:"G",form:"leaper",skin:0,crawl:true,lane:side,leap,
      start:leap.start,at:leap.at*rate,pace:rate};
    stop.actors.push(actor);
    if (stop.breach) delete stop.breach;
    return actor;
  }

  function sounds(j, before, now, cue, footstep) {
    const hit = t => before<t && t<=now;
    if (j.mimic && footstep) {
      for (let i=1;i<=4;i++)
        if (hit(j.start+i*.5)) footstep((j.span+4-i)/2);
    }
    if (hit(j.launch-.24)) cue("coil");
    if (hit(j.launch)) cue("jump");
    if (j.path==="bank" && hit(j.launch+(j.land-j.launch)*rebound)) cue("rebound");
    if (hit(j.land)) cue("land");
    if (hit((j.resume+j.at)/2)) cue("scrape");
  }
  // Campaign order. Door construction, resonance (Hz), damping, and
  // the local position and radii of the buckled section, in scene pixels.
  const doors = [
    ["rust",   118, 5.2, 86,411,116,89],
    ["alloy",  204, 8.1, 66,394, 92,74],
    ["slats",  256, 6.4, 48,314,184,97],
    ["brass",  171, 6.1, 92,416,124,82],
    ["fold",   152, 5.6, 38,326, 96,71],
    ["timber", 103, 6.8, 74,399,108,98],
    ["rail",   225, 7.6, 58,384, 87,74],
    ["enamel", 279, 8.2, 57,406, 94,95],
    ["plate",   92, 5.7,106,393,129,84],
    ["mesh",    81, 4.8, 63,271,165,98],
    ["lattice", 70, 4.4, 42,276,166,138],
  ];

  // One draw at a successful CLOSE. The gameplay deadline stays untouched.
  // These times are real seconds even on landings with a scaled actor clock.
  function slam(j, pressed, seal, closing, random=Math.random) {
    if (!j || pressed<j.launch || pressed>=j.land ||
        pressed+seal>j.at+1e-9 || random()>=.35) return null;
    const [material,hz,damping,x,y,rx,ry]=doors[j.bab-1];
    const side=j.path==="cross" ? -j.side : j.side;
    const delay=Math.max(closing,j.land-pressed)+.028;
    return {type:"slam",leap:j,material,hz,damping,side,delay,
      at:pressed+delay,seed:Math.floor(random()*10000),strength:1.12,
      x0:x*side,y0:y+(j.path==="skim"?14:0),rx,ry};
  }

  return {flight, pose, plan, sounds, slam};
})();
if (typeof module !== "undefined") module.exports = Leap;

function leapAudio(j, before, now) {
  Leap.sounds(j,before,now,name=>fx.leap(name,j.side,j.path),left=>fx.step(left,j.side*.5));
}

function drawLeaper(g,j,time,width,height) {
  // The latched door takes the last two steps. Keep the same body
  // approaching the pane, then let its close-up replace it exactly once.
  const hit = chapter!==shopId && impact?.leap===j ? impact : null;
  const age = hit ? impactAge() : -Infinity;
  if (age>=0) return;
  const m = Leap.pose(j,time);
  if (!m.visible) return;
  if (hit && time>=j.land) {
    const u=clamp(1+age/(hit.at-j.land));
    const thrust=smooth((u-.12)/.88);
    m.left=m.until=1-.97*thrust;
    m.rush=thrust;
    m.impact*=1-thrust;
    m.air=.45*thrust;
    m.lane=thrust*hit.x0/510;
  }
  const z = .975 + Gait.speed*m.left;
  const light = (.45+.63*clamp(2/z))*smooth((time-j.start)/.25);
  g.save();
  if (chapter === shopId) {
    // The open shutter has its own camera and sill.
    const k = Math.min(width/390,height/360);
    // The mall camera is low, while the stock aisles look down.
    // Reproject the floor around the landing point on the shutter sill.
    const horizon = height * (visitor.aisle == null ? .64 : .49);
    const perspective = Math.min(1,(.975 + Gait.speed)/z);
    const floor = horizon + (height*.94-horizon)*perspective;
    g.translate(width/2,floor);
    g.scale(k,k);
    g.translate(-480,-281-234*perspective);
  } else if (!isLift(chapter)) {
    g.translate(480,452);
    g.scale(.68,.68);
    g.translate(-480,-515);
  } else actorSpace();
  if (!m.ghost) {
    const frame = leapUniform(j.identity.role,m.walk);
    const {height:h,feet} = standingProjection(m.left,null);
    const stride = Math.sin(m.walk*Math.PI/2);
    sprite(frame,480+h*(m.lane+.012*stride),feet,h*(1-.013*stride*stride),light,g);
  } else {
    m.costume = leapCostume(j.identity);
    renderGhost(g,m,m.lane,z,light);
  }
  g.restore();
}

// Use the same walk frames as the local residents, commuters and staff.
function leapUniform(role, phase) {
  const actor = {role,cast:chapter};
  if (chapter===7) return villageFrame(actor,phase,false,false);
  if (chapter===shopId) {
    const frame = [0,1,0,2][Math.floor(phase)%4];
    return [role<3 ? art.shopCast : art.shopStaff,...shopperFrames[role][frame]];
  }
  return castFrame(actor,phase);
}

function leapPhoto(identity) {
  const [key,col,row,cols,rows] = identity.portrait;
  const image = art[key], w=image.width/cols, h=image.height/rows;
  return [image,col*w+2,row*h+2,w-4,h-4];
}

function drawLeapFace(g,j,x,y,size) {
  g.save();
  g.translate(x,y);
  g.filter="brightness(1.14) contrast(1.1)";
  g.drawImage(...leapPhoto(j.identity),-size/2,-size/2,size,size);
  g.filter="none";
  const shade = g.createRadialGradient(0,0,size*.26,0,0,size*.49);
  shade.addColorStop(0,"#09020300");
  shade.addColorStop(1,"#090203");
  g.fillStyle=shade;
  g.fillRect(-size/2-1,-size/2-1,size+2,size+2);
  g.restore();
}

// Assemble a small UV atlas once per identity. Sample real fabric from
// the walk cycle for the sleeves, torso and trousers of the articulated rig.
const leapClothes = new Map();
function leapCostume(identity) {
  if (leapClothes.has(identity)) return leapClothes.get(identity);
  const sheet = document.createElement("canvas");
  sheet.width=384;
  sheet.height=256;
  const g=sheet.getContext("2d");
  const [face,x,y,w,h]=leapPhoto(identity);
  g.drawImage(face,x+w*(identity.center-identity.width/2),y,w*identity.width,h*identity.height,0,0,240,256);
  const [body,sx,sy,sw,sh]=leapUniform(identity.role,0);
  const cx=sx+sw/2;
  g.fillStyle="#272421";
  g.fillRect(240,0,144,256);
  g.drawImage(body,cx-sh*.098,sy+sh*.16,sh*.196,sh*.34,240,0,144,156);
  g.drawImage(body,cx-sh*.076,sy+sh*.52,sh*.065,sh*.38,240,156,144,100);
  const map = g.getImageData(0,0,384,256);
  leapClothes.set(identity,map);
  return map;
}

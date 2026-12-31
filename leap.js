// Distances are 75 cm floor intervals,
// timestamps are real seconds, including on lifts with a faster NPC clock.
const Leap = (() => {
  const unit = x => Math.max(0,Math.min(1,x));
  const ease = x => unit(x)**2 * (3 - 2*unit(x));

  // Keep the original walking uniforms and scare portraits. The row is
  // also used for the complete attack sequence in the local atlas.
  let nextRow=0;
  const look = (role,portrait) => ({role,portrait,row:nextRow++});
  const local = (row,role) => look(role,["last",role,row,4,5]);
  const outfits = [
    [local(0,0),local(0,1)],
    [local(1,0),local(1,1)],
    [look(0,["shopFaces",0,1,3,3]),look(3,["shopMasks",0,1,3,2])],
    [local(2,0),local(2,3)],
    [look(0,["lastBus",0,0,4,2]),look(7,["lastBus",3,1,4,2])],
    [local(4,0),local(4,1)],
    [look(1,["railGhosts",1,0,2,2]),look(2,["railGhosts",0,1,2,2])],
    [look(0,["minatoFaces",0,0,2,2]),
     look(1,["minatoFaces",1,0,2,2])],
    [look(2,["kuroganeFaces",0,1,2,2]),
     look(0,["kuroganeFaces",1,0,2,2])],
    [look(0,["siteFaces",0,0,2,2]),
     look(3,["siteFaces",1,1,2,2])],
    [look(1,["mineFaces",1,0,2,2]),
     look(2,["mineFaces",0,1,2,2])],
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

  // The full pose turns around the chest. Keep its palms on the supporting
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

  // Sprite rows follow the campaign cast. Each sheet covers two chapters
  // (one for Kuroiwa). Coordinates include toes, headwear and fingertips.
  const strips = [
    [[10,105,223,169], [285,75,252,205], [568,7,228,257], [800,70,287,173], [1106,116,271,156]],
    [[21,391,209,182], [284,360,249,216], [567,287,222,282], [799,340,283,184], [1102,398,281,167]],
    [[17,667,214,176], [290,628,232,217], [569,573,217,260], [808,617,279,192], [1112,680,264,168]],
    [[19,951,205,157], [291,898,245,214], [567,835,212,274], [810,879,266,203], [1094,944,295,166]],
    [[38,89,220,186], [301,57,246,217], [583,4,218,268], [851,61,255,179], [1116,101,284,171]],
    [[25,372,232,182], [297,327,246,227], [573,277,230,282], [834,332,271,184], [1119,385,276,175]],
    [[32,653,219,178], [294,607,246,222], [581,558,222,276], [836,613,269,186], [1123,665,273,166]],
    [[32,941,230,174], [305,891,238,224], [583,839,222,276], [834,897,271,191], [1119,949,276,168]],
    [[36,85,204,183], [313,52,222,228], [584,2,221,259], [844,46,255,198], [1117,85,277,181]],
    [[36,380,209,174], [317,321,218,234], [584,279,223,263], [841,315,262,208], [1122,375,270,178]],
    [[23,654,229,179], [305,608,238,229], [585,562,222,260], [844,592,256,218], [1118,641,280,185]],
    [[31,932,217,179], [310,877,231,240], [585,838,219,267], [840,871,262,202], [1119,931,271,179]],
    [[37,78,204,193], [320,60,215,210], [585,8,228,253], [851,48,250,179], [1126,75,261,191]],
    [[26,369,224,179], [324,327,212,228], [588,280,219,258], [842,322,271,191], [1127,372,260,178]],
    [[27,639,227,190], [307,611,226,218], [583,564,233,259], [845,604,267,181], [1127,654,261,175]],
    [[27,919,224,195], [314,884,226,229], [594,843,218,253], [843,872,268,187], [1129,918,260,195]],
    [[23,109,213,173], [296,44,236,248], [587,5,221,265], [846,54,257,188], [1122,106,276,174]],
    [[38,387,204,168], [299,320,223,243], [588,286,221,257], [847,325,259,203], [1125,387,270,167]],
    [[32,664,202,168], [305,591,227,245], [589,564,219,253], [845,599,264,214], [1121,669,275,165]],
    [[25,942,221,166], [305,860,221,253], [590,844,226,264], [845,875,264,188], [1119,932,273,181]],
    [[62,160,284,222], [426,81,331,304], [823,10,336,351], [1216,71,351,280], [1598,112,370,264]],
    [[62,548,284,232], [433,463,328,323], [819,393,345,377], [1208,455,372,280], [1596,513,375,266]],
  ];
  const sheets = ["leap1","leap3","leap5","leap7","leap9","leap11"];
  // Local space is measured from the contact plane. A wall and a ceiling
  // use the same palm line as a floor, rotated around the chest in flight.
  function drawing(j,m,time) {
    const fly=unit((time-j.launch)/(j.land-j.launch));
    const crawl=Math.floor(m.phase*4);
    let frame, mirror=j.side;
    if (time<=j.launch) {
      const coil=time>=j.launch-.19;
      frame=coil ? 0 : crawl%2 || j.mimic ? 1 : 4;
      if (!coil && (crawl&2)) mirror*=-1;
    } else if (time<j.land) {
      // A bank plants the hands again before the second push.
      if (m.brace>.72) frame=4;
      else if (j.path==="bank") frame=fly<.17 || (fly>rebound && fly<.63) ? 2 : 3;
      else if (j.path==="skim" || j.path==="cross") frame=fly<.22 ? 1 : 3;
      else frame=fly<(j.path==="vault" ? .63 : .43) ? 2 : 3;
    } else if (!m.rush) {
      frame=m.impact>.61 ? 0 : 4;
    } else {
      frame=m.rush>.76 ? 3 : m.rush>.34 && m.rush<.49 ? 4 : 1;
      if(m.rush>=.49) mirror*=-1;
    }
    const rect=strips[j.identity.row][frame];
    const [,,w,h]=rect;
    // Fit both spans with one scale. Never stretch a limb or the face.
    const width=[.70,.79,.74,.94,.88][frame];
    const height=[.55,.68,.84,.62,.54][frame];
    const size=Math.min(width/w,height/h)*(1+.38*m.rush*m.rush);
    const air=m.air*.47;
    const angle=m.axis?.angle ?? 0;
    const x=m.lane+(m.axis?.x ?? 0)-Math.sin(angle)*air;
    const y=(m.axis?.y ?? 0)+Math.cos(angle)*air+.25*m.rush*m.rush;
    return {sheet:sheets[(j.bab-1)>>1],rect,frame,mirror,x,y,angle,
      width:w*size,height:h*size};
  }

  return {flight, pose, plan, sounds, slam, drawing, sheets};
})();
if (typeof module !== "undefined") module.exports = Leap;

function leapAudio(j, before, now) {
  Leap.sounds(j,before,now,name=>fx.leap(name,j.side,j.path),left=>fx.step(left,j.side*.5));
}

function leapPlane(left,hall) {
  if (chapter===6) return Perspective.pavement(Perspective.project(.86*left,Perspective.bus),hall);
  return Perspective.project(.86*left,isRail(chapter) ? Perspective.rail : Perspective.lift);
}
function leapFloor(j,time,hall) {
  return leapPlane(Leap.pose(j,time).left,hall).feet;
}
function drawLeaper(g,j,time,width,height,hall) {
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
  const base=Perspective.landing(m.left);
  const z = 538/base.height;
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
    const frame=leapPlane(m.left,hall);
    const k=frame.height/base.height;
    g.translate(480,frame.feet);
    g.scale(k,k);
    g.translate(-480,-base.feet);
  } else actorSpace();
  if (!m.ghost) {
    const frame = leapUniform(j.identity.role,m.walk);
    const {height:h,feet}=base;
    const stride = Math.sin(m.walk*Math.PI/2);
    sprite(frame,480+h*(m.lane+.012*stride),feet,h,light,g,null,.013*h*stride*stride);
  } else {
    drawLeapSprite(g,j,m,time,z,light);
  }
  g.restore();
}

// Use the same walk frames as the local residents, commuters and staff.
function leapUniform(role, phase) {
  const actor = {role,cast:chapter};
  if (isRail(chapter)) return villageFrame(actor,phase,false,false);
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

function drawLeapFace(g,j,x,y,size,age) {
  g.save();
  g.translate(x,y);
  g.filter="brightness(1.14) contrast(1.1)";
  Fright.portrait(g,age,...leapPhoto(j.identity),-size/2,-size/2,size,size);
  g.filter="none";
  const shade = g.createRadialGradient(0,0,size*.26,0,0,size*.49);
  shade.addColorStop(0,"#09020300");
  shade.addColorStop(1,"#090203");
  g.fillStyle=shade;
  g.fillRect(-size/2-1,-size/2-1,size+2,size+2);
  g.restore();
}

// Place the intact frame in the same perspective as the ordinary walk.
// Keep the cast shadow on the floor while the figure leaves its surface.
function drawLeapSprite(g,j,m,time,z,light) {
  const p=Leap.drawing(j,m,time);
  const scale=538/z;
  const width=p.width*scale, height=p.height*scale;
  const img=art[p.sheet];
  const grounded=1-clamp((m.elevation+m.air)*1.5);
  function shade(x,y,w,h,alpha) {
    if(alpha<=0) return;
    g.save();
    g.translate(x,y);
    g.scale(w,h);
    const fade=g.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,"#000");
    fade.addColorStop(1,"#0000");
    g.globalAlpha*=alpha;
    g.fillStyle=fade;
    g.fillRect(-1,-1,2,2);
    g.restore();
  }
  shade(480+m.lane*scale,281+.76*scale,.43*scale,.065*scale, .21+.52*grounded);
  g.save();
  g.translate(480+p.x*scale,281+(.76-p.y)*scale);
  g.rotate(-p.angle);
  g.scale(p.mirror,1);
  const contact=1-clamp(m.air*5+m.rush*1.8);
  if (contact>0) {
    const spread=p.frame===4 ? .35 : .26;
    for(const side of [-1,1])
      shade(side*spread*width,0,.105*scale,.022*scale,.8*contact);
  }
  g.filter="brightness("+light.toFixed(2)+")";
  if (grounded>0 && !p.angle && contact>0) {
    g.save();
    g.globalAlpha*=.105*contact*grounded;
    g.scale(1,-.78);
    g.drawImage(img,...p.rect,-width/2,-height,width,height);
    g.restore();
  }
  g.drawImage(img,...p.rect,-width/2,-height,width,height);
  g.restore();
}

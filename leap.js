// A single travelling apparition. Distances are 75 cm floor intervals,
// timestamps are real seconds, including on lifts with a faster NPC clock.
const Leap = (() => {
  const unit = x => Math.max(0,Math.min(1,x));
  const ease = x => unit(x)**2 * (3 - 2*unit(x));

  function flight(bab, side, soft, launch, random = Math.random) {
    const heat = (bab - 1) / 10;
    const span = 8 + Math.floor(random()*3);
    const air = .52 - .12*heat + (soft ? .14 : 0);
    const land = launch + air;
    const resume = land + .30 - .11*heat + (soft ? .24 : 0);
    const charge = (bab < 6 ? 2/3 : .5) + (soft ? .12 : 0);
    return {side, soft, span, launch, land, resume, at:resume+charge};
  }

  function pose(j, time) {
    const {side, soft, span, launch, land, resume, at} = j;
    const approach = unit((launch - .28 - time)/1.5);
    const fly = unit((time-launch)/(land-launch));
    const arc = 4*fly*(1-fly);
    const run = unit((time-resume)/(at-resume));
    const spring = ease((time-launch+.28)/.19) * ease((launch-time)/.09);
    const impact = ease((time-land)/.065) * ease((resume-time)/(resume-land-.065));
    const steps = 4*approach + (span-2)*(1-fly) + 2*(1-run);
    const phase = (1-approach)*2 + run;
    return {
      left:steps/2, phase, crawl:true, ghost:true,
      span:.84, until:steps/2, windup:spring, rush:run,
      surge:.018*Math.sin(phase*4*Math.PI),
      lane:side*(1-fly)*(.35+.24*approach),
      air:arc*(soft ? .45 : 1), impact,
      plant:ease((fly-.7)/.3)*(1-ease(run/.21)),
      visible:time>=launch-1.78,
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
    const leap = flight(bab,side,soft,launch,random);
    const actor = {kind:"G",form:"leaper",skin:0,crawl:true,lane:side,leap,
      start:launch-1.78,at:leap.at*rate,pace:rate};
    stop.actors.push(actor);
    if (stop.breach) delete stop.breach;
    return actor;
  }

  function sounds(j, before, now, cue) {
    const hit = t => before<t && t<=now;
    if (hit(j.launch-.24)) cue("coil");
    if (hit(j.launch)) cue("jump");
    if (hit(j.land)) cue("land");
    if (hit((j.resume+j.at)/2)) cue("scrape");
  }
  return {flight, pose, plan, sounds};
})();
if (typeof module !== "undefined") module.exports = Leap;

function leapAudio(j, before, now) {
  Leap.sounds(j,before,now,name=>fx.leap(name,j.side));
}

function drawLeaper(g,j,time,width,height) {
  const m = Leap.pose(j,time);
  if (!m.visible) return;
  const z = .975 + Gait.speed*m.left;
  const light = (.49+.71*clamp(2/z))*smooth((time-j.launch+1.78)/.25);
  g.save();
  if (chapter === shopId) {
    // The open shutter has its own camera and sill.
    const k = Math.min(width/390,height/360);
    g.translate(width/2,height*.94);
    g.scale(k,k);
    g.translate(-480,-515);
  } else if (!isLift(chapter)) {
    g.translate(480,452);
    g.scale(.68,.68);
    g.translate(-480,-515);
  } else actorSpace();
  renderGhost(g,m,m.lane,z,light);
  g.restore();
}

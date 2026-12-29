// One unit is a 75 cm floor interval. A contact is an actual footfall:
// runners cover more floor per contact, children take shorter strides.
const Stride = (() => {
  const length = 16, metres = .75;
  const speeds = [.5, 1, 1.5, 2, 3, 4, 6];
  const bound = x => Math.max(0, Math.min(1, x));
  const seconds = (steps, speed) => steps / (2 * speed);
  const stride = speed => speed <= 1 ? 1 : 1 + .38 * (speed - 1);

  // The script owns the timestamps of door strikes, sounds and reveals.
  // Convert to real seconds once. Fit whole speed tiers to that window,
  // putting any spare time BEFORE the first step, never at the threshold.
  function course(start, end, duration, steps = length, dash = 0, minSpeed = 1, rushTime = 0, continuous = false) {
    steps = Math.min(steps, duration * 12);
    const legs = [];
    let elapsed = 0, covered = 0, contacts = 0;
    function leg(speed, time) {
      if (time < 1e-9) return;
      const distance = speed * 2 * time;
      legs.push({speed, time, elapsed, covered, contacts, distance});
      elapsed += time;
      covered += distance;
      contacts += distance / stride(speed);
    }
    const average = steps / (2 * duration);
    // Start the rush at the scripted cue or reserve the last quarter. Sometimes
    // the whole course can be a sprint. No deceleration on final approach.
    const fast = Math.max(dash, speeds.find(v => v >= average) ?? 6);
    const fraction = rushTime > 0 ? Math.min(.72, 2 * fast * rushTime / steps) : .25;
    const burst = dash ? seconds(steps * fraction, fast) : 0;
    const remaining = duration - burst;
    const distance = steps - 2 * fast * burst;
    const rate = distance / (2 * remaining);
    // During a long anomaly, spending one step must not also skip an
    // initial wait. Spread the slow approach across that time instead.
    if (continuous && rate < minSpeed) {
      leg(rate, remaining);
    } else if (rate <= minSpeed + 1e-10) {
      const walk = seconds(distance, minSpeed);
      leg(0, remaining - walk);
      leg(minSpeed, walk);
    } else {
      const hi = speeds.find(v => v >= rate - 1e-10) ?? 6;
      const lo = speeds[speeds.indexOf(hi) - 1];
      const run = remaining * bound((rate - lo) / (hi - lo));
      leg(lo, remaining - run);
      leg(hi, run);
    }
    leg(fast, burst);
    function sample(clock) {
      const age = bound((clock - start) / (end - start)) * duration;
      const l = legs.find(s => age < s.elapsed + s.time) ?? legs.at(-1);
      const moved = Math.max(0, age - l.elapsed) * 2 * l.speed;
      const left = clock >= end ? 0 : Math.max(0, steps - l.covered - moved);
      return {left, u: 1 - left/steps, speed: clock < start ? 0 : l.speed,
        contacts: l.contacts + moved / stride(l.speed)};
    }
    // Inverse of the same curve for footprints and physical lunges.
    function clockAt(left) {
      const travelled = steps - Math.max(0, left);
      const l = legs.find(s => s.speed && s.covered + s.distance >= travelled) ?? legs.at(-1);
      return start + (end-start) * bound((l.elapsed + seconds(travelled-l.covered,l.speed)) / duration);
    }
    return {start, end, duration, steps, length, sample, clockAt};
  }

  // A doorway shortens the actual path. Its width supplies the sideways
  // part of the first stride, and its apparent height supplies depth.
  function roomSteps([near,far,lintel,top,sill,bottom]) {
    const height = .82 * (sill-lintel+bottom-top)/2;
    return Math.hypot((552/height-1)/.43, (300-(near+far)/2)/height * 2.3);
  }

  function landing(level, chapter, rate, roomBounds) {
    if (!level.actors.length || level.odd || level.phantom || level.forest) return;
    if (level.snare) {
      if (level.snare.kind === "line") level.mutant.mutation.depth = 5.5;
      return;
    }
    if (level.wedge) {
      const a = level.actors.at(-1);
      // Leave the approach clear while the projectile crosses the hall.
      if (a.bind) a.depth = 5.7;
      if (a.crutch) a.throwDepth = seconds(length,1) - a.reveal/rate;
      return;
    }
    if (chapter === 6 || chapter === 7) {
      for (const a of level.actors) {
        if (a.leap) continue;
        if (a.chase) {
          const duration = a.at-a.reveal;
          const initial = a.chase==="flank" ? .46 : a.chase==="shadow" ? .65 : .57;
          a.platform = course(a.reveal,a.at,duration,length*(1-initial),4);
          continue;
        }
        const dt = a.at - a.start;
        if (!(dt > 0)) continue;
        const run = Math.max(0,a.at - a.runAt);
        // A seated passenger starts on the platform, closer than a
        // street crossing. Keep the exact scheduled boarding gap.
        const far = a.approach === "crosswalk" || a.approach === "alley";
        const span = far ? length : Math.min(length, 2 * (dt + run * (1 + a.heat)));
        a.track = course(a.start,a.at,dt,span,run ? (a.heat > .6 ? 3 : 2) : 0,1,run);
      }
      return;
    }
    const ordinary = a => a.kind === "H" && !a.entry && !a.panic && !a.act &&
      !a.approach && !a.trip && !a.chair && !a.seat && !a.crutch && !a.omen;
    // Unscripted walks can set their own arrival. Mixed groups preserve
    // the authored rescue margins and use faster tiers to cover the hall.
    if (!level.incident && !level.bait && level.actors.every(ordinary)) {
      const pace = chapter < 2 ? 1 : chapter < 5 ? 1.5 : 2;
      const delta = seconds(length,pace) * rate - level.actors[0].at;
      for (const a of level.actors) a.at += delta;
    }
    for (const a of level.actors) {
      if (a.track || !Number.isFinite(a.at)) continue;
      if (a.entry?.emerge != null) {
        const dt = (a.at-a.entry.emerge)/rate;
        const steps = roomSteps(roomBounds(a.entry));
        a.track = course(a.entry.emerge,a.at,dt,steps,a.rushAt ? 3 : 0,.5);
        continue;
      }
      if (a.tail?.lead) a.tail.gap = 1.5*(a.at-a.tail.lead.at)/rate;
      if (a.act?.launch != null) {
        const {kind,launch} = a.act;
        const duration = (a.at-launch)/rate;
        // Keep the second glimpse closer than the first. A pursuer
        // behind a passenger must never back away as the lane clears.
        if (["shadow","vanish","chase"].includes(kind)) {
          const limit = kind === "vanish" ? 1.85 : kind === "chase" ? 2.92 : 3.5;
          a.act.near = Math.min(limit,1.5*duration);
        }
        a.track = course(launch,a.at,duration,2*a.act.near,3,.5);
        continue;
      }
      if (a.act || a.hunt ||
          a.panic || a.approach || a.tail?.lead || a.pass || a.grab || a.trail ||
          a.omen || a.seat || a.watchAt != null || a.pauseAt != null) continue;
      if (a.crutch && level.actors.length === 1) {
        a.at = seconds(length,1)*rate;
        a.track = course(0,a.at,a.at/rate);
        continue;
      }
      if (a.chair || a.crutch) {
        a.track = course(0,a.at,a.at/rate,Math.min(length,a.at/rate),0,.5);
        continue;
      }
      if (a.mutation || a.form === "breach") {
        const dt = (a.at-a.rushAt)/rate;
        const speed = chapter >= 9 ? 4 : 3;
        const steps = Math.min(10,2*speed*dt);
        if (a.mutation) a.mutation.depth = steps/2;
        else a.depth = steps/2;
        a.track = course(a.rushAt,a.at,dt,steps,speed);
        a.track.attack = true;
        continue;
      }
      const duration = a.at / rate;
      if (!(duration > 0)) continue;
      const dash = a.kind === "H" || a.rushAt == null ? 0 : chapter >= 9 ? 6 : 4;
      a.track = course(0,a.at,duration,length,dash,1,dash ? (a.at-a.rushAt)/rate : 0);
    }
  }

  function challenge(event, kind, start, end, duration, chapter, actor) {
    let steps = length;
    if (kind === "shutter") steps = 4;
    if (kind === "cage") steps = 6;
    if (kind === "signal") steps = length * (1 - actor.u);
    if (kind === "snare") {
      if (event.kind === "cart") steps *= 1 - actor.progress;
      if (event.kind === "grab") steps = 4;
      if (event.kind === "hook") steps = 11;
      if (event.kind === "line") steps = actor.depth * 2;
    }
    if (kind === "wedge") steps = actor.depth * 2;
    const dash = chapter >= 9 || kind === "signal" ? 6 : 4;
    // Small gaps (a hand under a shutter, someone climbing the cage)
    // start with a slower struggle, not a full-length hallway run.
    return course(start,end,duration,steps,dash,steps < 14 ? .5 : 1,0,true);
  }
  // A mistake spends actual floor intervals. Map the new position back
  // to the event clock, so collision and rendering cannot disagree.
  function advance(d, dt) {
    const {p, event:{path}, now, deadline} = d;
    const scale = d.scale;
    const leap = Math.min(p.surge,dt * (p.reduced ? 8 : 15));
    p.surge -= leap;
    const normal = now + dt * scale * p.speed;
    if (!leap && p.mistakes < p.chargeAt) return normal - now;
    // The short cage climb has six steps rather than sixteen.
    const distance = leap * path.steps / length;
    // On a long sequence, one step can otherwise skip several seconds.
    // Limit only the jump, never the sustained increase in pursuit speed.
    const cap = normal + scale * p.maxLoss * leap / p.lunge;
    const target = Math.max(path.sample(cap).left,path.sample(normal).left - distance);
    const rush = path.sample(now).left - dt * (p.reduced ? 8 : 12);
    const left = p.mistakes >= p.chargeAt ? Math.min(rush,target) : target;
    return (left <= 0 ? deadline + 1e-7 : Math.max(normal,path.clockAt(left))) - now;
  }
  return {length, metres, speeds, seconds, course, landing, challenge, advance};
})();
if (typeof module !== "undefined") module.exports = Stride;

// World coordinates in standing heights. Y is up, positive Z faces the lift.
// A cycle starts at heel strike. Its second half belongs to the other foot.
const Gait = (() => {
  const tau = 2 * Math.PI;
  const mix = (a, b, k) => a + (b - a) * k;
  const cycle = (n) => n - Math.floor(n);
  const ease = (n) => {
    const u = Math.max(0, Math.min(n, 1));
    return u * u * (3 - 2 * u);
  };
  const speed = 0.84;
  // Walk in the same units as the passenger sprites. The guard's pause
  // stops both the advance and the step cycle until the running animation.
  function disguise(a, time) {
    const guard = a.form === "guard";
    const stop = guard ? a.pauseAt : a.reveal;
    const go = guard ? a.rushAt : a.reveal;
    const running = Math.max(0, time - go);
    const pace = guard ? 1.78 : 1.28;
    const left = Math.max(0, stop - time) + (a.at - go - running) * pace;
    const phase = (Math.min(time, stop) + a.skin * 0.07 + running * pace) * 5.2;
    return { ghost: time >= a.reveal, phase, left, sprite: true };
  }
  // Integrate the loss of forward speed as the hands meet the floor.
  // Hold that depth until a foot plants under the body, then accelerate.
  function stumble(trip, time) {
    // Suspend the ordinary fall on the tiles. Resume at the same depth
    // and stride after the kick, without skipping a recovery pose.
    const grab = trip.grab;
    const end = trip.end - (grab?.duration ?? 0);
    const held = grab && time >= grab.start && time < grab.release
      ? (time - grab.start) / (grab.release - grab.start) : undefined;
    const sinceKick = grab && time >= grab.release ? time - grab.release : undefined;
    if (grab) time -= Math.max(0, Math.min(grab.duration, time - grab.start));
    const age = time - trip.start;
    const braking = trip.land - trip.start;
    const skid = Math.min(braking, age);
    const launch = Math.max(0, time - (end - 0.2));
    const advance = skid * (1 - skid / (2 * braking)) + (launch * launch) / 0.4;
    // Arms extend to catch the fall, fold on impact and extend again
    // as the runner pushes off. Index the poses by time, not frame rate.
    const keys = [
      trip.start,
      trip.start + 0.112,
      trip.land - 0.065,
      trip.land,
      trip.land + 0.255,
      trip.start + 0.75,
      end - 0.21,
      end,
    ];
    const stage = keys.findLastIndex((key) => time >= key);
    return {
      advance,
      age, sinceKick,
      struggle: held,
      stage,
      pose: [0, 1, 3, 2, 3, 4, 5][stage],
      progress: (time - keys[stage]) / (keys[stage + 1] - keys[stage]),
    };
  }
  function chargeProgress(time, start, end) {
    const u = (time - start) / (end - start);
    return u * (0.72 + 0.28 * u);
  }
  // Measure distance in seconds of ordinary walking. Brake on the last
  // footfall, look back, then integrate a short push-off into the sprint.
  function flee(a, time) {
    const { notice, runAt, walkAt, side } = a.panic;
    const age = time - notice;
    if (age < 0)
      return {
        ghost: false,
        phase: (time + a.skin * 0.07) * 5.2,
        left: walkAt - time,
      };
    const brake = Math.min(age, 0.22);
    const coast = brake * (1 - brake / 0.44);
    const phase = (notice + coast + a.skin * 0.07) * 5.2;
    const left = walkAt - notice - coast;
    if (time < runAt) {
      const turned = age >= 0.14 && time < runAt - 0.12;
      return {
        ghost: false,
        phase,
        left,
        frame: turned ? 1 : 0,
        flip: side > 0,
        turn: ease(age / 0.21) * ease((runAt - time) / 0.15),
      };
    }
    // At the reveal the runner plants a foot, holds the stare and
    // lunges. Sample the same stride clock for projection and footfalls.
    const ghost = a.form === "grin" && time >= a.reveal;
    let elapsed = time - runAt,
      revealAge = 0,
      lunge = 0;
    let fall;
    if (a.trip && time >= a.trip.start) {
      if (time < a.trip.end) {
        fall = stumble(a.trip, time);
        elapsed = a.trip.start - runAt + fall.advance;
      } else elapsed = a.panic.arrival - runAt + (time - a.at);
    }
    if (ghost && a.trip) {
      // The face changes while the hands and knee are still planted.
      // Resume from the exact end of the slide, with a full running cycle.
      revealAge = time - a.reveal;
      if (!fall) {
        lunge = chargeProgress(time, a.trip.end, a.at);
        const launch = a.trip.start - runAt + 0.24;
        elapsed = mix(launch, a.panic.arrival - runAt, lunge);
      }
    } else if (ghost) {
      revealAge = time - a.reveal;
      const brake = Math.min(revealAge, 0.12);
      const planted = brake * (1 - brake / 0.24);
      lunge = Math.max(0, (revealAge - 0.93) / (a.at - a.reveal - 0.93));
      elapsed =
        a.reveal -
        runAt +
        planted +
        (a.panic.arrival - a.reveal - 0.06) * lunge * lunge;
    }
    const travel = (t) => (t < 0.2 ? (t * t) / 0.4 : t - 0.1);
    const remaining =
      left * (1 - travel(elapsed) / travel(a.panic.arrival - runAt));
    // Three poses per foot. The shoe lands on the second pose.
    const strides =
      ghost && a.trip && !fall
        ? (a.trip.start - runAt + 0.24 + time - a.trip.end) * 4.2
        : elapsed * 4.2;
    const frame = Math.floor(strides * 3);
    const otherFoot = Math.floor(strides) % 2 === 1;
    return {
      ghost,
      revealAge,
      lunge,
      phase,
      left: remaining,
      fall,
      running: !fall,
      strides,
      frame: 2 + (frame % 3),
      flip: otherFoot ? side < 0 : side > 0,
    };
  }
  function pursuit(a, time) {
    const { start, release } = a.grab;
    const recoil = ease((time - release) / 0.24);
    const resume = release + 0.24;
    const run = a.rushAt ?? resume;
    const initial = a.rushAt == null ? 2.18 : 2.6;
    const travel = Math.max(0, time - resume);
    // Integrate the charge only over its final segment. The hands stop
    // stepping during contact, even when rendering skips a whole beat.
    const extra = a.rushAt == null ? 0 : 1.6;
    const progress =
      (travel + extra * Math.max(0, time - run)) /
      (a.at - resume + extra * (a.at - run));
    const left =
      1.55 +
      Math.max(0, start - time) * 0.8 +
      (initial - 1.55) * recoil -
      initial * progress;
    const phase = 50 - (left - (initial - 1.55) * recoil) * speed * 7.3;
    const grip = ease((time - start + 0.24) / 0.24) * (1 - recoil);
    return {
      ghost: true,
      sprite: true,
      phase,
      left,
      grip,
      holding: time >= start && time < release,
    };
  }
  // Track the last passenger up to their actual crossing. Only the
  // vanishing spirit can change its distance while out of view.
  function closeApproach(a, time) {
    const { kind, start, launch, near, runner } = a.act;
    const f = (time - start) / (launch - start);
    const u = Math.max(0, (time - launch) / (a.at - launch));
    let left = near * (1 - u * (0.38 + 0.62 * u));
    let lane = a.lane,
      hidden = false,
      cover = 0,
      sprintDistance = 0;
    let running = u > 0;
    if (kind === "shadow") {
      const stepOut = ease((f - 0.06) / 0.82);
      // Keep to the pedestrian's sight line until they turn left inside.
      cover = 1 - stepOut;
      lane = 0.72 * stepOut * (1 - ease(u));
      if (f < 1)
        left =
          near +
          Math.max(0, start - time) +
          (launch - Math.max(time, start)) * 0.48;
    } else if (kind === "chase") {
      running = f >= 0;
      if (f < 1) {
        // A longer stride during the sprint keeps the two footfalls
        // distinct even when the ghost covers the hallway in a second.
        const far = flee(runner, start).left + 2.92;
        left =
          f < 0
            ? far + start - time
            : flee(runner, time).left + mix(2.92, near, ease(f));
        sprintDistance = Math.min(left, far) - near;
      }
      lane *= 1 - ease(u);
    } else if (f < 1) {
      // Two silent gaps, with one clear glimpse on the opposite side.
      hidden = (f >= 0 && f < 0.29) || f >= 0.63;
      if (f < 0.29) left = 4.12 + Math.max(0, start - time);
      else {
        left = 2.18 - (f - 0.29) * 0.88;
        lane = -a.lane;
      }
    } else lane *= 1 - ease(u);
    const phase = 80 - left * 5.1 + sprintDistance * 2.6;
    return {
      left,
      lane,
      cover,
      hidden,
      running,
      phase,
      strides: 0,
      sprite: true,
      ghost: a.kind !== "M" || time >= a.reveal,
    };
  }

  function special(a, time) {
    const { kind, start, launch, near, far } = a.act;
    if (kind === "shadow" || kind === "chase" || kind === "vanish")
      return closeApproach(a, time);
    const u = time - start;
    const dark = launch == null;
    const elapsed = time - (launch ?? start);
    const progress = Math.max(0, elapsed / (a.at - (launch ?? start)));
    let left = near * (1 - progress),
      still = false,
      hidden = false,
      rear = false,
      turnBack = 0,
      tilt = 0;
    const running = elapsed >= 0 && kind !== "stare";
    if (dark) {
      if (u < 0) left = far - u;
      else if (kind === "stare") {
        left = near;
        still = true;
      } else if (kind === "charge")
        left = near * (1 - progress * (0.26 + 0.74 * progress));
    } else if (elapsed < 0) {
      const f = u / (launch - start);
      if (kind === "brake") {
        left = near + Math.max(0, 0.32 - u) * 1.8;
        still = u >= 0.32;
        tilt = ease((f - 0.28) / 0.32);
      } else if (kind === "backward") {
        rear = f < 0.86;
        turnBack = ease((f - 0.14) / 0.38);
        left = near - elapsed * 0.64;
      } else if (kind === "blink") {
        hidden = f > 0.13 && f < 0.91;
        left = f < 0.6 ? far - u : near;
      } else if (kind === "late") {
        hidden = f < 0.8;
        left = near - elapsed * 1.9;
      }
    }
    // Keep a planted foot during the pause. The weight shifts to the
    // leading leg again when the head snaps back.
    const phase = Math.max(0, 72 - left * (running ? 5.9 : 4.9));
    return {
      left,
      phase,
      ghost: a.kind !== "H" && time >= a.reveal,
      sprite: true,
      still,
      hidden,
      rear,
      turnBack,
      tilt,
      running,
      strides: 0,
    };
  }
  // Follow the passenger's footfalls, then break past the opposite
  // shoulder as they turn into the cab. Reach the sill exactly at a.at.
  function tailPassenger(a, time) {
    const { lead, rate } = a.tail;
    const age = (time - lead.at) / rate;
    const sprint = Math.max(0, (time - lead.at) / (a.at - lead.at));
    const emerge = ease((age + 0.42) / 0.48);
    const behind =
      age >= 0 ? 0 : walk(lead,time).left ?? lead.at - time;
    // Keep running beyond the worker's shoulder. A long decision window
    // requires a longer lead, not more cycles at arm's length.
    const gap = a.tail.gap ?? .68;
    const left = behind + gap * (1 - sprint * (0.5 + 0.5 * sprint));
    const lane = mix(lead.lane * 0.89, a.lane, emerge) * (1 - ease(sprint));
    return {
      left,
      lane,
      phase: 60 - left * 5.2 + sprint * 5,
      sprite: true,
      ghost: time >= a.reveal,
      running: age >= 0,
      strides: 0,
    };
  }
  // A single distance curve drives scale, heel strikes and footstep sound.
  // Hesitation adds distance upstream, never steals time from boarding.
  function cautious(a, time) {
    const { gesture, start, duration, rate, side, slip } = a.approach;
    const running = time >= a.rushAt;
    const progress = running ? (time - a.rushAt) / (a.at - a.rushAt) : 0;
    const until = Math.max(0, a.at - time) * (1 + 0.74 * progress ** 2);
    const age = a.at - until - start;
    const u = Math.min(1, Math.max(0, age / duration));
    let lane = a.lane;
    let left = until;
    if (gesture === "sidestep") {
      // Give way to something in the corridor and return to the same lane.
      lane += side * 0.66 * ease(u) * (1 - ease((age - duration) / rate));
    } else {
      const recoil = gesture === "recoil";
      const halt = recoil ? 0.74 : 0.62;
      const resume = (pause) => Math.max(0, u - pause) / (1 - pause);
      // Brake across the first fifth of the gesture and ease back to
      // walking speed. The heels stay planted during the pause.
      const brake = Math.min(1, u / 0.2);
      const advance =
        0.1 * brake * (2 - brake) + 0.5 * (1 - halt) * resume(halt) ** 2;
      const back = recoil ? 0.35 * rate * ease((u - 0.2) / 0.5) : 0;
      const catchUp = ease((age - duration) / (a.at - start - duration));
      left += (duration * (u - advance) + back) * (1 - catchUp);
    }
    const revealed = a.kind === "M" && time >= a.reveal;
    const phase = (Math.max(a.at, time) + a.skin * 0.07 - left) * 5.2;
    const slipped = time >= slip && time < slip + 0.26 * rate;
    return {
      phase,
      lane,
      left,
      sprite: true,
      ghost: revealed || slipped,
      running,
      strides: 0,
    };
  }
  function slowWorker(bait, time) {
    const age = time - bait.cross;
    const turn = ease((age + 0.08) / 0.49);
    const left = bait.lead - Math.min(0, age) * 0.51 + Math.max(0, age) ** 2 * 1.54;
    return {
      left,
      rear: age > 0.19,
      lane: bait.lane * (0.32 + 0.65 * ease((age + 0.93) / 0.95) + turn * 0.38),
      phase: time * 2.7 + Math.max(0, age) * 4.4,
    };
  }
  // Close the gap to the last passenger, including their pause to look
  // back. Once they cross the sill, finish the dash on the same clock.
  function huntMotion(a, time) {
    const {kind, lead, side, cue, launch, crossing, rate, reduced} = a.hunt;
    const age = (time - launch) / rate;
    const run = Math.max(0, age);
    const chase = ease((time - launch) / (crossing - launch));
    const end = Math.max(0, Math.min(1, (time-crossing)/(a.at-crossing)));
    const remaining = time >= crossing ? 0 :
      lead ? (walk(lead,time).left ?? lead.at-time) : crossing-time;
    const gap = kind === "swing" ? 1.02 : kind === "scuttle" ? 0.86 : 0.96;
    const left = Math.max(0,remaining) + mix(2.44,gap,chase)*(1-end*(.74+.26*end));
    // One contact per grip, palm or foot. The weak foot lands late.
    const cadence = kind === "swing" ? 2.85 : kind === "scuttle" ? 4.9 : 4.35;
    const beats = run*cadence;
    const stagger = kind === "limp" ? .22*(Math.cos(Math.PI*beats)-1) : 0;
    const hitch = kind === "limp" ? Math.min(1,Math.max(0,1+age*.98)) : 0;
    const phase = time < cue ? time*5.2 : 2*(Math.ceil(cue*2.6)+beats+stagger+hitch);
    const sway = reduced ? 0 : Math.sin(beats*Math.PI)*.065;
    const lane = side*(.76+.24*chase+sway)*(1-ease(end));
    return {left, lane, phase, contact:Math.floor(phase/2), ghost:time>=cue,
      running:time>=launch, sprite:true, age, end, beats:beats+stagger,
      windup:ease((time-cue)/(launch-cue))};
  }
  // Kasumi. Keep spatial depth separate from the time left to shut the
  // cage. A pursuer can get right up to a worker without passing through.
  function siteMotion(a, time) {
    const ghost = time >= a.reveal;
    const remaining = Math.max(0,a.at-time);
    if (a.form==="breach") {
      const age = (time-a.reveal)/a.pace;
      const u = Math.min(1,Math.max(0,(time-a.rushAt)/(a.at-a.rushAt)));
      // The boots plant as the silhouette tears. A lunge, a lateral sweep,
      // the welder's ratcheting claws and a rope-assisted leap have
      // different travel curves. Each reaches the sill on the lethal beat.
      const reach = [u*u, u*(1.55-.55*u),
        u-.038*Math.sin(8*Math.PI*u), u*(.58+.42*u)][a.role];
      const phase = (Math.min(time,a.reveal)+a.skin*.07)*5.2 +
        reach*(a.bind ? 18 : 9);
      const arc = Math.sin(Math.PI*u);
      const sweep = a.role===1 && !a.reduced ? .42*Math.sin(2*Math.PI*u) : 0;
      const lane = a.lane*(1-ease(u)) + Math.sign(a.lane)*sweep*(1-u);
      return {ghost, sprite:true, age, lane, phase, left:Math.max(0,a.reveal-time)+a.depth*(1-reach),
        still:ghost && time<a.rushAt, running:time>=a.rushAt, strides:0, arc, u};
    }
    if (a.crutch) {
      const walk = Math.min(time,a.reveal ?? time);
      const start = walk / a.pace * (a.throwDepth ? 1 : 1.33);
      if (!ghost) return {
        ghost, phase:start*4, left:a.kind==="H" ? remaining*.73 :
          a.throwDepth != null ? (a.reveal-time)/a.pace + a.throwDepth : (a.reveal-time+2.42)*.73,
      };
      // Flight, then a broken rhythm of short and long hops. Feet land at
      // integer contacts, including the very last one at the threshold.
      const u = Math.max(0,Math.min(1,(time-a.rushAt)/(a.at-a.rushAt)));
      const beats = Math.round((a.at-a.rushAt)/a.pace*1.83);
      const beat = beats*u*(.72+.28*u);
      const hop = beat+.095*Math.sin(Math.PI*beat);
      const distance = (Math.floor(hop)+ease(cycle(hop)))/beats;
      return {ghost, sprite:true, phase:hop*4, hop, left:(a.throwDepth ?? 2.42*.73)*(1-distance),
        still:time<a.rushAt};
    }
    if (a.form==="runner") {
      const run = Math.max(0,(time-a.rushAt)/a.pace);
      const duration = (a.at-a.rushAt)/a.pace;
      const u = Math.max(0,1-run/duration);
      // Close the initial distance in a burst. Brake behind the last
      // worker so there is no overtaking, then lunge into the gap.
      const tail = a.tail == null ? 0 : Math.max(0,a.tail-time);
      const left = a.tail == null ?
        Math.max(0,a.rushAt-time)+Math.min(remaining,a.at-a.rushAt)*2.24 :
        tail + .51*Math.min(1,remaining/(a.at-a.tail)) + 3.6*u*u;
      return {ghost, sprite:true, running:run>0, strides:0, left,
        phase:Math.min(time,a.rushAt)*5 + run*10.8};
    }
    const age = (time-a.reveal)/a.pace;
    const u = Math.max(0,Math.min(1,(time-a.reveal)/(a.at-a.reveal)));
    return {ghost, sprite:true, running:age>.18, strides:0,
      left:Math.max(0,a.reveal-time)+.57*(1-u)*(1+.62*u*u),
      phase:(Math.min(time,a.reveal)+a.skin*.07)*5.2 + Math.max(0,age)*7.7};
  }
  function mutationMotion(a, time) {
    const {rate, depth, reduced} = a.mutation;
    const u = Math.max(0, Math.min(1, (time - a.rushAt) / (a.at - a.rushAt)));
    const ward = a.cast === 3;
    let advance = u, dodge = 0;
    if (!reduced) {
      if (a.role === 0) advance = ward ? u * (.4 + .6 * u) : u * (1.7 - .7 * u);
      if (a.role === 2) {
        // The patient breaks sideways. The welder jumps ahead during the arc.
        dodge = (ward ? .88 : .38) * Math.sin(u * 2 * Math.PI);
        advance = ward ? u : .55 * u + .45 * ease((u - .22) / .16);
      }
      if (a.role === 3)
        advance = ward ? .5 * u + .5 * ease((u - .36) / .14) :
          u - .045 * Math.sin(6 * Math.PI * u);
    }
    const ghost = time >= a.reveal;
    const phase = (Math.min(time, a.reveal) + a.skin * .07) * 5.2 +
      advance * (a.at - a.rushAt) / rate * 11.7;
    return {
      ghost, phase, age: (time - a.reveal) / rate, u, sprite: true,
      left: Math.max(0, a.reveal - time) + depth * (1 - advance),
      lane: a.lane * (1 - ease(u)) + dodge * Math.sign(a.lane),
      running: time >= a.rushAt, strides: 0, still: ghost && time < a.rushAt,
    };
  }
  // Keep the chapter's pose, lane and transformation cues. Advance the
  // feet, projection and foley together, including the frame of impact.
  function walk(a, time) {
    const m = poseAt(a,time);
    const path = a.track;
    if (!path || time < path.start) return m;
    const pos = path.sample(time);
    m.left = pos.left / 2;
    m.still = !pos.speed;
    m.running = pos.speed >= 2;
    m.strides = 0;
    m.phase = pos.contacts * 2;
    if (time > path.end) m.phase += (time-path.end) * 4;
    if (m.hop != null) m.hop = pos.contacts;
    if (m.distance != null) {
      m.distance = m.left * speed;
      if (a.role != null) m.sprite = true;
      else {
        m.phase = a.skin * .237 + .17 - m.distance / m.span;
        m.surge = (m.crawl ? .029 : .019) * Math.sin(m.phase * tau * 2);
        m.running = false;
      }
    }
    if (path.attack) {
      m.u = pos.u;
      m.arc = Math.sin(Math.PI * pos.u);
    }
    return m;
  }
  function poseAt(a, time) {
    if (a.pit) {
      const {depth,rate,side,reduced} = a.pit;
      const u = Math.max(0,Math.min(1,(time-a.rushAt)/(a.at-a.rushAt)));
      const advance = a.role===0 ? u*u : a.role===1 ? u : u-.05*Math.sin(6*Math.PI*u);
      const cross = !reduced && a.role===2 ? side*.72*Math.sin(u*2*Math.PI) : 0;
      return {ghost:time>=a.reveal, running:time>=a.rushAt, u, strides:0, sprite:true,
        left:depth*(1-advance)+Math.max(0,a.rushAt-time)*.75,
        lane:(a.lane+cross)*(1-advance),
        phase:Math.min(time,a.rushAt)*6.3 + Math.max(0,time-a.rushAt)*12/rate};
    }
    if (a.mutation) return mutationMotion(a, time);
    if (a.cast===9 && (a.form==="breach" || a.crutch || a.portrait!=null)) return siteMotion(a,time);
    if (a.hunt) return huntMotion(a,time);
    if (a.omen) {
      const {pause, cue, launch, rate, name} = a.omen;
      const run = Math.max(0,time-launch);
      const u = Math.min(1,run/(a.at-launch));
      const slow = name==="walker" ? 0.51 : 0.83;
      const depth = name==="bow" ? 2.4 : name==="oil" ? 2.22 : 1.98;
      const left = Math.max(0,pause-time)*slow + depth*(1-chargeProgress(u,0,1));
      return {
        left, phase:Math.min(pause,time)*slow*5.2 + run*8.4/rate,
        running:time>=launch, still:time>=pause && time<launch,
        strides:0, sprite:true, ghost:time>=cue,
      };
    }
    if (a.pass) {
      const { launch, cross, lead } = a.pass;
      const run = Math.max(0, time - launch);
      const u = Math.max(0, (time - cross) / (a.at - cross));
      const left = time < cross
        ? lead + (cross - time) + 1.45 * (cross - launch - run)
        : lead * (1 - u * (0.62 + 0.38 * u));
      return {
        left, running: run > 0, sprite: true, strides: 0,
        phase: 5.2 * time + 3.4 * run,
        lane: a.lane * (0.27 + 0.59 * ease(run / (cross - launch))) * (1 - ease(u)),
      };
    }
    if (a.approach) return cautious(a, time);
    if (a.tail) return tailPassenger(a, time);
    if (a.seat) {
      // No footfalls while seated or airborne. The crawl has four contacts.
      const elapsed = Math.max(0, time - a.seat.launch);
      const progress = elapsed / (a.at - a.seat.launch);
      return {
        phase: a.mask ? progress * 8 : a.kind === "H" ? progress * 6 : 0,
        left: Math.max(0, 0.9 * (1 - progress)),
        running: !!a.crawl || !!a.mask,
        strides: a.mask ? 0 : progress * 4,
      };
    }
    if (a.act) return special(a, time);
    if (a.grab) return pursuit(a, time);
    if (a.chair)
      return {
        ghost: false,
        phase: time * 3.1,
        left: (a.at - time) * (a.slow ?? 1),
      };
    if (a.panic) return flee(a, time);
    if (a.stride && (a.kind === "G" || time >= Math.min(a.reveal, a.stride.start))) {
      // The added distance is zero at either end. Its derivative starts
      // at zero, so no step or phase jumps on the frame the smile appears.
      const { start, boost } = a.stride;
      const u = Math.max(0, (time - start) / (a.at - start));
      const left = (a.at - time) * (1 + boost * u * u);
      return {
        left,
        phase: (a.at - left + a.skin * 0.07) * 5.2,
        running: boost * u > 0.44,
        strides: 0,
        sprite: true,
        ghost: a.kind === "G" || time >= a.reveal,
      };
    }
    if (a.form === "neck" || a.form === "guard") return disguise(a, time);
    // Humans and unrevealed mimics use the original four-frame walk cycle.
    if (a.mask || a.kind === "H" || time < a.reveal)
      return { ghost: false, phase: (time + a.skin * 0.07) * 5.2 };

    const { crawl } = a;
    const until = a.at - time;
    const span = crawl ? 0.601 : 0.867;
    let distance = speed * until;
    let rush = 0,
      windup = 0;
    if (a.rushAt != null) {
      const elapsed = time - a.rushAt;
      const ramp = 0.14;
      const slow = 0.39,
        fast = crawl ? 1.58 : 1.93;
      // Integrate a short, linear acceleration so the feet, sounds and
      // door crossing follow the same distance even on a dropped frame.
      const accelerating = Math.max(0, Math.min(ramp, elapsed));
      const remainingRamp = (ramp - accelerating) ** 2 / (2 * ramp);
      distance =
        fast * until - (fast - slow) * (remainingRamp + Math.max(0, -elapsed));
      rush = ease(elapsed / ramp);
      windup = ease(1 + elapsed / 0.26) * (1 - rush);
    }
    if (a.form === "doll" || a.form === "teke") {
      const doll = a.form === "doll";
      const phase = doll ? time * 4.7 : 50 - distance * 7.3;
      return { ghost: true, sprite: true, phase, left: distance / speed };
    }
    const phase = a.skin * 0.237 + 0.17 - distance / span;
    const surge = (crawl ? 0.029 : 0.019) * Math.sin(phase * tau * 2);
    return {
      phase,
      span,
      ghost: true,
      crawl,
      surge,
      until,
      distance,
      rush,
      windup,
    };
  }
  function step(a, time) {
    const m = walk(a, time);
    if (a.track && time >= a.track.start && (m.distance == null || m.sprite))
      return Math.floor(m.phase / 2 + 1e-8);
    if (m.hop!=null) return Math.floor(m.hop);
    if (a.hunt) return m.contact;
    if (m.fall)
      return (
        Math.floor(m.phase / 2) +
        Math.floor((a.trip.start - a.panic.runAt) * 4.2 + 2 / 3)
      );
    if (m.running)
      return Math.floor(m.phase / 2) + Math.floor(m.strides + 2 / 3);
    return Math.floor(m.ghost && !m.sprite ? m.phase * 2 : m.phase / 2);
  }
  function contact(phase, span, support, lift) {
    const p = cycle(phase);
    const swing = Math.max(0, (p - support) / (1 - support));
    // During stance the root advances by exactly the distance the foot
    // moves backwards in local space. Only the airborne foot travels.
    return {
      z: span * (support * 0.46 - p + ease(swing)),
      y: lift * Math.sin(Math.PI * swing) ** 2,
      p,
      swing,
    };
  }
  // Intersection of two equal-length segments in the sagittal plane.
  function joint(root, end, length, bend) {
    const dy = end.y - root.y,
      dz = end.z - root.z,
      dx = end.x - root.x;
    const d = Math.max(0.0001, Math.hypot(dy, dz));
    const reach =
      (bend * Math.sqrt(Math.max(0, length ** 2 - (d * d + dx * dx) / 4))) / d;
    return {
      x: (root.x + end.x) / 2,
      y: (root.y + end.y) / 2 + dz * reach,
      z: (root.z + end.z) / 2 - dy * reach,
    };
  }
  function upright(m) {
    const { phase, span, rush, windup, surge } = m;
    const angle = phase * tau;
    const lean = -Math.sin(angle - 0.24);
    const turn = Math.cos(angle - 0.15);
    const weight = mix(0.041, 0.026, rush);
    const bob = -mix(0.02, 0.032, rush) * Math.cos(2 * angle - 0.63);
    const pelvis = {
      x: weight * lean,
      y: 0.502 + bob - windup * 0.052 - rush * 0.023,
      z: surge,
    };
    const chest = {
      x: pelvis.x * 0.69 + 0.028 * Math.sin(angle + 0.63),
      y: pelvis.y + 0.286 - 0.025 * rush,
      z:
        surge +
        0.059 +
        0.088 * rush -
        0.032 * windup +
        0.008 * Math.sin(2 * angle),
    };
    const head = {
      x: chest.x * 0.86 + 0.005 * Math.sin(angle + 0.4),
      y: chest.y + 0.132 - 0.35 * bob,
      z: chest.z + 0.067 + 0.028 * rush,
    };
    const limbs = [-1, 1].map((side) => {
      const strike = contact(
        phase + (side === 1 ? 0.5 : 0),
        span,
        mix(0.55, 0.38, rush),
        mix(0.118, 0.171, rush),
      );
      const push =
        ease((strike.p - mix(0.38, 0.24, rush)) / 0.17) *
        (1 - ease(strike.swing / 0.5));
      const hip = {
        x: pelvis.x + side * 0.056,
        y: pelvis.y + side * 0.007 * lean,
        z: surge - side * 0.027 * turn,
      };
      const ankle = {
        x: side * (0.054 + 0.018 * Math.sin(strike.swing * Math.PI)),
        y: 0.042 + strike.y + 0.045 * push,
        z: strike.z,
      };
      const knee = joint(hip, ankle, 0.244, 1);
      knee.x += side * 0.012;
      const swing = side * Math.cos(angle - 0.36);
      const reach = Math.max(0, swing);
      const shoulder = {
        x: chest.x + side * 0.117,
        y: chest.y + side * lean * mix(0.04, 0.056, rush),
        z: chest.z + side * mix(0.032, 0.057, rush) * turn,
      };
      const upper = 0.194,
        lower = 0.185;
      const upperAngle =
        0.72 + 0.51 * swing - windup * 0.65 - rush * 0.55 * (1 - swing);
      const lowerAngle =
        1.12 +
        0.29 * side * Math.cos(angle - 0.85) -
        windup * 0.41 +
        rush * 0.13 * swing;
      const elbow = {
        x: shoulder.x + side * (0.036 + 0.012 * lean * side),
        y: shoulder.y - upper * Math.cos(upperAngle),
        z: shoulder.z + upper * Math.sin(upperAngle),
      };
      const wrist = {
        x: elbow.x - side * (0.006 + 0.04 * reach),
        y: elbow.y - lower * Math.cos(lowerAngle),
        z: elbow.z + lower * Math.sin(lowerAngle),
      };
      return {
        side,
        hip,
        knee,
        ankle,
        shoulder,
        elbow,
        wrist,
        reach,
      };
    });
    return { pelvis, chest, head, limbs, lean, turn, angle };
  }
  function crawler(m) {
    const { phase, span, surge, until, rush, windup } = m;
    const a = phase * tau;
    const lift = ease(1 - until / 0.98);
    const lean = Math.sin(a - 0.34);
    // A leaper compresses on the front palms, tucks its knees in flight
    // and takes the landing through bent elbows. Keep ground contacts fixed.
    const air = m.air ?? 0, impact = m.impact ?? 0;
    const rise = .47 * air, plant = m.plant ?? 0;
    const tuck=m.tuck ?? 0, reach=m.reach ?? 0, brace=m.brace ?? 0;
    const heave = mix(0.03, 0.046, rush) * Math.sin(2 * a - 0.48);
    const pelvis = {
      x: -lean * 0.041,
      y: 0.3 - heave * 0.5 + rise - (m.air != null ? .11*windup : 0) - .13*impact,
      z: -0.285 + surge,
    };
    const chest = {
      x: lean * 0.043,
      y: 0.364 + heave + lift * 0.108 - windup * 0.085 + rise - .16*impact,
      z: surge + 0.04 * rush - 0.05 * windup,
    };
    const head = {
      x: chest.x + Math.sin(a - 0.76) * 0.022,
      y: chest.y + 0.042 + lift * 0.105 + .104*air - .07*impact,
      z: chest.z + 0.128 + 0.043 * rush,
    };
    const limbs = [-1, 1].map((side) => {
      const p = phase + (side === 1 ? 0.5 : 0);
      const palm = contact(
        p,
        span,
        mix(0.54, 0.4, rush),
        mix(0.106, 0.14, rush),
      );
      const hind = contact(p + 0.45, span, mix(0.6, 0.44, rush), 0.063);
      const shoulder = {
        x: chest.x + side * 0.125,
        y: chest.y + side * 0.045 * lean,
        z: chest.z + side * 0.055 * Math.cos(a),
      };
      const wrist = {
        x: side * (0.194 + 0.07 * Math.sin(palm.swing * Math.PI) + .108*air + .074*impact),
        y: 0.049 + palm.y*(1-plant) + rise + .24*air,
        z: 0.121 + palm.z*(1-plant) + .32*air,
      };
      // Lead with one arm across the aisle. Draw the hands and knees
      // inward on the high vault, and load the elbows against the wall.
      wrist.x -= .08*reach + side*.15*tuck;
      wrist.z += side*.14*reach - .14*tuck;
      wrist.y += side*.08*reach - .1*tuck;
      shoulder.y -= .055*brace;
      const elbow = joint(shoulder, wrist, 0.262, -1);
      elbow.x += side * (0.075 + 0.058 * Math.sin(palm.swing * Math.PI));
      const hip = { x: pelvis.x + side * 0.087, y: pelvis.y, z: pelvis.z };
      const ankle = { x: side * (0.148+.07*air), y: 0.04 + hind.y + rise + .16*air,
        z: hind.z - 0.384 - .18*air };
      ankle.z += .37*tuck - .17*Math.abs(reach);
      ankle.y += .16*tuck - hind.y*brace;
      ankle.x += side*.05*brace;
      const knee = joint(hip, ankle, 0.232, 1);
      knee.x += side * 0.126;
      return { side, shoulder, elbow, wrist, hip, knee, ankle };
    });
    // Fold the impostor at the hips and shoulders before push-off.
    // Interpolate the joints in world space so the shoes stay on the tile.
    if (m.stand > 0) {
      const standing = upright({...m,phase:m.walk/4,windup:0});
      function fold(p,q) {
        p.x=mix(p.x,q.x,m.stand);
        p.y=mix(p.y,q.y,m.stand);
        p.z=mix(p.z,q.z,m.stand);
      }
      fold(pelvis,standing.pelvis);
      fold(chest,standing.chest);
      fold(head,standing.head);
      for (const [i,limb] of limbs.entries())
        for (const key of ["hip","knee","ankle","shoulder","elbow","wrist"])
          fold(limb[key],standing.limbs[i][key]);
    }
    return { pelvis, chest, head, limbs, lean, angle: a };
  }
  return { walk, slowWorker, step, upright, crawler, speed };
})();
if (typeof module !== "undefined") module.exports = Gait;

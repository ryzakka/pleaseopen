// One shift. Every hour has three rescues, with shorter pauses and more
// apparitions as dawn approaches. Only resolve an interval after the gate seals.
const shopLeap = typeof module === "undefined" ? Leap : require("./leap.js");
const shutterStops = [0, 0.05, 0.12, 0.25, 1];
const peekLimit = shutterStops[3];
const peekTap = .24; // minimum motor pulse for a quick tap, in seconds
function shopNight(random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const bags = {};
  function draw(key, list) {
    const bag = (bags[key] ??= { pool: [] });
    if (!bag.pool.length) bag.pool = list.slice();
    const other = bag.pool.filter((x) => x !== bag.last);
    const value = pick(other.length ? other : bag.pool);
    bag.pool.splice(bag.pool.indexOf(value), 1);
    return (bag.last = value);
  }
  const queue = [];
  const alarms = [pick([1, 2]), pick([4, 5])];
  for (let hour = 0; hour < 6; hour++) {
    const start = queue.length;
    const kinds = [false, false, false, true, true];
    if (hour >= 2) kinds.push(true);
    if (hour >= 4) kinds.push(true);
    if (alarms.includes(hour)) kinds.splice(2, 0, "alarm");
    const alarmAt = kinds.includes("alarm") ? 2 + Math.floor(random() * (kinds.length - 3)) : -1;
    if (alarmAt >= 0) kinds.splice(2, 1);
    for (let i = 0; kinds.length; i++) {
      const alarm = i === alarmAt;
      const preferred =
        !hour && i < 2
          ? i === 1
          : queue.length >= 2 && queue.at(-1).ghost === queue.at(-2).ghost
            ? !queue.at(-1).ghost
            : pick(kinds);
      const ghost = alarm || kinds.splice(Math.max(0, kinds.indexOf(preferred)), 1)[0];
      const role = draw("people", [0, 1, 2, 3, 4, 5]);
      const clue = !ghost
        ? "normal"
        : !hour && i === 1
          ? "float"
          : draw("clues", ["bend", "shadow", "blood", "float", "hand", "mirror", "hair", "twin"]);
      const trick =
        ghost && !alarm && hour && queue.at(-1)?.trick === "plain" && random() < 0.64
          ? draw("tricks", ["grip", "cart", "echo"])
          : "plain";
      const double = !ghost && hour >= 2 && random() < 0.35 && !queue.at(-1)?.double;
      const side = random() < 0.5 ? -1 : 1;
      const attention = 0.75 + random() * (ghost ? 5.3 : 9.8) - hour * 0.08;
      const visit = {
        hour,
        ghost,
        role,
        clue,
        trick,
        alarm,
        side,
        double,
        attention,
        stain: !ghost && random() < 0.32,
        delay: 1.55 + random() * 0.7 - hour * 0.085,
      };
      queue.push(visit);
      if (trick === "echo") queue.push({ ...visit, delay: 1.38, trick: "return", attention: 0.8 });
    }
    const slots = queue.length - start;
    queue.slice(start).forEach((v, i) => {
      v.minute = hour * 60 + (60 * i) / slots;
      v.span = 60 / slots;
    });
  }
  // The corridor behind the same gate changes on the hour. The first
  // two examples stay familiar. The last hour returns to the dark arcade.
  const areas = [null, ...Array.from({length:4}, () => draw("aisles", [0,1,2,3])), null];
  const marked = pick([2,3,4]);
  for (let hour=1; hour<=4; hour++) {
    const group = queue.filter(v => v.hour===hour);
    for (const v of group) v.aisle = areas[hour];
    group[0].camera = true;
    group[0].intruder = hour===marked;
    // Keep the original tell alongside a conspicuous local anomaly.
    const choices = group.filter(v => v.ghost && !v.alarm && v.trick==="plain");
    if (choices.length) {
      const v = pick(choices);
      v.sign = ["paper","frost","strings","reach"][v.aisle];
      v.attention = Math.max(2.45, v.attention);
    }
  }
  // One late straggler may follow a rescue. Never stack it with a crowd,
  // a double, or another scripted struggle on the adjacent visit.
  const eligible = queue.filter((v,i) => v.hour>=3 && !v.ghost && !v.double &&
    !v.camera && [queue[i-1],queue[i+1]].every(n=>n && !n.camera && !n.alarm && n.trick==="plain"));
  if (eligible.length && random()<.78) {
    const host = pick(eligible);
    host.follower = (host.role + 1 + Math.floor(random()*5))%6;
  }
  // A low slide tests one quick decision, separate from the longer grip
  // struggle. Leave a quiet visit around each ambush and space repeats out.
  const slides = queue.filter((v, i) => v.hour > 0 && !v.ghost && !v.double &&
    !v.camera && v.follower == null &&
    [queue[i-1], queue[i+1]].every(next => next && !next.alarm &&
      next.follower == null && next.trick !== "grip"));
  if (slides.length) {
    const first = pick(slides);
    first.slider = (first.role + 1 + Math.floor(random() * 5)) % 6;
    if (random() < .38) {
      const index = queue.indexOf(first);
      const others = slides.filter(v => v.side !== first.side && Math.abs(queue.indexOf(v) - index) >= 8);
      if (others.length) {
        const second = pick(others);
        second.slider = pick([0,1,2,3,4,5].filter(role => role !== second.role && role !== first.slider));
      }
    }
  }
  // A different rescue opens the full-height lane for a jump. Leave
  // the two teaching visits and every existing slide / tail intact.
  const rescues = queue.filter(v => v.hour && !v.ghost && !v.double &&
    v.slider == null && v.follower == null && !v.camera);
  const quiet = rescues.filter(v => {
    const i = queue.indexOf(v);
    return [queue[i-1],queue[i+1]].every(n=>!n || (!n.alarm && n.slider==null && n.follower==null));
  });
  if (rescues.length) pick(quiet.length ? quiet : rescues).jumper = true;
  for (const v of queue.slice(2)) {
    if (!v.alarm && !v.double && random() < .22) v.watchGap = true;
  }
  return queue;
}

function shopVisit(v, reduced) {
  return {
    ...v,
    age: 0,
    phase: v.camera ? "camera" : "knock",
    feedTime: 0,
    phaseAt: 0,
    level: 0,
    position: 0,
    from: 0,
    moveAt: -1,
    motion: 0.2,
    raising: false,
    held: false,
    brakedAt: -Infinity,
    noticed: Infinity,
    pressure: 0,
    exposure: 0,
    peak: 0,
    reduced,
    step: -1,
    deadline: Infinity,
    taps: 0,
    required: 0,
    result: null,
  };
}
function shopChange(v, phase) {
  v.phase = phase;
  v.phaseAt = v.age;
}
function shopBrake(v) {
  v.raising = false;
  v.brakedAt = v.age;
}
function shopRelease(v, cancelled = false) {
  v.held = false;
  if (v.raising && (cancelled || v.age >= v.tapUntil)) shopBrake(v);
}
function shopRaise(v) {
  // Integrate an 80 ms motor ramp analytically so frame rate doesn't set the speed.
  const end = v.held ? v.age : Math.min(v.age, v.tapUntil);
  const t = end - v.moveAt;
  const travel = t < .08 ? t * t / .16 : t - .04;
  v.position = Math.min(peekLimit, v.from + .16 * travel);
  // The detents only govern the return trip. The brake can park anywhere.
  v.level = shutterStops.findIndex(stop => stop >= v.position);
  if (v.position > .012) v.peak = Math.max(v.peak, v.position);
  if (v.position === peekLimit || (!v.held && v.age >= v.tapUntil)) shopBrake(v);
}
function shopMove(v, level, seconds) {
  v.raising = false;
  v.from = v.position;
  v.level = level;
  v.moveAt = v.age;
  v.motion = seconds;
}
function shopStruggle(v) {
  shopChange(v, "fight");
  v.required = (v.alarm ? 12 : 7) + Math.floor(v.hour * 0.7);
  v.deadline = v.age + (v.alarm ? 6.9 : 4.9) - v.hour * 0.17 + (v.reduced ? 2 : 0);
}
function shopCan(v, up) {
  if (v.phase === "camera") return true;
  if (v.phase === "fight" || v.phase === "slide") return !up && v.age < v.deadline;
  if (v.phase !== "peek" || v.age < v.moveAt + v.motion || v.age >= v.deadline) return false;
  if (!up) return v.level > 0;
  return !v.held;
}
function shopInput(v, up, held = false) {
  if (!shopCan(v, up)) return false;
  if (v.phase === "camera") {
    shopChange(v, "knock");
    return true;
  }
  if (v.phase === "slide") {
    // The emergency drop catches the slider even on the last valid frame.
    shopChange(v, "seal");
    shopMove(v, 0, .23);
    if (v.leap) v.slam = shopLeap.slam(v.leap,v.age,0,v.motion);
    return true;
  }
  if (v.phase === "fight") {
    v.taps++;
    v.pressure = Math.max(0.035, v.pressure - (v.alarm ? 0.073 : 0.089));
    if (v.taps === v.required) {
      shopChange(v, "seal");
      shopMove(v, 0, 0.32);
    }
    return true;
  }
  if (up && v.position === peekLimit) {
    // Opening on the second pair of feet admits both.
    v.breach = v.ghost || (v.double && v.exposure < 2.65);
    shopMove(v, 4, 0.87);
    shopChange(v, "admit");
  } else if (up) {
    v.held = held;
    v.tapUntil = v.age + peekTap;
    // Grabbing the button again during a tap keeps the motor at speed.
    if (!v.raising) {
      v.raising = true;
      v.from = v.position;
      v.moveAt = v.age;
      v.motion = 0;
    }
  } else if (v.level === 1 && v.trick === "grip") {
    v.raising = false;
    v.pressure = 0.095;
    shopStruggle(v);
  } else {
    shopMove(v, v.level - 1, 0.215);
    if (!v.level) shopChange(v, "seal");
  }
  return true;
}
function shopPace(v) {
  return v.tracking ? .14 : v.ghost ? 0.18 : 0.225;
}
function shopAttacker(v) {
  if (v.leap) return "leaper";
  if (v.slideAt != null) return v.slider;
  if (v.pursued) return v.follower;
  return v.double && v.breach ? (v.role + 1) % 6 : v.role;
}
function shopTick(v, dt, cue = () => {}) {
  if (v.result) return v.result;
  // CCTV runs on its own clock. The visitor does not see or hear the
  // player during playback and skipping it never raises the shutter.
  if (v.phase === "camera") {
    const before = v.feedTime;
    v.feedTime += dt;
    const crossed = at => before < at && v.feedTime >= at;
    if (crossed(.04)) cue("relay");
    if (crossed(.49)) cue(["printer","compressor","spring","wheels"][v.aisle]);
    if (crossed(1.61)) cue(["tear","glass","spring","rattle"][v.aisle]);
    if (v.intruder && crossed(2.32)) cue("interference");
    if (v.feedTime >= 3.12) shopChange(v, "knock");
    return;
  }
  const before = v.age;
  v.age += dt;
  const crossed = (at) => before < at && v.age >= at;
  const elapsed = v.age - v.phaseAt;
  if (v.phase === "slide" && v.leap) {
    shopLeap.sounds(v.leap,before,v.age,cue,left=>cue("step",left));
    if (v.age >= v.deadline) v.result = "lost";
    return v.result;
  }
  if (v.phase === "slide") {
    // The motor coasts to a stop with just enough clearance for a prone body.
    const coast = Math.max(0, 1 - elapsed / .68);
    const gap = shutterStops[3];
    v.position = gap + (v.from - gap) * coast * coast;
    if (crossed(v.deadline)) cue("palm");
    if (v.age >= v.deadline + .38) v.result = "lost";
    return v.result;
  }
  if (v.raising) shopRaise(v);
  else if (v.phase !== "fight" && v.motion) {
    const motion = Math.min(1, Math.max(0, (v.age - v.moveAt) / v.motion));
    const slide = motion * motion * (3 - 2 * motion);
    v.position = v.from + (shutterStops[v.level] - v.from) * slide;
  }
  if (v.phase === "knock") {
    if (crossed(0.16)) cue(v.alarm ? "announce" : v.trick === "cart" ? "cart" : "knock");
    if (v.alarm && crossed(0.84)) cue(v.hour < 3 ? "closingTime" : "goHome");
    if (v.alarm && crossed(1.85)) cue("crowd");
    if (elapsed >= (v.alarm ? 3 : v.delay)) {
      if (v.alarm) {
        v.pressure = 0.12;
        shopStruggle(v);
        cue("grab");
      } else shopChange(v, "peek");
    }
  } else if (v.phase === "peek") {
    if (v.position > 0.012) {
      v.exposure += dt;
      if (v.sign && v.exposure-dt<.47 && v.exposure>=.47) cue(v.sign);
      if (v.clue === "blood" && Math.floor(v.exposure * 1.48) > Math.floor((v.exposure - dt) * 1.48))
        cue("drip");
      const tracking = v.watchGap && v.held && v.raising && v.age - v.moveAt >= .52;
      if ((tracking || v.exposure >= v.attention) && !isFinite(v.noticed)) {
        v.tracking = !!tracking;
        v.noticed = v.age;
        v.deadline =
          v.age + (v.ghost ? 4.65 - v.hour * 0.32 : 5.35 - v.hour * 0.21) + (v.reduced ? 1.6 : 0);
        cue("plead");
      }
      if (v.double && v.exposure - dt < 2.65 && v.exposure >= 2.65) cue("away");
    }
    if (Number.isFinite(v.noticed)) {
      const pace = shopPace(v);
      if (crossed(v.noticed + 1.5 * pace)) cue("palm");
      if (crossed(v.noticed + 3.5 * pace)) cue("drag");
    }
    // A closed shutter cannot run out the night. The first knock waits
    // for input. Later a visitor leaves, or pries up an unattended gate.
    if (v.minute > 0 && elapsed > 10 - v.hour * 0.55 && !v.peak && !v.raising) {
      if (v.ghost) {
        v.pressure = 0.09;
        shopStruggle(v);
        cue("grab");
      } else {
        shopChange(v, "seal");
        cue("away");
      }
    } else if (v.age >= v.deadline || (v.peak && elapsed > 16 && v.exposure > 6)) {
      v.raising = false;
      if (v.ghost) v.result = "lost";
      else {
        shopChange(v, "seal");
        shopMove(v, 0, 0.5);
        cue("away");
      }
    }
  } else if (v.phase === "fight") {
    v.pressure += dt * (v.alarm ? 0.075 : 0.107);
    const resistance = (1 - v.taps / v.required) * (v.alarm ? 0.28 : 0.17);
    const wanted = Math.min(0.68, Math.max(v.pressure, resistance) + 0.07);
    v.position += (wanted - v.position) * Math.min(1, dt * 9);
    const step = Math.floor(v.path ? v.path.sample(v.age).contacts : elapsed * 2.6);
    if (v.age >= v.deadline) v.result = "lost";
    else if (step !== v.step) {
      v.step = step;
      cue("beat");
    }
  } else if (v.phase === "admit") {
    if (v.breach && elapsed >= 0.85) v.result = "lost";
    if (!v.breach) {
      if (crossed(v.phaseAt + 0.77)) cue("in");
      const delay=v.scramble ? 1.17 : 0;
      if (v.scramble && crossed(v.phaseAt+1.04)) cue("plead");
      if (v.scramble && v.scramble!=="freeze") {
        if (crossed(v.phaseAt+1.32)) cue("palm");
        if (crossed(v.phaseAt+1.67)) cue("drag");
        if (v.scramble==="crawl" && crossed(v.phaseAt+2.11)) cue("palm");
      }
      if (crossed(v.phaseAt + 1.22 + delay)) cue(v.scramble==="crawl"?"drag":"in");
      if (crossed(v.phaseAt + 1.67 + delay)) cue("board");
      if (elapsed >= 2.03 + delay) {
        v.saved = true;
        if (v.jumper) {
          shopChange(v,"slide");
          v.leap = shopLeap.flight(3,v.side,v.reduced,v.age+.39);
          v.deadline = v.leap.at;
          return;
        }
        shopChange(v, "seal");
        shopMove(v, 0, 0.84);
        cue("lower");
      }
    }
  } else if (v.phase === "seal" && v.saved && v.slider != null && v.slideAt == null && elapsed >= .21) {
    shopChange(v, "slide");
    v.from = v.position;
    v.slideAt = v.age;
    v.deadline = v.age + (v.scramble ? 1.5-v.hour*.08 : 1.31-v.hour*.06) + (v.reduced ? .65 : 0);
    cue("skid");
  } else if (v.phase === "seal" && v.saved && v.follower!=null && !v.pursued && v.position<=.24) {
    v.pursued = true;
    v.pressure = .105;
    shopStruggle(v);
    v.deadline += .65;
    cue("grab");
  } else if (v.phase === "seal" && elapsed >= v.motion) {
    cue("latch");
    shopChange(v, "rest");
  } else if (v.phase === "rest") {
    if (v.trick === "echo" && crossed(v.phaseAt + 0.16)) cue("away");
    if (elapsed > 0.78) v.result = v.saved ? "saved" : v.ghost ? "safe" : "missed";
  }
  return v.result;
}
// Pose is measured along a single sequence, from upright (0) to prone (6).
// The admission press must pick up exactly where the visitor was in that sequence.
function shopMotion(v) {
  const admitted = v.phase === "admit";
  const dt = v.age - v.phaseAt;
  const pace = shopPace(v);
  const elapsed = (admitted ? v.phaseAt : v.age) - v.noticed;
  const bend = Math.max(0, Math.min(6, elapsed / pace));
  const ready = Math.max(0, elapsed - pace * 6);
  const walk = admitted && !v.breach && !v.scramble ? Math.max(0, (dt - 0.62) / 1.41) : 0;
  const rush = admitted && v.breach ? Math.min(1, dt / 0.85) : 0;
  const press = v.required ? 1 - v.taps / v.required : 0;
  const rise = admitted && !v.breach ? Math.min(1, Math.max(0, (dt - 0.09) / 0.72)) : 0;
  let pose = bend * (1 - rise);
  if (v.required) {
    // A trapped hand can still be pulled back as the shutter seals.
    const grip = v.phase === "fight" && !v.alarm ? Math.min(1, dt / 0.48) : 1;
    pose += (6 - pose) * grip;
  } else if (rush) pose += (6 - pose) * Math.min(1, rush * 2.3);
  return { pose, ready, walk, rush, press };
}
function shopTime(v) {
  const spent = v.phase === "rest" ? 0.99 : Math.min(0.93, v.age / 12);
  const m = Math.floor(v.minute + v.span * spent);
  return [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
if (typeof module !== "undefined")
  module.exports = { shopNight, shopVisit, shopInput, shopRelease, shopTick, shopTime, shopCan, shopMotion, shopAttacker, shutterStops };

let shift, visitor;
function startShop() {
  shift = { queue: shopNight(), seconds: 0, index: 0, saved: 0, missed: 0 };
  Album.cast(shopId,shift.queue.filter(v=>!v.ghost).map(v=>({
    hall:v.aisle,actors:[Object.assign(v,{kind:"H"})]
  })));
  cab.style.removeProperty("--outage");
  state = "visit";
  t = 0;
  Rescue.shop(shift.queue);
  visitor = shopVisit(shift.queue[0], reduced);
  visitor.scenery=nextRoom(visitor);
  el("capacity").textContent = "";
  el("aboard").textContent = "00";
  el("pauseBus").hidden = false;
  el("pauseBus").setAttribute("aria-label", words.bus.pause);
  cab.classList.remove("breach");
  closeButton.classList.remove("pushed");
  fx.building(shopId);
  shopControls();
}
function shopControls() {
  const v = visitor,
    w = words.shop;
  // Keep pointer capture alive at the limit until the user lifts their finger.
  el("railOpen").disabled = state !== "visit" || (!v.held && !shopCan(v, true));
  closeButton.disabled = state !== "visit" || !shopCan(v, false);
  el("hint").classList.toggle("leap",!!v.leap && v.phase==="slide");
  const text =
    state !== "visit" || v.phase === "camera"
      ? ""
      : v.phase === "slide" ? (shopCan(v,false) &&
          (!v.leap?.mimic || v.age>=v.leap.launch-.24) ? w.slide : "")
      : v.phase === "fight"
        ? (v.pursued ? w.tail : w.tap)(v.required - v.taps)
        : v.phase === "knock"
          ? v.alarm
            ? w.alarm
            : v.trick === "cart"
              ? w.cart
              : w.knock
          : v.phase === "peek"
            ? !v.level
              ? w.up
              : v.double && v.exposure < 2.65
                ? w.pair
                : v.position === peekLimit && v.held
                  ? w.release
                  : isFinite(v.noticed)
                    ? w.seen
                    : v.position === peekLimit ? w.choose : w.inspect
            : v.phase === "rest"
              ? v.saved
                ? w.safe
                : v.ghost
                  ? ""
                  : w.left
              : "";
  if (el("hint").textContent !== text) el("hint").textContent = text;
}
function releaseShop(v, cancelled) {
  const moving = v.raising;
  shopRelease(v, cancelled);
  if (visitor !== v || chapter !== shopId || state !== "visit") return;
  if (moving && !v.raising) fx.shutterMotor(false, v.position);
  shopControls();
}
function pressShop(up, held = false) {
  if (state !== "visit" || busPause.open) return;
  const skipping = visitor.phase === "camera";
  const moving = visitor.raising;
  if (!shopInput(visitor, up, held)) return;
  if (moving && !visitor.raising) fx.shutterMotor(false, visitor.position);
  if (skipping) {
    fx.stopEffects();
    shopControls();
    return;
  }
  if (visitor.raising) {
    if (!moving) fx.shutterMotor(true, visitor.position);
  } else if (visitor.phase === "fight") {
    if (!visitor.taps) fx.shop("grab");
    visitor.moveAt = visitor.age;
    fx.dragGate(0.12, visitor.taps % 5);
  } else fx.roll(visitor.motion, up, visitor.level);
  shopControls();
}
function updateShop(dt) {
  if (state === "result" || state === "menu") return;
  if (state === "caught" || state === "sunrise") {
    if(state==="caught" && scareBeat && t<scareBeat.second && t+dt>=scareBeat.second)
      fx.aftershock("grille",scareBeat.late);
    t += dt;
    if (t > (state === "caught" ? Fright.duration : 3.75)) finishShop(state === "caught" ? "lost" : "dawn");
    return;
  }
  shift.seconds += dt;
  const moving = visitor.raising;
  const result = shopTick(visitor, dt, (name,left) => {
    if (visitor.leap && name==="step") fx.step(left,visitor.side*.5);
    else if (visitor.leap && name!=="latch") fx.leap(name,visitor.side,visitor.leap.path);
    else if (name === "lower") fx.roll(visitor.slider != null ? .45 : visitor.follower == null ? .84 : .59, false, 0);
    else if (name === "latch") fx.latch();
    else if (name === "board") {
      shift.queue[shift.index].entered = true;
      fx.board(visitor.side, false, false);
      el("aboard").textContent = digits(++shift.saved);
    } else fx.shop(name, visitor.side);
  });
  if (visitor.scenery && visitor.exposure>0) {
    const prev=visitor.scenery.elapsed || 0;
    visitor.scenery.elapsed=prev+dt;
    if (!reduced && visitor.phase==="peek") AfterHours.cues(visitor.scenery,prev,prev+dt,fx.scenery);
  }
  if (visitor.raising) fx.shutterGap(visitor.position);
  else if (moving) fx.shutterMotor(false, visitor.position);
  if (visitor.slam && !visitor.slam.sounded && visitor.age>=visitor.slam.at) {
    visitor.slam.sounded=true;
    fx.impact(visitor.slam);
  }
  if (result === "lost") {
    beginBreach();
    t = 0;
    fx.alarm(null, visitor.leap ? null : shopAttacker(visitor) % 3);
  } else if (result) {
    if (result === "missed") {
      shift.queue[shift.index].bio.place=shopTime(visitor);
      shift.missed++;
      shift.lastLeft = visitor.role;
    }
    if (++shift.index === shift.queue.length) {
      state = "sunrise";
      t = 0;
      cab.classList.add("breach");
      fx.shop("dawn");
    } else {
      visitor=shopVisit(shift.queue[shift.index],reduced);
      visitor.scenery=nextRoom(visitor);
    }
  }
  shopControls();
}
function shopStats(dawn = false) {
  return words.shop.stats(dawn ? "06:00" : shopTime(visitor), shift.saved, shift.missed);
}
function finishShop(outcome) {
  resetDrill();
  const dawn = outcome === "dawn",
    lost = outcome === "lost",
    w = words.shop;
  state = "result";
  fx.stopEffects();
  if (dawn) {
    logbook.complete(shopId, shift.saved);
    menuLabel();
  }
  prepareResult(lost, dawn ? "06:00" : shopTime(visitor));
  el("outcome").textContent = lost ? words.lost : dawn ? w.dawn : w.ended;
  el("summary").textContent = shopStats(dawn);
  el("clue").hidden = false;
  el("clue").textContent = lost
    ? w.breach
    : dawn
      ? chapters[shopId][shift.missed ? "waiting" : "outside"]
      : w.ended;
  el("next").hidden = !dawn;
  el("epilogue").hidden = true;
  el("retry").classList.toggle("primary", !dawn);
  el("retry").textContent = dawn ? words.replay : words.retry;
  if (dawn) {
    const people=shift.queue.filter(v=>!v.ghost);
    return playMemory(null,recordChapter(shopId,people.filter(v=>v.entered),people.filter(v=>!v.entered)));
  }
  showResult();
}

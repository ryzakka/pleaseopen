// Village pursuits run on the platform clock. The preview starts before
// boarding, but the first live contact always follows the last passenger.
function planRailSignals(stops, history, reduced, random = Math.random) {
  const paceFor = typeof module === "undefined" ? doorPace : require("./cadence.js").doorPace;
  const deck = history.signals ??= { left: [] };
  const used = [];
  for (const s of stops) {
    const a = s.pursuer;
    if (!a) continue;
    if (!deck.left.length) deck.left = [0, 1, 2, 3];
    const choices = deck.left.filter(id => id !== deck.last && !used.includes(id));
    const id = choices[Math.floor(random() * choices.length)];
    deck.last = id;
    deck.left.splice(deck.left.indexOf(id), 1);
    used.push(id);
    const heat = a.heat;
    const extra = random() < heat ? 1 : 0;
    // Negative groups reset the green relay, positive groups close the gate.
    // A zero is a brief power cut between two orange bursts.
    const pattern = [
      [3 + extra + Math.floor(random() * 2)],
      [2, 0, 2 + extra],
      [-(1 + extra), 2 + Math.floor(random() * 2)],
      random() < .5 ? [1, -1, 2 + extra] : [-1, 1, -1, 1 + extra],
    ][id];
    const keys = pattern.flatMap(n => Array(Math.abs(n)).fill(n < 0));
    const pause = id === 1 ? .34 + random() * .14 : 0;
    const changes = keys.filter((k, i) => i && keys[i-1] !== k).length;
    const live = s.actors.at(-2).at;
    const preview = .76 - .14 * heat + (reduced ? .31 : 0);
    // The short arrow sequences keep their own order and blackout. Give
    // them the same reserve as the station, plus time to switch contacts.
    const pace = paceFor(7, heat);
    const window = pace.read + (keys.length-1)*pace.interval + changes*pace.switchDelay
      + pause + pace.margin + (reduced ? .85 : 0);
    a.reveal = a.runAt = live - preview;
    a.at = live + window;
    a.signal = {id, live, keys, pause, taps: 0, last: -Infinity, resume: -Infinity,
      reduced, done: false};
  }
  return stops;
}

function signalCue(a, now) {
  const s = a.signal;
  if (s.done || now >= a.at || now < a.reveal) return null;
  const green = s.keys[s.taps];
  let count = 1;
  while (s.keys[s.taps + count] === green && !(s.pause && s.taps + count === 2)) count++;
  return {green, count, ready: now >= s.live && now >= s.resume};
}

function tapSignal(a, now, green) {
  const s = a.signal;
  const cue = signalCue(a, now);
  if (!cue?.ready || cue.green !== green) return false;
  s.last = now;
  s.taps++;
  if (s.pause && s.taps === 2) s.resume = now + s.pause;
  s.done = s.taps === s.keys.length;
  return true;
}

function signalClosure(s, now) {
  const u = Math.min(1, Math.max(0, (now - s.last) / (s.done ? .2 : .085)));
  const step = .76 / s.keys.length;
  const from = Math.max(0, s.taps - 1) * step;
  return from + ((s.done ? 1 : s.taps * step) - from) * u * u * (3 - 2 * u);
}

if (typeof module !== "undefined")
  module.exports = {planRailSignals, signalCue, tapSignal, signalClosure};

function clearSignal() {
  delete cab.dataset.signal;
  const hint = el("hint");
  delete hint.dataset.sequence;
  hint.style.removeProperty("--time");
  hint.textContent = "";
  el("railOpen").disabled = closeButton.disabled = true;
}

function signalControls(a) {
  const s = a.signal, cue = signalCue(a, t);
  if (!cue) return clearSignal();
  const hint = el("hint");
  const pack = words.rail;
  const label = t < s.live ? pack.ready : !cue.ready ? pack.hold : pack.tap(cue.green, cue.count);
  if (hint.dataset.sequence !== label) {
    const order = document.createElement("span");
    order.className = "relayOrder";
    order.setAttribute("aria-hidden", "true");
    for (const [i, green] of s.keys.entries()) {
      if (s.pause && i === 2) {
        const gap = document.createElement("b");
        gap.className = s.taps >= 2 && t >= s.resume ? "spent" : "";
        order.append(gap);
      }
      const arrow = document.createElement("i");
      arrow.className = i < s.taps ? "spent" : green ? "left" : "right";
      order.append(arrow);
    }
    hint.dataset.sequence = label;
    hint.replaceChildren(order, label);
  }
  hint.style.setProperty("--time", clamp((a.at - t) / (a.at - s.live)));
  el("railOpen").disabled = !cue.ready || !cue.green;
  closeButton.disabled = !cue.ready || cue.green;
  cab.dataset.signal = !cue.ready ? "wait" : cue.green ? "green" : "orange";
}

function activeSignal() {
  return chapter === 7 && state === "visit" && stop.pursuer?.signal &&
    !isFinite(shut) && t >= stop.pursuer.reveal;
}

function pressSignal(green) {
  const a = stop.pursuer;
  if (busPause.open || !tapSignal(a, t, green)) return;
  const next = signalCue(a, t);
  fx.railPulse(green, !next?.ready || next.green !== green);
  signalControls(a);
  if (a.signal.done) {
    shut = t;
    fx.door(false, .2);
  } else if (!next.ready) fx.dimLamp();
}

function updateSignal(a, prev) {
  const s = a.signal;
  if (prev < a.reveal) fx.signalThreat(s.id, a.lane);
  if ((prev < s.live && t >= s.live) || (prev < s.resume && t >= s.resume)) {
    fx.jamClick(false);
    fx.rush();
  }
  signalControls(a);
}

// The changing stride stays attached to the feet on the platform. In the
// last metre the hand and head fill the gap before the cut to the portrait.
function drawSignalSpirit(a, m, x, feet, p, age) {
  const s = a.signal, id = s.id;
  const u = clamp((age - a.reveal) / (a.at - a.reveal));
  const c = counterPose(s);
  if (c) {
    x += 265*c.dx;
    feet = Math.max(385+87*p+163*c.dy, 223+274*p);
    ctx.save();
    ctx.globalAlpha *= c.alpha;
  }
  const pose = c?.active ? c.step%2 : Math.floor(m.phase / 2) % 2;
  const h = (127 + 274 * p) * (1 - .035 * Math.sin(m.phase * Math.PI / 2) ** 2);
  const frame = [art.aoneRush, 384 * id + 2, 512 * pose + 2, 380, 508];
  if (!s.reduced && id === 3) {
    // A fox doubles back twice, leaving a fading image on the opposite side.
    const sweep = Math.sin(u * 4 * Math.PI) * (1 - u);
    ctx.save();
    ctx.globalAlpha = .29 * Math.abs(sweep);
    sprite(frame, 480 - a.lane * 122 * sweep, feet, h, .62);
    ctx.restore();
    x += a.lane * 76 * sweep;
  }
  sprite(frame, x, feet, h, .56 + p * .54);
  if (id === 0) {
    const lampX = x - h * (pose ? .29 : .27);
    const lampY = feet - h * (pose ? .5 : .44);
    oddGlow(lampX, lampY, h * .25, "#ff2b16a5");
    oddGlow(lampX, feet, h * .19, "#be211346");
  }
  if (id === 2 && !s.reduced && u > .28 && u < .53) {
    ctx.save();
    ctx.strokeStyle = "#bbdfffad";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + dir * h * .14, feet - h * .84);
      for (let j = 1; j < 10; j++)
        ctx.lineTo(x + dir * h * (.14 + j / 30),
          feet - h * (.84 - j * .03) + grainAt(j, Math.floor(age * 24)) * 18);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (c) ctx.restore();
}

function signalCabin(a, now) {
  const s = a.signal;
  const progress = clamp((now - a.reveal) / (a.at - a.reveal));
  if (!s.reduced && now < s.resume) {
    ctx.fillStyle = "#050408c7";
    ctx.fillRect(0, 0, 960, 540);
  }
  if (s.reduced) return;
  const edge = 480 + a.lane * 181;
  const pulse = .35 + .65 * Math.sin(progress * 10) ** 2;
  ctx.save();
  ctx.globalAlpha = pulse;
  oddGlow(edge, 137, 174, s.id === 2 ? "#9fcfff7c" : "#9e130e80");
  if (s.id === 3) oddGlow(960 - edge, 353, 119, "#af220f6a");
  ctx.restore();
}

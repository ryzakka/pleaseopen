// Distance is measured from the same motion data as the visible figure.
function stepMix(distance, lane, running) {
  const near = 1 / (1 + Math.max(0, distance) * 0.82);
  return {
    gain: (running ? 0.39 : 0.29) * near,
    cutoff: 510 + 3100 * near ** 1.5,
    pan: lane * (0.12 + 0.45 * near),
    echo: 0.09 + 0.48 * (1 - near),
  };
}

// The building itself, audible behind the footsteps. The parameters are
// filter sweep endpoints in Hz, nominal gain and decay in seconds.
const siteTones = {
  gust: [480, 88, .108, 6],
  rig: [660, 210, .085, 5],
  rebar: [515, 140, .091, 6],
};
const roomTones = {
  furnace: [220, 66, 0.14, 8],
  steam: [2600, 740, 0.09, 5],
  lathe: [780, 266, 0.078, 6],
  press: [198, 84, 0.092, 6],
  pipe: [370, 124, 0.085, 5],
  bath: [1840, 450, 0.058, 6],
  boiler: [191, 72, 0.14, 7],
  rain: [3300, 1670, 0.119, 8],
  laundry: [262, 110, 0.082, 6],
  vent: [470, 140, 0.09, 6],
  timber: [151, 93, 0.07, 5],
  relay: [1050, 490, 0.059, 5],
  garage: [157, 73, 0.12, 7],
  cooler: [265, 192, 0.08, 7],
  shutter: [492, 164, 0.073, 5],
  neon: [2160, 1240, 0.053, 6],
  till: [1190, 330, 0.064, 4],
  toy: [650, 158, 0.059, 5],
  kitchen: [1850, 522, 0.064, 6],
  arcade: [1850, 380, 0.076, 7],
  wheel: [495, 131, 0.068, 6],
  theatre: [730, 270, 0.073, 7],
  xray: [1240, 390, 0.06, 6],
  locker: [621, 242, 0.069, 5],
  glass: [1310, 390, 0.075, 6],
  gym: [181, 103, 0.086, 7],
  paper: [1980, 510, 0.053, 4],
};
// Ballast resonance, door drive, rail joints and arrival signal, in story order.
const liftSounds = [
  {
    type: "chain",
    buzz: 1320,
    flutter: 3.13,
    hum: 1.1,
    drive: 69,
    joint: 0.43,
    bell: 855,
  },
  {
    type: "inverter",
    buzz: 2460,
    flutter: 6.2,
    hum: 0.61,
    drive: 118,
    joint: 0.64,
    bell: 1140,
  },
  {
    type: "brass",
    buzz: 590,
    flutter: 1.43,
    hum: 0.57,
    drive: 82,
    joint: 0.56,
    bell: 616,
  },
  {
    type: "pneumatic",
    buzz: 1860,
    flutter: 4.9,
    hum: 0.92,
    drive: 94,
    joint: 0.76,
    bell: 983,
  },
  {
    type: "wood",
    buzz: 810,
    flutter: 2.32,
    hum: 0.74,
    drive: 58,
    joint: 0.39,
    bell: 728,
  },
  {
    type: "hoist",
    buzz: 1060,
    flutter: 4.1,
    hum: 0.96,
    drive: 54,
    joint: 0.52,
    bell: 466,
  },
];
// One PCM bank avoids encoder delay and independent network requests.
// [offset, length] in milliseconds, with silence between clips.
const clips = {
  stepA: [0, 259],
  stepB: [283, 250],
  stepC: [557, 268],
  stepD: [849, 274],
  wood: [1147, 388],
  slide: [1559, 940],
  return: [2523, 780],
  ding: [3327, 1253],
  chime: [4604, 837],
  motor: [5465, 2070],
  school: [7559, 1400],
  laugh: [8983, 909],
  cry: [9916, 1514],
  scream: [11454, 1532],
  diesel: [13010, 4850],
  idle: [17884, 3470],
  terminal: [21378, 1747],
  carriage: [23149, 5520],
  railDoor: [28693, 940],
  station: [29657, 965],
  passing: [30646, 2110],
  shrine: [32780, 2192],
  toll: [34996, 2229],
  closingTime: [37249, 2030],
  goHome: [39303, 1186],
};
// Milliseconds into yomi.mp3. The 120 ms gaps isolate the transients
// when a decoder keeps MP3 encoder padding. Source cuts in yomi.txt.
const yomiClips = {
  shards: [0, 1548],
  rubble: [1668, 1700],
  siteA: [3488, 4510],
  siteB: [8118, 4260],
  siteC: [12498, 5310],
  key: [17928, 264],
  keyPair: [18312, 596],
  ghost: [19028, 4110],
  drip: [23258, 1573],
  escalator: [24951, 5220],
  behind: [30291, 2140],
  child: [32551, 830],
  obon: [33501, 4430],
  summer: [38051, 3900],
  bottle: [42071, 1478],
  ironA: [43669, 2830],
  ironB: [46619, 1966],
  ironC: [48705, 1478],
  ironD: [50303, 1590],
  ironE: [52013, 2185],
  stormA: [54318, 5060],
  stormB: [59498, 4100],
  stormC: [63718, 4670],
  coughA: [68508, 1230],
  coughB: [69858, 1255],
  waltz: [71233, 8930],
  ballet: [80283, 8930],
  ring: [89333, 1170],
  busy: [90623, 1680],
  dial: [92423, 1460],
  buzzA: [94003, 1350],
  buzzB: [95473, 1755],
  can: [97348, 1270],
  runnerDoor: [98738, 1550],
  giggle: [100408, 1960],
  hit: [102488, 1581],
  impact: [104189, 2236],
  swell: [106545, 3690],
  rise: [110355, 3580],
  pounding: [114055, 1830],
  shout: [116005, 1660],
  shriek: [117785, 1694],
  coughC: [119599, 1042],
  coughD: [120761, 1742],
};

// Per-recording trims in dB before distance, room and event gains. Equal
// peaks in the bank hide the 2.6 LU difference between the two music boxes.
const yomiTrimDb = {
  ballet: 3.6, waltz: 1,
  child: -3, shriek: -2.5, shout: -2,
  stormB: -1, stormC: 1.5, swell: -1, rise: .7,
  runnerDoor: 2.5, can: 2, drip: 1.5, ironB: 1, ironD: 1.5,
  coughB: 1.5, coughD: 2,
};

// These are location cues, independent of the identity of the next visitor.
// One draw leaves silence between the rarer noises.
const roomRecordings = {
  rain: [.56, .20, "stormA", "stormB", "stormC"],
  bath: [.47, .25, "drip"],
  pipe: [.28, .22, "drip"],
  shutter: [1, .16, "escalator"],
  kitchen: [.46, .20, "can", "bottle"],
  wheel: [.44, .17, "coughA", "coughB", "coughC", "coughD"],
  relay: [.32, .075, "dial", "busy", "ring"],
  xray: [.31, .11, "ring"],
  rig: [.62, .16, "siteA"],
  rebar: [.62, .16, "siteB"],
  gust: [.36, .15, "siteC"],
};
function roomRecording(room, roll) {
  const options = roomRecordings[room];
  if (!options || roll >= options[0]) return null;
  const [chance, gain, ...names] = options;
  return { name: names[Math.floor(roll / chance * names.length)], gain };
}
// Offsets are in source time. The playback limit and the elapsed time
// after toggling sound are on the game clock, regardless of pitch.
const naoSamples = (typeof module==="undefined" ? NaoSound : require("./naoSound.js"));
function clipWindow(name, rate = 1, limit = Infinity, elapsed = 0) {
  const [offset, length] = yomiClips[name] ?? clips[name] ?? naoSamples.clips[name];
  const duration = Math.min(limit, length / 1000 / rate - elapsed);
  if (duration <= 0) return null;
  return { start: offset / 1000 + elapsed * rate, duration };
}
if (typeof module !== "undefined")
  module.exports = {
    stepMix, roomTones, liftSounds, clips, yomiClips, yomiTrimDb, roomRecording, clipWindow,
  };

const fx = (() => {
  let score;
  let ac,
    master,
    noise,
    passage,
    room,
    echo,
    ballast,
    tube,
    flutter,
    humGain,
    voice = liftSounds[0],
    metal,
    muted = false;
  const random = (min, max) => min + (max - min) * Math.random();

  // Load both banks independently and decode when audio initializes.
  // Missed cues stay synthetic. Never replay them from a load callback.
  function loadBank(url) {
    if (typeof window === "undefined" || !window.AudioContext) return;
    return fetch(url).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
  }
  const bank = loadBank("assets/foley.wav");
  const yomiBank = loadBank("assets/yomi.mp3");
  let foyerMix, recordings, yomi, foot = 0;
  let nearNao=false, naoBank, loadingNao;
  function prepareNao(){
    if(!ac || naoBank || loadingNao)return;
    loadingNao=loadBank(naoSamples.bank)?.then(bytes=>bytes && ac.decodeAudioData(bytes))
      .then(buffer=>{naoBank=buffer}).catch(()=>{}).finally(()=>{loadingNao=null});
  }
  const pick = names => names[Math.floor(Math.random() * names.length)];
  const active = new Map();
  function track(src, gain, end, group) {
    active.set(src, { group, gain, end });
    src.onended = () => active.delete(src);
    src.stop(end);
  }
  function cut(group, fade = .02) {
    for (const [src, clip] of active) {
      if (group && group !== clip.group) continue;
      const now = ac.currentTime;
      if (clip.end <= now) continue;
      if (clip.gain.cancelAndHoldAtTime) clip.gain.cancelAndHoldAtTime(now);
      else clip.gain.cancelScheduledValues(now);
      clip.gain.setTargetAtTime(0, now, fade / 5);
      src.stop(Math.min(now + fade, clip.end));
      active.delete(src);
    }
  }
  function sample(name, volume, target = master,
    { group, rate = 1, limit = Infinity, delay = 0, elapsed = 0 } = {}) {
    const sound = yomiClips[name] ? yomi : naoSamples.clips[name] ? naoBank : recordings;
    if (muted || !sound) return false;
    const span = clipWindow(name, rate, limit, elapsed);
    if (!span) return false;
    const { start, duration } = span;
    if (yomiTrimDb[name]) volume *= 10 ** (yomiTrimDb[name] / 20);
    const src = ac.createBufferSource();
    src.buffer = sound;
    src.playbackRate.value = rate;
    const g = level(volume);
    const now = ac.currentTime + delay;
    const end = now + duration;
    if (elapsed) {
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(volume, now + Math.min(.04, duration / 5));
    }
    g.gain.setValueAtTime(volume, end - Math.min(0.065, duration / 5));
    g.gain.linearRampToValueAtTime(0, end);
    src.connect(g).connect(target);
    src.start(now, start);
    track(src, g.gain, end, group);
    return true;
  }

  function level(volume) {
    const node = ac.createGain();
    node.gain.value = volume;
    return node;
  }
  // The first tap bounces off the walls. A darker tail comes back from
  // the far end of the corridor. Only the passage is muffled by the doors.
  function corridor() {
    passage = level(0.055);
    const low = ac.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 4100;
    passage.connect(low).connect(master);
    room = level(1);
    echo = level(1);
    room.connect(passage);
    const tail = ac.createBiquadFilter();
    tail.type = "lowpass";
    tail.frequency.value = 1380;
    tail.Q.value = -3;
    echo.connect(tail);
    for (const [seconds, pan] of [
      [0.081, -0.72],
      [0.133, 0.68],
    ]) {
      const delay = ac.createDelay();
      delay.delayTime.value = seconds;
      const side = ac.createStereoPanner();
      side.pan.value = pan;
      tail.connect(delay).connect(side).connect(passage);
      delay.connect(level(0.38)).connect(tail);
    }
  }
  function inHall(pan, wet) {
    // Nao listens from the sill. The Keeper's closed-door filter would
    // otherwise attenuate her switches, glass and beat by almost 30 dB.
    if(nearNao)return inInn(pan,wet);
    const source = ac.createStereoPanner();
    source.pan.value = pan;
    source.connect(room);
    source.connect(level(wet)).connect(echo);
    return source;
  }
  // In the ryokan the listener is in the hall. A previous elevator's
  // closed-door filter must not attenuate these nearby sounds.
  function inInn(pan,wet){
    const source=ac.createStereoPanner(),bounce=ac.createDelay(.2);
    source.pan.value=pan;
    source.connect(level(.77)).connect(master);
    bounce.delayTime.value=.092;
    source.connect(bounce).connect(level(wet*.65)).connect(master);
    return source;
  }
  function buffer(duration, fill) {
    const b = ac.createBuffer(
      1,
      Math.ceil(ac.sampleRate * duration),
      ac.sampleRate,
    );
    const data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = fill(i / ac.sampleRate);
    return b;
  }
  function loop(b) {
    const src = ac.createBufferSource();
    src.buffer = b;
    src.loop = true;
    return src;
  }
  // Slightly detuned mains harmonics and a failing fluorescent starter.
  function lamp() {
    ballast = level(1);
    humGain = level(1);
    ballast.connect(humGain).connect(master);
    for (const [hz, gain] of [
      [49.8, 0.034],
      [50.2, 0.027],
      [100, 0.032],
      [150.2, 0.012],
      [200.6, 0.009],
      [300, 0.006],
      [599.7, 0.0025],
    ]) {
      const osc = ac.createOscillator();
      osc.frequency.value = hz;
      osc.connect(level(gain)).connect(ballast);
      osc.start();
    }
    const buzz = loop(noise);
    tube = ac.createBiquadFilter();
    tube.type = "bandpass";
    tube.frequency.value = 1340;
    tube.Q.value = 3.7;
    buzz.connect(tube).connect(level(0.029)).connect(ballast);
    buzz.start();
    flutter = ac.createOscillator();
    flutter.frequency.value = 3.13;
    flutter.connect(level(0.055)).connect(ballast.gain);
    flutter.start();
  }
  // Stick-slip friction, with a wobbling pitch and irregular pulses
  // of high harmonics as the guides grab and release.
  function makeCreak() {
    let phase = 0;
    return buffer(1.45, (t) => {
      const pitch =
        184 +
        71 * Math.sin(t * 3.8) +
        14 * Math.sin(t * 37) +
        5 * Math.cos(t * 113);
      phase += (2 * Math.PI * pitch) / ac.sampleRate;
      const pressure =
        0.64 + 0.24 * Math.sin(phase * 0.086) + 0.12 * Math.sin(phase * 0.13);
      const body =
        Math.sin(phase) +
        0.46 * Math.sin(phase * 2.04) +
        0.31 * Math.sin(phase * 3.99);
      return body * 0.51 * pressure + random(-0.035, 0.035);
    });
  }
  function creak(delay, duration, rate, volume, target = master) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay;
    const src = ac.createBufferSource();
    src.buffer = metal;
    const speed = Math.min(rate, 1.35 / duration);
    src.playbackRate.value = speed;
    const g = level(0);
    g.gain.linearRampToValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + duration * 0.22);
    g.gain.linearRampToValueAtTime(0.42 * volume, t + duration * 0.53);
    g.gain.linearRampToValueAtTime(0.95 * volume, t + duration * 0.72);
    g.gain.linearRampToValueAtTime(0, t + duration);
    src.connect(g).connect(target);
    src.start(t, random(0, 0.085));
    track(src, g.gain, t + duration);
  }
  function play(
    hz,
    end,
    duration,
    volume,
    delay = 0,
    hiss = false,
    target = master,
    attack = 0.012,
    group,
  ) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay;
    const src = hiss ? loop(noise) : ac.createOscillator();
    const g = level(0.0001);
    let freq;
    if (hiss) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 0.88;
      src.connect(bp).connect(g);
      freq = bp.frequency;
    } else {
      src.connect(g);
      freq = src.frequency;
    }
    freq.setValueAtTime(hz, t);
    freq.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(
      volume,
      t + Math.min(attack, duration * 0.45),
    );
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(target);
    if (hiss) src.start(t, random(0, 1.9));
    else src.start(t);
    track(src, g.gain, t + duration, group);
  }
  function knock(delay, gain, target = master) {
    play(155, 51, 0.29, gain, delay, false, target);
    play(1480, 250, 0.17, gain * 0.82, delay, true, target);
    play(712, 640, 0.28, gain * 0.12, delay + 0.009, false, target);
  }
  function init() {
    if (!window.AudioContext) return;
    if (!ac) {
      ac = new AudioContext();
      bank?.then(bytes => bytes && ac.decodeAudioData(bytes))
        .then(buffer => { recordings = buffer; }).catch(() => {});
      yomiBank?.then(bytes => bytes && ac.decodeAudioData(bytes))
        .then(buffer => { yomi = buffer; }).catch(() => {});
      master = level(muted ? 0 : 0.64);
      score = createScorePlayer(ac,master);
      const limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -13;
      limiter.ratio.value = 7;
      limiter.knee.value = 10;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.18;
      // Reserve headroom for simultaneous heel strikes and the door latch.
      master.connect(limiter).connect(level(0.82)).connect(ac.destination);
      noise = buffer(2, () => random(-1, 1));
      metal = makeCreak();
      corridor();
      lamp();
    }
    ac.resume();
  }
  return {
    init,
    get score() { return score; },
    naoRoom(inside){
      nearNao=inside;
      if(inside)prepareNao();
      else cut("nao");
    },
    naoFilm(on){
      if(!ac)return;
      humGain.gain.setTargetAtTime(voice.hum*(on?.22:1),ac.currentTime,.12);
    },
    hushNao(){cut("nao",.14)},
    naoAccent([name,gain,limit,delay=0,rate=1],pan=0){
      if(!ac||muted)return false;
      return sample(name,gain,inInn(pan,.22),{group:"nao",limit,delay,rate});
    },
    journeyMusic(){return ac && journeyScore(ac,master)},
    stopEffects: () => cut(),
    pause: () => ac?.suspend(),
    toggle() {
      muted = !muted;
      if (muted) cut();
      if (master)
        master.gain.setTargetAtTime(muted ? 0 : 0.64, ac.currentTime, 0.007);
      return muted;
    },
    // Route menu cues separately. Disconnect even scheduled knocks on exit,
    // without cutting the first sound of the chapter that just opened.
    foyerRoom(visible) {
      if (foyerMix) {
        foyerMix.disconnect();
        foyerMix = null;
      }
      if (visible) init();
      if (!ac) return;
      const now = ac.currentTime;
      if (visible) {
        cut();
        foyerMix = level(.74);
        foyerMix.connect(master);
        tube.frequency.setTargetAtTime(1180, now, .12);
        flutter.frequency.setTargetAtTime(2.9, now, .12);
        humGain.gain.setTargetAtTime(.42, now, .12);
      } else if (state === "menu" && !el("prologue").open) {
        humGain.gain.setTargetAtTime(0, now, .04);
      }
    },
    outsideLift(){
      if(!ac)return;
      humGain.gain.setTargetAtTime(0,ac.currentTime,.35);
      passage.gain.setTargetAtTime(.025,ac.currentTime,.18);
    },
    homecoming(){
      if(!ac || !foyerMix || muted || ac.state!=="running")return false;
      return sample("child",.17,foyerMix,{rate:.95,group:"homecoming"});
    },
    foyerCue(name, side) {
      if (!foyerMix || ac.state !== "running") return;
      if (name === "hum" || name === "quiet")
        humGain.gain.setTargetAtTime(name==="quiet" ? 0 : .42, ac.currentTime, .07);
      if (muted) return;
      const ear = ac.createStereoPanner();
      ear.pan.value = side * .28;
      ear.connect(foyerMix);
      if (name==="slide" || name==="scrape") {
        const duration = name==="slide" ? 1.48 : .48;
        if (name==="slide") sample("runnerDoor", .25, ear, { limit: duration });
        creak(0,duration,.78,.071,ear);
        play(630,190,duration,.097,0,true,ear,.15);
      } else if (name==="reply" || name==="glass") {
        if (name==="reply" && sample("ironD", .28, ear, {limit:1.5})) return;
        knock(0,.115,ear);
        if (name==="reply") knock(.43,.079,ear);
      } else if (name==="motor") {
        play(74,41,4.83,.16,0,false,ear,.55);
        play(169,92,4.5,.12,.13,true,ear,.37);
        creak(2.4,1,.52,.041,ear);
      } else if (name==="break") {
        if (sample("shards", .27, ear)) return;
        play(1670,3900,.21,.16,0,true,ear);
        for(let i=0;i<5;i++)play(2800+i*331,2200,.117,.024,.5+i*.069,false,ear);
      } else if (name==="turn") creak(0,.26,1.64,.086,ear);
      else if (name==="relay") play(1850,290,.14,.11,0,true,ear);
      else if (name==="slam" || name==="stop" || name==="catch") {
        const loud = name==="slam";
        knock(0,loud ? .29 : .116,ear);
        play(329,80,loud ? .73 : .36,loud ? .21 : .092,0,true,ear);
        if(loud)knock(.09,.16,ear);
      }
    },
    shutterMotor(on, position) {
      if (!ac) return;
      cut("shutter");
      const now = ac.currentTime;
      this.shutterGap(position);
      if (muted) return;
      if (!on) {
        knock(0, .089);
        play(960, 220, .115, .067, .02, true);
        return;
      }
      // One continuous drive with a filtered metal rasp. The brake cuts
      // both layers together, leaving footsteps and other cues intact.
      const motor = ac.createOscillator(), scrape = loop(noise);
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 780;
      filter.Q.value = 1.7;
      motor.frequency.setValueAtTime(72, now);
      motor.frequency.exponentialRampToValueAtTime(113, now + .11);
      const gain = level(.0001);
      gain.gain.linearRampToValueAtTime(.083, now + .065);
      motor.connect(gain);
      scrape.connect(filter).connect(gain);
      gain.connect(master);
      for (const src of [motor, scrape]) {
        src.start(now);
        track(src, gain.gain, now + 4, "shutter");
      }
    },
    shutterGap(position) {
      if (ac) passage.gain.setTargetAtTime(.065 + position * 2.94, ac.currentTime, .06);
    },
    roll(seconds, up, level) {
      if (!ac) return;
      passage.gain.setTargetAtTime([.065,.32,.58,.8,1][level],ac.currentTime,.07);
      if (muted) return;
      const pieces = seconds>.6 ? 8 : 3;
      for(let i=0;i<pieces;i++) {
        const d=seconds*i/pieces;
        play(up?790:610,170,.105,.12,d,true);
        knock(d,.066);
      }
      play(up?83:112,up?149:63,seconds,.11);
      creak(.01,seconds*.92,up?1.26:.82,.087);
      knock(seconds,.16);
    },
    shop(name, side=1) {
      if(!ac||muted)return;
      const ear=ac.createStereoPanner();
      ear.pan.value=side*.26;
      ear.connect(master);
      // Short, non-musical CCTV cues. Every motor stops before the next knock.
      if(name==="relay" || name==="interference") {
        play(4900,850,.18,.124,0,true,ear);
        knock(.03,.104);
        if(name==="interference") play(96,32,.38,.164);
      } else if(name==="printer" || name==="paper") {
        const n=name==="printer"?11:4;
        for (let i=0;i<n;i++) {
          play(2160,890,.072,.071,i*.085,true,ear);
          play(382,278,.061,.027,i*.085,false,ear);
        }
      } else if(name==="tear") {
        play(1730,4200,.19,.125,0,true,ear);
        knock(.17,.075,ear);
      } else if(name==="compressor") {
        play(88,48,1.75,.105,0,false,ear,.32);
        play(620,380,1.52,.073,0,true,ear,.26);
      } else if(name==="glass" || name==="frost") {
        if (name==="glass" && sample("bottle",.23,ear)) return;
        for (const delay of [0,.105,.29]) {
          play(2680,2340,.175,.025,delay,false,ear);
          play(4550,1130,.107,.097,delay,true,ear);
        }
      } else if(name==="spring" || name==="strings") {
        creak(0,name==="spring"?.68:.41,1.31,.12,ear);
        knock(.13,.06,ear);
      } else if(name==="wheels") {
        creak(.02,1.19,.8,.12,ear);
        for (let i=0;i<6;i++) knock(i*.18,.059,ear);
      } else if(name==="rattle" || name==="reach") {
        if (name==="rattle" && sample("can",.25,ear)) return;
        play(930,189,.53,.135,0,true,ear);
        knock(.19,.108,ear);
        knock(.33,.081,ear);
      } else if(name==="knock") {
        if (!sample(pick(["ironB","ironC","ironE"]), .22, ear, {limit:.87})) {
          knock(0,.18,ear); knock(.23,.125,ear);
        }
        sample("stepC",.26,ear);
      } else if(name==="cart") {
        for(let i=0;i<7;i++)knock(i*.16,.072,ear);
        creak(.08,1.16,1.1,.094,ear);
      } else if(name==="plead") this.plea(side);
      else if(name==="away") {
        for(let i=0;i<3;i++)knock(i*.22,.14-.04*i,ear);
      } else if(name==="in")this.step(.5,side);
      else if(name==="palm") {
        play(160,55,.12,.082,0,false,ear);
        play(780,210,.095,.074,0,true,ear);
      } else if(name==="skid") {
        // Fabric skidding across tile, from the edge of the doorway inward.
        ear.pan.setValueAtTime(side * .78, ac.currentTime);
        ear.pan.linearRampToValueAtTime(0, ac.currentTime + .47);
        play(2450, 370, .58, .16, 0, true, ear, .12);
        play(430, 95, .47, .14, .03, true, ear, .1);
      } else if(name==="drag") {
        play(820,170,.34,.068,0,true,ear,.07);
        play(136,60,.14,.063,.32,false,ear);
      } else if(name==="drip") {
        if (!sample("drip", .21, ear)) play(1280,550,.14,.038,0,false,ear);
      }
      else if(name==="grab") {this.jamClick(true);creak(0,.65,.71,.14);}
      else if(name==="beat")play(72,40,.29,.18);
      else if(name==="announce") {
        sample("terminal",.18,master,{limit:.67});
        play(650,2720,2.4,.14,0,true);
      } else if(name==="closingTime" || name==="goHome") sample(name,.37);
      else if(name==="crowd") {
        for(let i=0;i<15;i++)knock(i*.091,.09+.007*i);
        this.powerCut();
      } else if(name==="dawn")sample("shrine",.24);
    },
    omen(name, moment, lane) {
      if (!ac || muted) return;
      const source=inHall(lane*0.72,0.44);
      if (moment==="launch") {
        this.rush();
        return;
      }
      const cue=moment==="cue";
      if(name==="mask") {
        // A short monitor pulse, then a ragged inhalation.
        if(cue) play(380,1630,.5,.13,0,true,source,.18);
        else play(978,971,.16,.047,0,false,source);
      } else if(name==="walker") {
        knock(0,.13,source); knock(.09,.08,source);
        creak(.02,.31,cue?1.42:.66,.091,source);
      } else if(name==="register") {
        if(cue) {knock(0,.22,source);play(1800,380,.16,.12,0,true,source);}
        else play(3000,1300,.31,.09,0,true,source,.12);
      } else if(name==="bow") {
        if(cue) this.snap();
        else for(const hz of [638,955])play(hz,hz,.68,.048,0,false,source);
      } else if(name==="visor") {
        if(cue) for(const t of [0,.08,.14])play(3600,780,.12,.092,t,true,source);
        else { knock(0,.135,source);creak(.04,.28,1.17,.085,source); }
      } else {
        if(cue)play(137,31,.56,.17,0,false,source);
        else creak(0,.39,.48,.096,source);
      }
    },
    roomDoor(entry) {
      const {side,wood,shutter,hinged}=entry;
      if (!ac || muted) return;
      const source = inHall(side * 0.82, 0.52);
      const span = (entry.emerge-entry.start)/npcRate;
      const latch = 0.1 * span;
      knock(latch, 0.11, source);
      if (entry.reach) {
        // Nails brush the lip and stop as the fingers let go.
        play(1750, 640, 0.12 * span, 0.072, 0.26 * span, true, source);
        play(1380, 380, 0.09 * span, 0.054, 0.48 * span, true, source);
      }
      if (shutter) {
        for(let n=1;n<=6;n++)knock(span*n/6,.058,source);
        play(390,1110,span-latch,.17,latch,true,source);
      } else if (!hinged) {
        if (!sample("runnerDoor", .3, source, {delay:latch, limit:span-latch, group:"hall"}))
          play(940,370,span-latch,.16,latch,true,source);
        knock(span,.11,source);
      } else if (wood) {
        if (!sample("wood", 0.38, source))
          creak(latch, 0.48 * span, 1.64, 0.18, source);
        creak(0.55 * span, 0.45 * span, 1.27, 0.17, source);
        knock(span, 0.12, source);
      } else {
        play(290, 1240, span-latch, 0.23, latch, true, source, 0.23);
        creak(latch, 0.78 * span, 0.76, 0.115, source);
        knock(span, 0.165, source);
      }
    },
    overhead(distance, lane) {
      if (!ac || muted) return;
      const { gain, cutoff, pan, echo } = stepMix(distance, lane, false);
      const source = inHall(pan, echo);
      // Fingers on the ceiling panels, followed by a short dragging scrape.
      play(396, 91, 0.16, gain * 0.85, 0, false, source, 0.003);
      play(cutoff * 1.6, 520, 0.21, gain * 1.6, 0.003, true, source);
      play(1550, 510, 0.28, gain * 0.92, 0.055, true, source, 0.048);
      play(312, 215, 0.21, gain * 0.4, 0.036, false, source);
    },
    plastic(side,hard=false) {
      if (!ac || muted) return;
      const out=inHall(.54*side,.36);
      play(781,362,.074,hard?.21:.10,0,false,out);
      play(2330,517,.18,hard?.24:.09,.012,true,out);
      if (hard) {
        knock(.041,.18,out);
        play(511,187,.12,.13,.14,false,out);
      }
    },
    duct(event,side,saved,danger=0) {
      if(!ac)return;
      // Let the sound of the ward through the opening. This bus may
      // still be muffled by the previous chapter's closed doors.
      if(event==="open" || event==="seal")
        passage.gain.setTargetAtTime(event==="open"?.83:.055,ac.currentTime,.095);
      if(muted)return;
      if(event==="pulse"){
        this.distress({beat:.075+.125*danger});
        return;
      }
      // Sounds on this side of the sheet metal bypass the ward filter.
      if(event==="scuttle" || event==="ear"){
        const near=ac.createStereoPanner();
        const breath=event==="ear";
        near.pan.value=side*(breath?.95:.78);
        near.pan.linearRampToValueAtTime(side*(breath?.32:-.13),ac.currentTime+(breath?.82:.22));
        near.connect(master);
        if(breath){
          play(1320,290,.85,.19,0,true,near,.17);
          play(244,118,.73,.056,.04,false,near,.21);
        } else {
          knock(0,.08+.12*danger,near);
          play(1200,217,.19,.11+.12*danger,.016,true,near,.04);
          knock(.092,.075,near);
        }
        return;
      }
      if(event==="split"){
        creak(0,.55,.62,.16);
        for(let i=0;i<4;i++)play(850-i*90,123,.08,.16,.052*i,true);
        knock(.13,.17);
        return;
      }
      if(event==="chorus"){
        sample("shriek",.14,master,{rate:.67,limit:.86});
        sample("shout",.125,master,{rate:.83,limit:.94,delay:.12});
        play(162,51,.87,.2);
        return;
      }
      if(event==="falling"){
        knock(.06,.27);
        play(118,32,.55,.26,.035);
        play(780,120,.38,.108,.08,true);
        return;
      }
      const out=inHall(side*.39,.51);
      if(event==="ready"){
        knock(0,.074);
        play(880,530,.16,.078,.012,false,master);
      } else if(event==="rattle"){
        // A palm on the grille and a close exhale, human or otherwise.
        knock(0,.19,master);
        knock(.073,.09,out);
        play(124,49,.26,.14,0,false,master);
        play(1220,330,.48,.13,.035,true,master,.055);
      } else if(event==="rustle"){
        play(740,310,.28,.085,0,true,out,.04);
      } else if(event==="rake"){
        sample("ironC",.18,master,{rate:1.18,limit:.48});
        play(2480,450,.34,.15,0,true,master,.024);
        knock(.03,.25);
      } else if(event==="yank"){
        knock(0,.21);
        this.gasp(side);
        play(192,43,.38,.24);
      } else if(event==="slide" || event==="open"){
        creak(0,.49,1.13,.13);
        play(1420,366,.46,.16,0,true);
        knock(.04,.105);
      } else if(event==="seal" || event==="hit"){
        knock(0,event==="seal"?.21:.37);
        play(143,42,.46,.18);
        if(event==="hit")creak(.02,.46,.6,.2);
      } else if(event==="crawl" || event==="tug" || event==="saved"){
        const crawl=event==="crawl";
        play(crawl?460:945,150,crawl?.68:.31,.19,0,true,master,.053);
        knock(.05,.058);
        if(crawl){
          creak(.13,.5,.43,.095);
          if (saved) {
            const breath=inHall(-side*.76,.24);
            play(730,396,.58,.05+Math.min(saved,12)*.005,.09,true,breath,.13);
            if(saved>4) play(430,926,.4,.068,.21,true,breath,.07);
          }
        }
        if(event==="saved")play(540,910,.36,.09,.05,true,master,.11);
      } else if(event==="brace" || event==="claws" || event==="scrape"){
        const rail=inHall(side*.56,.16);
        if(event==="scrape"){
          play(1200,180,.58,.12,0,true,rail,.08);
          knock(.19,.075,rail);
        } else {
          const claws=event==="claws";
          knock(0,claws?.24:.13,rail);
          knock(.075,claws?.17:.07,master);
          creak(.04,.35,claws?1.46:.76,claws?.18:.085,rail);
        }
      } else if(event==="short"){
        play(4360,180,.16,.13,0,true,out);
        knock(.12,.12,out);
      } else {
        if(event==="grab") {
          sample("shout",.22,out,{rate:1.08,limit:.87});
          knock(0,.23);
        }
        if(event==="rush")sample("shriek",.165,out,{rate:.89,limit:.88});
        const attack=event==="caught", rush=event==="rush";
        const gain=attack?.29:.14;
        const source=attack?master:out;
        play(attack?238:112,37,.74,gain,0,false,source);
        play(rush?255:2800,rush?2050:175,attack?1.21:.58,gain*1.34,0,true,source,.056);
        if(event==="grab"||attack)creak(.02,.66,.57,.19,source);
        if(event==="drop")knock(.25,.26,source);
        if(rush||attack)for(const f of [347,358])play(f,attack?87:650,.68,gain*.36,.02,false,source,.11);
      }
    },
    inn(cue,side,role,scare){
      if(!ac || muted)return;
      if(["scratch","paper","knock","crowd","gasp"].includes(cue))return this.shrine(cue,.65,side,inInn);
      const out=inInn(.52*side,.32);
      switch(cue){
        case "pursue":{
          // A sharp latch and two low pulses identify a real pursuit.
          sample("keyPair",.26,out,{limit:.34});
          for(const d of [0,.24]){
            play(137,43,.26,.24,d,false,master,.006);
            play(1560,109,.17,.11,d,true,out);
          }
          sample("rise",.17,out,{rate:1.36,limit:1.1});
          break;
        }
        case "keys":
          for(const [i,d] of [0,.055,.15,.26].entries()){
            knock(d,.044,out);
            const hz=[3682,2594,4022,2807][i];
            play(hz,hz*.96,.18,.043,d,false,out,.002);
            play(4830,2077,.061,.058,d,true,out);
          }
          break;
        case "drag":
          creak(0,.52,.64,.12,out);
          for(const d of [0,.26,.44])play(1012,146,.23,.17,d,true,out);
          break;
        case "drops":
          sample("drip",.3,out,{rate:.91,limit:1.5});
          play(368,119,1.1,.09,0,true,out,.19);
          break;
        case "laugh":sample("laugh",.28,out,{rate:.69,limit:1.12});break;
        case "bell":
          knock(0,.087,out);
          for(const f of [1192,1206,2209])play(f,f*.998,.82,.053,0,false,out,.002);
          break;
        case "dark":
          play(91,34,.41,.25);knock(0,.17,out);break;
        case "run":
          for(const [i,d] of [0,.17,.32,.44,.54,.63].entries()){
            const step=inInn(side*(.6-.16*i),.23);
            knock(d,.086+i*.018,step);
            play(129,59,.12,.069+i*.016,d,false,step,.004);
          }
          break;
        case "slam":case "impact":case "lunge":
          play(134,39,.35,.19);play(858,142,.29,.18,0,true,out);
          if(cue!=="lunge")sample("impact",.23,out,{limit:.48,rate:cue==="slam"?.78:1.18});
          break;
        case "scream":sample("shriek",.24,out,{rate:.85,limit:.65});break;
        case "caught":{
          const delay=Inn.hit(role,scare);
          sample("impact",.26,master,{rate:.9,limit:.29});
          play(120,38,.55,.28);
          sample(["shriek","shout","cry","scream"][role],.39,master,
            {delay,limit:1.37-delay,rate:[.89,.74,.86,.68][role]});
          play([1820,440,3071,710][role],88,.62,.21,delay,true,master,.004);
          break;
        }
      }
    },
    rope(cue,role) {
      if(!ac || muted)return;
      if(cue==="motor"){
        play(83,47,1.88,.14);play(514,175,1.8,.105,0,true);
        for(let i=0;i<5;i++)knock(i*.31,.054);
      }else if(cue==="wind"){
        const gust=role??.5;
        const air=inHall(-.64+.98*gust,.56);
        play(425+gust*230,187,4.85,.115+.123*gust,0,true,air,.78);
        if(gust>.74)play(830,657,2.6,.022,.15,false,air,.68);
      }else if(cue==="cable"){
        const span=inHall(-.61,.64);
        creak(0,.78,.53,.075,span);
        play(366,233,1.1,.032,.16,false,span,.13);
        knock(.17,.082,span);
      }else if(cue==="brake")creak(0,.64,.69,.17);
      else if(cue==="knock" || cue==="pound"){
        for(const d of [0,.166,.51])knock(d,cue==="pound"?.22:.108);
      }else if(cue==="bell" || cue==="beat"){
        const hz=cue==="bell"?824:1176;
        play(hz,hz*.998,cue==="bell"?.67:.09,.093);
        knock(0,.08);
      }else if(cue==="crack"){
        play(5100,730,.19,.13,0,true);
        for(const d of [.018,.06,.12])play(3400,2120,.12,.036,d,true);
      }else if(cue==="step" || cue==="drag"){
        const boots=typeof role==="object";
        const out=inHall(boots?role.lane*.85:random(-.28,.28),boots?.19:.56);
        const drag=cue==="drag";
        play(drag?928:375,65,drag?.39:.2,boots?.148:.19,0,true,out);
        play(138,44,.163,boots?.086:.12,0,false,out);
        play(2180,641,drag?.32:.13,.054,.024,true,out);
      }
      else if(cue==="key")knock(0,.093);
      else if(cue==="open" || cue==="close"){
        play(1460,320,cue==="open"?.68:.43,.138,0,true);
        creak(0,.39,.75,.11);
      }else if(cue==="rush"){
        play(320,1720,.45,.22,0,true);play(105,43,.57,.17);
      }else if(cue==="slam"){
        sample("ironC",.22,master,{limit:.57});knock(0,.27);play(119,33,.49,.24);
      }else if(cue==="caught"){
        sample("impact",.32,master,{limit:.39});
        sample(role?"shout":"shriek",.33,master,{rate:role?.76:.95,limit:1.38});
        play(220,36,1.3,.32);play(2580,217,.78,.27,.16,true);
      }
    },
    lodging(cue,u,side){return this.shrine(cue,u,side,inInn);},
    shrine(cue,u,side,space=inHall) {
      if(!ac || muted)return;
      if(cue==="breach"){
        const cut=Shrine.unmask(u,side);
        sample("impact",.31,master,{rate:[.79,1.1,.68,1.28][u],limit:.36});
        play(176,34,.55,.37,0,false,master,.003);
        const voice=["shout","shriek","cry","scream"][u];
        sample(voice,.41,master,{rate:[.71,1.09,.64,1.18][u],delay:cut,limit:1.34-cut});
        play([505,1700,380,2750][u],91,.75,.29,cut,true,master,.003);
        play(128,34,.55,.3,cut);
        if(u===0)creak(cut,.36,.72,.16);
        if(u===3)for(let i=0;i<4;i++)play(3800-i*510,380,.19,.17,cut+i*.035,true);
      }else if(cue==="track"){
        creak(0,.24,u?1.04:.8,.073,master);
        play(u?364:712,u?872:167,.25,.092,0,true,master,.027);
      }else if(cue==="rap"){
        const out=space(side*.57,.18);
        knock(0,.20*u,out);
        play(325,136,.115,.079*u,.007,false,out,.002);
        play(2400,436,.088,.068*u,.029,true,out,.003);
      }else if(cue==="help"){
        this.plea(side,"shojiVoice");
      }else if(cue==="fall"){
        const stone=space(side*.31,.24);
        sample("impact",.18,stone,{rate:.69,limit:.27});
        play(790,108,.26,.077,.035,true,stone,.014);
      }else if(cue==="smother"){
        cut("shojiVoice",.025);
        const near=space(side*.28,.14);
        sample("cry",.15,near,{rate:.77,limit:.32});
        sample("impact",.16,near,{delay:.11,limit:.24,rate:.8});
        creak(.14,.49,.71,.12,near);
      }else if(cue==="atSlit"){
        cut("shojiVoice",.025);
        const near=space(side*.19,.08);
        sample("impact",.21,near,{limit:.23,rate:1.14});
        play(159,32,.46,.29,0,false,master,.002);
        play(2600,310,.54,.18,.04,true,near,.055);
        sample(["","shriek","cry","shout"][u],.17,near,{rate:.73,limit:.52,delay:.13});
      }else if(cue==="scratch"){
        const out=space(side*.56,.16);
        knock(0,.21,out);
        creak(.05,.57,.58,.115,out);
        for(const d of [0,.064,.136])play(2340,186,.42,.083,d,true,out,.036);
      }else if(cue==="knock" || cue==="plead"){
        const out=space(side*.54,.19);
        knock(0,.16,out);knock(.105,.11,out);
        if(cue==="plead"){
          knock(.35,.19,out);
          sample("shout",.14,out,{rate:1.13,delay:.14,limit:.7});
        }
      }else if(cue==="paper"){
        const out=space(side*.58,.15);
        for(const d of [0,.18,.31,.44])play(5800,690,.155,.13,d,true,out,.004);
        knock(.43,.185,out);
      }else if(cue==="peek"){
        play(187,39,.44,.23);
        sample("shriek",.19,master,{rate:.71,limit:.56,delay:.19});
      }else if(cue==="creep"){
        creak(0,.63,.59,.15,master);
        play(112,209,.59,.11,0,false,master,.1);
      }else if(cue==="snatch" || cue==="retreat"){
        const out=space(side*.64,.31);
        if(cue==="snatch"){
          sample("cry",.18,out,{rate:1.19,limit:.56});
          play(1340,118,.47,.15,0,true,out,.024);
        }else for(const d of [0,.19,.38])knock(d,.091-.15*d,out);
      }else if(cue==="rush"){
        const out=space(side*.48,.29);
        play([260,1570,311,2700][u],85,.53,.12,0,true,out,.043);
        if(u===0)creak(0,.35,.83,.084,out);
        if(u===1)for(const delay of [0,.12,.26])knock(delay,.11,out);
      }else if(cue==="gasp"){
        this.gasp(side,space);
      }else if(cue==="rewind"){
        const out=space(.4,.24);
        creak(0,1.25,.6,.085,out);
        for(let i=0;i<13;i++){
          const d=.045*i+.004*i*i;
          play(1800-i*86,311,.081,.073,d,true,out,.002);
          play(530-i*24,92,.087,.05,d,false,out,.002);
        }
      }else if(cue==="crowd"){
        // Overlapping sandals and heavier geta, crossing the listener in the dark.
        for(const dir of [-1,1]){
          const out=space(dir*random(.16,.94),.36);
          const d=random(0,.067);
          play(random(104,189),52,.2,.048+.065*u,d,false,out,.006);
          play(random(700,2200),244,.21,.04+.045*u,d,true,out,.006);
          play(420,175,.09,.038,d+.042,true,out,.003);
        }
      }else if(cue==="gong"){
        const out=space(0,.58);
        for(const hz of [83,85,212,362])play(hz,hz*.986,3.25,.085,0,false,out,.013);
        knock(0,.14,out);
      }else if(cue==="latch"){
        play(780,186,.13,.11,0,true,master,.003);
        play(286,70,.11,.078);
      }else if(cue==="brake"){
        creak(0,.24,.82,.116);knock(.03,.105);
      }else if(cue==="strike"){
        play(1112,1086,.54,.062);
        play(91,44,.56,.21);
        knock(0,.17);
      }else if(cue==="step"){
        const volume=.025+.125*u*u;
        const out=space(side*.16,.18);
        play(133,67,.16,volume,0,false,out,.007);
        play(1230,311,.23,volume*.58,.012,true,out,.009);
      }else if(cue==="bell"){
        const out=space(.08,.5);
        for(const [f,g] of [[149,.093],[151,.054],[367,.037],[628,.022],[952,.014]])
          play(f,f*.997,5.6,g,0,false,out,.009);
        knock(0,.064,out);
      }else if(cue==="rain"){
        for(const delay of [0,1.9,3.8,5.7])
          play(2900,1650,3.9,.029,delay,true,master,.95);
      }else if(cue==="slide"){
        creak(0,.38,.92,.064,master);
        play(880,176,.46,.17,0,true,master,.11);
        knock(.37,.092);
      }else if(cue==="hit"){
        knock(0,.26);knock(.13,.13);creak(.1,.7,.69,.14,master);
      }else if(cue==="tear"){
        play(1800,258,.36,.135,0,true);
        play(168,51,.49,.13);
      }else if(cue==="wind"){
        play(350,69,1.69,.22,0,true,master,.28);
      }
    },
    building(chapter) {
      cut();
      voice = chapter===18 ? {...liftSounds[1],buzz:392,flutter:3.7,bell:846,drive:57} : chapter===16 ? {type:"shrine",buzz:209,flutter:.77,hum:.09} : chapter===15 ? {type:"rope",buzz:312,flutter:2.8,hum:.41} : chapter===14 ? {type:"shrine",buzz:165,flutter:.45,hum:.06} : chapter===13 ? {type:"train",buzz:528,flutter:3.8,hum:1.05} : chapter === 12 ? {type:"duct",buzz:779,flutter:3.5,hum:.81} : chapter === 11 ? {type:"chain",buzz:1117,flutter:4.46,hum:.89,drive:61,joint:.52,bell:733} : chapter === 10 ? {type:"cage",buzz:639,flutter:7.8,hum:.93,drive:39,joint:.77,bell:315} : chapter === 9 ? {type:"cage", buzz:832, flutter:5.7, hum:.82, drive:47, joint:.66, bell:392} : chapter === 8 ? {type:"shop",buzz:1460,flutter:2.5,hum:.96} : (chapter === 7 || chapter === 17) ? {type:"train",buzz:664,flutter:4.7,hum:1.13} : chapter === 6 ? {type:"bus",buzz:747,flutter:5.3,hum:1.24,drive:58,bell:883} : liftSounds[chapter];
      if (!ac) return;
      // Retune the shared lamp even if the player switches chapters on mute.
      const now = ac.currentTime;
      tube.frequency.setTargetAtTime(voice.buzz, now, 0.06);
      flutter.frequency.setTargetAtTime(voice.flutter, now, 0.1);
      humGain.gain.setTargetAtTime(voice.hum, now, 0.12);
      if (muted) return;
      const target = inHall(-0.31, 0.63);
      if (chapter === 6) {
        play(68,41,2.1,0.149);
        play(137,93,1.84,0.08);
      } else if (chapter === 0) creak(0.18, 1.28, 0.47, 0.21);
      else if (chapter === 1)
        play(1800, 140, 2.1, 0.2, 0.38, true, target, 0.48);
      else if (chapter === 2)
        play(540, 2450, 1.55, 0.18, 0.72, true, target, 0.09);
      else if (chapter === 3)
        for (const delay of [0.79, 1.79])
          play(950, 948, 0.19, 0.092, delay, false, target);
      else if (chapter === 5) {
        // Shift siren winding down in the yard.
        for (const hz of [282, 289, 564])
          play(hz, hz * 0.56, 3.6, 0.048, 0.19, false, target, 0.6);
        knock(0.38, 0.14, target);
      } else if (chapter === 4 && !sample("school", 0.25, target))
        for (const hz of [732, 744, 1517])
          play(hz, hz * 0.996, 2.7, 0.067, 0.5, false, target);
    },
    // Breath, an unsteady voice and the four syllables of "tasukete".
    // Both real and false pleas pass through the same hallway acoustics.
    plea(lane,group) {
      if (!ac || muted) return;
      const out = inHall(lane * 0.35, 0.74);
      for (const [d, hz, v1, v2, length] of [
        [0, 276, 810, 1280, 0.22],
        [0.21, 259, 363, 1275, 0.13],
        [0.36, 292, 543, 1980, 0.23],
        [0.57, 236, 517, 1860, 0.43],
      ]) {
        play(d === 0.21 ? 4800 : 2250, 1060, 0.115, 0.13, d, true, out, .012, group);
        for (let h = 1; h < 12; h++) {
          const pitch = h * hz;
          const amp =
            0.047 *
            (Math.exp(-(((pitch - v1) / 206) ** 2)) +
              0.48 * Math.exp(-(((pitch - v2) / 270) ** 2)) +
              0.26 / h);
          play(
            pitch,
            pitch * (d === 0.57 ? 0.76 : 1.036),
            length,
            amp,
            d + 0.047,
            false,
            out,
            0.056, group,
          );
        }
      }
    },
    late(side) {
      if (!ac || muted) return;
      const source = inHall(side * 0.64, 0.85);
      for (let i = 0; i < 5; i++) {
        play(155, 58, 0.23, 0.033 + i * 0.026, i * 0.19, false, source, 0.006);
        play(
          510 + i * 321,
          260,
          0.18,
          0.062 + i * 0.017,
          i * 0.19,
          true,
          source,
        );
      }
    },
    streetStep(i) {
      if (!ac || muted) return;
      const pan = inHall(0.48 * Math.sin(i * 1.27), 0.14);
      // Shoes on rain-soaked paving, then a softer splash.
      play(148, 67, 0.12, 0.085, 0, false, pan, 0.005);
      play(1380, 420, 0.26, 0.076, 0.02, true, pan);
      play(2560, 840, 0.18, 0.045, 0.09, true, pan);
    },
    studio(cue) {
      // A suspended context may be waiting for a browser gesture. Never
      // queue an opening stinger that would fire during the first chapter.
      if (!ac || muted || ac.state !== "running") return;
      if (cue === "bell") {
        if (!sample("chime", 0.22)) {
          play(855, 853, 1.8, 0.079);
          play(1730, 1726, 1.14, 0.028);
        }
      } else if (cue === "splice") {
        play(2730, 180, 0.19, 0.112, 0, true);
        play(130, 48, 0.29, 0.065);
      } else {
        play(102, 99, 2.54, 0.041, 0, false, master, .38);
        play(1240, 1070, 2.5, 0.04, 0, true, master, .47);
      }
    },
    // Re-use the original field recordings. Every source goes through
    // the master bus and track(), so a skip cancels even delayed taps.
    recollection(cue) {
      if (!ac || muted || cue==="silence") return;
      const out=inHall(-.14,.28);
      const fx=(name,volume,delay=0,rate=1,limit=3)=>sample(name,volume,out,{delay,rate,limit});
      const three=()=>[.52,.95,1.42].forEach(delay=>knock(delay,.135,out));
      if(cue==="doubleVoice"){
        sample("child",.21,inHall(.69,.15),{rate:1.04});
        sample("child",.14,inHall(-.82,.42),{delay:.34,rate:.82});return;
      }
      if(cue==="shoulder"){
        sample("ironA",.17,inHall(-.93,.13),{rate:.57,limit:.74});
        play(79,32,.72,.17,.1,false,out);return;
      }
      if(cue==="fracture"){
        sample("shards",.16,inHall(.52,.2),{delay:.22,rate:.64});
        play(158,31,.8,.23,.06,false,out);return;
      }
      if(cue==="echoTap")return knock(0,.15,out);
      if(cue==="ring")return fx("ring",.24);
      if(cue==="knock")return three();
      if(cue==="phone"){fx("ring",.24);fx("busy",.12,1.33);three();return}
      if(["radio","tape","child","pa"].includes(cue)){
        fx("key",.18,.05);
        play(1600,840,3.36,.08,.21,true,out,.2);
        if(cue!=="tape")fx("child",.15,1.06,.93,.55);
        fx("key",.15,2.24,.82);
        return;
      }
      if(cue==="overload"){
        for(const at of [.15,.74,1.33,1.92])play(925,925,.39,.045,at,false,out);
        return;
      }
      if(cue==="fire"){
        play(460,160,4.2,.21,0,true,out,.42);
        fx("rubble",.32,.4);fx("coughB",.18,1.3);
        return;
      }
      if(cue==="pulse")return [.22,.99,1.81].forEach(t=>play(82,36,.36,.14,t));
      if(cue==="steps")return ["stepA","stepC","stepB","stepD"].forEach((s,i)=>fx(s,.17+i*.04,.4+i*.64));
      if(cue==="closing"){fx("slide",.29,3.08,.74);knock(5.52,.1,out);return}
      if(cue==="shut"){fx("slide",.29,.46,.88);knock(1.52,.12);return}
      const clip={bell:"ding",keys:"keyPair",road:"diesel",rail:"motor",drip:"drip",
        glass:"ironB",wood:"wood",paper:"key",wind:"stormB",air:"stormC"}[cue];
      if(clip)fx(clip,cue==="air"?.05:.17,.25,.91);
    },
    evacuation(cue) {
      if(!ac || muted)return;
      const out=inHall(cue==="shove"?-.12:.18,.33);
      if(cue==="cough")sample(pick(["coughA","coughB","coughC"]),.21,out);
      if(cue==="collapse"){
        play(94,37,.24,.13,0,false,out);
        sample("coughD",.24,out,{delay:.11,limit:1.35});
      }
      if(cue==="shove"){
        sample("shout",.18,out,{limit:.67,rate:.91});
        play(115,39,.19,.18,.09,false,out);
      }
      if(cue==="weep"){
        sample("cry",.12,out,{rate:.72,limit:1.28});
        sample("cry",.095,out,{delay:1.6,rate:.63,limit:1.15});
      }
      if(cue==="wail"){
        sample("shriek",.24,out,{rate:.84,limit:1.15});
        play(362,62,.77,.12,0,true,out);
      }
    },
    lastKnocks() {
      if (!ac || muted) return;
      for (const delay of [.38,.78,1.18,2.94,3.34,3.74]) knock(delay,.125);
    },
    typeKey(){
      if(!ac || muted)return;
      play(2060,458,.047,.032,0,true);
      play(273,111,.055,.017,.006);
    },
    prologue(scene,shot){
      if(!ac || muted)return;
      // The dispatch ends in a cut to silence. No cue loops while reading.
      if(shot===3){
        knock(.24,.16);
        play(120,38,.82,.105,.23);
        play(2300,390,.25,.08,.34,true);
        return;
      }
      const out=inHall(shot===1?-.28:.32,.42);
      if(shot===2){
        if([0,12,15].includes(scene)){
          for(const delay of [.42,.85,1.29])knock(delay,.128,out);
        }else if(scene===13){
          for(const delay of [.32,.49,1.12,1.29])play(923,898,.15,.051,delay,false,out);
          play(2590,413,.62,.123,1.66,true,out);
        }else if([1,4,8,11].includes(scene)){
          for(const delay of [.55,1.12,1.73])play(505,92,.31,.15,delay,true,out);
        }else creak(.43,1.42,.62,.097,out);
        play(94,37,3.65,.066,.52,false,out,.68);
        return;
      }
      if([6,7,13,17].includes(scene)){
        play(75,48,4.9,.113,0,false,out,.34);
        play(1950,562,2.4,.129,.19,true,out,.31);
        for(const delay of [1.2,1.31,2.21,2.32])knock(delay,.059,out);
      }else if([2,4,8].includes(scene)){
        play(2310,1450,3.3,.14,0,true,out,.22);
        knock(.41,.074,out);
        play(360,313,.83,.024,.62,false,out);
      }else if([5,9,10,15].includes(scene)){
        play(533,176,4.8,.18,0,true,out,.62);
        creak(.6,1.4,.58,.103,out);
        knock(2.12,.123,out);
      }else if(scene===14){
        play(462,453,3.68,.07,.1,false,out);
        play(922,903,2,.025,.1,false,out);
      }else{
        play(816,321,4,.116,.07,true,out,.41);
        creak(.48,1.16,scene===3?1.32:.79,.082,out);
      }
    },
    memory(count, tile) {
      if (!ac || muted) return;
      // The lift falls quiet, leaving only the intercom and the rain.
      passage.gain.setTargetAtTime(tile === 6 ? .31 : .025, ac.currentTime, .09);
      humGain.gain.setTargetAtTime(0.12, ac.currentTime, 0.21);
      play(2490, 540, 3.6, 0.058, 0.08, true, master, 0.54);
      if (count) {
        play(420, 1550, 0.44, 0.131, 0.19, true);
        knock(0.58, 0.082);
        if (count > 1) knock(0.85, 0.063);
        play(218, 105, 0.94, 0.032, 0.65, false, master, 0.36);
        play(167, 44, 1.21, 0.116, 1.14, false, master, 0.36);
      } else {
        play(520, 187, 4.1, 0.082, 0.17, true, master, 1.09);
        if (tile === 4) creak(0.33, 1.33, 0.52, 0.144);
        else if (tile === 6) {
          play(3240, 4160, 0.22, 0.014, 0.51, false, master, 0.051);
          play(4110, 2560, 0.16, 0.012, 0.78, false, master, 0.027);
        } else play(1820, 1470, 3.71, 0.045, 0.12, true, master, 0.81);
      }
    },
    board(side, chair, running) {
      if (!ac || muted) return;
      // A dry contact on the metal sill followed by a softer footfall
      // (or the second axle) beside the listener, out of the hall echo.
      const near = inHall(side * 0.2, 0.025);
      const inside = inHall(side * 0.8, 0.01);
      const delay = chair ? 0.48 : running ? 0.23 : 0.38;
      play(156, 52, 0.19, 0.14, 0, false, near);
      play(1950, 420, 0.13, 0.115, 0.01, true, near);
      play(116, 49, 0.21, 0.14, delay, false, inside);
      play(
        chair ? 530 : 1240,
        230,
        chair ? 0.48 : 0.23,
        0.09,
        delay,
        true,
        inside,
        0.028,
      );
    },
    wheel(distance, lane) {
      if (!ac || muted) return;
      const { gain, pan, echo } = stepMix(distance, lane, false);
      const source = inHall(pan, echo);
      play(345, 190, 0.48, gain * 0.55, 0, true, source, 0.05);
      play(672, 590, 0.14, gain * 0.12, 0.025, false, source, 0.025);
    },
    draft(hall, floor) {
      if (!ac || muted) return;
      if (hall === 1) {
        const source = inHall(floor % 2 ? 0.61 : -0.61, 0.31);
        source.pan.setValueAtTime(source.pan.value, ac.currentTime);
        source.pan.linearRampToValueAtTime(
          -source.pan.value,
          ac.currentTime + 2.2,
        );
        for (const delay of [0, 0.47, 1.12, 1.54])
          play(2750, 870, 0.42, 0.085, delay, true, source, 0.068);
      } else {
        const source = inHall(0.37, 0.78);
        const tone = random(690, 920);
        play(3100, 550, 0.083, 0.105, 0, true, source, 0.003);
        play(tone, tone * 2.4, 0.13, 0.069, 0.01, false, source, 0.004);
      }
    },
    hoistFault(fault, span, side) {
      if (!ac || muted) return;
      const rail = inHall(.64*side,.18);
      play(56,86,span,.145,0,false,master,.31);
      if (fault==="fall") {
        // Winding drum accelerates until the safety dogs bite.
        play(164,1830,span-.37,.145,.37,true,rail,.78);
        play(69,410,span-.56,.097,.56,false,master,.66);
        for (let i=0;i<10;i++) {
          const beat=span*(1-Math.pow(1-i/10,1.7));
          play(1960,403,.12,.115,beat,true,rail);
        }
      } else if (fault==="counterweight") {
        creak(.05,span*.69,.5,.14,rail);
        knock(span*.74,.24,rail);
        play(520,63,span*.25,.13,span*.74);
      } else {
        play(1370,64,.31,.15,span-.47,true);
        knock(span-.44,.13);
      }
    },
    hoistTooth(i) {
      if (!ac || muted) return;
      play(3300,260,.135,.165,0,true);
      play(181+i*8,83,.13,.086);
      knock(.11,.11);
    },
    toyRoll(side) {
      if (!ac || muted) return;
      const out = inHall(side*.51,.46);
      out.pan.linearRampToValueAtTime(0,ac.currentTime+.44);
      play(580,3100,.44,.19,0,true,out,.19);
      for (const d of [0,.11,.2,.28,.35,.41]) {
        play(2010,340,.075,.06+.16*d,d,true,out);
        play(396,271,.07,.042+.09*d,d,false,out);
      }
    },
    toyLaugh(side) {
      if (!ac || muted) return;
      const out = inHall(side*.56,.64);
      if (sample("child",.37,out) || sample("laugh",.39,out,{rate:1.16})) return;
      // Short breathy doublets if the recording has not decoded yet.
      for (const d of [0,.12,.27,.46,.6]) {
        play(620-d*124,376,.137,.053,d,false,out);
        play(1420,580,.16,.071,d,true,out);
      }
    },
    toyImpact() {
      if (!ac || muted) return;
      knock(0,.27);
      play(195,44,.25,.29);
      for (const d of [0,.066,.145]) {
        play(4210,610,.16,.16,d,true);
        play(1360,1090,.24,.045,d);
      }
    },
    crutchPlant(distance,lane) {
      if (!ac || muted) return;
      const out = inHall(lane*.45,.32);
      const gain = .13/(1+distance);
      play(2600,620,.09,gain,0,true,out);
      play(840,710,.17,gain*.65,.012,false,out);
    },
    throwCrutch() {
      if (!ac || muted) return;
      play(280,2650,.45,.19,0,true,master,.2);
      play(1450,440,.34,.094,.12);
    },
    shiftSignal(a, reveal) {
      if (!ac || muted) return;
      const out = inHall(a.lane * .58, .29);
      if (a.cast === 3) {
        if (a.role === 0) { // cardiac monitor
          for (const delay of reveal ? [0] : [0, .16])
            play(1010, reveal ? 860 : 1010, reveal ? .46 : .09, .058, delay, false, out);
        } else if (a.role === 1) {
          play(740, reveal ? 155 : 1930, .32, .14, 0, true, out);
          creak(.04, .28, 1.8, .086, out);
        } else if (a.role === 2) {
          for (let j = 0; j < (reveal ? 5 : 2); j++) knock(j * .069, .104, out);
        } else {
          play(1720, 54, .21, .16, 0, true, out);
          if (reveal) play(215, 35, .64, .17, .24, false, out);
        }
      } else if (a.role === 0) {
        play(115, 43, .59, .14, 0, false, out);
        play(410, 1930, .46, .16, 0, true, out, .09);
      } else if (a.role === 1) {
        creak(0, .36, 1.4, .12, out);
        for (let j = 0; j < 4; j++) knock(j * .081, .095, out);
      } else if (a.role === 2) {
        for (let j = 0; j < (reveal ? 8 : 3); j++)
          play(3960, 462, .082, .12, j * .067, true, out);
      } else {
        for (const delay of reveal ? [0, .34, .68] : [0]) {
          knock(delay, .15, out);
          play(151, 37, .24, .15, delay, false, out);
        }
      }
      if (reveal) play(173, 39, .46, .16, 0, false, out);
    },
    siteWarning(role,lane) {
      if (!ac || muted) return;
      const out=inHall(lane*.67,.3);
      if (role===0) {
        play(2370,85,.23,.13,0,true,out);
        play(117,35,.55,.17,.25,false,out);
      } else if (role===1) {
        play(940,2800,.38,.1,0,true,out,.12);
        play(1580,220,.52,.12,.26,true,inHall(-lane*.7,.32));
      } else if (role===2) {
        play(385,116,.34,.13,0,false,out);
        creak(.16,.32,1.65,.1,out);
      } else {
        knock(0,.12,out);
        knock(.16,.15,inHall(-lane*.67,.3));
      }
    },
    siteReveal(role, lane) {
      if (!ac || muted) return;
      const out = inHall(lane * .45, .31);
      if (role === 2) {
        // The arc strikes in three short bursts with the welder's sparks.
        for (const d of [0,.08,.18]) play(4800, 930, .12, .11, d, true, out);
      } else if (role === 3) creak(0,.67,1.34,.106);
      else if (role === 0) {
        knock(0, .18, out);
        play(788,520,.44,.06,.01,false,out);
      } else this.unmask(lane);
    },
    // The turntable belongs to the exhibit, including its safe version.
    // On unmute join the current turn instead of restarting the tune.
    exhibit(stage, elapsed = 0) {
      if (!ac || muted) return;
      // A stuck spindle leaves only the hall reverb and the gear click.
      cut("exhibit", .035);
      if (elapsed === null) return;
      sample(stage, .24, inHall(0, .21), {group:"exhibit", elapsed});
    },
    // A single music-box tine. All partials share one attack so there
    // are no extra clicks or echoes to mistake for another required tap.
    tine(pitch,delay,index,pair) {
      if(!ac || muted) return;
      const hz=440*2**(pitch/12);
      const ring=(ratio,duration,gain)=>play(hz*ratio,hz*ratio*.999,duration,
        gain,delay,false,master,.004,"exhibit");
      // The second dancer answers in a warmer register. An octave
      // resonates on the same pin as the lead, never between strikes.
      const answer=pair && index%8>=4;
      const accent=index%4===0 || index===31;
      ring(1,accent?1.38:1.12,accent?.134:.122);
      ring(1.003,.83,answer?.036:.048);
      ring(2.008,.36,answer?.027:.041);
      ring(3.94,.105,answer?.012:.021);
      if(answer || accent)ring(.5,1.24,answer?.056:.032);
      play(3780,1190,.042,.046,delay,true,master,.002,"exhibit");
    },
    stopTines() {
      // Also cancel the next pin if it is inside the scheduling lookahead.
      cut("exhibit",.008);
      if(!ac || muted) return;
      play(1280,190,.077,.082,0,true,master,.002);
      play(227,76,.106,.055);
    },
    dancerCue(cue,side) {
      if(!ac || muted) return;
      if(cue==="turn"){
        creak(0,1.43,.68,.062,inHall(side*.14,.18));
        play(136,88,1.49,.047,0,false,master,.28);
      }else if(cue==="stare"){
        play(2120,594,.061,.094,0,true,master,.002);
        play(840,580,.062,.09,.07,true,master,.002);
      }else if(cue==="release"){
        knock(0,.15);
        play(394,2970,.51,.176,.072,true,master,.32);
        play(61,158,.48,.136,.12,false,master,.29);
      }
    },
    stageReady() {
      if (!ac || muted) return;
      // A small dry relay click at the panel, distinct from a closing door.
      if (!sample("key", .11, master, {limit:.12}))
        play(2120, 630, .055, .078, 0, true, master, .002);
    },
    porcelain(side, glass) {
      if (!ac || muted) return;
      // A knock transmitted into the cab bypasses the closed hall filter.
      const near = ac.createStereoPanner();
      near.pan.value = side * (glass ? .47 : .18);
      near.connect(master);
      if (glass) {
        knock(0, .23, near);
        play(151, 55, .24, .14, 0, false, near, .003);
        play(1127, 1030, .19, .033, .006, false, near, .003);
      }
      play(2460, 560, .078, .14, 0, true, near, .002);
      play(782, 217, .095, .081, .012, false, near, .002);
      play(1814, 404, .063, .095, .084, true, near, .002);
    },
    boxCatch(lane, release) {
      if (!ac || muted) return;
      const target = inHall(-lane * .31, .24);
      play(release ? 1760 : 960, 380, .076, .075, 0, true, target, .002);
      play(release ? 514 : 280, 139, .097, .063, .004, false, target, .003);
    },
    // One short physical cue per contact. Reuse the corridor so the
    // closing doors attenuate the tail and keep cabin controls distinct.
    scenery(item,i,pan) {
      if (!ac || muted) return;
      const out=inHall(pan,.46);
      const k=.66**i;
      if (item==="bell") {
        for(const pitch of [1680,1691,3612])
          play(pitch,pitch*.998,1.32,.023*k,0,false,out,.006,"hall");
      } else if (item==="football" || item==="ball") {
        const note=item==="football" ? 92 : 158;
        play(note*1.86,note,.19,.107*k,0,false,out,.004,"hall");
        play(1750,240,.12,.101*k,0,true,out,.003,"hall");
      } else if (item==="can") {
        play(3140,1320,.13,.09*k,0,true,out,.005,"hall");
        play(910,823,.24,.036*k,0,false,out,.003,"hall");
      } else if (["pram","cart","chair"].includes(item)) {
        creak(0,i===0 ? .62 : .24,item==="chair" ? 1.6 : .86,.078*k,out);
        play(1110,470,.22,.097*k,0,true,out,.012,"hall");
        if(item==="cart") knock(.03,.052*k,out);
      } else if (["leaf","paper","umbrella","dress","moth"].includes(item)) {
        const cloth=item==="dress" || item==="umbrella";
        play(cloth ? 810 : 3310,420,cloth ? 1.02 : .72,item==="moth" ? .024 : .096*k,0,true,out,.19,"hall");
        if (item==="umbrella") knock(.03,.064*k,out);
      } else {
        const pitch=item==="hook" ? 471 : item==="bucket" ? 279 : 861;
        play(pitch,pitch*.96,.48,.033*k,0,false,out,.004,"hall");
        play(3460,590,.16,.096*k,0,true,out,.004,"hall");
        if (!i) creak(0,.51,.71,.052,out);
      }
    },
    wing(name, side) {
      if (!ac || muted) return;
      const source = inHall(side * 0.44, 0.38);
      const recording = roomRecording(name, Math.random());
      if (recording) sample(recording.name, recording.gain, source,
        {group:"hall", delay:random(.46, 1.18)});
      const [hz, end, gain, seconds] = roomTones[name] ?? siteTones[name];
      play(hz, end, seconds, gain, 0.08, true, source, 0.85);
      if (name === "rig" || name === "rebar") {
        const pitch = name === "rig" ? 698 : 940;
        for (const d of [.22,.43,1.6]) {
          play(pitch,pitch*.96,.92,.033,d,false,source,.005);
          play(2340,340,.14,.084,d,true,source);
        }
      } else if (name === "press") {
        for (const delay of [0.72, 2.6, 4.48]) {
          play(146, 41, 0.55, 0.17, delay, false, source, 0.005);
          play(1390, 220, 0.42, 0.14, delay, true, source, 0.009);
          play(630, 603, 1.1, 0.032, delay + 0.04, false, source);
        }
      } else if (name === "steam") {
        play(4150, 940, 1.8, 0.16, 0.63, true, source, 0.13);
      } else if (name === "lathe" || name === "furnace") {
        const motor = name === "lathe" ? 213 : 72;
        for (const pitch of [motor, motor + 2.8])
          play(pitch, pitch * 0.94, 5.6, 0.035, 0.23, false, source, 0.64);
      } else if (name === "rain") {
        for (let i = 0; i < 15; i++)
          play(
            random(2100, 5100),
            710,
            0.09,
            0.026,
            random(0.6, 4.3),
            true,
            source,
            0.003,
          );
      } else if (
        ["vent", "cooler", "laundry", "boiler", "garage"].includes(name)
      ) {
        play(hz * 0.39, end * 0.62, 5.7, 0.032, 0.15, false, source, 0.9);
        if (name === "laundry")
          for (let i = 0; i < 6; i++)
            play(118, 69, 0.32, 0.029, 0.65 + i * 0.38, false, source);
      } else if (
        ["arcade", "neon", "theatre", "xray", "relay"].includes(name)
      ) {
        const tone = name === "arcade" ? 310 : name === "xray" ? 177 : 121;
        for (const detune of [0, 2.6])
          play(
            tone + detune,
            tone + detune - 2,
            4.6,
            0.018,
            0.23,
            false,
            source,
            0.63,
          );
      } else if (name === "timber" || name === "shutter" || name === "wheel") {
        creak(0.82, 0.81, name === "timber" ? 0.58 : 1.53, 0.052, source);
      } else if (name === "locker" || name === "glass" || name === "kitchen") {
        play(1050, 1020, 0.79, 0.014, 0.81, false, source);
        play(1920, 820, 0.12, 0.054, 0.77, true, source);
      }
    },
    anomaly(kind, side) {
      if (!ac || muted) return;
      const target = inHall(side * 0.77, 0.73);
      if (kind === "knock") {
        if (sample(pick(["ironA","ironD","pounding"]), .27, target, {group:"hall"})) return;
        knock(0, 0.17, target);
        knock(0.18, 0.12, target);
        knock(0.73, 0.091, inHall(-side * 0.8, 0.85));
      } else if (kind === "shadow") {
        if (voice.type === "wood" || voice.type === "brass") {
          if (!sample("giggle", .24, target, {group:"hall", rate:.94}))
            sample("laugh", 0.28, target, { rate: 0.91 });
        }
        target.pan.setValueAtTime(-side * 0.83, ac.currentTime);
        target.pan.linearRampToValueAtTime(side * 0.83, ac.currentTime + 1.37);
        play(520, 2350, 1.42, 0.18, 0.04, true, target, 0.53);
        play(2200, 760, 0.92, 0.085, 0.38, true, target, 0.24);
        play(280, 152, 0.88, 0.035, 0.28, false, target, 0.23);
      } else {
        play(97, 183, 1.84, 0.077, 0, false, target, 0.62);
        play(3200, 450, 1.26, 0.12, 0.16, true, target, 0.34);
        creak(0.18, 0.92, 0.72, 0.11, target);
      }
    },
    powerCut(restore = 1.74) {
      if (!ac) return;
      const now = ac.currentTime;
      // The fluorescent ballast cuts out completely. Leave the mechanical
      // switch connected so closing early still gives audible feedback.
      for (const [delay, volume, tau] of [
        [0, 0.08, 0.026],
        [0.17, 0.65, 0.044],
        [0.32, 0, 0.041],
        [restore, 1, 0.16],
      ])
        ballast.gain.setTargetAtTime(volume, now + delay, tau);
      play(2420, 390, 0.23, 0.16, 0, true);
      play(1660, 590, 0.18, 0.104, 0.19, true);
      knock(0.4, 0.216);
      play(126, 35, 0.78, 0.15, 0.39);
      knock(restore, 0.16);
      play(2490, 700, 0.33, 0.146, restore + .04, true);
      play(96, 152, 0.64, 0.047, restore + .08, false, master, 0.14);
    },
    dimLamp() {
      if (!ac || muted) return;
      const t = ac.currentTime;
      ballast.gain.setTargetAtTime(0.19, t, 0.12);
      ballast.gain.setTargetAtTime(0.54, t + 0.35 / npcRate, 0.068);
      ballast.gain.setTargetAtTime(0.24, t + 0.55 / npcRate, 0.07);
      ballast.gain.setTargetAtTime(1, t + 0.88 / npcRate, 0.21);
      play(170, 71, 0.83, 0.039, 0, false, master, 0.2);
      play(3100, 1320, 0.12, 0.041, 0.42 / npcRate, true);
      play(110, 195, 0.51, 0.026, 0.93 / npcRate, false, master, 0.14);
    },
    stumble(lane, contact, grab) {
      if (!ac || muted) return;
      const target = inHall(lane * 0.42, 0.31);
      // A rubber sole catches, two palms slap the tile, then a low thud.
      play(1850, 450, 0.22, 0.22, 0, true, target, 0.035);
      for (const offset of [0, 0.046])
        play(1440, 220, 0.13, 0.3, contact + offset, true, target, 0.003);
      play(142, 51, 0.34, 0.275, contact + 0.036, false, target, 0.009);
      play(530, 99, 0.34, 0.19, contact + 0.065, true, target, 0.028);
      // Breath catches and the planted shoe scuffs on the way back up.
      play(595, 1530, 0.37, 0.15, (0.535 + (grab?.duration ?? 0)) / npcRate, true, target, 0.1);
      if (grab) {
        const reach = contact + 0.11 / npcRate;
        const kick = reach + (grab.release - grab.start) / npcRate;
        const tiles = inHall(-lane * 0.28, 0.25);
        play(940, 160, 0.16, 0.23, reach, true, tiles, 0.007);
        for (const beat of Recovery.tugs) {
          const tug = reach + beat * (kick - reach);
          play(2100, 410, 0.31, 0.19, tug, true, target, 0.025);
          play(320, 89, 0.25, 0.14, tug + 0.08, true, tiles, 0.05);
        }
        play(1690, 280, 0.16, 0.3, kick, true, tiles, 0.003);
        play(154, 44, 0.29, 0.28, kick, false, tiles, 0.007);
      }
      const rise = (0.87 + (grab?.duration ?? 0)) / npcRate;
      play(1880, 490, 0.24, 0.19, rise, true, target, 0.044);
    },
    arrival(terminal) {
      if (voice.type === "train") sample("station", 0.23, master, { group: "signal" });
      else if (terminal) sample("terminal", 0.24);
    },
    railRide(duration) {
      if (!ac || muted) return;
      sample("carriage", 0.62, master, { group: "ride", limit: duration - 0.1 });
      // Traction harmonics sweep together. Two axles hit each rail joint.
      const peak = duration * 0.54;
      for (const [hz, gain] of [[42,0.1],[87,0.056],[204,0.039],[417,0.019]]) {
        play(hz,hz*2.7,peak+0.1,gain,0,false,master,0.29);
        play(hz*2.7,hz,duration-peak,gain,peak,false,master,0.06);
      }
      play(142,835,duration,0.21,0,true,master,0.43);
      for (let t=0.25;t<duration-0.2;) {
        const speed = Math.sin(Math.PI*t/duration);
        knock(t,0.095);
        knock(t+0.16-0.065*speed,0.078);
        t+=0.61-0.34*speed;
      }
      play(1327,720,0.72,0.04,duration-0.79,false,master,0.17);
      play(4160,215,0.66,0.23,duration-0.7,true);
    },
    forestOmen(omen, side, hall) {
      if (!ac || muted) return;
      const ear = inHall(-0.8*side,0.66);
      if (omen === "train") {
        ear.pan.setValueAtTime(-0.8*side, ac.currentTime);
        ear.pan.linearRampToValueAtTime(0.8*side,ac.currentTime+1.9);
        // Closed door muffles the pass. Keep the outside rumble audible.
        const train = ac.createStereoPanner();
        train.pan.setValueAtTime(-0.8*side,ac.currentTime);
        train.pan.linearRampToValueAtTime(0.8*side,ac.currentTime+1.9);
        train.connect(master);
        sample("passing", 0.53, train);
        play(180,69,1.98,0.3,0,true,ear,0.49);
        play(571,316,1.53,0.085,0.12,false,ear,0.3);
        for (let i=0;i<6;i++) knock(0.19+i*0.23,0.15,ear);
      } else if (omen === "glass") {
        for (const d of [0,0.18,0.89,1.17,1.3]) {
          knock(d,0.15,ear);
          play(1890,310,0.18,0.19,d,true,ear);
        }
      } else if (omen === "march") {
        sample("obon", .11, ear, {group:"hall", limit:2.65});
        for (let i=0;i<5;i++) {
          play(96,51,0.22,0.18,i*0.33);
          play(1430,280,0.24,0.2,i*0.33,true,ear);
        }
      } else this.powerCut();
      if (omen !== "train" && hall === 1) sample("shrine", 0.245);
      else if (omen === "dark") sample("toll", 0.33);
      play(491,1290,2.6,0.15,0.1,true,ear,0.52);
      play(182,58,1.22,0.19,1.62);
    },
    railPulse(green, change) {
      if (!ac || muted) return;
      knock(0,0.125);
      play(green ? 703 : 342,green ? 912 : 126,0.11,0.068);
      play(green ? 2830 : 1370,270,0.165,0.16,0.018,true);
      if (change) {
        knock(0.1,0.23);
        play(153,54,0.39,0.18);
      }
    },
    drawBreath() {
      // A short inward draft dies away before the first relay cue.
      play(340,1790,.72,.097,0,true,master,.31,"distress");
      play(127,45,.72,.11,0,false,master,.28,"distress");
    },
    distress({beat,crash,side,sound}) {
      if (!ac || muted) return;
      if (beat) {
        // Low, asymmetric doublet, well below the contact tones.
        play(102,44,.19,beat,0,false,master,.024,"distress");
        play(80,39,.16,beat*.64,.128,false,master,.021,"distress");
        play(290,93,.18,beat*.51,0,true,master,.018,"distress");
      }
      if (!crash) return;
      const out = ac.createStereoPanner();
      out.pan.value = side*.69;
      out.connect(master);
      sample(sound,.20*crash,out,{group:"distress",limit:1.07});
      play(164,37,.55,.22*crash,0,false,out,.009,"distress");
      play(2090,162,.41,.14*crash,0,true,out,.015,"distress");
    },
    endDistress() { cut("distress",.055); },
    relayTick(chapter, brake = false) {
      if (!ac || muted) return;
      if (brake) {
        knock(0,.13);
        play(260,58,.18,.12);
      } else if (chapter === 3 || chapter === 8) {
        const hz = chapter === 3 ? 990 : 1490;
        play(hz,hz,.085,.075);
        play(119,60,.13,.085);
      } else {
        knock(0,.14);
        play([445,578,789,0,1330,173,685,827,0,327,254,571,356][chapter],185,.13,.11);
      }
    },
    mineBreak(role,side,collapse) {
      if (!ac || muted) return;
      const out=inHall(side*.5,.46);
      if (collapse) sample("rubble", .26, out, {group:"hall"});
      for (let i=0;i<(collapse?10:4);i++) {
        const delay=i*.044;
        play(2400-i*115,158,.105,.083,delay,true,out);
        knock(delay,.088,out);
      }
      play([164,372,97][role],38,.47,.18,.03,false,out);
      play(802,123,.48,.11,.05,true,out);
    },
    relayFault(n, attack) {
      if (!ac || muted) return;
      const {move, side, id} = attack;
      const out = inHall(side*.39,.23);
      play(1870,130,.15,.14,0,true);
      play(170,38,.31,.16);
      if (move === "crawl" || move === "climb" || id === 8) {
        // Palms scraping tile or fingers rattling the shutter/mesh.
        for (const d of [0,.094,.19,.27]) {
          play(id===8 ? 2130 : 950,240,.13,.078,d,true,out);
          knock(d,.068+d*.23,out);
        }
      } else {
        play([620,980,1440,790,1290,460,330,1970,0,286,213,424][id],86,.24,.096,.012,true,out);
        knock(move==="vault" ? .316 : move==="drop" ? .265 : .14,.17,out);
      }
      if (n <= 2) play(730,2410,.21,.071,.04,true);
    },
    signalThreat(id, side) {
      if (!ac || muted) return;
      const out = inHall(side * .62, .34);
      if (id === 0) {
        // Crossing bell, with a shorter, choked second strike.
        for (const d of [0, .25]) {
          knock(d, .12, out);
          play(1070, 1040, d ? .19 : .45, .067, d, false, out);
          play(2163, 2141, .29, .035, d, false, out);
        }
      } else if (id === 1) {
        creak(0, .37, 1.48, .1, out);
        play(1520, 130, .53, .13, .07, true, out);
      } else if (id === 2) {
        for (const d of [0, .05, .14, .21, .37])
          play(3350, 210, .085, .17, d, true, out);
      } else {
        for (const d of [0, .21, .42]) {
          const pan = d === .21 ? inHall(-side * .77, .38) : out;
          knock(d, .14, pan);
          play(740, 112, .21, .16, d, true, pan);
        }
      }
    },
    railWarning(kind, side) {
      if (!ac || muted) return;
      const ear = inHall(side * .74, .32);
      if (kind === "flank") {
        knock(0, .16, ear);
        knock(.17, .24, ear);
        play(2040, 470, .42, .14, .2, true, ear, .1);
      } else if (kind === "blackout") {
        play(1380, 59, .24, .21, 0, true);
        play(91, 32, .54, .18);
        knock(.57, .19);
      } else {
        // A second set of soles drifts out of step with the runner.
        for (const d of [0,.23,.39]) play(645, 147, .2, .17, d, true, ear);
      }
    },
    railPanic(p, side) {
      if (!ac || muted) return;
      const ear = inHall(side*(1-p)*0.67,0.38);
      // Two pulse sounds under the approaching scrape of wet soles.
      play(76,35,0.18,0.14+p*0.11);
      play(65,42,0.14,0.11,0.12);
      play(680+1230*p,152,0.24,0.11+p*0.2,0,true,ear);
    },
    railSign(event) {
      if (!ac || muted) return;
      if (event === "brake") {
        cut("ride");
        play(1662,864,1.45,0.065,0.34,false,master,0.37);
        play(2610,630,1.55,0.27,0.28,true,master,0.58);
        knock(1.73,0.36);
        knock(1.88,0.23);
      } else if (event === "crossing") {
        for (let i=0;i<4;i++) {
          play(967,951,0.31,0.061,i*0.37);
          play(1956,1880,0.19,0.021,i*0.37);
        }
      } else if (event === "tunnel") play(85,330,1.7,0.33,0,true,master,0.25);
      else { knock(0,0.18); knock(0.32,0.08); }
    },
    office(kind,side) {
      if (!ac || muted) return;
      const out=inHall(side*.54,.35);
      if(kind==="briefcase") {
        // Sleeve, handle and a low rush across the open doorway.
        knock(0,.06,out);
        play(380,1920,.48,.13,.04,true,out,.21);
        play(420,146,.68,.09,.06,true,out,.09);
      } else if(kind==="trolley") {
        for(let i=0;i<8;i++) {
          const d=i*.127;
          knock(d,.045+.01*i,out);
          play(1230+i*157,407,.085,.036,d,true,out);
        }
        play(133,68,1.04,.11,0,true,out,.25);
      } else if(kind==="briefcaseHit") {
        knock(0,.31,out);knock(.16,.12,out);
        play(122,33,.32,.25,0,false,out);
        play(2280,873,.11,.07,.03,true,out);
      } else if(kind==="trolleyHit") {
        this.steelSlam(0,1);
        for(const d of [.07,.15,.29])knock(d,.11,out);
      } else if(kind==="phones") {
        for(const delay of [0,.19,.48,.67]) {
          const ear=inHall((delay<.4?side:-side)*.8,.41);
          for(const hz of [782,1198,1590]) play(hz,hz-28,.16,.051,delay,false,ear,.004);
          play(3200,1450,.12,.054,delay,true,ear);
        }
      } else if(kind==="typing") {
        for(let i=0;i<16;i++) {
          const delay=i*.053+.018*Math.sin(i*77);
          play(2190+(i%4)*347,470,.053,.08,delay,true,out,.002);
          play(373,125,.06,.063,delay,false,out,.001);
        }
      } else if(kind==="copier") {
        play(106,336,.87,.095,0,false,out,.06);
        play(410,1145,.77,.09,.04,true,out);
        play(2890,400,.32,.11,.71,true,out);
      } else if(kind==="archive" || kind==="reverse") {
        for(let i=0;i<5;i++) knock(i*.15,.075+i*.025,out);
        play(53,126,.85,.15,0,false,out);
      } else if(kind==="turn") {
        sample("ironB",.18,out,{group:"hall",rate:.8,limit:.69});
        play(115,31,.74,.21,0,false,out,.015);
      } else if(kind==="mirror") {
        play(3840,886,.42,.046,0,true,out,.018);
        play(940,939,.61,.034,0,false,out);
      } else sample("stormB",.19,out,{group:"hall",rate:.81});
    },
    metroHit(beat,side) {
      if (!ac || muted) return;
      const out=ac.createStereoPanner();
      out.pan.value=side*(beat.at<1.5 ? .57 : -.49);
      out.connect(master);
      sample(beat.clip,beat.gain,out,{group:"hall",rate:beat.at<1.5 ? .78 : 1.05,limit:1.39});
      play(124,34,.67,.036*beat.kick,0,false,out,.16);
      knock(.035,.043*beat.kick,out);
    },
    metroTrain(mode,side) {
      if (!ac || muted) return;
      if (mode!=="depart") sample("stormB",.094,inHall(-.23*side,.19),{group:"hall",rate:.82});
      if (!mode) return;
      const ear = ac.createStereoPanner(), now = ac.currentTime;
      ear.connect(master);
      ear.pan.setValueAtTime(mode==="depart" ? 0 : side*.85,now);
      ear.pan.linearRampToValueAtTime(mode==="transfer" ? 0 : -side*.85,now+1.9);
      sample("passing",mode==="pass" ? .48 : .3,ear,{group:"hall",rate:mode==="pass" ? .93 : 1.14});
      if(mode==="transfer") {
        play(1850,390,1.3,.058,.36,false,ear,.3);
        knock(1.72,.18,ear);
        play(320,180,.46,.15,1.79,true,ear);
      }
    },
    platform(hall) {
      if (!ac || muted) return;
      const air = inHall(0.2,0.23);
      if (hall === 1) sample("summer", .075, air, {group:"hall", delay:.35});
      if (hall === 5) this.railSign("crossing");
      else if (hall === 3 || hall === 7)
        play(hall === 3 ? 370 : 860,129,5,0.19,0,true,air,0.6);
      else if (hall === 1 || hall === 2)
        for (let i=0;i<12;i++) play(3870,3640,0.1,0.016,0.21*i+0.3*Math.floor(i/3),false,air);
      else if (hall === 6) play(431,40,2.7,0.23,0,true,air,0.25);
    },
    busRide(duration, event) {
      if (!ac || muted) return;
      const brake = duration - 0.86;
      sample("diesel", 0.53, master, { group: "ride", limit: duration - 0.16 });
      // Diesel harmonics rise in two gears, followed by tires on standing water.
      for (const [hz, volume] of [[44,0.125],[87,0.082],[133,0.043],[180,0.021]]) {
        play(hz,hz*1.79,1.5,volume,0,false,master,0.19);
        play(hz*1.34,hz*1.72,brake-0.93,volume,1.11,false,master,0.17);
        play(hz*1.59,hz,0.99,volume,brake-0.2);
      }
      play(270,1170,duration,0.156,0,true,master,0.68);
      for (let i=0;i<duration-0.8;i+=1.37) {
        const ear = inHall(0.5,0.23);
        ear.connect(master);
        ear.pan.linearRampToValueAtTime(-0.45,ac.currentTime+i+0.68);
        play(1300,276,0.7,0.052,i,true,ear,0.23);
        play(340,1490,0.54,0.047,i+0.72,true,ear,0.23);
        knock(i+0.69,0.044);
      }
      if (event!=="tunnel") play(1330,1190,0.58,0.042,brake,false,master,0.23);
      play(4450,485,0.61,0.24,brake+0.19,true);
      knock(duration-0.13,0.18);
    },
    busInside(kind, side) {
      if (!ac || muted) return;
      const ear = ac.createStereoPanner();
      ear.pan.value = side*0.8;
      ear.connect(master);
      if (kind==="runner") {
        for(let i=0;i<6;i++) knock(0.18*i,0.106,ear);
      } else if (kind==="bag") {
        sample(pick(["buzzA","buzzB"]), .11, ear, {group:"ride"});
        for (let i=0;i<6;i++) play(3700,1200,0.18,0.063,0.09*i,true,ear);
      } else if (kind==="cough") {
        if (sample(pick(["coughA","coughB","coughC","coughD"]), .26, ear, {group:"ride"})) return;
        for(const start of [0,0.32]) {
          play(1040,295,0.25,0.138,start,true,ear);
          play(163,84,0.21,0.069,start,false,ear);
        }
      } else if (kind==="mirror" || kind==="tunnel") {
        play(145,41,1.91,0.15,0,false,ear,0.39);
        play(1200,145,1.71,0.27,0,true,ear,0.38);
      } else {
        knock(0,0.2,ear);
        if (kind==="knock") { knock(0.19,0.17,ear); knock(0.65,0.19,ear); }
      }
    },
    busStall() {
      play(127,28,1.4,0.23);
      play(2440,95,1.53,0.19,0,true);
      knock(0.68,0.21);
    },
    door(open, duration = open ? opening : closing) {
      if (!ac) return;
      const { type, drive, bell } = voice;
      if (!open) {
        cut("hall", .28);
        cut("exhibit", .52);
      }
      if (type === "train") {
        cut("signal");
        sample("railDoor", 0.42, master, { rate: open ? 1 : 1.12, limit: duration });
        passage.gain.setTargetAtTime(open ? 1 : 0.045,ac.currentTime,0.1);
        if (!open) for (const delay of [0,0.17]) play(1024,1024,0.12,0.066,delay);
        play(2670,488,duration,0.22,0,true);
        play(open ? 111 : 174,open ? 193 : 86,duration,0.104);
        knock(0.035,0.14);
        knock(duration-0.08,0.14);
        knock(duration,0.26);
        return;
      }
      if (type === "bus") {
        if (open) sample("idle", 0.255, master, { group: "idle" });
        else cut("idle");
        passage.gain.setTargetAtTime(open ? 1 : 0.045,ac.currentTime,0.17);
        play(3650,410,duration,0.36,0.04,true,master,0.085);
        play(open?136:84,open?59:170,duration,0.14);
        if (open) {
          play(2700,1710,6,0.087,0,true,master,0.34);
          play(54,48,5.8,0.09);
        } else play(854,849,0.145,0.085);
        knock(0.06,0.12);
        knock(duration-0.08,0.19);
        knock(duration,0.22);
        return;
      }
      if (!open) {
        // The switch and relay engage before the rollers take up the load.
        play(drive * 22, 340, 0.084, 0.19, 0, true);
        if (type === "inverter" || type === "brass") {
          if (!sample("key", .115)) play(1430, 1428, 0.13, 0.062);
        } else if (type === "pneumatic") {
          if (!sample("keyPair", .10)) play(562, 558, 0.19, 0.068);
        } else if (type === "wood") play(380, 144, 0.18, 0.135);
        else knock(0.012, type === "chain" ? 0.21 : 0.14);
      }
      passage.gain.setTargetAtTime(
        open ? 1 : 0.035,
        ac.currentTime + (open ? 0.085 : 0.14),
        open ? 0.19 : 0.13,
      );
      if (!open) cut("signal");
      if (type !== "cage") sample(open ? "slide" : "return", 0.37, master, { limit: duration });
      const end = duration * 0.9;
      play(
        open ? drive : drive * 1.8,
        open ? drive * 1.8 : drive,
        duration * 1.6,
        0.115,
      );
      switch (type) {
        case "cage":
          knock(.018,.19);
          for (const f of [.1,.23,.32,.39,.46,.53,.61,.71,.84]) {
            play(1710,471,.091,.084,duration*f,true);
            play(381,345,.14,.045,duration*f);
          }
          creak(.045, duration*.79, open ? .89 : .61, .12);
          knock(duration*.92,.28);
          play(126,37,.31,.158,duration*.92);
          break;
        case "hoist":
          // Two latches take up the weight before the steel gate rolls.
          knock(0.02, 0.14);
          knock(0.113, 0.09);
          play(720, 212, duration, 0.18, 0.08, true, master, 0.1);
          creak(0.16, duration * 0.68, open ? 0.59 : 0.71, 0.091);
          play(123, 43, 0.52, 0.17, end);
          knock(end, 0.24);
          play(963, 938, 0.43, 0.032, end + 0.03);
          break;
        case "chain":
          creak(0.19, 0.56, 0.68, 0.13);
          creak(
            0.09,
            duration * 0.78,
            open ? random(0.81, 1.08) : random(1.11, 1.42),
            0.124,
          );
          play(430, 1450, 1.6, 0.21, 0, true, master, 0.11);
          for (const joint of [0.015, 0.31, 0.57]) {
            knock(duration * joint, 0.105);
            play(840, 1760, 0.19, 0.115, duration * (joint + 0.025), true);
          }
          knock(end, open ? 0.25 : 0.35);
          knock(duration * 0.98, 0.115);
          break;
        case "inverter":
          play(
            open ? 240 : 490,
            open ? 490 : 240,
            duration,
            0.054,
            0.03,
            false,
            master,
            0.22,
          );
          play(1700, 540, duration, 0.16, 0.05, true, master, 0.18);
          knock(end, 0.11);
          break;
        case "brass":
          play(230, 870, duration * 1.3, 0.23, 0.03, true, master, 0.14);
          creak(0.06, duration * 0.81, 1.55, 0.081);
          knock(end, 0.2);
          play(421, 413, 0.67, 0.041, end);
          break;
        case "pneumatic":
          play(2900, 610, duration * 1.4, 0.23, 0.04, true, master, 0.12);
          play(470, 1820, 0.36, 0.18, end - 0.14, true, master, 0.08);
          knock(end, 0.14);
          break;
        case "wood":
          creak(0.03, duration, 0.52, 0.18);
          for (const d of [0.07, 0.34, end]) {
            play(293, 143, 0.27, 0.13, d);
            play(950, 370, 0.16, 0.19, d, true);
          }
          knock(end, 0.2);
          knock(end + 0.085, 0.087);
          break;
      }
      if (open) {
        if (type === "chain" && sample("chime", 0.235)) return;
        if ((type === "inverter" || type === "brass") &&
            sample("ding", 0.22, master, { group: "signal", rate: type === "brass" ? 0.82 : 1 })) return;
        // A bell resonates, the hospital relay gives two short pulses.
        const short = type === "inverter" || type === "pneumatic";
        play(bell, bell * 0.998, short ? 0.43 : 1.88, 0.081);
        if (type === "pneumatic") play(bell, bell, 0.3, 0.064, 0.23);
        if (!short) play(bell * 2.024, bell * 2.02, 1.17, 0.031);
        if (type === "brass") play(bell * 1.5, bell * 1.49, 2.44, 0.061, 0.32);
        if (type === "wood")
          for (const delay of [0, 0.08, 0.16]) {
            play(bell * 1.033, bell * 1.022, 0.61, 0.041, delay);
            play(2260, 2190, 0.29, 0.022, delay);
          }
      }
    },
    gasp(lane,space=inHall) {
      if (!ac || muted) return;
      const target = space(lane * 0.32, 0.22);
      // A short intake of breath and cloth brushing the raised shoulder.
      play(680, 1640, 0.3, 0.13, 0, true, target, 0.082);
      play(1250, 2360, 0.23, 0.09, 0.05, true, target, 0.048);
      play(2940, 740, 0.21, 0.047, 0.16, true, target, 0.025);
    },
    wetStep(distance, side) {
      if (!ac || muted) return;
      const { gain, cutoff, pan, echo } = stepMix(distance, side * 0.46);
      const target = inHall(pan, echo);
      // Heel, wet slap, then a droplet as the toes leave the tile.
      play(134, 51, 0.22, gain * 0.78, 0, false, target, 0.005);
      play(cutoff, 510, 0.18, gain, 0.024, true, target, 0.009);
      play(570, 1270, 0.09, gain * 0.18, 0.12, false, target);
    },
    huntStep(kind, m) {
      if (!ac || muted) return;
      if (kind === "limp") return this.step(m.left, m.lane, m.running, m.beats % 2 < 1);
      const { gain, cutoff, pan, echo } = stepMix(m.left, m.lane, m.running);
      const target = inHall(pan, echo);
      if (kind === "swing") {
        knock(0, gain * .75, target);
        const pitch = m.contact % 2 ? 1230 : 940;
        play(pitch, pitch * .92, .26, gain * .23, 0, false, target, .003);
        play(cutoff, 580, .15, gain, .006, true, target);
      } else {
        play(201, 74, .12, gain * .84, 0, false, target, .003);
        play(cutoff, 340, .094, gain * 1.32, 0, true, target, .002);
        play(530, cutoff, .14, gain * .55, .036, true, target);
      }
    },
    step(distance, lane, running = false, scrape = false) {
      if (!ac || muted) return;
      const { gain, cutoff, pan, echo } = stepMix(distance, lane, running);
      const target = inHall(pan, echo);
      const rate = random(0.91, 1.1);
      // Trigger one contact per gait event. Keep the heel thump under
      // the recording, with the same distance, pan and wall reflections.
      if (!scrape && recordings) {
        const key = (voice.type === "bus" || voice.type === "train")
          ? (foot++ % 2 ? "stepC" : "stepD") : (foot++ % 2 ? "stepA" : "stepB");
        const filter = ac.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = cutoff * 1.8;
        filter.connect(target);
        if (sample(key, gain * 2.65, filter, { rate: running ? rate * 1.14 : rate })) {
          play(124 * rate, 58, 0.19, gain * 0.54, 0, false, target, 0.005);
          return;
        }
      }
      // Heel, shoe on tile, then the softer scuff as the weight shifts.
      play(
        (scrape ? 176 : 124) * rate,
        58,
        0.24,
        gain,
        0,
        false,
        target,
        0.005,
      );
      play(cutoff, 340, 0.145, gain * 1.18, 0.004, true, target, 0.004);
      play(
        cutoff * 0.7,
        200,
        scrape ? 0.37 : 0.22,
        gain * (scrape ? 1.32 : 0.53),
        0.055,
        true,
        target,
        0.04,
      );
      play(358 * rate, 212, 0.15, gain * 0.19, 0.019, false, target);
    },
    unmask(lane) {
      if (!ac || muted) return;
      const target = inHall(lane * 0.38, 0.27);
      // A sudden shoe skid, then the airy gasp drops into a dry rasp.
      play(1840, 260, 0.14, 0.24, 0, true, target, 0.006);
      play(138, 49, 0.35, 0.15, 0.01, false, target);
      play(1120, 184, 0.64, 0.21, 0.05, true, target, 0.072);
    },
    snap() {
      play(2100, 310, 0.088, 0.43, 0, true);
      play(285, 61, 0.18, 0.29, 0.027);
      play(3800, 850, 0.13, 0.25, 0.055, true);
    },
    drop() {
      play(340, 86, 0.18, 0.22);
      play(247, 74, 0.2, 0.18, 0.064);
      play(980, 180, 0.32, 0.22, 0, true);
    },
    leap(cue,side,path) {
      if (!ac || muted) return;
      const lateral = cue==="rebound" || (cue==="jump" && (path==="wall" || path==="cross"));
      const target = inHall(lateral ? side*.79 : cue==="coil" ? side*.45 : 0,.22);
      if (cue==="rebound") {
        play(201,62,.115,.23,0,false,target,.002);
        play(1980,320,.087,.17,.012,true,target);
        return;
      }
      if (cue==="coil" && path==="ceiling")
        play(2680,790,.19,.115,.052,true,target);
      if (cue==="jump" && (path==="wall" || path==="skim"))
        play(1560,170,.16,.16,0,true,target);
      if (cue === "coil") {
        play(1780,410,.17,.17,0,true,target);
        play(243,79,.15,.14,.034,false,target);
      } else if (cue === "jump") {
        play(98,45,.23,.2,0,false,target);
        play(490,2250,.33,.24,0,true,target,.05);
      } else if (cue === "land") {
        play(139,36,.37,.39,0,false,target,.003);
        for (const delay of [0,.039]) play(1730,124,.14,.29,delay,true,target,.003);
      } else play(950,114,.14,.18,0,true,target);
    },
    rush() {
      // A short rasp and a low impact as the ghost pushes off.
      play(165, 43, 0.42, 0.28);
      play(360, 2150, 0.38, 0.31, 0, true);
      play(1700, 210, 0.68, 0.23, 0.115, true);
    },
    scuff(side) {
      if (!ac || muted) return;
      const floor = inHall(side * .35, .22);
      play(1450, 290, .26, .13, 0, true, floor, .026);
      play(180, 80, .17, .09, .06, false, floor);
    },
    drag(side) {
      if (!ac || muted) return;
      // Cloth tightening and a heel sliding away, muffled through the door.
      const source = ac.createStereoPanner();
      source.pan.setValueAtTime(side * 0.52, ac.currentTime);
      source.pan.linearRampToValueAtTime(side * 0.12, ac.currentTime + 0.9);
      source.connect(master);
      play(970, 280, 0.25, 0.095, 0, true, source, 0.028);
      play(240, 115, 0.51, 0.043, 0.1, false, source, 0.075);
      play(1460, 190, 0.92, 0.14, 0.17, true, source, 0.15);
      play(115, 58, 0.26, 0.072, 0.32, false, source);
      play(94, 63, 0.22, 0.045, 0.63, false, source);
    },
    impact({ type, side, strength, material, hz, damping }) {
      if (!ac || muted) return;
      // A contact on the car itself bypasses the muffled hallway bus.
      const panel = ac.createStereoPanner();
      panel.pan.value = 0.47 * side;
      const target = level(strength);
      target.connect(panel).connect(master);
      const bang = (delay, power) => {
        play(146, 32, 0.67, 0.52 * power, delay, false, target, 0.004);
        play(815, 73, 0.37, 0.42 * power, delay, true, target, 0.003);
        play(218, 106, 0.52, 0.21 * power, delay + 0.016, false, target);
        knock(delay + 0.085, power * 0.18, target);
      };
      if (type === "slam") {
        // The frame takes the initial blow, then the fittings rattle.
        bang(0,1.06);
        play(hz,hz*.63,3.9/damping,.22,.012,false,target,.004);
        play(82,33,.42,.21,.024,false,target);
        const loose = ["lattice","mesh","slats","fold"].includes(material);
        const count = loose ? 7 : 3;
        for (let i=0;i<count;i++) {
          const d=.049+i*(material==="slats"?.038:.061);
          const level=.15*Math.exp(-i*.26);
          play(hz*8,hz*1.4,.095,level,d,true,target,.002);
          play(hz*3.4,hz*2.9,.18,level*.6,d,false,target,.002);
        }
        if (material==="timber") knock(.16,.27,target);
        else creak(.09,.55,hz/232,.135,target);
        return;
      }
      if (type === "short" || type === "roof") {
        for (const d of [0, 0.04, 0.12, 0.26, 0.32])
          play(4600, 550, 0.14, random(0.18, 0.38), d, true, target, 0.005);
        play(133, 47, 0.42, 0.18, 0, false, target);
      }
      if (type === "short") return;
      bang(0, type === "print" ? 0.64 : 1);
      if (type === "ram") {
        for (let i = 0; i < 8; i++) {
          const hz = random(1740, 4860);
          play(
            hz,
            hz * 0.9,
            0.23,
            random(0.025, 0.062),
            0.034 + i * 0.026,
            false,
            target,
            0.002,
          );
        }
        creak(0.17, 0.62, 0.53, 0.215, target);
      } else if (type === "pound") {
        panel.pan.setValueAtTime(0.47 * side, ac.currentTime);
        panel.pan.setTargetAtTime(-0.51 * side, ac.currentTime + 0.26, 0.012);
        panel.pan.setTargetAtTime(0.47 * side, ac.currentTime + 0.56, 0.012);
        bang(0.3, 0.78);
        bang(0.61, 0.54);
      } else if (type === "roof") {
        bang(0.31, 0.6);
        play(2400, 130, 0.85, 0.27, 0.21, true, target, 0.17);
      } else if (type === "claw") {
        creak(0.045, 0.65, 1.78, 0.29, target);
        play(2800, 411, 0.84, 0.32, 0.054, true, target, 0.24);
        play(1730, 545, 0.66, 0.052, 0.11, false, target, 0.09);
      } else {
        play(2680, 430, 0.23, 0.29, 0, true, target, 0.003);
        creak(0.2, 0.72, 1.31, 0.113, target);
        play(480, 1650, 0.88, 0.155, 0.22, true, target, 0.21);
      }
    },
    haunt(kind, side) {
      if (!ac || muted) return;
      // Dry, close sounds bypass the hall reverb on the far side of the doors.
      const ear = ac.createStereoPanner();
      ear.pan.value = side * (kind === "reflection" ? 0.82 : 0.45);
      ear.connect(master);
      if (kind === "reflection") {
        sample("behind", .36, ear, {limit:2.05});
        // Inhale, pause, then a rough exhale beside the listener.
        play(580, 1980, 0.64, 0.19, 0, true, ear, 0.26);
        play(920, 2800, 0.44, 0.1, 0.19, true, ear, 0.15);
        play(1410, 340, 1.12, 0.29, 0.63, true, ear, 0.32);
        play(690, 232, 0.83, 0.21, 0.78, true, ear, 0.17);
        ear.pan.setTargetAtTime(side * 0.22, ac.currentTime + 1.17, 0.3);
        for (const d of [1.24, 1.32, 1.47]) {
          play(2900, 650, 0.4, 0.095, d, true, ear, 0.06);
          play(1640, 970, 0.29, 0.018, d, false, ear, 0.04);
        }
      } else {
        sample("ghost", .29, ear, {limit:2.06, elapsed:.52});
        // Fingers catch the frame, then skid down the glass after the head.
        knock(0.26, 0.24, ear);
        knock(0.32, 0.12, ear);
        play(128, 36, 0.54, 0.28, 0.46, false, ear);
        creak(1.27, 0.61, 1.47, 0.19, ear);
        play(2540, 410, 0.74, 0.24, 1.26, true, ear, 0.18);
        play(670, 145, 0.45, 0.13, 1.56, true, ear);
      }
    },
    steelSlam(side, hit) {
      if (!ac || muted) return;
      const ear = inHall(side * 0.85, 0.58);
      play(138 + 12 * side, 38, 0.32, 0.32, 0, false, ear, 0.003);
      play(1630 + 120 * hit, 195, 0.21, 0.41, 0, true, ear, 0.003);
      play(522 + 49 * side, 462, 0.37, 0.07, 0.014, false, ear);
      knock(0.04, 0.13, ear);
    },
    checkout(side, i) {
      if (!ac || muted) return;
      const ear = inHall(side * 0.66, 0.61);
      knock(0, 0.13, ear);
      // The last scanner sticks, then loses power.
      play(1720, i === 2 ? 180 : 1716, i === 2 ? 0.59 : 0.105, 0.065, 0.025, false, ear);
      play(2100, 640, 0.18, 0.14, 0, true, ear);
    },
    shutter(side) {
      if (!ac || muted) return;
      const ear = inHall(side * 0.25, 0.53);
      for (let i = 0; i < 11; i++) knock(0.89 * Math.sqrt(i / 11), 0.08, ear);
      play(1140, 242, 0.94, 0.27, 0, true, ear);
      play(127, 42, 0.42, 0.33, 0.9, false, ear);
      knock(0.9, 0.34, ear);
      creak(1.24, 0.85, 1.4, 0.19, ear);
      play(188, 410, 0.79, 0.07, 1.24, false, ear);
    },
    vent(side) {
      if (!ac || muted) return;
      const ear = inHall(side * 0.8, 0.49);
      knock(0, 0.21, ear);
      ear.pan.linearRampToValueAtTime(-side * 0.58, ac.currentTime + 1.68);
      play(5220, 370, 2.1, 0.35, 0.05, true, ear, 0.18);
      play(845, 92, 1.7, 0.22, 0.14, true, ear, 0.29);
      play(331, 92, 0.83, 0.087, 1.06, false, ear, 0.18);
    },
    siren(side) {
      if (!ac || muted) return;
      const ear = inHall(side * 0.53, 0.66);
      for (const at of [0, 1.02]) {
        play(331, 568, 0.86, 0.088, at, false, ear, 0.22);
        play(335, 577, 0.93, 0.07, at, false, ear, 0.25);
        knock(at, 0.19, ear);
      }
      play(128, 38, 0.57, 0.24, 1.84, false, ear);
    },
    hinge(side) {
      if (!ac || muted) return;
      const ear = inHall(side * 0.8, 0.58);
      creak(0, 0.87, 0.51, 0.21, ear);
      play(1170, 410, 1.31, 0.085, 0.08, false, ear, 0.14);
      creak(0.88, 0.71, 0.32, 0.12, ear);
    },
    whisk(side) {
      if (!ac || muted) return;
      const ear = inHall(-0.91 * side, 0.33);
      ear.pan.linearRampToValueAtTime(0.91 * side, ac.currentTime + 0.29);
      play(340, 2350, 0.33, 0.35, 0, true, ear, 0.09);
      play(155, 44, 0.35, 0.19, 0.01, false, ear);
    },
    chain(impact) {
      if (!ac || muted) return;
      const target = inHall(0.58, 0.26);
      if (impact) {
        knock(0, 0.36);
        play(147, 41, 0.48, 0.32);
        play(1250, 234, 0.42, 0.34, 0, true, target);
      } else play(410, 2900, 0.4, 0.31, 0, true, target, 0.16);
      for (let i = 0; i < 7; i++) {
        const delay = i * (impact ? 0.025 : 0.052);
        const pitch = 1210 + (i * 479) % 920;
        play(pitch, pitch * 0.94, 0.11, 0.048, delay, false, target, 0.002);
        play(4800, 860, 0.08, 0.14, delay, true, target, 0.002);
      }
    },
    paneKnock(side, hard) {
      if (!ac || muted) return;
      const out = inHall(side ? .68 : -.68, .17);
      knock(0, hard ? .21 : .13, out);
      const pitch = side ? 835 : 1100;
      play(pitch, pitch*.93, hard ? .43 : .18, hard ? .039 : .024, 0, false, out);
    },
    jamClick(engaged) {
      if (!ac || muted) return;
      knock(0, 0.12);
      if (!engaged) play(96, 46, 0.19, 0.13, 0.02, true);
    },
    dragGate(duration, tooth) {
      if (!ac || muted) return;
      if (voice.type === "bus") {
        play(3820-tooth*190,340,duration,0.36,0,true);
        knock(0.08,0.15); knock(duration*0.91,0.28);
        return;
      }
      const pitch = 0.82 - 0.06 * tooth;
      creak(0, duration, pitch, 0.29);
      play(1680, 130, duration, 0.32, 0, true);
      play(198 * pitch, 58, duration, 0.15);
      knock(duration * 0.45, 0.18);
      knock(duration * 0.94, 0.27);
    },
    latch() {
      if (!ac) return;
      cut("hall", .18);
      passage.gain.setTargetAtTime(0.035, ac.currentTime, 0.048);
      play(129, 32, 0.42, 0.31);
      knock(0, 0.33);
      knock(0.115, 0.15);
    },
    lostFloor() {
      sample(pick(["swell","rise"]), .185, master, {group:"hall"});
      creak(0.1, 1.83, 0.43, 0.17);
      play(86, 28, 2.62, 0.25, 0.08);
      knock(1.18, 0.083);
    },
    rail(stuck, seam) {
      if (!ac || muted) return;
      if (stuck) {
        knock(0, 0.18);
        knock(0.095, 0.125);
      }
      const { type, drive, joint } = voice;
      const gain = seam?.strength ?? 1;
      const target = ac.createStereoPanner();
      target.pan.value = (seam?.side ?? 0) * 0.32;
      target.connect(master);
      if (type === "inverter" || type === "pneumatic") play(drive * 6, drive * 6, 0.105, 0.029);
      else knock(0, 0.092 * gain, target);
      play(drive * 5, 145, 0.24, 0.105 * gain, 0.045, true, target);
      if (!seam) return;
      // Upper and lower guide rollers pass over the same splice.
      play(drive * 1.6, drive * 0.7, 0.32, 0.101 * gain, 0, false, target, 0.004);
      play(1430, 178, 0.21, 0.132 * gain, joint * 0.17, true, target);
      if (type === "hoist") play(863, 598, 0.32, 0.04 * gain, 0.08, false, target);
      if (type === "chain") play(1820, 860, 0.21, 0.11 * gain, 0.09, true, target);
    },
    motor({ duration, ramp, coast, mass }) {
      if (!ac || muted) return;
      sample("motor", 0.29, master, { limit: duration - 0.18 });
      const { drive, type } = voice;
      const worn = type === "chain" || type === "wood" || type === "hoist" || type === "cage";
      const now = ac.currentTime;
      // The winding note follows the same acceleration and braking ramps
      // as the shaft. Sustain it across long descents past the short sample.
      const peak = drive * (1.19 - 0.08 * mass);
      for (const harmonic of [1, 2.03]) {
        const motor = ac.createOscillator();
        const amp = level(0);
        const gain = (harmonic === 1 ? 0.086 : 0.029) * (1 + 0.18 * mass);
        motor.frequency.setValueAtTime(peak * harmonic * 0.54, now);
        motor.frequency.linearRampToValueAtTime(peak * harmonic, now + ramp);
        motor.frequency.setValueAtTime(peak * harmonic, now + coast);
        motor.frequency.linearRampToValueAtTime(peak * harmonic * 0.47, now + duration);
        amp.gain.setValueAtTime(0, now);
        amp.gain.linearRampToValueAtTime(gain, now + 0.32);
        amp.gain.linearRampToValueAtTime(gain * 0.82, now + coast);
        amp.gain.linearRampToValueAtTime(0, now + duration);
        motor.connect(amp).connect(master);
        motor.start(now);
        track(motor, amp.gain, now + duration);
      }
      play(drive * 1.4, drive * 0.56, 0.39, worn ? 0.16 : 0.1);
      play(drive * 3.5, 110, duration, 0.19, 0, true);
      if (worn || type === "brass") {
        creak(0.12, Math.min(1.46, duration * 0.73), type === "wood" ? 0.74 : 0.46, worn ? 0.14 : 0.07);
        creak(duration - 0.54, 0.59, random(0.85, 1.23), 0.093);
      } else {
        play(drive * 1.4, drive * 3.2, ramp, 0.05, 0.02, false, master, 0.42);
        play(drive * 3.2, drive * 1.2, ramp, 0.046, coast);
      }
    },
    brake() {
      const { drive, type } = voice;
      const worn = type === "chain" || type === "wood" || type === "hoist" || type === "cage";
      play(260, drive * 12, 0.34, 0.125, 0, true);
      knock(0, worn ? 0.22 : 0.145);
      if (worn) knock(0.084, 0.093);
    },
    rattle() {
      play(3120, 170, 0.76, 0.32, 0, true);
      play(174, 53, 0.9, 0.21);
    },
    express(event,actor) {
      if(!ac || muted)return;
      if(event==="derail"){
        play(167,37,.95,.16);
        play(2340,410,.71,.06,.025,true);
        sample("ironB",.13,master,{rate:.63,limit:.85});
      } else if(event==="omen"){
        const ear=inHall(actor.lane*.73,.26);
        switch(actor.scene){
          case 0:
            sample("bottle",.1,ear,{rate:1.14,limit:.72});
            play(2420,1490,.28,.036,.36);break;
          case 1:
            sample("behind",.125,ear,{rate:.81,limit:1.22});
            for(let i=0;i<4;i++)knock(.14+i*.18,.077,ear);
            break;
          case 2:
            sample("rubble",.14,ear,{rate:1.25,limit:.93});
            knock(.5,.2);knock(.74,.14);break;
          case 3:
            play(940,3270,.67,.094,0,true,ear,.15);
            sample("ghost",.08,ear,{rate:.82,limit:1.4});break;
        }
      } else if(event==="inhale"){
        play(410,1720,.24,.092,0,true,master,.11);
      } else if(event==="scrape"){
        const ear=inHall(actor.lane*.44,.14);
        switch(actor.scene){
          case 0: // The booth springs back.
            sample("ironC",.093,ear,{rate:1.36,limit:.29});
            knock(0,.13,ear);break;
          case 1: // Quick taps against the overhead panels.
            knock(0,.098,ear);knock(.047,.051,ear);
            play(2820,812,.098,.044,0,true,ear);break;
          case 2: // Luggage hits the floor under the technician's boots.
            sample("rubble",.082,ear,{rate:1.31,limit:.17});
            play(125,38,.135,.12,0,false,ear);break;
          case 3: // Sleeves dragging across the floor.
            play(1120,254,.182,.079,0,true,ear,.036);
            knock(.064,.055,ear);break;
        }
      } else if(event==="launch"){
        const ear=inHall(actor.lane*.52,.1);
        play(2470,174,.66,.125,0,true,ear,.12);
        sample(actor.scene%2?"shriek":"shout",.135,ear,{rate:[.68,.79,.85,1.06][actor.scene],limit:.76});
      } else if(event==="open" || event==="close"){
        play(1850,310,.43,.11,0,true);
        play(210,96,.4,.075);
        knock(.37,.13);
      } else if(event==="land"){
        knock(0,.19);knock(.064,.095);
        play(149,46,.28,.16);
      } else if(event==="snatch" || event==="seat"){
        const near=inHall(actor.lane*.62,.13);
        if(event==="snatch")this.gasp(-actor.lane);
        else sample("ironC",.12,near,{rate:1.26,limit:.33});
        play(1190,163,.22,.11,0,true,near);
        sample("shout",.12,near,{rate:.82,limit:.45,delay:.087});
      } else if(event==="rush"){
        const voice=actor.role-Shink.civilians, lane=inHall(actor.lane*.45,.19);
        play(124,54,.69,.13);
        sample(voice%2?"shriek":"shout",actor.chase?.13:.096,lane,
          {rate:[.78,.89,.69,.61,.87,1.04][voice],limit:actor.surge?.68:.47});
      } else if(event==="gasp"){
        this.gasp(actor.lane);
      } else if(event==="slam"){
        if(actor?.scene!=null)sample("shards",.11,master,{rate:.95,limit:.74});
        knock(0,.24);
        play(105,33,.47,.2);
        sample("ironC",.16,master,{rate:.75,limit:.57});
        play(2310,510,.27,.083,.035,true);
        knock(.17,.08);
      } else if(event==="jam" || event==="fault" || event==="hit"){
        knock(0,.28);knock(.08,.13);
        sample("ironC",.14,master,{rate:event==="hit"?.89:1.17,limit:.46});
      } else if(event==="throw")play(590,2140,.17,.15,0,true);
      else if(event==="wind")play(91,204,.49,.06);
      else if(event==="seal"){knock(0,.18);play(725,722,.23,.055,.19);}
      else if(event==="pound")knock(0,.165);
      else if(event==="tap")knock(0,.09);
    },
    ductBreach(type,side) {
      cut(null,.009);
      if(!ac || muted)return;
      if(type==="still"){
        passage.gain.setTargetAtTime(.01,ac.currentTime,.007);
        return;
      }
      const cue={climb:"claws",chase:"scuttle",ward:"chorus",wrist:"yank",fall:"split",grille:"rake"};
      this.duct(cue[type],side,0,1);
    },
    aftershock(type,late) {
      if(!ac || muted)return;
      knock(0,late?.24:.16);
      if(type==="grille" || type==="fall")sample("ironC",.14,master,{rate:1.26,limit:.4});
      else if(type==="ward")sample("shout",.18,master,{rate:.76,limit:.49});
      else play(type==="wrist"?880:2180,136,.31,.16,0,true,master,.004);
    },
    alarm(worker, spirit, form, releases) {
      cut();
      for (const time of releases || []) {
        play(940, 164, .122, .21, time, true, master, .004);
        play(178, 57, .127, .18, time+.008);
        play(1620, 530, .071, .12, time+.242, true);
      }
      const high = form === "cartBoy" || spirit === 0 || form === "doll" || form === "teke";
      const options = { rate: spirit === 2 ? 0.94 : 1, limit: 1.54 };
      sample(high ? "hit" : "impact", .36, master, {limit:1.54});
      const recorded = sample(high ? "shriek" : "shout", .43, master, options) ||
        sample(high ? "scream" : "cry", .38, master, options);
      if (worker != null) {
        // Metal tearing, a valve squeal, relay clicks or a deep press.
        const hz = [850, 1640, 3200, 260][worker];
        play(hz, hz / 5, 0.64, 0.48, 0.2, true);
        play(118, 28, 0.79, 0.33, 0.29);
        if (worker === 2)
          for (let i = 0; i < 5; i++) play(2700, 460, 0.08, 0.24, 0.21 + i * 0.074, true);
      }
      if (ac) passage.gain.setTargetAtTime(0.035, ac.currentTime, 0.025);
      play(4300, 200, 2.6, recorded ? 0.4 : 0.76, 0, true);
      play(97, 32, 2, recorded ? 0.47 : 0.58);
      play(480, 190, 1.4, recorded ? 0.09 : 0.18);
      play(493, 150, 1.2, recorded ? 0.065 : 0.13);
    },
  };
})();

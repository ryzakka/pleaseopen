// All sounds are synthesized locally. The noise source is filtered for the
// motor, metal track, footsteps and the burst of static on a breach.
const fx = (() => {
  let ac,
    master,
    noise,
    muted = false;
  function play(hz, end, duration, volume, delay = 0, hiss = false) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay;
    const src = hiss ? ac.createBufferSource() : ac.createOscillator();
    const g = ac.createGain();
    let freq;
    if (hiss) {
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 0.75;
      src.buffer = noise;
      src.loop = true;
      src.connect(bp).connect(g);
      freq = bp.frequency;
    } else {
      src.connect(g);
      freq = src.frequency;
    }
    freq.setValueAtTime(hz, t);
    freq.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(
      volume,
      t + Math.min(0.05, duration * 0.12),
    );
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    g.connect(master);
    src.start(t);
    src.stop(t + duration);
  }
  function knock(delay, gain) {
    play(155, 51, 0.29, gain, delay);
    play(1480, 250, 0.17, gain * 0.82, delay, true);
    play(712, 640, 0.28, gain * 0.12, delay + 0.009);
  }
  function init() {
    if (!window.AudioContext) return;
    if (!ac) {
      ac = new AudioContext();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.56;
      master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const channel = noise.getChannelData(0);
      for (let i = 0; i < channel.length; i++)
        channel[i] = Math.random() * 2 - 1;
      for (const hz of [49, 50.3, 99.8, 150.2]) {
        const osc = ac.createOscillator(),
          g = ac.createGain();
        osc.frequency.value = hz;
        g.gain.value = hz > 80 ? 0.014 : 0.043;
        osc.connect(g).connect(master);
        osc.start();
      }
    }
    ac.resume();
  }
  return {
    init,
    pause: () => ac?.suspend(),
    toggle() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.56;
      return muted;
    },
    door(open) {
      play(430, 1450, 1.6, 0.24, 0, true);
      play(open ? 86 : 155, open ? 155 : 86, 1.5, 0.12);
      const duration = open ? opening : closing;
      knock(0.015, 0.16);
      for (const joint of [0.31, 0.57]) {
        knock(duration * joint, 0.095);
        play(840, 1760, 0.19, 0.115, duration * (joint + 0.025), true);
      }
      knock(duration * 0.9, open ? 0.25 : 0.35);
      knock(duration * 0.98, 0.115);
      if (open) {
        play(855, 855, 1.8, 0.085);
        play(1712, 1712, 0.92, 0.028);
      }
    },
    step(gain) {
      play(110, 49, 0.2, gain);
      play(510, 160, 0.24, gain, 0, true);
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
    scrape(gain) {
      play(165, 54, 0.12, gain);
      play(2100, 430, 0.23, gain * 1.45, 0.015, true);
    },
    rush() {
      // A short rasp and a low impact as the ghost pushes off.
      play(165, 43, 0.42, 0.28);
      play(360, 2150, 0.38, 0.31, 0, true);
      play(1700, 210, 0.68, 0.23, 0.115, true);
    },
    rail() {
      knock(0, 0.078);
      play(360, 145, 0.24, 0.105, 0.045, true);
    },
    motor(duration) {
      play(78, 42, duration, 0.19);
      play(240, 110, duration, 0.22, 0, true);
      for (let i = 0.26; i < duration - 0.17; i += 0.32) {
        play(104, 71, 0.41, 0.061, i);
        play(325, 155, 0.39, 0.085, i, true);
      }
      play(260, 830, 0.39, 0.13, duration - 0.24, true);
      knock(duration - 0.17, 0.21);
    },
    rattle() {
      play(3120, 170, 0.76, 0.32, 0, true);
      play(174, 53, 0.9, 0.21);
    },
    alarm() {
      play(4300, 200, 2.6, 0.76, 0, true);
      play(97, 32, 2, 0.58);
      play(480, 190, 1.4, 0.18);
      play(493, 150, 1.2, 0.13);
    },
  };
})();

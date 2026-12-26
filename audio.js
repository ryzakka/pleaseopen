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
      play(140, 45, 0.4, 0.36, open ? 0.9 : 0.75);
      if (open) {
        play(855, 855, 1.8, 0.085);
        play(1712, 1712, 0.92, 0.028);
      }
    },
    step(gain) {
      play(110, 49, 0.2, gain);
      play(510, 160, 0.24, gain, 0, true);
    },
    motor() {
      play(78, 42, 3, 0.19);
      play(240, 110, 3, 0.22, 0, true);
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

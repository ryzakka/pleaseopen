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
  const stride = [0.755, 0.806, 0.678, 0.838];
  const speed = 0.84;
  function walk(a, time) {
    const ghost = a.kind !== "H" && time >= a.reveal;
    const crawl = ghost && a.crawl;
    const span = ghost ? (crawl ? 0.601 : 0.867) : stride[a.skin];
    const until = a.at - time;
    const phase = a.skin * 0.237 + 0.17 - (speed * until) / span;
    // Carry momentum through the support phase, especially for the crawler.
    const surge = ghost
      ? (crawl ? 0.029 : 0.019) * Math.sin(phase * tau * 2)
      : 0;
    return { phase, span, ghost, crawl, surge, until };
  }
  function leaving(skin, time) {
    const span = stride[skin];
    return { phase: (time * speed) / span, span, surge: 0 };
  }
  function step(a, time) {
    const { phase } = walk(a, time);
    return Math.floor(phase * 2);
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
  function upright(m, skin) {
    const { phase, span, ghost, surge } = m;
    const angle = phase * tau;
    const lean = -Math.sin(angle - 0.24);
    const turn = Math.cos(angle - 0.15);
    const weight = ghost ? 0.041 : skin === 2 ? 0.032 : 0.023;
    const bob = -(ghost ? 0.02 : 0.012) * Math.cos(2 * angle - 0.63);
    const pelvis = { x: weight * lean, y: 0.502 + bob, z: surge };
    const chest = {
      x: pelvis.x * 0.69 + (ghost ? 0.028 * Math.sin(angle + 0.63) : 0),
      y: pelvis.y + 0.286,
      z: surge + (ghost ? 0.059 : 0.025) + 0.008 * Math.sin(2 * angle),
    };
    const head = {
      x: chest.x * 0.86 + 0.005 * Math.sin(angle + 0.4),
      y: chest.y + 0.132 - 0.35 * bob,
      z: chest.z + (ghost ? 0.067 : 0.028),
    };
    const limbs = [-1, 1].map((side) => {
      const strike = contact(
        phase + (side === 1 ? 0.5 : 0),
        span,
        0.55,
        ghost ? 0.118 : 0.082,
      );
      const push =
        ease((strike.p - 0.38) / 0.17) * (1 - ease(strike.swing / 0.5));
      const heel = ease((strike.p - 0.89) / 0.11) + 1 - ease(strike.p / 0.1);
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
        x: chest.x + side * (skin === 2 && !ghost ? 0.131 : 0.117),
        y: chest.y + side * lean * (ghost ? 0.04 : 0.012),
        z: chest.z + side * 0.032 * turn,
      };
      const upper = ghost ? 0.194 : 0.16,
        lower = ghost ? 0.185 : 0.142;
      const upperAngle = ghost ? 0.72 + 0.51 * swing : -0.17 + 0.49 * swing;
      const lowerAngle = ghost
        ? 1.12 + 0.29 * side * Math.cos(angle - 0.85)
        : upperAngle + 0.36 + 0.28 * reach;
      const elbow = {
        x: shoulder.x + side * (0.036 + 0.012 * lean * side),
        y: shoulder.y - upper * Math.cos(upperAngle),
        z: shoulder.z + upper * Math.sin(upperAngle),
      };
      const wrist = {
        x: elbow.x - side * (0.006 + (ghost ? 0.04 : 0.032) * reach),
        y: elbow.y - lower * Math.cos(lowerAngle),
        z: elbow.z + lower * Math.sin(lowerAngle),
      };
      return {
        side,
        hip,
        knee,
        ankle,
        push,
        heel,
        shoulder,
        elbow,
        wrist,
        reach,
      };
    });
    return { pelvis, chest, head, limbs, lean, turn, angle };
  }
  function crawler(m) {
    const { phase, span, surge, until } = m;
    const a = phase * tau;
    const lift = ease(1 - until / 0.98);
    const lean = Math.sin(a - 0.34);
    const heave = 0.03 * Math.sin(2 * a - 0.48);
    const pelvis = {
      x: -lean * 0.041,
      y: 0.3 - heave * 0.5,
      z: -0.285 + surge,
    };
    const chest = {
      x: lean * 0.043,
      y: 0.364 + heave + lift * 0.108,
      z: surge,
    };
    const head = {
      x: chest.x + Math.sin(a - 0.76) * 0.022,
      y: chest.y + 0.042 + lift * 0.105,
      z: chest.z + 0.128,
    };
    const limbs = [-1, 1].map((side) => {
      const p = phase + (side === 1 ? 0.5 : 0);
      const palm = contact(p, span, 0.54, 0.106);
      const hind = contact(p + 0.45, span, 0.6, 0.063);
      const shoulder = {
        x: chest.x + side * 0.125,
        y: chest.y + side * 0.045 * lean,
        z: chest.z + side * 0.055 * Math.cos(a),
      };
      const wrist = {
        x: side * (0.194 + 0.07 * Math.sin(palm.swing * Math.PI)),
        y: 0.049 + palm.y,
        z: 0.121 + palm.z,
      };
      const elbow = joint(shoulder, wrist, 0.262, -1);
      elbow.x += side * (0.075 + 0.058 * Math.sin(palm.swing * Math.PI));
      const hip = { x: pelvis.x + side * 0.087, y: pelvis.y, z: pelvis.z };
      const ankle = { x: side * 0.148, y: 0.04 + hind.y, z: hind.z - 0.384 };
      const knee = joint(hip, ankle, 0.232, 1);
      knee.x += side * 0.126;
      return { side, shoulder, elbow, wrist, hip, knee, ankle };
    });
    return { pelvis, chest, head, limbs, lean, angle: a };
  }
  return { walk, leaving, step, contact, upright, crawler, speed, stride };
})();
if (typeof module !== "undefined") module.exports = Gait;

// The doors have shut. Keep the action on the landing, viewed through the
// nearest pane. The passenger takes one last step before the grip catches.
function pullPose(age, reduced) {
  const ease = (t) => {
    const u = Math.max(0, Math.min(1, t));
    return u * u * (3 - 2 * u);
  };
  const grip = ease((age - 0.34) / 0.25);
  const yank = ease((age - 0.65) / (reduced ? 0.5 : 0.22));
  const retreat = ease((age - 0.78) / 0.85);
  const weight = ease((age - 0.79) / 0.45);
  return {
    approach: ease(age / 0.49),
    grip,
    yank,
    retreat,
    // Shoulder, hips and trailing feet start moving at different times.
    lean: (reduced ? 0.06 : 0.19) * (yank - 0.68 * weight),
    lag: (reduced ? 10 : 42) * (yank - weight),
    depth: 1 + 0.29 * yank + 2.05 * retreat,
    alpha: 1 - ease((age - 1.21) / 0.45),
  };
}
if (typeof module !== "undefined") module.exports = { pullPose };

function drawCaptor(g, a, p, age) {
  const rise = smooth((age - 0.09) / 0.43);
  g.save();
  g.globalAlpha *= rise;
  g.translate(-106 + rise * 31, 40 + (1 - rise) * 72);
  g.rotate(-0.17);
  g.filter = "brightness(" + (0.8 - 0.4 * p.retreat) + ")";
  if (a.role != null) {
    if (a.mask || a.hunt) {
      g.beginPath();
      g.ellipse(0, 9, 46, 62, 0, 0, Math.PI * 2);
      g.clip();
      if (a.hunt) drawHuntFace(g, a, 0, 9, 133);
      else workerPortrait(g, a.role, false, 133);
    } else castPortrait(g, a, 680);
  } else if (a.form === "guard" || a.form === "neck") {
    const [img, x, y, w, h] = transformFace(a, a.reveal + 0.22, 1);
    g.drawImage(img, x, y, w, h, -122, -55, 244, 543);
  } else if (a.form === "doll") {
    g.drawImage(art.visitors, 0, 0, 384, 610, -183, -62, 366, 582);
  } else if (a.form === "teke") {
    g.drawImage(art.visitors, 0, 610, 384, 414, -148, -84, 290, 313);
  } else if (a.crawl) {
    g.drawImage(art.ghosts, 406, 810, 428, 444, -167, -73, 337, 350);
  } else {
    g.drawImage(art.ghosts, 406, 0, 428, 810, -169, -62, 300, 568);
  }
  g.restore();
}

// The wrist comes from behind the shoulder. The knuckles land first,
// followed by the fingertips folding over the fabric of the collar.
function gripCollar(g, p) {
  if (!p.grip) return;
  g.save();
  g.translate(-52 - 60 * (1 - p.grip), 85 - 31 * Math.sin(p.grip * Math.PI));
  g.rotate(0.32 - p.grip * 0.49);
  const index = p.grip < .23 ? 0 : p.grip < .68 ? 1 : 2;
  const [sx, sy, w, h] = fingerFrames[1][index];
  g.filter = "brightness(.68)";
  g.shadowColor = "#12090add";
  g.shadowBlur = 4;
  g.shadowOffsetY = 3;
  g.drawImage(art.latches, sx, sy, w, h, -52, -24, 83, 83 * h / w);
  g.restore();
}
function drawAbduction(g, scene, age) {
  const p = pullPose(age, reduced);
  if (!p.alpha) return;
  const { victim, actor, side, start } = scene;
  if (scene.ankle) {
    const { release } = victim.trip.grab;
    const heldAt = Math.min(start + age, release - 0.001);
    const depth = 1 / (1 + 1.9 * smooth((age - 0.17) / 1.12));
    g.save();
    g.globalAlpha *= 1 - smooth((age - 0.84) / 0.6);
    g.translate(480 + side * 115 * (1 - depth), 281);
    g.scale(depth, depth);
    g.translate(-480, -281);
    person(actor, heldAt);
    person(victim, heldAt);
    g.restore();
    return;
  }
  const clock = Math.min(start + age, victim.at - 0.04);
  const pose = entrancePose(victim, clock);
  const motion = Gait.walk(victim, clock);
  const origin = standingProjection(
    motion.left ?? victim.at - clock,
    pose,
    victim.skin,
  );
  const mix = (a, b, t) => a + (b - a) * t;
  const reach = mix(origin.height, Math.max(292, origin.height), p.approach);
  const h = reach / p.depth;
  const center =
    (pose?.offset ?? 0) * side +
    side * victim.lane * (pose?.out ?? 1) * origin.height * 0.235;
  const x = mix(center, 149, p.approach) - p.yank * 23 - p.retreat * 69;
  const top = mix(
    origin.feet - origin.height,
    Math.min(281 - 0.26 * h, 218 - 0.15 * h),
    p.approach,
  );
  // Let a fleeing resident finish their stride, then flinch at the grip.
  const [img, sx, sy, sw, sh, flip] =
    victim.role != null
      ? castFrame(victim, motion.phase)
      : motion.frame != null
        ? panicFrame(
            victim.skin,
            age < 0.34 ? motion : { frame: 0, flip: side < 0 },
          )
        : human(victim.skin, age < 0.49 ? motion.phase : 1, false);
  const width = (sw * 512) / sh;
  const split = (sh * 230) / 512;
  g.save();
  g.translate(480 + side * x, top);
  g.scale((side * h) / 512, h / 512);
  g.globalAlpha *= p.alpha * (pose?.visible === false ? p.approach : 1);
  drawCaptor(g, actor, p, age);
  g.save();
  g.filter = "brightness(" + (1.04 - 0.52 * p.retreat) + ")";
  g.translate(p.lag, 248);
  g.rotate(-p.lean * 0.73);
  g.scale(flip ? -side : side, 1);
  g.drawImage(img, sx, sy + split, sw, sh - split, -width / 2, -18, width, 282);
  g.restore();
  g.save();
  g.translate(p.lag, 248);
  g.rotate(-p.lean);
  g.translate(0, -248);
  g.save();
  g.scale(flip ? -side : side, 1);
  g.filter = "brightness(" + (1.04 - 0.52 * p.retreat) + ")";
  g.drawImage(img, sx, sy, sw, (sh * 248) / 512, -width / 2, 0, width, 248);
  g.restore();
  gripCollar(g, p);
  g.restore();
  g.restore();
}

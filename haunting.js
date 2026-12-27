const hauntingDuration = 2.1;

// One draw per descent, never a fresh roll on every floor. The actor reference
// is visual only: the route, passenger count and crossing deadlines stay intact.
function planHaunting(stops, reduced, random = Math.random) {
  if (reduced) return null;
  const roll = random();
  const chance = [0.24, 0.30, 0.36, 0.46, 0.56, 0.64][stops[0].chapter ?? 2];
  if (roll >= chance) return null;
  const inside = roll < chance/2;
  const quiet = (s) =>
    !s.phantom && !s.snare && !s.bait &&
    !s.incident &&
    !s.actors.some(
      (a) => a.falseReflection || a.tail || a.act || a.trip || a.grab || a.seat || a.trail,
    );
  const choices = [];
  for (let i = 2; i < stops.length - 2; i++) {
    const s = stops[i];
    const next = stops[i + 1];
    if (s.floor - next.floor < 3 || !quiet(s) || !quiet(next)) continue;
    const actor = s.actors.find((a) => a.kind !== "H");
    if (inside) {
      if (actor) continue;
    } else {
      // Only follow visitors with matching close-up and full-body poses.
      if (!actor ||
          (actor.role == null && !["doll", "teke"].includes(actor.form)))
        continue;
    }
    choices.push({ index: i, actor });
  }
  if (!choices.length) return null;
  const pick = (list) => list[Math.floor(random() * list.length)];
  const { index, actor } = pick(choices);
  const returns = [];
  if (actor) {
    // The distant figure must never trick a player into abandoning someone
    // on a safe floor. It can only appear behind an existing visible threat.
    for (let i = index + 2; i <= index + 4 && i < stops.length - 1; i++) {
      const s = stops[i];
      if (quiet(s) && s.actors[0].kind === "G" && !s.actors[0].entry)
        returns.push(i);
    }
  }
  return {
    kind: inside ? "reflection" : "follower",
    index,
    actor,
    side: actor?.lane || actor?.entry?.side || (random() < 0.5 ? -1 : 1),
    offset: random(),
    echo: returns.length ? pick(returns) : null,
  };
}

// Resolve the choice only once the doors have actually shut. A capture,
// impact or electrical fault always wins, and cancels any later sighting.
function startHaunting(plan, departure, impact, duration, sealedAt) {
  if (impact || !["watch", "leave"].includes(departure.type)) return null;
  if (plan.actor?.kind === "M" && sealedAt < plan.actor.reveal) return null;
  // Stay clear of the departing sill and the final brake sound.
  const earliest = 0.63;
  const slack = duration - earliest - hauntingDuration - 0.45;
  if (slack < 0) return null;
  const start = earliest + plan.offset * Math.min(1, slack);
  return { ...plan, start };
}

function hauntingFrame(plan, index, elapsed) {
  if (plan?.index !== index || plan.start == null) return null;
  const age = elapsed - plan.start;
  if (age < 0 || age >= hauntingDuration) return null;
  return { ...plan, age };
}

if (typeof module !== "undefined")
  module.exports = { planHaunting, startHaunting, hauntingFrame };

// The crawler's spread hand and forearm, mirrored around the wrist. The
// fingertips catch first and leave the sill just after the face slips away.
function grippingHand(g, side, age) {
  const lift = smooth(age / 0.36);
  const slip = smooth((age - 1.28) / 0.68);
  g.save();
  g.translate(side * 6, 293 + 157 * (1 - lift) + 13 * age + 151 * slip);
  g.rotate(side * (0.13 - 0.23 * slip));
  g.scale(-side * 0.9, -0.9);
  g.filter = "brightness(0.66) saturate(0.65)";
  g.drawImage(art.ghosts, 706, 937, 115, 248, -56, -171, 115, 248);
  g.restore();
}

// Compose once per visitor so the dark backing and face fade as one layer.
// Keep the edges of the original portrait crops in deep shadow.
const glassFaces = new WeakMap();
function hauntingPortrait(actor) {
  const key = actor || art.scares;
  if (glassFaces.has(key)) return glassFaces.get(key);
  const image = document.createElement("canvas");
  image.width = 320;
  image.height = 540;
  const g = image.getContext("2d");
  g.translate(160, 200);
  glassPortrait(g, actor || { form: "doll" });
  const shade = g.createLinearGradient(0, -116, 0, -50);
  shade.addColorStop(0, "#050505");
  shade.addColorStop(1, "#05050500");
  g.fillStyle = shade;
  g.fillRect(-160, -200, 320, 150);
  g.globalCompositeOperation = "destination-in";
  if (actor) {
    const hair = g.createLinearGradient(0, -200, 0, -118);
    hair.addColorStop(0, "transparent");
    hair.addColorStop(1, "#000");
    g.fillStyle = hair;
  } else {
    const mist = g.createRadialGradient(0, 0, 55, 0, 0, 155);
    mist.addColorStop(0, "#000");
    mist.addColorStop(1, "transparent");
    g.fillStyle = mist;
  }
  g.fillRect(-160, -200, 320, 540);
  glassFaces.set(key, image);
  return image;
}

// Draw behind the existing panes, before the grime, seals and school sash.
// The shaft keeps moving behind the reflection, but the follower blocks it.
function hauntedPane(g, frame) {
  const { actor, side, age } = frame;
  g.save();
  paneClip(g);
  g.scale(1 / layout.aspect, 1);
  if (actor) {
    const rise = smooth((age - 0.09) / 0.42);
    const fall = smooth((age - 1.17) / 0.86);
    g.save();
    g.globalAlpha = rise * (1 - fall);
    g.translate(-side * (14 - 13 * rise), 164 + 148 * (1 - rise) + 218 * fall);
    g.rotate(side * (0.1 + 0.04 * Math.sin(age * 5) - 0.24 * fall));
    g.scale(0.84, 0.84);
    g.filter = "brightness(0.8)";
    g.drawImage(hauntingPortrait(actor), -160, -200);
    g.restore();
    grippingHand(g, side, age);
  } else {
    // The head materializes in the dark glass at ear height. A second,
    // much weaker image catches the back surface of the old pane.
    const fade = smooth(age / 0.82) * (1 - smooth((age - 1.39) / 0.53));
    g.translate(side * (50 - 54 * smooth(age / 1.48)), 185 - age * 7);
    g.scale(-0.73, 0.73);
    g.rotate(-0.09 * side);
    for (const offset of [6, 0]) {
      g.save();
      g.translate(offset, 0);
      g.globalAlpha = fade * (offset ? 0.09 : 0.48);
      g.drawImage(hauntingPortrait(), -160, -200);
      g.restore();
    }
  }
  g.restore();
}

// A second silhouette passes between the cabin lamp and the steel doors.
function cabinShadow(g, frame) {
  const { age, side } = frame;
  const opacity = smooth((age - 0.78) / 0.5) * (1 - smooth((age - 1.69) / 0.41));
  if (opacity <= 0) return;
  g.save();
  g.globalAlpha = 0.64 * opacity;
  g.filter = "brightness(0) blur(7px)";
  g.translate(480 + side * (357 - 342 * smooth((age - 0.74) / 1.45)), 89);
  g.scale(side * 1.65 / layout.aspect, 1.65);
  g.drawImage(art.ghosts, 0, 0, 400, 410, -181, 0, 400, 410);
  g.restore();
}

function distantFollower(g, plan, time) {
  const { actor, side } = plan;
  if (time < 0.33 || time > 1.88) return;
  const fade = smooth((time - 0.33) / 0.35) * (1 - smooth((time - 1.29) / 0.59));
  const crawling = actor.role == null && actor.form === "teke";
  const pose = actor.role != null
    ? castFrame(actor, 0, !actor.mask)
    : crawling
      ? [art.visitors, 0, 610, 384, 414]
      : dollFrame(0, true);
  g.save();
  actorSpace();
  g.globalAlpha = fade * 0.82;
  sprite(pose, 480 + side * 56, 320, crawling ? 55 : 98, 0.59, g);
  g.restore();
}

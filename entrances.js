// Keep the room, the figure and the sound source on the same side of the hall.
function entrancePose(a, time) {
  const e = a.entry;
  if (!e) return null;
  const ease = (t) => {
    const u = Math.max(0, Math.min(t, 1));
    return u * u * (3 - 2 * u);
  };
  if (e.type === "ceiling") {
    const drift = 1 - ease((time - 0.65) / (a.at - 0.86));
    return { lane: a.lane + (e.side * 2.2 - a.lane) * drift, ceiling: true };
  }
  const age = time - e.start;
  const elapsed = time - e.emerge;
  const swing =
    e.type === "hand"
      ? 0.46 * ease(age / 0.46) + 0.54 * ease((age - 0.72) / 0.48)
      : ease(age / 0.89);
  const out = ease(elapsed / 1.56);
  const [near] = roomBounds(e);
  return {
    age,
    swing,
    elapsed,
    visible: elapsed >= 0,
    // Start inside the jamb, cross the threshold, then face the lift.
    near,
    out,
    offset: e.side * (300 - near + 24 - 68 * ease(elapsed / 0.5)) * (1 - out),
    lane: a.lane * out + e.side * (1 - out),
    light: 0.42 + 0.58 * ease(elapsed / 0.6),
  };
}
if (typeof module !== "undefined") module.exports = { entrancePose };

// Near and far edges of each room in the 600 × 540 hall projection.
// Work in mirrored coordinates so the wall is always on our left.
function roomBounds(entry) {
  const right = entry.side > 0;
  return entry.type === "hand"
    ? right
      ? [51, 102, 107, 146, 531, 470]
      : [100, 143, 137, 171, 476, 419]
    : right
      ? [5, 86, 69, 133, 505, 439]
      : [84, 154, 96, 155, 463, 402];
}
function room(g, image, entry, pose) {
  const { age, swing } = pose;
  if (age <= 0) return;
  const wood = entry.type === "hand",
    right = entry.side > 0;
  const [near, far, lintel, top, sill, bottom] = roomBounds(entry);
  const width = far - near;
  const gap = width * swing;
  const edge = far - gap;
  g.save();
  g.translate(right ? 780 : 180, 0);
  if (right) g.scale(-1, 1);
  g.save();
  g.beginPath();
  g.moveTo(near, lintel);
  g.lineTo(far, top);
  g.lineTo(far, bottom);
  g.lineTo(near, sill);
  g.closePath();
  g.clip();
  const voidLight = g.createLinearGradient(near, 0, far, 0);
  voidLight.addColorStop(0, wood ? "#382423" : "#1f2423");
  voidLight.addColorStop(0.33, "#0c090a");
  voidLight.addColorStop(0.92, "#030203");
  voidLight.addColorStop(1, "#272120");
  g.fillStyle = voidLight;
  g.fillRect(near, 0, width, 540);
  // Retain the grain, hinges, and handle of the original panel.
  // A hospital door slides into the wall. A room door swings into darkness.
  if (edge > near) {
    const sx = 2 + ((right ? 600 - far : near) * 623) / 600;
    g.save();
    if (right) {
      g.translate(edge + near, 0);
      g.scale(-1, 1);
    }
    const dx = wood || right ? near : near - gap;
    const dw = wood ? width - gap : width;
    g.beginPath();
    g.rect(near, 0, width - gap, 540);
    g.clip();
    g.drawImage(
      image,
      sx,
      wood ? 629 : 2,
      (width * 623) / 600,
      623,
      dx,
      0,
      dw,
      540,
    );
    g.restore();
    g.fillStyle = "rgba(6,3,3," + swing * (wood ? 0.84 : 0.28) + ")";
    g.fillRect(near, 0, width - gap, 540);
    g.fillStyle = "#59483c";
    g.fillRect(edge - 2, 0, 2, 540);
  }
  g.fillStyle = wood ? "#5d4139" : "#45504a";
  g.fillRect(far - 2, 0, 2, 540);
  g.restore();
  g.save();
  g.globalAlpha = swing;
  const spill = g.createRadialGradient(far, bottom, 0, far, bottom, 166);
  spill.addColorStop(0, wood ? "#a651343b" : "#abbeb438");
  spill.addColorStop(1, "#18090600");
  g.fillStyle = spill;
  g.beginPath();
  g.moveTo(near, sill);
  g.lineTo(far, bottom);
  g.lineTo(far + 186, bottom + 18);
  g.lineTo(near + 120, sill + 36);
  g.fill();
  g.restore();
  if (wood && age < 1.26) reachFromRoom(g, far, age);
  g.restore();
}

// A bent elbow pushes through the gap. Each finger hooks back in sequence.
function reachFromRoom(g, edge, age) {
  const extend =
    smooth((age - 0.24) / 0.44) * (1 - smooth((age - 0.95) / 0.29));
  if (extend <= 0) return;
  g.save();
  g.translate(edge, 284);
  g.beginPath();
  g.rect(-18, -90, 180, 200);
  g.clip();
  g.translate(-118 * (1 - extend), 5 * Math.sin(age * 8));
  g.rotate(0.14 * Math.sin(age * 7) - 0.12);
  const skin = g.createLinearGradient(0, -13, 0, 16);
  skin.addColorStop(0, "#c1b9a0");
  skin.addColorStop(0.28, "#8b8173");
  skin.addColorStop(0.67, "#63594e");
  skin.addColorStop(1, "#29201f");
  g.fillStyle = skin;
  g.strokeStyle = "#181213";
  g.lineWidth = 2;
  const arm = new Path2D(
    "M-22 -9 Q10 -18 26 -11 L59 -5 Q74 -16 84 -10 L88 9 Q80 15 60 7 Q24 21 -22 20Z",
  );
  g.stroke(arm);
  g.fill(arm);
  g.save();
  g.clip(arm);
  g.globalAlpha = 0.54;
  g.rotate(-Math.PI / 2);
  g.drawImage(art.ghosts, 84, 299, 22, 63, -20, -25, 40, 120);
  g.globalAlpha = 1;
  g.drawImage(art.ghosts, 109, 163, 32, 99, -24, -29, 44, 54);
  g.restore();
  g.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4;
    let x = thumb ? 66 : 82,
      y = thumb ? -7 : i * 6 - 9;
    let angle = thumb ? -1.12 : (i - 1.5) * 0.23;
    const curl = smooth((age - 0.6 - i * 0.045) / 0.21);
    for (let joint = 0; joint < 3; joint++) {
      if (joint) angle += 0.23 + 0.71 * curl;
      const length = [14, 10, 8][joint] * (1 - Math.abs(1 - i) * 0.1);
      const nx = x + Math.cos(angle) * length,
        ny = y + Math.sin(angle) * length;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.lineWidth = 8 - joint * 1.55;
      g.strokeStyle = "#201617";
      g.stroke();
      g.lineWidth -= 2;
      g.strokeStyle = joint === 2 ? "#79645a" : "#aca08a";
      g.stroke();
      x = nx;
      y = ny;
    }
  }
  const shade = g.createLinearGradient(-15, 0, 65, 0);
  shade.addColorStop(0, "#050304fa");
  shade.addColorStop(0.64, "#0d09093b");
  shade.addColorStop(1, "#10090a00");
  g.fillStyle = shade;
  g.fill(arm);
  g.restore();
}

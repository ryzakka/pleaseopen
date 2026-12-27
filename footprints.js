// A few uneven pressure marks, rather than a continuous shoe silhouette.
// Keep the grain fixed while the water dries. Each impression is sampled
// through the same low-resolution display as the floor beneath it.
const wetSoles = [];
function wetSole(variant) {
  if (wetSoles[variant]) return wetSoles[variant];
  const stamp = document.createElement("canvas");
  stamp.width = 40;
  stamp.height = 76;
  const g = stamp.getContext("2d");
  let seed = 831 + variant;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Heel, outside edge, ball and uneven toe pads. Leave a dry arch.
  g.translate(20, 38);
  g.fillStyle = "#060406";
  for (const [x, y, w, h, angle] of [
    [0, -21, 8, 11, -0.15],
    [6, -10, 3.4, 10, -0.12],
    [8, 0, 3.5, 8, -0.15],
    [1, 8, 12, 7, -0.34],
    [-6, 11, 6.1, 6.5, 0.2],
    [-9, 25, 4.2, 5.3, 0.24],
    [-1, 24, 2.7, 4, 0.12],
    [5, 22, 2.2, 3.3, 0],
    [10, 19, 1.9, 2.8, -0.15],
    [14, 15, 1.5, 2.2, -0.3],
  ]) {
    g.beginPath();
    g.ellipse(x + noise() - 0.5, y, w, h, angle, 0, 2 * Math.PI);
    g.fill();
  }

  // Broken, low glints only on the edge facing the corridor light.
  // The rest absorbs light while leaving the tile pattern visible.
  const ink = g.getImageData(0, 0, stamp.width, stamp.height);
  const p = ink.data;
  const row = stamp.width * 4;
  for (let i = p.length - 4; i >= 2 * row; i -= 4) {
    if (!p[i + 3]) continue;
    const edge = !p[i + 3 - 2 * row];
    if (edge && noise() < 0.68) {
      p[i] = 92;
      p[i + 1] = 89;
      p[i + 2] = 85;
    }
    p[i + 3] *= noise() < 0.1 ? 0.12 : 0.65 + noise() * 0.35;
  }
  g.putImageData(ink, 0, 0);
  wetSoles[variant] = stamp;
  return stamp;
}

function drawFootprints(g, trail, time) {
  for (const [i, step] of trail.entries()) {
    const age = time - step.at;
    if (age < 0) break;
    if (age > 1.85) continue;
    const size = step.size;
    const fresh = smooth(age / 0.09) * (1 - smooth((age - 0.66) / 1.19));
    g.save();
    g.translate(480 + step.side * size * 24, step.y);
    g.scale(step.side * size, size * (0.42 + size * 0.27));
    g.rotate(-0.10 - 0.055 * Math.sin(i * 4));
    g.globalAlpha = fresh * (0.61 + size * 0.23);
    g.drawImage(wetSole(i % 4), -20, -38);
    g.restore();
  }
}

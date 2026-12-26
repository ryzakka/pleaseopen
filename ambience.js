// Ambient events use the building clock, independent of the NPC clock.
// The same floor and time produce the same image during a door transition.
function hallBeat(hall, floor, seconds) {
  const period = 2.85 + (floor % 4) * 0.22;
  const first = 1.65 + (floor % 7) * 0.17;
  if (hall === 1)
    return { cycle: seconds >= first ? 0 : -1, age: seconds - first };
  const cycle = Math.floor((seconds - first) / period);
  return { cycle, age: seconds - first - period * cycle, period };
}
if (typeof module !== "undefined") module.exports = { hallBeat };

const atmosphere = (() => {
  const tau = Math.PI * 2;
  function pool(g, x, y, w, h, color, amount) {
    g.save();
    g.translate(x, y);
    g.scale(w, h);
    const light = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, color);
    light.addColorStop(1, "transparent");
    g.fillStyle = light;
    g.globalAlpha *= amount;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  // A hanging cage pivots at the fixed ceiling rose. The original ceiling
  // either side of it fills the space exposed behind the swinging bulb.
  function fixture(g, time, floor) {
    const swing =
      Math.sin(time * 2.65 + floor) * (0.18 + 0.06 * Math.cos(time * 1.3));
    g.save();
    g.translate(481, 24);
    g.drawImage(art.halls, 242, 656, 46, 69, -22, 0, 44, 60);
    g.rotate(swing);
    g.fillStyle = "#100e0b";
    g.fillRect(-2, -3, 4, 15);
    g.translate(0, 10);
    g.beginPath();
    g.moveTo(-6, -1);
    g.lineTo(-11, 14);
    g.bezierCurveTo(-26, 25, -19, 54, 0, 54);
    g.bezierCurveTo(19, 54, 26, 25, 11, 14);
    g.lineTo(6, -1);
    g.clip();
    g.drawImage(art.halls, 289, 655, 52, 67, -25, -1, 50, 58);
    g.restore();
    pool(g, 481 - 43 * swing, 66, 106, 98, "#ffb15c", 0.21);
    pool(g, 480 - 305 * swing, 440, 48, 152, "#f1b569", 0.17);
    pool(g, 480 + 630 * swing, 215, 240, 270, "#090607", 0.36);
    const signal = 0.5 + 0.5 * Math.sin(time * 2.4);
    pool(g, 418, 215, 48, 35, "#ec351a", 0.29 * signal);
  }

  // Let a drop gather, fall, then spread as two rings on the wet tiles.
  function leak(g, hall, beat) {
    const x = hall === 0 ? 568 : 606,
      y = hall === 0 ? 423 : 438;
    const start = hall === 0 ? 39 : 110;
    const s = beat.age - beat.period;
    pool(g, x, y, 74, 14, "#090e13", 0.64);
    pool(g, x, y, 17, 9, "#e9d1a4", 0.2);
    if (s > -1.12) {
      const p = Math.max(0, 1 + s / 0.64);
      const h = start + (y - start) * p * p;
      g.fillStyle = "#d9e0d9b8";
      g.fillRect(x - 1.2, h - 14 * p, 2.4, 3 + 14 * p);
      g.fillStyle = "#c7bf9a73";
      g.fillRect(x, y + Math.min(12, (y - h) * 0.2), 2, 4);
    }
    for (const delay of [0, 0.14]) {
      const u = (beat.age - delay) / 0.89;
      if (u < 0 || u >= 1) continue;
      const r = 47 * Math.sqrt(u);
      g.save();
      g.globalAlpha = (1 - u) * 0.5;
      g.lineWidth = 1.6;
      g.strokeStyle = "#d9cab0";
      g.beginPath();
      g.ellipse(x, y, r, r * 0.21, 0, 0, tau);
      g.stroke();
      g.restore();
    }
  }

  // A loose inventory slip curls as the draft carries it off the shelf.
  function paper(g, beat, side) {
    if (beat.age < 0) return;
    const u = Math.min(1, beat.age / 2.34);
    const turn = u * 13;
    const height = 156 * Math.max(0, 1 - 1.55 * u);
    const x = 480 + side * (213 - 358 * smooth(u) + 20 * Math.sin(turn));
    const y = 428 + u * 56;
    pool(g, x, y, 40, 8, "#050507", 0.7 * (1 - height / 160));
    g.save();
    g.translate(x, y - height);
    g.rotate(0.46 * Math.sin(turn) * Math.min(1, height / 60) - 0.11);
    g.scale(
      side,
      0.28 + 0.68 * Math.abs(Math.cos(turn)) * Math.min(1, height / 70),
    );
    g.globalAlpha = smooth(u / 0.06) * (1 - 0.48 * smooth((u - 0.64) / 0.36));
    const curl = 6 * Math.sin(turn);
    g.fillStyle = "#a4967a";
    g.beginPath();
    g.moveTo(-24, -13);
    g.quadraticCurveTo(0, -13 + curl, 23, -14);
    g.lineTo(27, 14);
    g.quadraticCurveTo(0, 11 + curl, -23, 15);
    g.fill();
    g.fillStyle = "#493d33";
    for (let i = 0; i < 3; i++)
      g.fillRect(-18, i * 6 - 8 + curl * 0.45, 29 - i * 4, 2);
    g.fillStyle = "#79331c";
    g.fillRect(11, 0, 8, 8);
    g.restore();
  }

  function rain(g, time) {
    g.save();
    g.beginPath();
    for (const x of [372, 428, 486, 542]) {
      g.rect(x, 184, 48, 28);
      g.rect(x, 222, 48, 105);
    }
    g.clip();
    g.strokeStyle = "#c5d4dc70";
    g.lineWidth = 1.25;
    g.beginPath();
    for (let i = 0; i < 66; i++) {
      const y =
        175 + ((((i * 97 + time * (152 + (i % 4) * 53)) % 180) + 180) % 180);
      const x = 369 + ((i * 61) % 244) - y * 0.06;
      g.moveTo(x, y);
      g.lineTo(x - 1, y + 6 + (i % 9));
    }
    g.stroke();
    g.restore();
    const sweep = 0.5 + 0.5 * Math.sin(time * 0.94);
    pool(g, 520, 244, 84, 83, "#ffe6b0", 0.19 * sweep);
    pool(g, 527, 409, 30, 103, "#fff4c7", 0.15 * sweep);
  }

  function draw(g, level, time, reduced) {
    if (reduced) return;
    const { hall, floor } = level;
    if (hall === 3) return rain(g, time);
    const beat = hallBeat(hall, floor, time);
    if (hall === 2) fixture(g, time, floor);
    if (hall === 1) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.8 + floor);
      pool(g, 480, 226, 35, 26, "#fa2d12", 0.56 * pulse);
      pool(g, 480, 364, 16, 72, "#df3016", 0.23 * pulse);
      paper(g, beat, floor % 2 ? 1 : -1);
    } else leak(g, hall, beat);
    if (hall !== 2) {
      const power =
        0.5 + 0.28 * Math.sin(time * 3 + floor) + 0.22 * Math.cos(time * 6.3);
      pool(g, 480, 44, 165, 72, "#d9e0cb", power * 0.25);
      pool(g, 486, 457, 37, 132, "#cacbb7", power * 0.14);
    }
    // Only dust drifting through the near pool of light catches the eye.
    g.save();
    g.fillStyle = "#eddcb7";
    for (let i = 0; i < 32; i++) {
      const phase = floor + i * 2.37;
      const f = (i * 0.617 + time * (0.047 + 0.015 * (i % 4)) + 1) % 1;
      const x =
        335 +
        ((i * 73 + i * i * 11 + floor * 31) % 284) +
        Math.sin(phase + time * 0.68) * 22;
      const size = 1.2 + (i % 4) * 0.58;
      g.globalAlpha =
        0.46 *
        Math.sin(f * Math.PI) ** 2 *
        (0.7 + 0.3 * Math.sin(phase + time * 2));
      g.fillRect(x, 27 + f * 233, size, size);
    }
    g.restore();
  }
  return { draw };
})();

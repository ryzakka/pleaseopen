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
// The power cut takes wall time, never time from a rescue or a reveal.
// Return fractional frame time to the simulation on the first frame back.
const outageDuration = 2.32;
function outageStep(time, dt, elapsed, at) {
  const paused = Math.min(
    outageDuration - elapsed,
    Math.max(0, time + dt - at),
    dt,
  );
  return { time: time + dt - paused, elapsed: elapsed + paused };
}
function outageDarkness(age) {
  if (age <= 0 || age >= outageDuration) return 0;
  const ramp = (a, b) => {
    const u = Math.min(1, Math.max(0, (age - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  // A brownout, a single weak restrike, then 1.2 seconds with no light.
  return (
    0.82 * ramp(0, 0.14) -
    0.65 * ramp(0.16, 0.29) +
    0.83 * ramp(0.32, 0.54) -
    ramp(1.74, outageDuration)
  );
}
if (typeof module !== "undefined")
  module.exports = { hallBeat, outageStep, outageDuration, outageDarkness };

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

  // The paper lantern in the old lodging house swings on its cable.
  function fixture(g, time, floor) {
    const swing = Math.sin(time * 2.3 + floor) * 0.15;
    g.save();
    g.translate(484, 41);
    g.drawImage(art.blocks, 564, 41, 46, 76, -29, 4, 58, 102);
    g.rotate(swing);
    g.fillStyle = "#0f0b05";
    g.fillRect(-1.8, -1, 3.6, 61);
    g.beginPath();
    g.ellipse(0, 78, 26, 23, 0, 0, tau);
    g.clip();
    g.drawImage(art.blocks, 610, 76, 38, 36, -27, 55, 54, 47);
    g.restore();
    pool(g, 484 - 78 * swing, 118, 108, 100, "#f09d53", 0.22);
    pool(g, 480 - 305 * swing, 437, 50, 146, "#ebb36a", 0.19);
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

  // Tint the fixtures, their reflected streaks and one wall separately.
  // Keep the moving people outside this pass so their expressions stay readable.
  const lamps = {
    amber: ["#ffaf61", "#200d04"],
    moon: ["#7ab6ff", "#051329"],
    jade: ["#86dfc2", "#031816"],
    red: ["#ff4632", "#270109"],
    ash: ["#ced7e0", "#11131b"],
  };
  function lighting(g, level, time, reduced) {
    const { side = 1, light = "ash", floor, chapter, hall } = level;
    const [bulb, shade] = lamps[light];
    const intensity = reduced ? 1 : 0.95 + 0.05 * Math.sin(time * 2.7 + floor);
    const top =
      hall === 4 && chapter === 3
        ? [-203, 81]
        : hall === 5 && chapter === 0
          ? [22, 62]
          : [0, 45];
    const x = 480 + side * 206;
    g.save();
    const falloff = g.createLinearGradient(480 - side * 300, 0, x, 0);
    falloff.addColorStop(0, "#01010980");
    falloff.addColorStop(0.65, shade + "2d");
    falloff.addColorStop(1, shade + "09");
    g.fillStyle = falloff;
    g.fillRect(180, 0, 600, 540);
    g.globalCompositeOperation = "screen";
    pool(g, 480 + top[0], top[1], 144, 108, bulb, intensity * 0.29);
    pool(g, x, 97, 162, 236, bulb, intensity * 0.23);
    pool(g, x - side * 42, 470, 59, 140, bulb, 0.12 * intensity);
    pool(g, 480 + top[0] * 0.53, 438, 28, 127, bulb, 0.13 * intensity);
    g.restore();
  }

  function incident(g, level, time) {
    const { kind, at } = level.incident;
    const age = time - at,
      side = level.side;
    if (age < 0 || age > 1.78) return;
    if (kind === "signal") {
      // A slow emergency beacon washes over the empty end of the hall.
      const x = 480 + side * Math.sin(age * 3.5 - 1.5) * 224;
      const pulse = Math.sin((Math.PI * age) / 1.78) ** 2;
      pool(g, x, 106, 196, 228, "#ff1b0b", 0.59 * pulse);
      pool(g, x, 432, 52, 141, "#e31810", 0.43 * pulse);
    } else if (kind === "shadow") {
      // A shadow with a trailing hand crosses the far wall and its reflection.
      const u = smooth(age / 1.48);
      const x = 480 + side * (u * 400 - 200);
      const alpha = Math.sin(Math.PI * u) ** 0.5;
      g.save();
      g.globalAlpha = alpha;
      pool(g, 480, 241, 164, 162, "#99b6b3", 0.24);
      pool(g, x, 309, 43, 92, "#010107", 0.8);
      g.translate(x, 216 + Math.sin(age * 12) * 3);
      g.scale(side, 1);
      g.fillStyle = "#030307";
      g.fill(
        new Path2D(
          "M-12 6 Q-18 -23 1 -22 Q15 -21 10 3 L7 9 L17 17 L30 64 L21 66 L12 41 L16 85 L6 85 L4 110 H-3 L-5 78 L-17 110 H-25 L-17 81 L-22 77 L-13 31 L-28 54 L-50 60 L-55 55 L-34 45 L-20 15 L-6 10 Z",
        ),
      );
      g.restore();
    }
  }

  function draw(g, level, time, reduced) {
    const { hall, floor, ambience } = level;
    if (level.chapter === 10) return mineAir(g,level,time,reduced);
    if (level.chapter === 9) {
      if (hall !== 3) lighting(g, level, time, reduced);
      return drawSiteWeather(g, level, time, reduced);
    }
    if (hall === 3) {
      if (!reduced) rain(g, time);
      return;
    }
    lighting(g, level, time, reduced);
    if (reduced) return;
    if (level.incident) incident(g, level, time);
    const beat = hallBeat(hall, floor, time);
    if (level.chapter === 0 && hall === 1) fixture(g, time, floor);
    if (ambience === "furnace") {
      const flux = 0.28 + 0.08 * Math.sin(time * 8) + 0.06 * Math.sin(time * 15);
      pool(g, 246, 279, 176, 138, "#ff5811", flux);
      pool(g, 275, 479, 76, 142, "#fe671e", flux * 0.78);
      g.save();
      g.fillStyle = "#ffb259";
      for (let i = 0; i < 22; i++) {
        const age = (i * 0.37 + time * (0.6 + (i % 4) * 0.17)) % 1;
        g.globalAlpha = 0.72 * Math.sin(Math.PI * age);
        g.fillRect(212 + (i * 17) % 74 + 36 * age,
          292 - age * (53 + (i % 5) * 9), 1.3, 2.6);
      }
      g.restore();
    } else if (ambience === "steam") {
      const valve = Math.exp(-(((time - 1.37) / 0.7) ** 2));
      for (let i = 0; i < 8; i++) {
        const age = (time * 0.76 + i * 0.125) % 1;
        pool(g, 663 - 118 * age, 112 - 82 * age, 18 + 68 * age, 14 + 45 * age,
          "#c7d6d7", (0.06 + 0.14 * valve) * Math.sin(age * Math.PI));
      }
    } else if (ambience === "press") {
      // The lamp dips on the same three strokes as the press in the audio.
      const stroke = time - 0.72;
      if (stroke >= 0 && stroke < 5.4) {
        g.save();
        g.globalAlpha = 0.22 * Math.exp(-9 * (stroke % 1.88));
        g.fillStyle = "#07070b";
        g.fillRect(180, 0, 600, 540);
        g.restore();
      }
    } else if (hall === 1 || ambience === "paper") {
      paper(g, hallBeat(1, floor, time), level.side);
    } else if (["pipe", "bath", "boiler", "laundry"].includes(ambience))
      leak(g, hall, beat);
    if (ambience === "rain") {
      const left = level.chapter === 0 ? 204 : 189;
      g.save();
      g.strokeStyle = "#c0dcff66";
      g.beginPath();
      for (let i = 0; i < 63; i++) {
        const x = left + ((i * 47) % 128),
          y = (i * 29 + time * (218 + (i % 5) * 30) + 540) % 313;
        if (y < 0.54 * (x - left) || y > 310 - (x - left) * 0.48) continue;
        g.moveTo(x, y);
        g.lineTo(x - 2, y + 9);
      }
      g.stroke();
      g.restore();
    }
    if (["arcade", "neon", "till", "xray", "relay"].includes(ambience)) {
      const power =
        0.45 +
        0.33 * Math.sin(time * 2.5 + floor) +
        0.19 * Math.sin(time * 4.1);
      const color =
        ambience === "xray"
          ? "#9acbff"
          : ambience === "relay"
            ? "#ff3211"
            : "#a769ff";
      pool(g, 267, 184, 92, 90, color, power * 0.32);
      pool(g, 347, 443, 49, 124, color, power * 0.19);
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

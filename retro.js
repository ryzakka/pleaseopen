// Original console-style 15-bit output. Work at full resolution for animation
// and visibility tests, then sample the complete scene onto one pixel grid.
function makeDisplay(screen, scene, tall) {
  screen.width = tall ? 324 : 480;
  const { width: w, height: h } = screen;
  const out = screen.getContext("2d", {
    alpha: false,
    willReadFrequently: true,
  });
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = new Float32Array(w * h);
  const vignette = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const radius = ((x * 2) / w - 1) ** 2 + ((y * 2) / h - 1) ** 2;
      vignette[i] = 1 - 0.17 * radius * radius;
      dither[i] =
        (bayer[(y % 4) * 4 + (x % 4)] - 7.5) * 0.48 + (y % 2 ? -1 : 1);
    }
  }
  // The toe keeps the end of the corridor dark without erasing clothing.
  const ramp = new Float32Array(256);
  for (let i = 0; i < 256; i++) ramp[i] = Math.max(0, 1.025 * i - 6);
  return () => {
    out.drawImage(scene, 480 - w, 0, w * 2, h * 2, 0, 0, w, h);
    const image = out.getImageData(0, 0, w, h);
    const p = image.data;
    for (let i = 0, j = 0; i < p.length; i += 4, j++) {
      const r = p[i],
        g = p[i + 1],
        b = p[i + 2];
      const l = (r * 3 + g * 4 + b) >> 3;
      const v = vignette[j];
      const level = ramp[l] * v + dither[j] + 4;
      const chroma = v * (r > 1.6 * g && r > 65 ? 0.82 : 0.52);
      // Cold steel in the shadows, yellowed fluorescent highlights.
      p[i] = ((level + (r - l) * chroma) >> 3) * 8 + 2;
      p[i + 1] = ((level + (g - l) * chroma - 0.6) >> 3) * 8 + 2;
      p[i + 2] = ((level + (b - l) * chroma - l * 0.038) >> 3) * 8 + 5;
    }
    out.putImageData(image, 0, 0);
  };
}

// Two split-flap drums behind smoked glass. Each drum turns only
// when its digit changes, with the old lower flap visible at first.
let previousFloor, drumTick;
function drawIndicator(value) {
  const panel = document.getElementById("led"),
    g = panel.getContext("2d");
  const old = previousFloor ?? value;
  previousFloor = value;
  const start = performance.now();
  cancelAnimationFrame(drumTick);
  const display = [null, fluorescent, marquee, wardSign, schoolDial][chapter];
  if (display) {
    g.save();
    display(g, value);
    g.restore();
    return;
  }
  function paint(now) {
    const p = reduced || old === value ? 1 : Math.min(1, (now - start) / 168);
    g.fillStyle = "#0c0a08";
    g.fillRect(0, 0, 252, 144);
    g.fillStyle = "#281913";
    g.fillRect(5, 12, 55, 120);
    g.save();
    g.shadowColor = "#ff7015";
    g.shadowBlur = 17;
    g.fillStyle = "#ffab5a";
    g.beginPath();
    g.moveTo(10, 56);
    g.lineTo(55, 56);
    g.lineTo(32, 91);
    g.fill();
    g.restore();
    g.font = "110px Anton";
    g.textAlign = "center";
    for (let i = 0; i < 2; i++) {
      const x = 67 + i * 92;
      const card = (digit, top, k = 1) => {
        g.save();
        g.translate(x, 72);
        g.scale(1, k);
        g.beginPath();
        g.roundRect(0, top ? -65 : 1, 86, 64, 6);
        g.clip();
        const enamel = g.createLinearGradient(0, -65, 0, 65);
        enamel.addColorStop(0, "#201c19");
        enamel.addColorStop(0.45, "#574d40");
        enamel.addColorStop(0.51, "#1a1511");
        enamel.addColorStop(1, "#352b23");
        g.fillStyle = enamel;
        g.fillRect(0, -68, 86, 136);
        g.fillStyle = top ? "#ffe4ab" : "#dcb878";
        g.fillText(digit, 43, 48);
        g.restore();
      };
      card(value[i], true);
      card(p === 1 ? value[i] : old[i], false);
      if (old[i] !== value[i] && p < 1) {
        const front = p < 0.5;
        card(front ? old[i] : value[i], front, Math.abs(Math.cos(Math.PI * p)));
      }
      g.fillStyle = "#070504";
      g.fillRect(x, 70, 86, 4);
      for (const dx of [0, 77]) {
        g.fillStyle = "#8f805e";
        g.fillRect(x + dx, 63, 9, 17);
        g.fillStyle = "#27221d";
        g.fillRect(x + dx, 69, 9, 8);
      }
    }
    if (p < 1) drumTick = requestAnimationFrame(paint);
  }
  paint(start);
}

// The tower has a vacuum fluorescent display. Each stroke is a separate
// phosphor bar so unlit segments remain faintly visible through the lens.
function fluorescent(g, value) {
  const segments = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  g.fillStyle = "#071516";
  g.fillRect(0, 0, 252, 144);
  g.shadowColor = "#54efd6";
  g.shadowBlur = 10;
  g.fillStyle = "#9bf3dd";
  for (const y of [37, 63])
    g.fill(new Path2D("M9 " + y + " l24 19 24 -19 v13 l-24 19 -24 -19 Z"));
  const bars = [
    [0, 0],
    [65, 0, 1],
    [65, 54, 1],
    [0, 108],
    [0, 54, 1],
    [0, 0, 1],
    [0, 54],
  ];
  for (let i = 0; i < 2; i++) {
    g.save();
    g.translate(84 + 88 * i, 17);
    g.transform(1, 0, -0.07, 1, 0, 0);
    bars.forEach(([x, y, vertical], bit) => {
      const lit = segments[value[i]] & (1 << bit);
      g.save();
      g.translate(x, y);
      if (vertical) {
        g.rotate(Math.PI / 2);
        g.scale(54 / 65, 1);
      }
      g.shadowBlur = lit ? 9 : 0;
      g.fillStyle = lit ? "#8cffec" : "#132a29";
      g.fill(new Path2D("M2 0 L9 -6 H56 L63 0 L56 6 H9 Z"));
      g.restore();
    });
    g.restore();
  }
}
function marquee(g, value) {
  const glyphs = [
    [14, 17, 19, 21, 25, 17, 14],
    [4, 12, 4, 4, 4, 4, 14],
    [14, 17, 1, 2, 4, 8, 31],
    [30, 1, 1, 14, 1, 1, 30],
    [2, 6, 10, 18, 31, 2, 2],
    [31, 16, 16, 30, 1, 17, 14],
    [14, 16, 16, 30, 17, 17, 14],
    [31, 1, 2, 4, 8, 8, 8],
    [14, 17, 17, 14, 17, 17, 14],
    [14, 17, 17, 15, 1, 1, 14],
    [4, 4, 4, 21, 14, 4, 0],
  ];
  g.fillStyle = "#180910";
  g.fillRect(0, 0, 252, 144);
  g.shadowColor = "#ff3e43";
  [10, ...value].forEach((digit, k) => {
    for (let i = 0; i < 35; i++) {
      const lit = glyphs[digit][Math.floor(i / 5)] & (16 >> (i % 5));
      g.fillStyle = lit ? "#ffb688" : "#372021";
      g.shadowBlur = lit ? 10 : 0;
      g.beginPath();
      g.arc(
        14 + 82 * k + 15 * (i % 5),
        21 + Math.floor(i / 5) * 17,
        5.9,
        0,
        2 * Math.PI,
      );
      g.fill();
    }
  });
}
function wardSign(g, value) {
  g.fillStyle = "#c9dac2";
  g.fillRect(0, 0, 252, 144);
  g.fillStyle = "#215343";
  g.fillRect(0, 0, 68, 144);
  g.fillStyle = "#e3edd0";
  g.fillRect(27, 19, 14, 43);
  g.fillRect(12, 33, 44, 15);
  g.fill(new Path2D("M28 80H40V103H55L34 127L13 103H28Z"));
  g.textAlign = "center";
  g.font = "112px Anton";
  g.fillStyle = "#173831";
  g.fillText(value, 156, 121, 153);
  g.fillRect(224, 21, 10, 10);
  for (let y = 0; y < 144; y += 4) g.fillRect(0, y, 252, 0.42);
}
// A school clock face with an advancing needle and a number window.
function schoolDial(g, value) {
  g.fillStyle = "#bba57a";
  g.fillRect(0, 0, 252, 144);
  g.save();
  g.translate(126, 135);
  g.strokeStyle = "#463329";
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, 0, 118, Math.PI, 2 * Math.PI);
  g.stroke();
  for (let i = 0; i <= 50; i++) {
    g.save();
    g.rotate((i - 25) * 0.059);
    g.fillStyle = "#392820";
    g.fillRect(-1.7, -117, 3.4, i % 5 ? 10 : 21);
    g.restore();
  }
  g.rotate((Number(value) - 25) * 0.059);
  g.fillStyle = "#8f2119";
  g.fill(new Path2D("M-7 0 L-4 -96 L-10 -96 L0 -117 L10 -96 L4 -96 L7 0Z"));
  g.restore();
  g.fillStyle = "#201c17";
  g.fillRect(60, 55, 132, 89);
  g.fillStyle = "#ffe0a0";
  g.font = "78px Anton";
  g.textAlign = "center";
  g.fillText(value, 126, 132, 115);
}

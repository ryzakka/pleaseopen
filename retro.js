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

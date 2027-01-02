// Original console-style 15-bit output. Work at full resolution for animation
// and visibility tests, then sample the complete scene onto one pixel grid.
function makeDisplay(screen, scene, aspect, film = false, rows = 360) {
  screen.height = rows;
  screen.width = Math.round(400 * aspect * screen.height / 360);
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
      vignette[i] = 1 - 0.086 * radius * radius;
      dither[i] =
        (bayer[(y % 4) * 4 + (x % 4)] - 7.5) * 0.48 + (y % 2 ? -1 : 1);
    }
  }
  // The toe keeps the end of the corridor dark without erasing clothing.
  const ramp = new Float32Array(256);
  for (let i = 0; i < 256; i++) ramp[i] = Math.max(0, 1.025 * i - 6);
  return () => {
    const sw =
      state === "caught" ? (540 * cab.clientWidth) / cab.clientHeight : 600;
    out.fillStyle = "#060304";
    out.fillRect(0, 0, w, h);
    if (film) out.drawImage(scene, 0, 0, w, h);
    else out.drawImage(scene, 480 - sw / 2, 0, sw, 540, 0, 0, w, h);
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

// Smoked seven-segment floor display. Sample the original rusty mounting
// plate from the cover, then draw the live digits inside the glass recess.
const segmentMasks = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
function drawIndicator(value, ascending = false, display = document.getElementById("led"), basement = ascending) {
  const g = display.getContext("2d");
  g.save();
  g.fillStyle = "#090909";
  g.fillRect(0, 0, 320, 112);
  g.translate(17, 0);
  g.shadowColor = "#ff5200";
  g.shadowBlur = 9;
  g.fillStyle = "#ff9a3e";
  g.fill(new Path2D(ascending ? "M14 69H50L32 43Z" : "M24 43H67L45 69Z"));
  if (basement && value!=="00") {
    g.font="bold 48px Mono";
    g.fillText("B",59,72);
  }
  g.shadowBlur = 0;
  g.translate(-5, 5);
  g.scale(1.18, 0.91);

  g.fillStyle = "#100908";
  g.fillRect(73, 16, 175, 81);
  const bloom = g.createRadialGradient(164, 52, 8, 164, 52, 97);
  bloom.addColorStop(0, "#7622055e");
  bloom.addColorStop(1, "#47100a00");
  g.fillStyle = bloom;
  g.fillRect(73, 16, 175, 81);
  // Fine unlit traces remain visible beside the orange filament.
  for (let i = 0; i < 2; i++) {
    const mask = value[i] === "-" ? 64 : segmentMasks[value[i]];
    g.save();
    g.translate(108 + 55 * i, 25);
    g.transform(1, 0, -0.052, 1, 0, 0);
    [
      [0, 0],
      [39, 0, 1],
      [39, 31, 1],
      [0, 62],
      [0, 31, 1],
      [0, 0, 1],
      [0, 31],
    ].forEach(([x, y, up], k) => {
      const on = mask & (1 << k);
      g.save();
      g.translate(x, y);
      if (up) {
        g.rotate(Math.PI / 2);
        g.scale(31 / 39, 1);
      }
      const path = new Path2D("M1 0 L5 -3.4 H34 L38 0 L34 3.4 H5 Z");
      if (on) {
        g.shadowColor = "#ff2d00";
        g.shadowBlur = 16;
        g.fillStyle = "#f3370a";
        g.fill(path);
        g.shadowColor = "#ff4100";
        g.shadowBlur = 7;
      }
      g.fillStyle = on ? "#ff9a3e" : "#321510";
      g.fill(path);
      if (on) {
        g.fillStyle = "#ffdda1";
        g.fillRect(5, -0.85, 29, 1.7);
      }
      g.restore();
    });
    g.restore();
  }
  g.fillStyle = "#0907093a";
  for (let y = 16; y < 96; y += 4) g.fillRect(73, y, 175, 1);
  g.globalAlpha = 0.12;
  g.drawImage(art.cover, 1129, 80, 20, 39, 73, 16, 175, 81);
  g.restore();
}
if (typeof module !== "undefined") module.exports = { segmentMasks };

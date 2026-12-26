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

// Amber incandescent dot matrix in the elevator's annunciator.
function drawIndicator(value) {
  const panel = document.getElementById("led");
  const g = panel.getContext("2d");
  const glyphs = [
    [14, 17, 19, 21, 25, 17, 14],
    [4, 12, 4, 4, 4, 4, 14],
    [14, 17, 1, 2, 4, 8, 31],
    [30, 1, 1, 14, 1, 1, 30],
    [2, 6, 10, 18, 31, 2, 2],
    [31, 16, 16, 30, 1, 1, 30],
    [6, 8, 16, 30, 17, 17, 14],
    [31, 1, 2, 4, 8, 8, 8],
    [14, 17, 17, 14, 17, 17, 14],
    [14, 17, 17, 15, 1, 2, 12],
    [0, 0, 31, 31, 14, 4, 0],
  ];
  g.clearRect(0, 0, panel.width, panel.height);
  [10, Number(value[0]), Number(value[1])].forEach((id, i) => {
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 5; x++) {
        const lit = glyphs[id][y] & (16 >> x);
        g.fillStyle = lit ? "#ffcc89" : "#261b13";
        g.fillRect((i * 6 + x) * 6 + 1, y * 6 + 1, 4, 4);
      }
  });
}

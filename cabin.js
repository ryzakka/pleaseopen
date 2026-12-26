// All measurements use the same units as the 600 × 540 sliding doors.
// In portrait, move the two side panels above and below the full doorway.
function cabinLayout(width, height) {
  const tall = width < height;
  const span = tall ? 648 : 960;
  // The floor plate is always above the lintel. Keep the entire opening
  // visible, including on short landscape screens and squat tablets.
  const scale = Math.min(width / span, height / (tall ? 982 : 616));
  const w = width / scale,
    h = height / scale,
    x = (w - span) / 2;
  const y = tall ? (h - 540) * 0.43 : 66 + (h - 616) * 0.46;
  const header = y - (tall ? Math.min(y * 0.49, 110) : 36);
  const consoleY = tall ? (y + 540 + h + 72) / 2 : y + 350;
  const origin = w / 2;
  const cap = tall ? Math.min(200, h - y - 540 - 106) : 158;
  const centered = (cx, cy, bw, bh) => [cx - bw / 2, cy - bh / 2, bw, bh];
  return {
    tall,
    scale,
    w,
    h,
    x,
    y,
    header,
    consoleY,
    view: [x, y, span, 540],
    readout: tall
      ? centered(origin, header, 246, 86)
      : centered(origin, header, 147, 51.45),
    close: tall
      ? centered(origin, consoleY, 254, cap)
      : centered(x + 872, consoleY, 132, cap),
    count: tall
      ? centered(origin - 210, consoleY + 12, 128, 96)
      : centered(x + 88, y + 369, 112, 86),
    tools: tall
      ? centered(origin + 214, header, 150, 75)
      : centered(x + 872, y + 36, 114, 49),
    hint: tall
      ? centered(origin, y + 597, 604, 58)
      : centered(origin, y + 500, 568, 50),
  };
}
if (typeof module !== "undefined") module.exports = { cabinLayout };

function fitCabin(cab, elevator) {
  const { clientWidth: width, clientHeight: height } = cab;
  if (!width || !height) return;
  const layout = cabinLayout(width, height);
  const { scale, tall } = layout;
  cab.classList.toggle("portrait", tall);
  cab.style.setProperty("--u", scale + "px");
  for (const key of ["view", "readout", "count", "close", "tools", "hint"]) {
    const elem = cab.querySelector(key === "tools" ? ".tools" : "#" + key);
    const [x, y, w, h] = layout[key];
    Object.assign(elem.style, {
      top: y * scale + "px",
      left: x * scale + "px",
      width: w * scale + "px",
      height: h * scale + "px",
    });
  }
  elevator.surround(cab.querySelector("#shell"), layout);
  return layout;
}

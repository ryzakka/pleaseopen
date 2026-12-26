// All measurements use the same units as the 600 × 540 sliding doors.
// In portrait, move the two side panels above and below the full doorway.
function cabinLayout(width, height) {
  const tall = width < height;
  const span = tall ? 648 : 960;
  // Leave room for both service plates and the prompt on short tablets.
  const scale = Math.min(width / span, height / (tall ? 982 : 540));
  const w = width / scale,
    h = height / scale;
  const x = (w - span) / 2,
    y = (h - 540) * (tall ? 0.43 : 0.5);
  const header = y - Math.min(y * 0.49, 123);
  const consoleY = y + 540 + (h - y - 540 + 72) / 2;
  const origin = w / 2;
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
      ? centered(origin, header, 242, 104)
      : centered(x + 874, y + 171, 108, 106),
    close: tall
      ? centered(origin, consoleY, 280, 132)
      : centered(x + 874, y + 391, 108, 92),
    tools: tall
      ? centered(origin + 213, header, 158, 78)
      : centered(x + 874, y + 44, 116, 51),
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
  for (const key of ["view", "readout", "close", "tools", "hint"]) {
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

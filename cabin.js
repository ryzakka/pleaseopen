// Keep the door nearly full height. Narrow windows get a horizontal
// console at the sill instead of placing a second panel over the door.
function cabinLayout(width, height) {
  const tall = width / height < 1.26;
  const scale = tall ? Math.min(width / 380, height / 490) : height / 554;
  const w = width / scale,
    h = height / scale;
  const bar = tall ? 78 : 0;
  const vh = h - bar - 11;
  const vw = Math.min(vh * 0.765, w - (tall ? 30 : 274));
  const center = w / 2 - (tall ? 0 : 15);
  const panel = center + vw / 2 + 81;
  const left = center - vw / 2 - 66;
  const bottom = h - bar / 2;
  const rect = (cx, cy, bw, bh) => [cx - bw / 2, cy - bh / 2, bw, bh];
  const keyHeight = Math.max(61, 44 / scale);
  return {
    tall,
    scale,
    w,
    h,
    bar,
    center,
    panel,
    left,
    view: [center - vw / 2, 0, vw, vh],
    readout: tall
      ? rect(w / 2 - 125, bottom, 99, 46)
      : rect(panel, 103, 96, 52),
    count: tall ? rect(w / 2 - 27, bottom, 91, 42) : rect(left, 408, 92, 41),
    close: tall
      ? rect(w / 2 + 109, bottom, 138, 57)
      : rect(panel, 365, 102, keyHeight),
    tools: tall ? rect(w - 53, 26, 90, 38) : rect(left, 45, 92, 39),
    hint: rect(
      center,
      vh - (tall ? 33 : 36),
      Math.min(vw, tall ? 390 : 395),
      34,
    ),
    // Horizontal units per vertical unit for the old 600 x 540 landing.
    aspect: (vw * 540) / (vh * 600),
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

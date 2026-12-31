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
  // Floating icons use screen-sized hit targets even in short landscape.
  const unit = Math.min(1.32, Math.max(1, height / 620)) / scale;
  const edge = 8 * unit;
  // Fit the counter to the space left of the console or the doorway.
  const counterSpace = tall ? w / 2 - 72 : center - vw / 2 - 3;
  const meter = Math.min(unit, Math.max(.82, width / 400) / scale, counterSpace / 106);
  const keySize = Math.max(64, 44 / scale);
  const displayX = tall ? w / 2 - 14 : panel;
  const displayY = tall ? bottom + 9 : 103;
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
    readout: rect(displayX, displayY, tall ? 85 : 96, tall ? 38 : 52),
    cabSite: rect(displayX, displayY - (tall ? 32 : 40), tall ? 90 : 100, 16),
    destinations: tall
      ? rect(w / 2 + 58, bottom, 51, 51)
      : rect(panel, 248, 98, 232),
    count: [17 * meter, h - 45 * meter, 88 * meter, 32 * meter],
    meter,
    close: tall
      ? rect(w / 2 + 120, bottom, 68, 68)
      : rect(panel, 415, keySize, keySize),
    tools: [edge, edge, 91 * unit, 44 * unit],
    unit,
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
// Keep the installed keys fixed throughout a run. At the lobby there is
// no further call. Compact panels show one numbered key in the same place.
function floorPanel(stops, index, tall) {
  const call = stops[index + 1];
  const next = (call?.phantom ? stops[index + 2] : call)?.floor ?? null;
  return {
    next,
    numbers: tall
      ? [next ?? stops[index].floor]
      : stops.filter((stop) => !stop.phantom).map((stop) => stop.floor),
  };
}
if (typeof module !== "undefined") module.exports = { cabinLayout, floorPanel };

// Use the same safe-area rectangle and the same two corner anchors for
// every scene, even when its painting uses a different coordinate system.
function fitHud(cab, layout) {
  const { scale, meter, unit } = layout;
  cab.style.setProperty("--meter", meter * scale + "px");
  cab.style.setProperty("--hud", unit * scale + "px");
  for (const key of ["count","tools"]) {
    const elem = cab.querySelector(key === "tools" ? ".tools" : "#count");
    if (!elem) continue; // Rehearsals have their own back control.
    const [x, y, w, h] = layout[key];
    Object.assign(elem.style, {
      left: x * scale + "px", top: y * scale + "px",
      width: w * scale + "px", height: h * scale + "px",
    });
  }
}

function fitCabin(cab, elevator) {
  const { clientWidth: width, clientHeight: height } = cab;
  if (!width || !height) return;
  const layout = cabinLayout(width, height);
  const { scale, tall } = layout;
  cab.classList.toggle("portrait", tall);
  cab.style.setProperty("--u", scale + "px");
  fitHud(cab,layout);
  for (const key of [
    "view",
    "cabSite",
    "readout",
    "destinations",
    "close",
    "hint",
  ]) {
    const elem = cab.querySelector("#" + key);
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

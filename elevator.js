// Door positions along the track. The motor takes up slack, drags at two
// worn joints and hits the end stop before the latch settles.
const doorTrack = [
  [0, 0],
  [0.04, 0.007],
  [0.09, 0.055],
  [0.14, 0.059],
  [0.29, 0.3],
  [0.34, 0.316],
  [0.51, 0.56],
  [0.59, 0.6],
  [0.72, 0.816],
  [0.82, 0.906],
  [0.9, 1],
  [0.935, 0.984],
  [0.97, 0.998],
  [1, 1],
];
function panelMotion(progress, side, reduced) {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  if (reduced) return progress * progress * (3 - 2 * progress);
  // The two panels have slightly different play in their guides.
  const u = progress + side * 0.012 * Math.sin(Math.PI * progress);
  for (let i = 1; i < doorTrack.length; i++) {
    const [end, b] = doorTrack[i];
    if (u <= end) {
      const [start, a] = doorTrack[i - 1];
      return a + ((b - a) * (u - start)) / (end - start);
    }
  }
  return 1;
}

// A short, damped suspension response. Keep interaction targets stationary.
function cabMotion(time, moving, duration, doorTime, reduced) {
  if (reduced) return { x: 0, y: 0, roll: 0 };
  const kick = (age, rate) =>
    age < 0 || age > 0.7 ? 0 : Math.sin(age * rate) * Math.exp(-age * 8);
  let x = 0,
    y = 0;
  if (moving) {
    const load = Math.min(1, time * 5, Math.max(0, duration - time) * 5);
    x = load * (0.8 * Math.sin(time * 22) + 0.4 * Math.sin(time * 61));
    y =
      load * (1.05 * Math.sin(time * 34) + 0.5 * Math.cos(time * 72)) +
      4 * kick(time, 24) -
      3 * kick(time - duration + 0.2, 25);
  } else {
    // Door engagement, rollers and the final impact.
    y = -3.7 * kick(time, 25) + 1.45 * kick(doorTime - 0.31, 55);
    x = 1.7 * kick(doorTime, 45) + 1.1 * kick(doorTime - 0.57, 49);
  }
  const hit = kick(doorTime - 0.9, 46);
  return { x: x + 3.1 * hit, y: y + 1.3 * hit, roll: (x + hit) * 0.00085 };
}
// A failing fluorescent tube fades, briefly tries to relight, then recovers.
function lampDip(time, at, reduced) {
  if (reduced || at == null || time <= at || time >= at + 1.52) return 0;
  const age = time - at;
  const ramp = (from, to) => {
    const t = Math.max(0, Math.min(1, (age - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  return (
    ramp(0, 0.31) *
    (1 - 0.34 * ramp(0.33, 0.52) + 0.23 * ramp(0.53, 0.71)) *
    (1 - ramp(0.78, 1.52))
  );
}
// The same service lift recurs in all five buildings. The cover supplies
// the steel, welds, glass rims, warning notice and lamp. Only the gasket,
// patina and fitted hardware change between locations.
const doorGlass = { width: 174, height: 443, top: 41, inset: 11 };
const cabinModels = [
  {
    glass: { ...doorGlass, shape: "wired" },
    lamp: "#ffc493",
    wash: "#783614",
    sway: 1.38,
  },
  {
    glass: { ...doorGlass, width: 172, shape: "bevel" },
    lamp: "#bed6e0",
    wash: "#355068",
    sway: 0.61,
  },
  {
    glass: { ...doorGlass, width: 178, shape: "arch" },
    lamp: "#ffc787",
    wash: "#844322",
    sway: 0.92,
  },
  {
    glass: { ...doorGlass, width: 175, shape: "capsule" },
    lamp: "#c2dfcf",
    wash: "#386656",
    sway: 0.74,
  },
  {
    glass: { ...doorGlass, width: 176, shape: "sash" },
    lamp: "#eab688",
    wash: "#6b3420",
    sway: 1.12,
  },
];
function panePath(g, glass, pad) {
  const { width, top, height, shape } = glass;
  const x = width / 2 - pad,
    y = top + pad,
    h = height - 2 * pad;
  g.beginPath();
  if (shape === "bevel") {
    const c = 11;
    g.moveTo(-x + c, y);
    g.lineTo(x - c, y);
    g.lineTo(x, y + c);
    g.lineTo(x, y + h - c);
    g.lineTo(x - c, y + h);
    g.lineTo(-x + c, y + h);
    g.lineTo(-x, y + h - c);
    g.lineTo(-x, y + c);
    g.closePath();
  } else
    g.roundRect(
      -x,
      y,
      x * 2,
      h,
      shape === "arch" ? [22, 22, 1, 1] : shape === "capsule" ? 16 : 1,
    );
}

// Accelerate and brake for the same length of time on each run.
// A long descent then has a steady cruising speed between landings.
function rideDuration(floors) {
  return 1.35 + 0.62 * floors;
}
function rideProgress(elapsed, duration) {
  const t = Math.max(0, Math.min(elapsed, duration));
  const ramp = Math.min(0.92, duration / 2);
  const coast = duration - ramp;
  if (t < ramp) return (t * t) / (2 * ramp * coast);
  if (t > coast) return 1 - (duration - t) ** 2 / (2 * ramp * coast);
  return (t - ramp / 2) / coast;
}
if (typeof module !== "undefined")
  module.exports = {
    panelMotion,
    cabMotion,
    lampDip,
    rideProgress,
    rideDuration,
    doorGlass,
    cabinModels,
  };

// The doors and shaft are cached separately. Only the world behind the glass
// moves vertically, and each window moves with its own sliding panel.
function makeElevator(metal, atlas, cover, model) {
  const { glass, lamp, wash, sway } = cabinModels[model];
  const detail = (g, sx, sy, sw, sh, x, y, w, h) =>
    g.drawImage(cover, sx, sy, sw, sh, x, y, w, h);
  function patina(g, x, y, w, h) {
    g.save();
    g.globalCompositeOperation = "color";
    g.globalAlpha = [0.13, 0.28, 0.22, 0.29, 0.18][model];
    g.fillStyle = wash;
    g.fillRect(x, y, w, h);
    g.restore();
  }
  const panelWidth = 300;
  const jamb = 480 - panelWidth;
  const storey = 720;
  function surface(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext("2d");
  }
  function grad(g, x, y, dx, dy, colors) {
    const fill = g.createLinearGradient(x, y, x + dx, y + dy);
    colors.forEach((color, i) =>
      fill.addColorStop(i / (colors.length - 1), color),
    );
    return fill;
  }
  function bolt(g, x, y) {
    g.fillStyle = "#090909";
    g.beginPath();
    g.arc(x, y, 3.6, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = grad(g, x, y - 3, 0, 6, ["#b4aa8d", "#4e4c42", "#161512"]);
    g.beginPath();
    g.arc(x, y, 2.8, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = "#100f0d";
    g.fillRect(x - 2, y, 4, 1);
  }
  function panel(side) {
    const g = surface(panelWidth, 540);
    const center = side ? 127 : 173;
    const { width: w, height: h, top, inset } = glass;
    const left = center - w / 2;
    // Stretch the steel bays independently. The rim stays registered to
    // the pane clip and the two leaves keep their different rust spots.
    const xs = side ? [1309, 1362, 1448, 1508] : [887, 958, 1045, 1096];
    const ys = [148, 220, 559, 845],
      dx = [0, left, left + w, 300],
      dy = [0, top, top + h, 540];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        detail(
          g,
          xs[i],
          ys[j],
          xs[i + 1] - xs[i],
          ys[j + 1] - ys[j],
          dx[i],
          dy[j],
          dx[i + 1] - dx[i],
          dy[j + 1] - dy[j],
        );
      }
    patina(g, 0, 0, 300, 540);
    g.translate(center, 0);
    panePath(g, glass, inset);
    g.clip();
    g.clearRect(-w / 2, 0, w, 540);
    g.translate(-w / 2, top);
    // Smoked inspection glass. Keep the wet floor, shaft numbers, and
    // any faces pressed against the window visible behind the wire.
    g.fillStyle = grad(g, inset, 0, w - inset * 2, 0, [
      "#040506b2",
      "#090a0d3c",
      "#08090639",
      "#010203ae",
    ]);
    g.fillRect(0, 0, w, h);
    g.fillStyle = grad(g, 0, inset, 0, h - 2 * inset, [
      "#02020481",
      "#0b121412",
      "#18151013",
      "#0008",
    ]);
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.12;
    detail(g, xs[1] + 9, 232, 65, 310, 0, 0, w, h);
    g.globalAlpha = 1;
    g.beginPath();
    const pitch = [34, 38, 36, 40, 34][model];
    for (let y = -w; y < h + w; y += pitch) {
      g.moveTo(0, y);
      g.lineTo(w, y + w);
      g.moveTo(0, y);
      g.lineTo(w, y - w);
    }
    g.strokeStyle = "#000000a8";
    g.lineWidth = 2.3;
    g.stroke();
    g.translate(0, -0.95);
    g.strokeStyle = "#b1a08288";
    g.lineWidth = 1.17;
    g.stroke();
    if (model === 4) {
      for (const y of [104, h - 104]) detail(g, xs[1], 549, 85, 10, 0, y, w, 8);
    }
    return g.canvas;
  }
  function shaft(cold) {
    const g = surface(500, storey);
    g.fillStyle = "#080b0b";
    g.fillRect(0, 0, 500, storey);
    g.globalAlpha = 0.46;
    g.drawImage(metal, 0, 330, 310, 600, 0, 0, 500, storey);
    g.globalAlpha = 1;
    for (const x of [60, 95, 186, 204, 293, 310, 384, 406]) {
      const w = x % 3 === 0 ? 7 : 13;
      g.fillStyle = grad(g, x, 0, w, 0, [
        "#050705",
        "#5c594b",
        "#202523",
        "#040505",
      ]);
      g.fillRect(x, 0, w, storey);
    }
    for (const y of [0, 330, 509, 671]) {
      g.fillStyle = grad(g, 0, y, 0, 43, [
        "#69614c",
        "#10100d",
        "#282922",
        "#0a0b0a",
        "#020301",
      ]);
      g.fillRect(0, y, 500, 43);
      for (let x = 64; x < 440; x += 26) bolt(g, x, y + 14);
    }
    g.fillStyle = "#070907";
    for (let y = 390; y < 499; y += 9) g.fillRect(98, y, 87, 6);
    // Maintenance hatch, diagonal warning stripes, and a backplate
    // for the painted floor number seen through the left pane.
    g.fillStyle = "#0b0b0a";
    g.fillRect(83, 132, 121, 119);
    g.fillStyle = grad(g, 0, 135, 0, 111, [
      "#827661",
      "#353632",
      "#282926",
      "#524e43",
    ]);
    g.fillRect(85, 134, 117, 114);
    g.fillStyle = "#161815";
    g.fillRect(89, 138, 109, 106);
    for (const x of [94, 193]) for (const y of [143, 239]) bolt(g, x, y);
    g.save();
    g.beginPath();
    g.rect(0, 513, 500, 21);
    g.clip();
    g.fillStyle = "#161513";
    g.fillRect(0, 513, 500, 21);
    g.fillStyle = "#99723e";
    for (let x = -30; x < 500; x += 38) {
      g.beginPath();
      g.moveTo(x, 534);
      g.lineTo(x + 20, 513);
      g.lineTo(x + 37, 513);
      g.lineTo(x + 17, 534);
      g.fill();
    }
    g.restore();
    const glow = g.createRadialGradient(353, 202, 4, 353, 202, 176);
    glow.addColorStop(0, cold ? "#b8d3c5" : "#ff682c");
    glow.addColorStop(0.24, cold ? "#6489838a" : "#b4230eab");
    glow.addColorStop(1, "#480b0000");
    g.fillStyle = glow;
    g.fillRect(0, 0, 500, storey);
    g.shadowColor = cold ? "#cee9e0" : "#ff3914";
    g.shadowBlur = 18;
    g.fillStyle = cold ? "#e8f7e2" : "#ffd398";
    g.fillRect(345, 164, 16, 76);
    g.shadowColor = "transparent";
    g.fillStyle = "#281410";
    for (let y = 162; y <= 242; y += 16) g.fillRect(337, y, 32, 3);
    g.globalCompositeOperation = "overlay";
    g.drawImage(metal, 435, 0, 390, 940, 0, 0, 500, storey);
    return g.canvas;
  }
  // All fixed fittings share the same steel surface. At narrow widths
  // the notice and passenger counter flank the key below the sill.
  function surround(screen, layout) {
    const { w, h, y, header, consoleY, tall, readout, close, count } = layout;
    const density = Math.min(1.65, Math.max(1, layout.scale));
    screen.width = Math.round(w * density);
    screen.height = Math.round(h * density);
    const g = screen.getContext("2d");
    g.scale(screen.width / w, screen.height / h);
    const mid = w / 2,
      lo = mid - 300,
      hi = mid + 300;
    const label = ["KURODA", "ASAHI", "MIKADO", "MINATO", "HOSHIKAWA"][model];
    function backing(cx, cy, bw, bh) {
      g.save();
      g.shadowColor = "#000";
      g.shadowOffsetY = 3;
      g.shadowBlur = 6;
      g.fillStyle = "#080707";
      g.fillRect(cx - bw / 2 - 2, cy - bh / 2 - 1, bw + 4, bh + 4);
      g.restore();
      detail(g, 1122, 74, 33, 56, cx - bw / 2, cy - bh / 2, bw * 0.5, bh);
      detail(g, 1248, 74, 33, 56, cx, cy - bh / 2, bw * 0.5, bh);
    }
    // Side walls. Sample only the unoccupied part of the cover. Keep the
    // natural wear at the skirting, and let it fall into shadow at the edges.
    g.fillStyle = "#070708";
    g.fillRect(0, 0, w, h);
    for (const side of [-1, 1]) {
      g.save();
      g.translate(mid + side * 300, 0);
      g.scale(side, 1);
      const span = Math.max(0, mid - 300);
      if (span > 0) {
        detail(g, 1548, 538, 122, 290, 0, 0, span, h);
        detail(g, 1549, 130, 120, 135, 0, y, span, 158);
        detail(g, 1549, 538, 120, 294, 0, y + 158, span, 382);
        g.fillStyle = grad(g, 0, 0, span, 0, [
          "#0000",
          "#00000005",
          "#030204b8",
        ]);
        g.fillRect(0, 0, span, h);
      }
      g.restore();
    }
    // Dark rollers and the continuous brushed steel lintel above the doors.
    detail(g, 853, 141, 35, 713, lo - 29, y - 2, 29, 548);
    detail(g, 1506, 141, 38, 713, hi, y - 2, 29, 548);
    const cap = tall ? y : Math.min(y, 131);
    if (y > cap) detail(g, 1551, 539, 117, 275, lo - 29, 0, 658, y - cap);
    const bottom = y + 540;
    if (h > bottom) {
      detail(g, 1549, 538, 122, 290, lo - 29, bottom, 658, h - bottom);
      detail(g, 875, 844, 644, 16, lo - 25, bottom, 650, 13);
      g.fillStyle = grad(g, 0, bottom, 0, 70, ["#060508b3", "#0000"]);
      g.fillRect(lo - 25, bottom + 13, 650, 70);
    }
    // Reassemble the header around the live numeric display. No baked digits.
    const room = header - readout[3] * 0.5;
    const lampHeight = Math.max(0, Math.min(66, room - 17));
    const lintelTop = y - cap;
    const band = header - lintelTop;
    detail(g, 852, 48, 269, 94, lo - 29, lintelTop, 330, cap);
    detail(g, 1283, 48, 258, 94, mid, lintelTop, 329, cap);
    // Tubular ceiling light above the indicator where there is room.
    if (lampHeight > 24 && band > readout[3] / 2 + 29) {
      const cy = lintelTop + (band - readout[3] / 2) * 0.5;
      const lh = Math.min(lampHeight, (band - readout[3] / 2) * 0.9);
      const lw = Math.min(474, lh * 11.8);
      const light = g.createRadialGradient(mid, cy, 0, mid, cy, lw * 0.72);
      light.addColorStop(0, lamp + "62");
      light.addColorStop(1, lamp + "00");
      g.fillStyle = light;
      g.fillRect(lo - 29, lintelTop, 658, cap);
      detail(g, 971, 8, 458, 42, mid - lw / 2, cy - lh / 2, lw, lh);
    }
    patina(g, 0, 0, w, h);
    if (tall) {
      // A recessed service panel holds the controls under the sill.
      const top = consoleY - close[3] / 2 - 15;
      const edge = mid - 303;
      g.fillStyle = grad(g, 0, top, 0, 24, [
        "#060506b0",
        "#100d0b44",
        "#09080620",
      ]);
      g.fillRect(edge, top, 606, h - top);
      g.fillStyle = "#af97834a";
      g.fillRect(edge, top - 2, 606, 1);
      g.strokeStyle = "#0d0908";
      g.lineWidth = 3;
      g.strokeRect(edge, top, 606, h - top + 2);
      for (const x of [edge + 13, edge + 593]) {
        bolt(g, x, top + 13);
        bolt(g, x, h - 12);
      }
    }
    // Small enamel notices and metal speaker grilles from the location art.
    function posting(cx, cy, width) {
      const cuts = [
        [24, 102, 97, 143],
        [49, 154, 70, 95],
        [10, 46, 126, 235],
        [30, 47, 90, 115],
        [15, 134, 116, 116],
      ];
      const [sx, sy, sw, sh] = cuts[model],
        k = atlas.width / 720;
      const height = (width * sh) / sw;
      g.save();
      g.translate(cx, cy);
      g.rotate([-0.033, 0.011, 0, -0.01, 0.025][model]);
      g.shadowColor = "#000";
      g.shadowOffsetY = 3;
      g.shadowBlur = 6;
      g.filter = "saturate(.56) brightness(.82)";
      g.drawImage(
        atlas,
        (144 * model + sx) * k,
        sy * k,
        sw * k,
        sh * k,
        -width / 2,
        -height / 2,
        width,
        height,
      );
      g.restore();
    }
    function warning(cx, cy, width) {
      detail(
        g,
        1564,
        265,
        92,
        144,
        cx - width / 2,
        cy - width * 0.78,
        width,
        width * 1.56,
      );
    }
    function speaker(cx, cy, size) {
      g.save();
      g.beginPath();
      g.arc(cx, cy, size / 2, 0, Math.PI * 2);
      g.clip();
      g.filter = "saturate(.3)";
      g.drawImage(
        metal,
        95,
        28,
        143,
        143,
        cx - size / 2,
        cy - size / 2,
        size,
        size,
      );
      g.restore();
    }
    function plaque(cx, cy, bw) {
      const bh = bw * 0.42;
      backing(cx, cy, bw, bh);
      g.textAlign = "center";
      g.fillStyle = "#cbbdaa";
      g.font = "bold " + bw * 0.121 + "px Mono";
      g.fillText(label, cx, cy - bh * 0.036);
      g.font = bw * 0.098 + "px Mono";
      g.fillStyle = "#b6a897";
      g.fillText("BAB 0" + (model + 1), cx, cy + bh * 0.29);
    }
    const left = mid - 392,
      right = mid + 392;
    if (tall) {
      plaque(mid - 211, header, 141);
      posting(mid + 207, consoleY, model === 2 ? 83 : 102);
      if (h - consoleY > 206) {
        speaker(mid, consoleY + (h - consoleY) * 0.69, 72);
      }
    } else {
      speaker(left, y + 82, 70);
      posting(left, y + 215, model === 2 ? 91 : 107);
      plaque(left, y + 475, 116);
      warning(right, y + 163, 100);
    }
    backing(
      count[0] + count[2] / 2,
      count[1] + count[3] / 2,
      count[2],
      count[3],
    );
    g.fillStyle = "#0b0706d9";
    g.fillRect(
      count[0] + count[2] * 0.21,
      count[1] + count[3] * 0.435,
      count[2] * 0.58,
      count[3] * 0.44,
    );
    const keySize = close[3] * 0.81;
    const kx = close[0] + close[2] / 2;
    g.fillStyle = "#0c0a0b70";
    g.fillRect(
      kx - keySize * 0.5,
      consoleY + close[3] * 0.3,
      keySize,
      close[3] * 0.23,
    );
    if (!tall) detail(g, 1577, 474, 47, 56, right - 26, y + 442, 52, 63);
    const shade = g.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "#03020311");
    shade.addColorStop(0.67, "#03030502");
    shade.addColorStop(1, "#03020569");
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
  }
  const panels = [panel(0), panel(1)],
    walls = [shaft(false), shaft(true)];
  // The red service light in the cover hangs just behind the lintel.
  const bulb = surface(300, 132);
  const spill = bulb.createRadialGradient(150, 17, 5, 150, 17, 118);
  spill.addColorStop(0, "#ff2808af");
  spill.addColorStop(0.33, "#aa110654");
  spill.addColorStop(1, "#49040400");
  bulb.fillStyle = spill;
  bulb.fillRect(0, 0, 300, 132);
  bulb.save();
  bulb.beginPath();
  bulb.roundRect(136, 0, 28, 32, [0, 0, 13, 13]);
  bulb.clip();
  detail(bulb, 1191, 165, 31, 40, 136, 0, 28, 33);
  bulb.restore();
  return {
    model,
    glass,
    sway,
    jamb,
    storey,
    width: panelWidth * 2,
    surround,
    light(g, time, reduced) {
      g.save();
      g.globalAlpha = reduced ? 0.92 : 0.93 + 0.04 * Math.sin(time * 4 + model);
      g.drawImage(bulb.canvas, 330, 0);
      g.restore();
    },
    doors(g, progress, shutting, reduced, hit, drop) {
      g.save();
      // Cast shadows only at the leading edges, never across the windows.
      for (const side of [-1, 1]) {
        const fraction = panelMotion(progress, side, reduced);
        const gap = panelWidth * (shutting ? 1 - fraction : fraction);
        if (gap >= panelWidth) continue;
        const edge = 480 + side * gap;
        g.fillStyle = grad(g, edge, 0, -side * 16, 0, ["#000a", "#0000"]);
        g.fillRect(edge, 0, -side * 16, 540);
        // Keep the seal fixed while the struck panel bows toward the cab.
        g.save();
        g.translate(edge, 210);
        if (hit) {
          const flex = hit.flex * (side === hit.side ? 1 : 0.24);
          g.scale(1 + Math.abs(flex), 1 + Math.abs(flex) * 0.78);
          g.transform(1, side * flex * 0.35, 0, 1, 0, 0);
        }
        g.translate(side * 127, -210);
        if (hit && side === hit.side) pressAgainstGlass(g, hit, drop);
        g.drawImage(
          panels[side < 0 ? 0 : 1],
          side < 0 ? -173 : -127,
          0,
          panelWidth,
          540,
        );
        if (hit) panelDamage(g, hit, side);
        g.restore();
      }
      g.restore();
    },
    // A lamp passing the right pane throws a band of light across
    // the steel surround. Never flash on arrival or during a stop.
    shaftLight(g, position, from, to) {
      const floor = Math.round(position);
      if (floor >= from || floor <= to) return;
      const y = (position - floor) * storey + 202;
      const strength = Math.min(1, (y + 125) / 180, (540 - y) / 115);
      if (strength <= 0) return;
      const spill = g.createRadialGradient(604, y, 50, 604, y, 238);
      spill.addColorStop(0, floor % 3 === 0 ? "#bde0dc45" : "#fb5c154d");
      spill.addColorStop(1, "transparent");
      g.save();
      g.globalAlpha = strength;
      g.globalCompositeOperation = "lighter";
      g.fillStyle = spill;
      g.fillRect(366, y - 238, 476, 476);
      g.restore();
    },
    descend(g, position, from, to, landing, reduced) {
      // Keep the floor markers but suppress scrolling for reduced motion.
      if (reduced) position = Math.round(position);
      // At most two levels intersect the viewport at once.
      for (
        let floor = Math.ceil(position);
        floor >= Math.floor(position);
        floor--
      ) {
        const y = Math.round((position - floor) * storey);
        if (y >= 540 || y <= -storey) continue;
        g.save();
        g.translate(0, y);
        g.drawImage(
          walls[Number(floor % 3 === 0)],
          jamb,
          0,
          panelWidth * 2,
          storey,
        );
        if (floor === from || floor === to) {
          // Keep wet-tile reflections inside the landing as its sill
          // slides past the full length of the glass.
          g.fillStyle = grad(g, 0, 540, 0, 24, [
            "#877b64",
            "#383731",
            "#171815",
            "#35332d",
            "#0a0a08",
          ]);
          g.fillRect(jamb, 540, panelWidth * 2, 24);
          for (let x = jamb + 18; x < jamb + panelWidth * 2; x += 42)
            bolt(g, x, 550);
          g.beginPath();
          g.rect(jamb, 0, panelWidth * 2, 540);
          g.clip();
          landing(floor);
        } else {
          g.font = "64px Anton, sans-serif";
          g.fillStyle = "#d1c69e";
          g.textAlign = "center";
          g.fillText(
            String(floor).padStart(2, "0"),
            480 - panelWidth * 0.43,
            219,
          );
        }
        g.restore();
      }
    },
  };
}

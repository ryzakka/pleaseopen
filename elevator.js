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
const doorGlass = { width: 210, height: 452, top: 35, inset: 14 };

// Columns in interiors.webp follow the same order as the story.
const cabinModels = [
  {
    glass: { ...doorGlass, shape: "wired" },
    trim: ["#ceac82", "#574234", "#271c17"],
    lamp: "#ffe1a2",
    sway: 1.38,
  },
  {
    glass: { width: 170, height: 470, top: 29, inset: 10, shape: "bevel" },
    trim: ["#b7d0d3", "#405767", "#141d26"],
    lamp: "#9de6ff",
    sway: 0.61,
  },
  {
    glass: { width: 218, height: 470, top: 24, inset: 17, shape: "arch" },
    trim: ["#ebc07c", "#764926", "#2e1019"],
    lamp: "#ffb55e",
    sway: 0.92,
  },
  {
    glass: { width: 194, height: 446, top: 23, inset: 13, shape: "capsule" },
    trim: ["#d6e1d1", "#60776f", "#213432"],
    lamp: "#b4ffda",
    sway: 0.74,
  },
  {
    glass: { width: 210, height: 463, top: 31, inset: 16, shape: "sash" },
    trim: ["#c19563", "#62422b", "#211510"],
    lamp: "#ffc87e",
    sway: 1.12,
  },
];
// Both impacts and the physical window use the same path, in coordinates
// relative to the centre line of one sliding panel.
function panePath(g, glass, pad) {
  const { width, top, height, shape } = glass;
  const x = width / 2 - pad,
    y = top + pad,
    h = height - 2 * pad;
  g.beginPath();
  if (shape === "bevel") {
    const cut = 26 - pad * 0.45;
    g.moveTo(-x + cut, y);
    g.lineTo(x - cut, y);
    g.lineTo(x, y + cut);
    g.lineTo(x, y + h - cut);
    g.lineTo(x - cut, y + h);
    g.lineTo(-x + cut, y + h);
    g.lineTo(-x, y + h - cut);
    g.lineTo(-x, y + cut);
    g.closePath();
  } else {
    const radius =
      shape === "arch"
        ? [x, x, 4, 4]
        : shape === "capsule"
          ? x
          : shape === "sash"
            ? 1
            : Math.max(4, 14 - pad);
    g.roundRect(-x, y, x * 2, h, radius);
  }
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
function makeElevator(metal, atlas, model) {
  const { glass, trim: alloy, lamp, sway } = cabinModels[model];
  const [bright, mid, deep] = alloy;
  // Upper row has the notices, lower row is unadorned material.
  function skin(g, x, y, w, h, decorated = false, flip = false) {
    const sw = atlas.width / 5,
      sh = atlas.height / 2;
    g.save();
    g.translate(x + (flip ? w : 0), y);
    if (flip) g.scale(-1, 1);
    g.drawImage(
      atlas,
      model * sw + 3,
      (decorated ? 0 : sh) + 3,
      sw - 6,
      sh - 6,
      0,
      0,
      w,
      h,
    );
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
    skin(g, 0, 0, 300, 540, false, !!side);
    const { width: w, height: h, top, inset } = glass;
    const center = side ? 127 : 173;
    const stripe = (x, y, width, height, vertical = true) => {
      g.fillStyle = grad(g, x, y, vertical ? width : 0, vertical ? 0 : height, [
        "#090707",
        bright,
        mid,
        deep,
        "#070608",
      ]);
      g.fillRect(x, y, width, height);
    };
    g.fillStyle = grad(g, 0, 0, 300, 0, [
      "#000b",
      "#0001",
      "#0000",
      "#0001",
      "#0009",
    ]);
    g.fillRect(0, 0, 300, 540);
    stripe(side ? 0 : 289, 0, 11, 540);
    stripe(side ? 280 : 0, 0, 20, 540);
    if (model === 1) {
      for (let i = 0; i < 4; i++)
        stripe(side ? 223 + i * 9 : 72 - i * 9, 0, 4, 540);
      g.fillStyle = "#7adae7aa";
      g.fillRect(side ? 16 : 281, 38, 3, 446);
    } else if (model === 2) {
      for (const offset of [22, 32, 42])
        stripe(side ? 295 - offset : offset, 0, 5, 540);
      for (const y of [6, 511, 521]) stripe(12, y, 276, 6, false);
      for (let i = -3; i <= 3; i++) {
        g.save();
        g.translate(center, 135);
        g.rotate(i * 0.22);
        stripe(-4, -120 + Math.abs(i) * 4, 8, 54);
        g.restore();
      }
    } else if (model === 3) {
      g.fillStyle = "#174b3f";
      g.fillRect(11, 474, 278, 36);
      stripe(11, 485, 278, 29, false);
      for (const x of [30, 270]) bolt(g, x, 499);
    } else if (model === 4) {
      for (const y of [1, 504]) stripe(12, y, 276, 25, false);
      stripe(side ? 250 : 30, 0, 20, 540);
    } else {
      for (const y of [29, 131, 257, 391, 506]) bolt(g, side ? 268 : 32, y);
      stripe(10, 504, 280, 20, false);
    }
    g.translate(center, 0);
    const rim = (pad, fill) => {
      panePath(g, glass, pad);
      g.fillStyle = fill;
      g.fill();
    };
    g.shadowColor = "#000e";
    g.shadowBlur = 10;
    g.shadowOffsetY = 5;
    rim(-4, "#080708");
    g.shadowColor = "transparent";
    rim(0, grad(g, 0, top, 0, h, [bright, mid, deep, bright]));
    rim(3, grad(g, -w / 2, top, w, 8, [deep, mid, bright, mid, deep]));
    if (model === 2 || model === 4) {
      rim(6, deep);
      rim(9, mid);
      rim(10, bright);
    }
    rim(inset - 4, "#090808");
    rim(inset - 2, grad(g, 0, top, 0, h, ["#070706", deep, bright]));
    if (model === 0 || model === 3) {
      const end = model === 3 ? 98 : 12;
      for (const x of [6 - w / 2, w / 2 - 6])
        for (let i = 0; i < 5; i++)
          bolt(g, x, top + end + (i * (h - 2 * end)) / 4);
    }
    panePath(g, glass, inset);
    g.clip();
    g.clearRect(-w / 2, 0, w, 540);
    g.translate(-w / 2, top);
    const iw = w - 2 * inset,
      ih = h - 2 * inset;

    // The fine wire and the reflection of the ceiling tube are bonded
    // to the glass. Leave the centre clear all the way down to the sill.
    g.fillStyle = grad(g, inset, 0, iw, 0, [
      "#03060699",
      "#07191a0b",
      "#14242609",
      "#0007",
    ]);
    g.fillRect(0, 0, w, h);
    g.fillStyle = grad(g, 0, inset, 0, ih, [
      "#01030566",
      "#99b0ad10",
      "#15212504",
      "#0005",
    ]);
    g.fillRect(0, 0, w, h);
    g.lineWidth = 0.85;
    g.strokeStyle = "#05080a96";
    g.beginPath();
    if (model === 0 || model === 4)
      for (let i = -w; i < h + w; i += model === 0 ? 32 : 48) {
        g.moveTo(0, i);
        g.lineTo(w, i + w);
        g.moveTo(0, i);
        g.lineTo(w, i - w);
      }
    g.stroke();
    if (model === 4)
      for (const y of [104, h - 104]) {
        stripe(0, y, w, 12, false);
      }
    if (model === 2) {
      g.strokeStyle = "#9a6b33";
      g.lineWidth = 5;
      g.beginPath();
      for (let i = -3; i <= 3; i++) {
        g.moveTo(w / 2, 110);
        g.lineTo(w / 2 + i * 46, 3);
      }
      g.moveTo(0, 110);
      g.lineTo(w, 110);
      g.stroke();
    }
    g.globalAlpha = 0.048;
    g.drawImage(metal, 430, 0, 380, 900, 0, 0, w, h);
    g.globalAlpha = 1;
    g.fillStyle = grad(g, 0, inset, 0, 65, [lamp + "47", lamp + "00"]);
    g.fillRect(0, inset, w, 65);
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
  // Paint the switch plate and yellowed safety notice once. Both move
  // with the cab, leaving the real button and indicator easy to tap.
  function cabinWalls(plain) {
    const g = surface(960, 540);
    skin(g, 0, 0, jamb, 540, !plain);
    skin(g, 960 - jamb, 0, jamb, 540);
    for (const x of [jamb - 17, 960 - jamb]) {
      g.fillStyle = grad(g, x, 0, 17, 0, [
        "#040303",
        mid,
        bright,
        deep,
        "#050405",
      ]);
      g.fillRect(x, 0, 17, 540);
    }
    if (plain) return g.canvas;
    g.save();
    g.translate(-2, 0);
    g.fillStyle = "#08080a";
    g.fillRect(802, 83, 146, 414);
    g.fillStyle = grad(g, 805, 85, 0, 405, [bright, mid, deep, bright]);
    g.fillRect(805, 85, 140, 408);
    g.fillStyle = grad(g, 807, 86, 137, 0, [deep, mid, deep, mid, deep]);
    g.fillRect(807, 87, 136, 404);
    g.globalCompositeOperation = "overlay";
    g.globalAlpha = 0.43;
    g.drawImage(metal, 540, 0, 277, 902, 807, 87, 136, 404);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    for (const x of [816, 933]) for (const y of [96, 482]) bolt(g, x, y);
    g.textAlign = "center";
    g.font = "12px Mincho,serif";
    g.fillStyle = "#c5bca7";
    g.fillText("3 号 機", 874, 106);
    intercom(g);
    g.fillStyle = "#141414";
    g.fillRect(824, 324, 101, 2);
    g.fillStyle = "#6e675f";
    g.fillRect(824, 326, 101, 1);
    g.fillStyle = "#b8b19f";
    g.font = "13px Mincho,serif";
    g.fillText("定員  15 名", 874, 468);
    g.restore();

    return g.canvas;
  }
  function notice(g) {
    g.rotate(-0.042);
    g.fillStyle = "#070608";
    g.fillRect(1, 3, 98, 132);
    g.fillStyle = grad(g, 0, 0, 28, 127, ["#90836a", "#c4b9a0", "#84795e"]);
    g.fillRect(0, 0, 98, 132);
    g.fillStyle = "#75251a";
    g.fillRect(6, 6, 86, 24);
    g.fillStyle = "#efdec2";
    g.textAlign = "center";
    g.font = "bold 17px Mincho,serif";
    g.fillText("注  意", 49, 25);
    // Period pictogram warning against touching the sliding doors.
    g.fillStyle = "#2d2521";
    g.beginPath();
    g.roundRect(37, 60, 28, 27, 9);
    g.fill();
    for (const [x, y] of [
      [37, 51],
      [45, 45],
      [53, 47],
      [61, 53],
    ]) {
      g.beginPath();
      g.roundRect(x, y, 5.5, 26, 3);
      g.fill();
    }
    g.beginPath();
    g.moveTo(42, 70);
    g.quadraticCurveTo(24, 53, 27, 65);
    g.lineTo(41, 84);
    g.fill();
    g.fillRect(42, 80, 19, 11);
    g.strokeStyle = "#912011";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(49, 68, 32, 0, 2 * Math.PI);
    g.stroke();
    g.beginPath();
    g.moveTo(26, 45);
    g.lineTo(72, 91);
    g.stroke();
    g.textAlign = "center";
    g.font = "15px Mincho,serif";
    g.fillText("扉に注意", 49, 121);
    g.globalCompositeOperation = "overlay";
    g.globalAlpha = 0.85;
    g.drawImage(metal, 368, 200, 300, 630, 0, 0, 98, 132);
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#90795290";
    g.fillRect(29, -7, 38, 18);
    g.fillRect(31, 124, 38, 15);
  }
  function intercom(g) {
    for (let y = 245; y < 307; y += 8) {
      for (let x = 829; x < 872; x += 8) {
        g.fillStyle = "#6c6962";
        g.fillRect(x, y + 1, 4, 4);
        g.fillStyle = "#080707";
        g.fillRect(x, y, 4, 4);
      }
    }
    // Recessed maintenance key, with a dim pilot lamp.
    const disc = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };
    disc(905, 274, 19, "#0d0a09");
    disc(
      905,
      273,
      16,
      grad(g, 899, 256, 9, 32, ["#ddd6c2", "#4a4741", "#b1a68f"]),
    );
    disc(905, 273, 12, "#211e1b");
    disc(
      905,
      273,
      11,
      grad(g, 900, 262, 8, 22, ["#494137", "#948d7a", "#71695e"]),
    );
    g.fillStyle = "#13100e";
    g.fillRect(903, 266, 4, 15);
    disc(905, 247, 5, "#110b07");
    g.shadowColor = "#ff2517";
    g.shadowBlur = 10;
    disc(905, 247, 3, "#ff4c24");
    g.shadowBlur = 0;
    g.fillStyle = "#c5bca7";
    g.fillText("運転", 905, 308);
  }
  // Extend the steel surround to fit the space outside the animated scene.
  // This is cached at layout time, not painted on every animation frame.
  function surround(screen, layout) {
    const { w, h, x, y, tall, header, consoleY } = layout;
    screen.width = Math.round(w * 0.75);
    screen.height = Math.round(h * 0.75);
    const g = screen.getContext("2d");
    g.scale(screen.width / w, screen.height / h);
    for (let x = 0; x < w; x += 324)
      skin(g, x, 0, 324, h, false, x % 648 !== 0);
    g.fillStyle = grad(g, 0, 0, 0, h, ["#080609b8", "#21181122", "#080609cc"]);
    g.fillRect(0, 0, w, h);
    const center = w / 2;
    function trim(top, height) {
      g.fillStyle = grad(g, 0, top, 0, height, [
        "#030204",
        bright,
        mid,
        "#151312",
        "#080607",
        "#44413d",
        "#050506",
      ]);
      g.fillRect(0, top, w, height);
    }
    function plate(cx, cy, width, height) {
      g.save();
      g.translate(cx - width / 2, cy - height / 2);
      g.fillStyle = "#050406";
      g.fillRect(-4, -4, width + 8, height + 10);
      g.fillStyle = grad(g, 0, 0, 0, height, [bright, mid, bright]);
      g.fillRect(0, 0, width, height);
      g.fillStyle = grad(g, 0, 0, width, 0, [deep, mid, deep, mid, deep]);
      g.fillRect(3, 3, width - 6, height - 6);
      g.globalCompositeOperation = "overlay";
      g.globalAlpha = 0.5;
      g.drawImage(metal, 478, 305, 668, 419, 3, 3, width - 6, height - 6);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      for (const cx of [14, width - 14])
        for (const cy of [14, height - 14]) {
          g.save();
          g.translate(cx, cy);
          g.scale(1.45, 1.45);
          bolt(g, 0, 0);
          g.restore();
        }
      g.restore();
    }
    if (x > 0) {
      for (const pos of [x - 8, w - x]) {
        g.fillStyle = grad(g, pos, 0, 8, 0, ["#080709", "#4b4943", "#090807"]);
        g.fillRect(pos, 0, 8, h);
      }
    }
    trim(y - 14, 14);
    trim(y + 540, 18);
    if (!tall) {
      if (y > 45) {
        g.fillStyle = grad(g, 0, y + 540, 0, y, ["#090707b0", "#080507e6"]);
        g.fillRect(0, y + 559, w, y);
      }
      return;
    }
    // Lintel, fluorescent tube and the overhead annunciator.
    const space = header - 80;
    if (space > 56) {
      g.save();
      g.translate(center, space * 0.52);
      const length = [452, 480, 410, 370, 204][model];
      g.fillStyle = "#100e0d";
      g.fillRect(-length / 2, -22, length, 44);
      g.fillStyle = mid;
      g.fillRect(-length / 2 + 6, -18, length - 12, 36);
      g.shadowColor = lamp;
      g.shadowBlur = 28;
      g.fillStyle = lamp;
      if (model === 2 || model === 4) {
        for (const x of model === 2 ? [-135, 0, 135] : [0]) {
          g.beginPath();
          g.ellipse(x, 0, model === 4 ? 68 : 34, 17, 0, 0, Math.PI * 2);
          g.fill();
        }
      } else if (model === 1) {
        for (const y of [-11, 4]) g.fillRect(-225, y, 450, 7);
      } else {
        g.fillRect(-length / 2 + 15, -12, length - 30, 24);
        g.shadowBlur = 0;
        g.fillStyle = "#28221c88";
        for (let x = 24; x < length - 18; x += model === 3 ? 48 : 24)
          g.fillRect(x - length / 2, -14, model === 3 ? 5 : 2, 30);
      }
      g.restore();
    }
    plate(center, header, 610, 144);
    g.fillStyle = "#100f10";
    g.fillRect(center - 279, header - 49, 140, 98);
    g.fillStyle = bright;
    g.textAlign = "center";
    g.font = "19px Mono";
    g.fillText(
      ["KURODA", "ASAHI", "MIKADO", "MINATO", "HOSHIKAWA"][model],
      center - 209,
      header + 30,
    );
    for (let i = 0; i < 5; i++) {
      g.fillStyle = mid;
      g.fillRect(center - 258, header - 34 + i * 8, 98, 4);
    }
    g.fillStyle = "#141112";
    g.fillRect(center + 130, header - 48, 166, 96);
    // Threshold and lower service plate.
    trim(y + 560, 9);
    const ch = Math.min(230, h - y - 540 - 100);
    plate(center, consoleY, 610, ch);
    g.save();
    g.translate(center - 265, consoleY - 65);
    if (!model) notice(g);
    else {
      // Small framed detail of the posting on the left wall.
      const sw = atlas.width / 5,
        sh = atlas.height / 2;
      g.fillStyle = "#080607";
      g.fillRect(-4, -4, 110, 138);
      g.drawImage(
        atlas,
        (model + 0.09) * sw,
        [0, 0.13, 0.12, 0.08, 0.32][model] * sh,
        sw * 0.82,
        sh * 0.51,
        0,
        0,
        102,
        130,
      );
    }
    g.restore();
    g.save();
    g.translate(center + 154, consoleY - 52);
    g.scale(1.25, 1.25);
    g.translate(-819, -235);
    intercom(g);
    g.restore();
    if (ch > 202) {
      g.fillStyle = "#d0c9b8";
      g.textAlign = "center";
      g.font = "16px Mincho,serif";
      g.fillText("3 号 機     ・     定員 15 名", center, consoleY + 95);
    }
    if (h - consoleY - ch / 2 > 64) trim(h - 26, 24);
  }
  const plain = cabinWalls(true);
  const cabin = cabinWalls();
  const panels = [panel(0), panel(1)],
    walls = [shaft(false), shaft(true)];
  // Cache the reflected light, including the separate pools of the mall lamps.
  const lightMap = surface(960, 215);
  for (const x of [[370], [330, 630], [205, 480, 755], [480], [540]][model]) {
    const glow = lightMap.createRadialGradient(
      x,
      -32,
      10,
      x,
      -32,
      model === 2 ? 191 : 265,
    );
    glow.addColorStop(0, lamp + "62");
    glow.addColorStop(1, lamp + "00");
    lightMap.fillStyle = glow;
    lightMap.fillRect(0, 0, 960, 215);
  }
  return {
    model,
    glass,
    sway,
    light(g, time, reduced) {
      g.save();
      g.globalCompositeOperation = "screen";
      g.globalAlpha = reduced
        ? 0.72
        : 0.72 + 0.08 * Math.sin(time * (model + 4));
      g.drawImage(lightMap.canvas, 0, 0);
      g.restore();
    },
    jamb,
    storey,
    width: panelWidth * 2,
    surround,
    cabin(g, tall) {
      g.drawImage(tall ? plain : cabin, 0, 0);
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

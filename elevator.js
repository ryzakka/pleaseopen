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
  };

// The doors and shaft are cached separately. Only the world behind the glass
// moves vertically, and each window moves with its own sliding panel.
function makeElevator(metal) {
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
    g.drawImage(metal, 400 + side * 436, 0, 436, 941, 0, 0, panelWidth, 540);
    // Work at final resolution so the portrait, scratches and seals
    // stay registered to the same opening even while a panel flexes.
    const { width: w, height: h, top, inset } = doorGlass;
    g.translate((side ? 127 : 173) - w / 2, top);
    const rim = (edge, radius, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(edge, edge, w - edge * 2, h - edge * 2, radius);
      g.fill();
    };
    g.shadowColor = "#000e";
    g.shadowBlur = 8;
    g.shadowOffsetY = 5;
    rim(-3, 14, "#090a09");
    g.shadowColor = "transparent";
    rim(
      0,
      12,
      grad(g, 0, 0, 0, h, ["#c7bfab", "#585342", "#35312c", "#968977"]),
    );
    rim(
      2,
      11,
      grad(g, 0, 0, w, 12, [
        "#282723",
        "#686353",
        "#353430",
        "#545147",
        "#211f1c",
      ]),
    );
    g.globalCompositeOperation = "overlay";
    g.drawImage(metal, 490, 10, 330, 890, 0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    rim(10, 8, "#100f0c");
    rim(12, 7, grad(g, 0, 0, 0, h, ["#060504", "#26261f", "#968e79"]));
    for (const x of [6, w - 6])
      for (const y of [10, 105, 212, h - 105, h - 10]) bolt(g, x, y);
    const iw = w - 2 * inset,
      ih = h - 2 * inset;
    g.beginPath();
    g.roundRect(inset, inset, iw, ih, 5);
    g.clip();
    g.clearRect(0, 0, w, h);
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
    for (let i = -w; i < h + w; i += 32) {
      g.moveTo(0, i);
      g.lineTo(w, i + w);
      g.moveTo(0, i);
      g.lineTo(w, i - w);
    }
    g.stroke();
    g.globalAlpha = 0.048;
    g.drawImage(metal, 430, 0, 380, 900, 0, 0, w, h);
    g.globalAlpha = 1;
    g.fillStyle = grad(g, 0, inset, 0, 65, ["#dddcc92e", "#a5c5c100"]);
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
    const top = jamb / 2;
    g.drawImage(metal, 0, 0, 400, 200, 0, 0, jamb, top);
    g.drawImage(
      metal,
      0,
      200,
      400,
      metal.height - 200,
      0,
      top,
      jamb,
      540 - top,
    );
    g.drawImage(
      metal,
      metal.width - 400,
      0,
      400,
      metal.height,
      960 - jamb,
      0,
      jamb,
      540,
    );

    if (plain) return g.canvas;
    g.save();
    g.translate(-7, 0);
    g.fillStyle = "#08080a";
    g.fillRect(802, 83, 146, 414);
    g.fillStyle = grad(g, 805, 85, 0, 405, [
      "#aba79b",
      "#514d4c",
      "#2d2825",
      "#76716a",
    ]);
    g.fillRect(805, 85, 140, 408);
    g.fillStyle = grad(g, 807, 86, 137, 0, [
      "#353538",
      "#545151",
      "#383839",
      "#242325",
    ]);
    g.fillRect(807, 87, 136, 404);
    g.globalCompositeOperation = "overlay";
    g.globalAlpha = 0.79;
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

    g.save();
    g.translate(22, 168);
    notice(g);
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
    g.drawImage(metal, 1310, 0, 355, 930, 0, 0, w, h);
    g.fillStyle = grad(g, 0, 0, 0, h, ["#080609b8", "#21181122", "#080609cc"]);
    g.fillRect(0, 0, w, h);
    const center = w / 2;
    function trim(top, height) {
      g.fillStyle = grad(g, 0, top, 0, height, [
        "#030204",
        "#b6ad9d",
        "#544f48",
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
      g.fillStyle = grad(g, 0, 0, 0, height, ["#b2ac9e", "#4e4940", "#746c5d"]);
      g.fillRect(0, 0, width, height);
      g.fillStyle = grad(g, 0, 0, width, 0, [
        "#252526",
        "#57524c",
        "#343331",
        "#484341",
        "#222121",
      ]);
      g.fillRect(3, 3, width - 6, height - 6);
      g.globalCompositeOperation = "overlay";
      g.drawImage(metal, 478, 305, 668, 419, 3, 3, width - 6, height - 6);
      g.globalCompositeOperation = "source-over";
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
      g.fillStyle = "#11100e";
      g.fillRect(-225, -19, 450, 40);
      g.fillStyle = "#544e47";
      g.fillRect(-219, -14, 438, 29);
      g.shadowColor = "#ffeac8";
      g.shadowBlur = 30;
      g.fillStyle = "#eee7cf";
      g.fillRect(-207, -9, 414, 15);
      g.shadowBlur = 0;
      g.fillStyle = "#635e5566";
      for (let k = -198; k < 210; k += 26) g.fillRect(k, -12, 2, 26);
      g.restore();
    }
    plate(center, header, 610, 144);
    g.drawImage(metal, 77, 3, 234, 198, center - 279, header - 58, 134, 116);
    g.fillStyle = "#141112";
    g.fillRect(center + 130, header - 48, 166, 96);
    // Threshold and lower service plate.
    trim(y + 560, 9);
    const ch = Math.min(230, h - y - 540 - 100);
    plate(center, consoleY, 610, ch);
    g.save();
    g.translate(center - 265, consoleY - 65);
    notice(g);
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
  return {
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

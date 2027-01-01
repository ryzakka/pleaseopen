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
      // Join the roller segments with continuous velocity. At a reversal
      // the drive comes to rest before the rubber stop pushes it back.
      const tangent = (k) => {
        if (!k || k === doorTrack.length - 1) return 0;
        const [x,y] = doorTrack[k];
        const [x0,y0] = doorTrack[k-1], [x1,y1] = doorTrack[k+1];
        const left = (y-y0)/(x-x0), right = (y1-y)/(x1-x);
        return left*right <= 0 ? 0 : 2*left*right/(left+right);
      };
      const f = (u-start)/(end-start);
      return a + (b-a)*f*f*(3-2*f) +
        (end-start)*f*(1-f)*((1-f)*tangent(i-1)-f*tangent(i));
    }
  }
  return 1;
}

// Each rail seam sits halfway between floors, where the indicator changes.
// Invert rideProgress so a skipped animation frame cannot move a knock.
function rideProfile(model, from, to, load = 0) {
  const floors = from - to;
  const duration = rideDuration(floors);
  const ramp = rideRamp(duration);
  const coast = duration - ramp;
  const mass = Math.min(1, Math.max(0, load));
  const pitch = (model===18 ? 15.4 : model === 11 ? 11.4 : model === 10 ? 8.2 : model === 9 ? 9.7 : [13, 18, 15, 14, 16, 10.5][model]) / (1 + mass * 0.13);
  const seams = Array.from({ length: floors }, (_, i) => {
    const d = (i + 0.5) / floors;
    const near = Math.min(d, 1 - d) * coast;
    const offset = near < ramp / 2 ? Math.sqrt(2 * near * ramp) : near + ramp / 2;
    const floor = from - i - 1;
    // Wear belongs to the rail, so a rough joint stays on the same floor.
    const wear = Math.sin((floor + 3) * 17.71 + model * 6.63);
    return {
      at: d <= 0.5 ? offset : duration - offset,
      strength: (0.91 + 0.32 * wear) * (1 - 0.16 * mass),
      side: floor % 2 ? 1 : -1,
    };
  });
  return { duration, ramp, coast, mass, pitch, seams, brake: duration - 0.17 };
}

function recoil(age, frequency, damping = 7) {
  return age < 0 || age >= 1.1 ? 0 : Math.sin(age * frequency) * Math.exp(-age * damping);
}

// Offsets in cabin units. Carry the latch into travel, and the brake
// spring into arrival. Neither response restarts at a change of state.
function cabMotion(time, moving, duration, doorTime, reduced, ride) {
  if (reduced) return { x: 0, y: 0, roll: 0 };
  const pitch = ride?.pitch ?? 14;
  const mass = ride?.mass ?? 0;
  const latch = recoil(doorTime - 0.9, 44, 11);
  const roller = recoil(doorTime - 0.31, 47, 14) - recoil(doorTime - 0.57, 47, 14);
  let x = 2.15 * latch + 1.17 * roller + 1.45 * recoil(doorTime, 34, 10);
  let y = 1.03 * latch + 0.62 * roller;
  const age = moving ? time : time + duration;
  if (moving && time >= 0 && time < duration) {
    const load = Math.min(1, time / 0.38, (duration - time) / 0.4);
    const travel = rideProgress(time, duration);
    const rail = travel * (ride?.seams.length ?? 3);
    // The floor falls away, then the traveller's weight returns at braking.
    const thrust = recoil(time, pitch, 4.9) - recoil(time - (ride?.coast ?? duration - 0.92), pitch, 5.3);
    y += (4.5 + mass * 0.62) * thrust;
    x += load * (1.14 * Math.sin(rail * 5.7) + 0.36 * Math.sin(time * pitch * 2.3));
    y += load * (0.47 * Math.sin(rail * 19.2) + 0.31 * Math.sin(time * 38));
    // Only the last joint and its predecessor can still be ringing.
    for (let i = Math.floor(rail - 0.5); i >= 0; i--) {
      const seam = ride?.seams[i];
      if (!seam || time - seam.at > 0.6) break;
      const hit = recoil(time - seam.at, 36, 10) * seam.strength;
      x += seam.side * hit;
      y += 2.4 * hit;
    }
  }
  if (ride) {
    const lock = age - ride.brake;
    y -= (3.65 + 0.5 * mass) * recoil(lock, pitch * 1.65, 6.7);
    x -= 0.88 * recoil(lock, pitch, 6);
  }
  return { x, y, roll: x * 0.00093 };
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
// The same service lift recurs in all buildings. The cover supplies
// the rusty glass rims and warning lamp. The fittings and upholstery
// change with the location.
const doorGlass = { width: 174, height: 367, top: 18, inset: 11 };
const cabinModels = [
  {
    glass: { ...doorGlass, shape: "straight" },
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
  {
    glass: { ...doorGlass, width: 180, height: 372, shape: "guarded" },
    lamp: "#ffba64",
    wash: "#405449",
    sway: 1.27,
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
function rideRamp(duration) {
  return Math.min(0.92, duration / 2);
}
function rideProgress(elapsed, duration) {
  const t = Math.max(0, Math.min(elapsed, duration));
  const ramp = rideRamp(duration);
  const coast = duration - ramp;
  if (t < ramp) return (t * t) / (2 * ramp * coast);
  if (t > coast) return 1 - (duration - t) ** 2 / (2 * ramp * coast);
  return (t - ramp / 2) / coast;
}
if (typeof module !== "undefined")
  module.exports = {
    panelMotion,
    cabMotion,
    rideProfile,
    lampDip,
    rideProgress,
    rideDuration,
    doorGlass,
    cabinModels,
  };

// The doors and shaft are cached separately. Only the world behind the glass
// moves vertically, and each window moves with its own sliding panel.
function makeElevator(metal, atlas, cover, id) {
  // The works cage uses the industrial control housing with its own gate.
  const freight = id === siteId;
  const mine = id === mineId;
  const warehouse = id === dollId;
  const office = id===officeId;
  const model = office ? 1 : warehouse ? 2 : freight || mine ? 5 : id;
  const { glass, lamp, wash, sway } = office
    ? {glass:{...doorGlass,width:194,height:390,shape:"bevel"},lamp:"#d1f5ef",wash:"#356b6d",sway:1.09} : warehouse
    ? {glass:{...doorGlass,width:223,height:416,top:29,shape:"bevel"},lamp:"#d3ffd6",wash:"#5b7150",sway:1.17} : mine
    ? {glass:null, lamp:"#bbf4ed", wash:"#13433b", sway:1.6} : freight
    ? {glass:null, lamp:"#ffd192", wash:"#92351e", sway:1.48}
    : cabinModels[model];
  const detail = (g, sx, sy, sw, sh, x, y, w, h) =>
    g.drawImage(cover, sx, sy, sw, sh, x, y, w, h);
  function patina(g, x, y, w, h) {
    g.save();
    g.globalCompositeOperation = "color";
    g.globalAlpha = [0.13, 0.28, 0.22, 0.29, 0.18, 0.48][model];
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
  // Stencilled safety paint, weathered with the door's steel grain.
  function caution(g, x, y, w, h) {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.fillStyle = "#121312";
    g.fillRect(x, y, w, h);
    g.fillStyle = "#ce8d28";
    for (let i = -h; i < w + h; i += h * 1.44) {
      g.beginPath();
      g.moveTo(x + i, y);
      g.lineTo(x + i + h * 0.69, y);
      g.lineTo(x + i - h * 0.03, y + h);
      g.lineTo(x + i - h * 0.72, y + h);
      g.fill();
    }
    g.globalCompositeOperation = "hard-light";
    g.globalAlpha = 0.61;
    g.drawImage(metal, 405, 517, 388, 90, x, y, w, h);
    g.restore();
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
    // Overhead fluorescents reflected in the brushed steel. Preserve the
    // corroded window rims, lower panel and dark meeting seam.
    g.save();
    g.beginPath();
    g.rect(side ? 9 : 0, 0, 291, 540);
    g.rect(left, top, w, h);
    g.clip("evenodd");
    g.globalAlpha = 0.74;
    g.drawImage(metal, side ? 848 : 406, 19, 412, 893, 0, 0, 300, 540);
    g.globalAlpha = 0.32;
    g.globalCompositeOperation = "screen";
    g.drawImage(metal, side ? 848 : 406, 17, 412, 870, 0, 0, 300, 540);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = grad(g, 0, 0, 0, 540, [
      "#0b0b0c08",
      "#ffc6980a",
      "#08111727",
      "#09091089",
    ]);
    g.fillRect(0, 0, 300, 540);
    g.restore();
    patina(g, 0, 0, 300, 540);
    if (model === 5) {
      caution(g, 9, 417, 282, 36);
      for (const x of [19, 281])
        for (const y of [403, 466, 517]) bolt(g, x, y);
      for (const y of [478, 491, 504]) {
        g.fillStyle = grad(g, 0, y, 0, 7, ["#070708", "#161914", "#52504a"]);
        g.fillRect(46, y, 208, 7);
      }
    }
    if (warehouse) {
      g.fillStyle="#d5c89135";
      g.fillRect(4,0,292,540);
      g.fillStyle="#2b392f";
      g.fillRect(0,464,300,30);
      g.fillStyle="#c1b996";
      g.font="bold 14px serif";
      g.textAlign="center";
      g.fillText(side ? "搬 送 専 用    12" : "白 銀 百 貨 店",150,485);
    }
    g.translate(center, 0);
    panePath(g, glass, inset);
    g.clip();
    g.clearRect(-w / 2, 0, w, 540);
    g.translate(-w / 2, top);
    // Clear glass with a faint double reflection along the rubber seal.
    g.fillStyle = grad(g, inset, 0, w - 2 * inset, 0, [
      "#02030688",
      "#13181b0d",
      "#080b110b",
      "#06060936",
    ]);
    g.fillRect(0, 0, w, h);
    g.fillStyle = grad(g, 0, 0, 0, h, [
      "#f5e2ae17",
      "#02030505",
      "#0e101100",
      "#07060729",
    ]);
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ebe2c533";
    g.fillRect(inset + 4, inset, 1.5, h);
    if (warehouse) {
      g.beginPath();
      for (let x=-h;x<w+h;x+=29) for(const s of [-1,1]) {
        g.moveTo(x,0);g.lineTo(x+h*s,h);
      }
      g.lineWidth=.85;
      g.strokeStyle="#16160dad";
      g.stroke();
    }
    if (glass.shape === "guarded") {
      for (const y of [94, 265]) {
        g.fillStyle = grad(g, 0, y, 0, 8, ["#090a09", "#8f8568", "#262621", "#080908"]);
        g.fillRect(0, y, w, 8);
      }
    }
    if (model === 4) detail(g, xs[1], 549, 85, 10, 0, 100, w, 6);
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
  // Both the fixed keys and the live switch use the same turned metal,
  // recessed bezel and engraved markings at different physical sizes.
  function drawKey(g, x, y, n, active = false) {
    const [low, mid, high] = mine ? ["#122522","#42726a","#accdb8"] : freight ? ["#5b2418","#cf7542","#ffd99b"] : [
      ["#4b4034", "#a99d85", "#e5daca"],
      ["#384049", "#9fadb4", "#e9eeee"],
      ["#503b25", "#c49d59", "#ede0b9"],
      ["#36463f", "#a0ada3", "#e0e6d8"],
      ["#443c36", "#a29a89", "#d9cfbc"],
      ["#373625", "#ac9a66", "#e6cb85"],
    ][model];
    g.save();
    g.translate(x, y);
    function disc(r, color) {
      g.beginPath();
      if (model === 5) g.roundRect(-r, -r, 2 * r, 2 * r, r * 0.26);
      else g.arc(0, 0, r, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
    }
    const metal = (colors) => {
      const cone = g.createConicGradient(-0.85, 0, 0);
      colors.forEach((color, i) =>
        cone.addColorStop(i / (colors.length - 1), color),
      );
      return cone;
    };
    disc(16.9, "#080708");
    g.shadowColor = "transparent";
    disc(
      16,
      metal([low, mid, "#141211", high, low, "#11100f", mid, high, low]),
    );
    disc(14.2, grad(g, 0, -14, 0, 28, ["#080809", "#141313", "#413a34"]));
    disc(12.65, active ? "#ffad4d" : high);
    disc(
      12,
      active
        ? grad(g, 0, -12, 0, 24, ["#bf6d22", "#ffda85", "#d56818"])
        : metal([mid, high, mid, low, mid, high, mid, low, mid]),
    );
    disc(12, grad(g, -1, -12, 2, 24, ["#fffbdf21", "#13100f14", "#17151360"]));
    g.fillStyle = "#100f0e";
    if (n !== null) {
      g.font = "bold 12px Mono";
      g.textAlign = "center";
      g.fillText(mine && !n ? "G" : String(n), 0, 4);
    } else {
      const symbol = new Path2D(
        freight ? "M-6 -8L0 -1.7L6 -8Z M-6 8L0 1.7L6 8Z M-6 -.7H6V.7H-6Z" : "M-8 -6L-1.7 0L-8 6Z M8 -6L1.7 0L8 6Z M-.7 -6H.7V6H-.7Z",
      );
      g.shadowColor = "#ffefd6a6";
      g.shadowOffsetY = 1;
      g.fill(symbol);
    }
    g.restore();
  }
  function paintClose(canvas) {
    const g = canvas.getContext("2d");
    const size = canvas.width;
    g.clearRect(0, 0, size, size);
    g.save();
    g.translate(size / 2, size / 2);
    g.scale(size / 34, size / 34);
    drawKey(g, 0, 0, null);
    g.restore();
  }
  function paintDestinations(canvas, layout, keys) {
    const { numbers, next } = keys;
    const [, , w, h] = layout.destinations;
    canvas.width = w * 3;
    canvas.height = h * 3;
    canvas.setAttribute(
      "aria-label",
      mine && !next ? chapters[id].surface : next == null ? words.arrived : words.destination(mine ? "B"+digits(next) : next),
    );
    const g = canvas.getContext("2d");
    g.scale(3, 3);
    const columns = numbers.length > 16 ? 3 : 2;
    const rows = Math.ceil(numbers.length / columns);
    const pitch = h / rows;
    const scale = layout.tall ? 1.13 : Math.min(1, pitch / 37, w / (columns * 37));
    numbers.forEach((n, i) => {
      const on = n === next;
      g.save();
      g.translate(
        layout.tall ? w / 2 : w / 2 + (i % columns - (columns - 1)/2) * (columns === 3 ? 31 : 44),
        pitch * (0.5 + Math.floor(i / columns)),
      );
      g.scale(scale, scale);
      g.shadowColor = on ? "#ff6700" : "#000";
      g.shadowBlur = on ? 25 : 9;
      g.shadowOffsetY = on ? 0 : 4;
      drawKey(g, 0, 0, n, on);
      g.restore();
    });
  }
  // The camera faces the front wall from the back of the car. The service
  // post stays vertical while the handrails recede towards the opening.
  function surround(screen, layout) {
    const {
      w,
      h,
      tall,
      bar,
      panel,
      left,
      view: [lo, , width, height],
    } = layout;
    const hi = lo + width;
    const density = Math.min(2, Math.max(1.5, layout.scale));
    // Leave a dark steel lip outside the viewport for suspension travel.
    const lip = 12;
    const pad = lip * layout.scale;
    screen.width = Math.round((w + lip*2) * density);
    screen.height = Math.round((h + lip*2) * density);
    screen.style.inset = -pad + "px";
    screen.style.width = screen.style.height = "calc(100% + " + (pad*2) + "px)";
    const g = screen.getContext("2d");
    g.scale(screen.width / (w + lip*2), screen.height / (h + lip*2));
    g.translate(lip, lip);
    steel(-lip, -lip, w + lip * 2, h + lip * 2, .86);

    function field(fill, x, y, bw, bh) {
      g.fillStyle = fill;
      g.fillRect(x, y, bw, bh);
    }
    function steel(x, y, bw, bh, dark = 0.55) {
      g.drawImage(metal, 412, 15, 398, 892, x, y, bw, bh);
      g.save();
      g.globalAlpha = dark;
      field("#070a0d", x, y, bw, bh);
      g.restore();
    }
    function inset(x, y, bw, bh) {
      field("#857e71", x - 2, y - 1, bw + 4, bh + 4);
      field("#060506", x - 2, y - 3, bw + 4, bh + 4);
      field("#131214", x - 1, y - 1, bw + 2, bh + 2);
    }
    function rail(span) {
      const start = 345;
      // Bracket, cast shadow and a tubular stainless handrail.
      field("#090908", 8, start - 12, 16, 42);
      field("#514e45", 10, start - 10, 10, 32);
      g.save();
      g.translate(14, start);
      g.transform(1, 0.39, 0, 1, 0, 0);
      field(grad(g, 0, 18, 0, 32, ["#030305cf", "#02020300"]), 0, 15, span, 35);
      g.beginPath();
      g.moveTo(0, -6);
      g.lineTo(span, -17);
      g.lineTo(span, 23);
      g.lineTo(0, 8);
      g.closePath();
      g.clip();
      // Model the two highlights in perspective along the rail.
      for (let i = 0; i < span; i += 2) {
        const r = 7 + Math.min(12, i * 0.055);
        field(
          grad(g, 0, -r, 0, 2 * r, [
            "#231e1a",
            "#a39a88",
            "#e3d8be",
            "#696258",
            "#242220",
            "#0c0b0b",
            "#4c463c",
          ]),
          i,
          -r,
          2.2,
          2 * r,
        );
      }
      g.restore();
    }
    function wall(side) {
      g.save();
      g.translate(side < 0 ? lo : hi, 0);
      g.scale(side, 1);
      const span = side < 0 ? lo : w - hi;
      const corner = side < 0 ? 121 : 150;
      // Side panels with a dark corner joint and a vanishing point at eye level.
      const k = atlas.width / 720;
      const wallSpan = Math.max(span - corner, 1);
      g.drawImage(
        atlas,
        (model === 5 ? 3 : model) * 144 * k,
        362 * k,
        144 * k,
        352 * k,
        corner,
        0,
        wallSpan,
        h,
      );
      g.save();
      g.globalCompositeOperation = "luminosity";
      g.globalAlpha = 0.36;
      g.drawImage(metal, 0, 260, 312, 655, corner, 0, wallSpan, h);
      g.restore();
      field(
        grad(g, corner, 0, wallSpan, 0, [
          "#050507af",
          "#09060831",
          "#05040698",
          "#030306ef",
        ]),
        corner,
        0,
        wallSpan,
        h,
      );
      g.save();
      g.transform(1, 0, -0.065, 1, corner + 18, 0);
      field(
        grad(g, 0, 0, 16, 0, [
          "#73685a",
          "#16120f",
          "#020205",
          "#362d23",
          "#09070868",
        ]),
        0,
        0,
        16,
        h,
      );
      if (model === 5) {
        if (freight) {
          field("#711f0f69", 0, 0, wallSpan + 50, h);
          for (let y=3; y<h; y+=18) {
            field("#0606066b", 0, y, wallSpan + 50, 2);
            field("#bea17744", 0, y+2, wallSpan + 50, 1);
          }
        }
        for (let rib = 26; rib < wallSpan + 36; rib += 54) {
          field(grad(g, rib, 0, 13, 0, ["#050609ab", "#94816644", "#000b"]), rib, 0, 13, h);
          for (const y of [47, 275, 511]) bolt(g, rib + 6, y);
        }
        caution(g, 13, 297, wallSpan + 50, 24);
      }
      rail(wallSpan + 50);
      g.restore();
      // Inner wall, deep reveal and polished runner on the sliding track.
      g.save();
      g.transform(1, 0, -0.065, 1, 18, 0);
      g.drawImage(metal, 1348, 12, 308, 899, 0, 0, corner, h);
      field(
        grad(g, 0, 0, corner, 0, [
          "#06060790",
          "#09090a20",
          "#0909094a",
          "#030306ab",
        ]),
        0,
        0,
        corner,
        h,
      );
      patina(g, 0, 0, corner, h);
      g.restore();
      const edge = tall ? Math.min(span, 26) : 25;
      detail(g, side < 0 ? 853 : 1506, 141, 35, 713, 0, 0, edge, h);
      field(
        grad(g, 0, 0, edge, 0, [
          "#000c",
          "#100f0f33",
          "#0008",
          "#050508ee",
          "#51463977",
        ]),
        0,
        0,
        edge,
        h,
      );
      if (model === 5) {
        for (const y of [54, height - 139]) {
          g.save();
          g.translate(edge - 2, y);
          g.rotate(Math.PI / 2);
          caution(g, 0, 0, 82, Math.max(7, edge - 5));
          g.restore();
        }
      }
      field("#d4c9ac80", 2, 0, 1.3, h);
      field("#887f6e57", edge - 2, 0, 1, h);
      g.restore();
    }
    function plate(x, y, bw, bh) {
      inset(x, y, bw, bh);
      steel(x, y, bw, bh, 0.58);
      g.save();
      g.globalAlpha = 0.44;
      g.drawImage(metal, 1350, 10, 308, 909, x, y, bw, bh);
      g.restore();
      patina(g, x, y, bw, bh);
      field(
        grad(g, x, y, bw, 0, ["#05040780", "#24232611", "#04040567"]),
        x,
        y,
        bw,
        bh,
      );
      field("#e0d1b151", x, y, 1.5, bh);
      for (const px of [x + 8, x + bw - 8])
        for (const py of [y + 9, y + bh - 9]) bolt(g, px, py);
    }
    field("#080809", 0, 0, w, h);
    wall(-1);
    wall(1);
    field(
      grad(g, 0, 0, 0, h, ["#0807092d", "#0a070700", "#0806063d", "#0303069e"]),
      0,
      0,
      w,
      h,
    );
    field(
      grad(g, 0, height, 0, 11, [
        "#141312",
        "#aeaa96",
        "#23211f",
        "#6d6961",
        "#080707",
        "#7f7765",
        "#0d0d0c",
      ]),
      lo - 11,
      height,
      width + 22,
      11,
    );
    function posting(cx, cy, width) {
      if (model === 5) {
        g.save();
        g.translate(cx, cy);
        g.rotate(-0.028);
        plate(-39, -56, 78, 112);
        field("#cfb472bb", -35, -52, 70, 104);
        caution(g, -35, -52, 70, 10);
        caution(g, -35, 42, 70, 10);
        g.textAlign = "center";
        g.fillStyle = "#401b0e";
        g.font = "bold 12px Japanese";
        g.fillText(mine ? "火気厳禁" : freight ? "積載制限" : "安全第一", 0, -22);
        if (freight) {
          g.font = "bold 14px Mono";
          g.fillText("2.5 t", 0, 7);
        } else {
          field("#24352c", -6, -13, 12, 32);
          field("#24352c", -16, -3, 32, 12);
        }
        g.font = "bold 10px Mono";
        g.fillText(mine ? "黒岩 11" : freight ? "KSM-10" : "K-03", 0, 34);
        g.restore();
        return;
      }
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
    if (tall) {
      // Keep the small console on the right. The floating passenger
      // counter at the opposite corner has no faceplate or recess.
      steel(0, h - bar, w, bar, 0.76);
      plate(w / 2 - 66, h - bar + 3, 234, bar - 5);
      if (model === 5) caution(g, 0, h - bar + 2, w / 2 - 71, 8);
    } else {
      speaker(left, 122, 60);
      posting(left, 236, model === 2 ? 64 : 75);
      // Wear and shadows are baked with the housing, away from both
      // windows. Never place a clue over a control or an approaching face.
      if (typeof art !== "undefined" && art.traces && art.evidence)
        LastCall.memento(g,art,id,left);
      makerPlate(g, left, 319, 51);
      plate(panel - 56, 12, 112, 510);
      for (let i = 0; i < 4; i++) {
        field("#b8a9895d", panel - 22, 29 + i * 4, 44, 2.4);
        field("#080809", panel - 22, 29 + i * 4, 44, 1.7);
      }
      detail(g, 1577, 474, 47, 56, panel - 12, 461, 24, 29);
      g.fillStyle = "#b6aa93";
      g.font = "11px Mono, " + uiScript;
      g.textAlign = "center";
      g.fillText(words.capacity(chapters[id].target), panel, 505, 99);
    }
    inset(...layout.readout);
  }
  const gate = mine ? makeMineGate(surface,grad,bolt) : freight && makeFreightGate(metal, surface, grad, bolt, caution);
  const panels = gate ? null : [panel(0), panel(1)],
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
    model: id,
    glass,
    sway,
    jamb,
    storey,
    width: panelWidth * 2,
    surround,
    paintClose,
    paintDestinations,
    light(g, time, reduced, aspect, swayAngle) {
      g.save();
      g.translate(480, 0);
      g.scale(0.86 / aspect, 0.86);
      g.rotate(swayAngle);
      g.translate(-480, 0);
      g.globalAlpha = reduced ? 0.92 : 0.93 + 0.04 * Math.sin(time * 4 + model);
      g.drawImage(bulb.canvas, 330, 0);
      g.restore();
    },
    doors(g, progress, shutting, reduced, hit, drop, apparition, jam, play, frame = layout) {
      if (gate) return gate(g, progress, shutting, reduced, hit, play, jam?.aperture);
      g.save();
      // Cast shadows only at the leading edges, never across the windows.
      for (const side of [-1, 1]) {
        const fraction = jam?.aperture != null ? 1-jam.aperture : jam ? ratchetPosition(jam, progress, reduced, side)
          : panelMotion(progress, side, reduced);
        const gap = (panelWidth - 17) * (shutting ? 1 - fraction : fraction);

        const edge = 480 + side * gap;
        g.fillStyle = grad(g, edge, 0, -side * 16, 0, ["#000a", "#0000"]);
        g.fillRect(edge, 0, -side * 16, 540);
        // Keep the seal fixed while the struck panel bows toward the cab.
        g.save();
        // Both panels stay latched. Only the outer rollers have play.
        g.translate(edge, 210);
        if (play && !hit) g.transform(1, play * (side < 0 ? .7 : 1), 0, 1, 0, 0);
        if (hit) {
          const flex = hit.flex * (side === hit.side ? 1 : 0.24);
          g.scale(1 + Math.abs(flex), 1 + Math.abs(flex) * 0.78);
          g.transform(1, side * flex * 0.35, 0, 1, 0, 0);
        }
        g.translate(side * 127, -210);
        if (hit && side === hit.side) pressAgainstGlass(g, hit, drop);
        if (apparition?.side === side) hauntedPane(g, apparition);
        g.drawImage(
          panels[side < 0 ? 0 : 1],
          side < 0 ? -173 : -127,
          0,
          panelWidth,
          540,
        );
        if (frame.tall && side < 0) {
          g.save();
          g.scale(1 / frame.aspect, 1);
          makerPlate(g, 0, model === 5 ? 405 : 439, model === 5 ? 34 : 47);
          g.restore();
        }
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
      const y = (mine ? floor-position : position-floor) * storey + 202;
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
      // The same passing lamp brushes the panel and rail on the right.
      const color = floor % 3 === 0 ? "177,211,209" : "255,120,54";
      return "radial-gradient(ellipse 47% 32% at 69% " + (y/5.4).toFixed(1) +
        "%, rgba(" + color + "," + (.115*strength).toFixed(3) + "),transparent)";
    },
    travel(g, position, from, destination, landing, reduced) {
      // Keep the floor markers but suppress scrolling for reduced motion.
      if (reduced) position = Math.round(position);
      // At most two levels intersect the viewport at once.
      for (
        let floor = Math.ceil(position);
        floor >= Math.floor(position);
        floor--
      ) {
        const y = Math.round((mine ? floor-position : position-floor) * storey);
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
        if (floor === from || floor === destination.floor) {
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
          if (mine) {
            g.drawImage(art.mine,...tileRect(art.mine,"mine",floor%3),jamb,0,600,540);
            g.fillStyle="#050709bb";g.fillRect(jamb,0,600,540);
          }
          if (freight) {
            // The cage passes open, unstaffed decks between scheduled calls.
            const tile = [1,5,7][floor%3];
            g.drawImage(art.site, ...tileRect(art.site,"site",tile), jamb,0,600,540);
            g.fillStyle="#05050ab5";
            g.fillRect(jamb,0,600,540);
            caution(g,jamb,362,600,18);
            g.fillStyle="#1c1410";
            g.fillRect(jamb+104,162,132,78);
          }
          g.font = "bold 50px Mono, monospace";
          g.fillStyle = "#d1c69e";
          g.textAlign = "center";
          g.fillText(
            (mine ? "B" : "") + String(travelNumber(floor, destination)).padStart(2, "0"),
            480 - panelWidth * 0.43,
            219,
          );
        }
        g.restore();
      }
    },
  };
}

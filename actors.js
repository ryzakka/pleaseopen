// Each character is drawn as a set of rounded, textured cross sections
// attached to the animated joints. A depth buffer lets limbs cross the body.
// Rasterize at the game's native resolution without requiring WebGL.
function makeActors(art) {
  const W = 960,
    H = 540;
  const layer = document.createElement("canvas");
  layer.width = W;
  layer.height = H;
  const g = layer.getContext("2d");
  const pixels = g.createImageData(W, H);
  const color = new Uint32Array(pixels.data.buffer);
  const depth = new Float32Array(W * H);
  function atlas(image) {
    const source = document.createElement("canvas");
    const w = (source.width = image.width),
      h = (source.height = image.height);
    const paint = source.getContext("2d");
    paint.drawImage(image, 0, 0);
    if (image === art.ghosts) {
      // Isolate the raised hand from the sleeve and dress behind it.
      paint.globalCompositeOperation = "destination-out";
      const mask = new Path2D(
        "M400 190H565V360H479L485 288L517 276L556 299L540 271L515 245L519 190H480L478 228L456 207L400 204Z",
      );
      paint.fill(mask);
    }
    return { width: w, data: paint.getImageData(0, 0, w, h).data };
  }
  const cloth = [atlas(art.people), atlas(art.residents), atlas(art.ghosts)];
  let texture, distance, lane, light, facing, minX, minY, maxX, maxY;
  const focal = 538;
  function vertex(x, y, z, u, v, l) {
    const scale = focal / Math.max(0.28, distance - z);
    const px = 480 + (lane + x) * scale,
      py = 281 + (0.76 - y) * scale;
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
    return { x: px, y: py, z, u, v, l };
  }
  function triangle(a, b, c) {
    if (a.y > b.y) [a, b] = [b, a];
    if (b.y > c.y) [b, c] = [c, b];
    if (a.y > b.y) [a, b] = [b, a];
    const top = Math.max(0, Math.ceil(a.y)),
      bottom = Math.min(H, Math.ceil(c.y));
    if (top >= bottom) return;
    const { data, width } = texture;
    for (let y = top; y < bottom; y++) {
      const s = y < b.y ? a : b,
        e = y < b.y ? b : c;
      const f = (y - a.y) / (c.y - a.y),
        q = (y - s.y) / (e.y - s.y);
      const x1 = a.x + f * (c.x - a.x),
        x2 = s.x + q * (e.x - s.x);
      const start = Math.max(0, Math.ceil(Math.min(x1, x2))),
        end = Math.min(W, Math.ceil(Math.max(x1, x2)));
      if (start >= end) continue;
      const inv = 1 / (x2 - x1);
      const u = a.u + f * (c.u - a.u),
        du = (s.u + q * (e.u - s.u) - u) * inv;
      const v = a.v + f * (c.v - a.v),
        dv = (s.v + q * (e.v - s.v) - v) * inv;
      const z = a.z + f * (c.z - a.z),
        dz = (s.z + q * (e.z - s.z) - z) * inv;
      const l = a.l + f * (c.l - a.l),
        dl = (s.l + q * (e.l - s.l) - l) * inv;
      for (let x = start; x < end; x++) {
        const offset = x - x1,
          i = y * W + x,
          d = z + offset * dz;
        if (d < depth[i]) continue;
        const k =
          4 * (((v + offset * dv) | 0) * width + ((u + offset * du) | 0));
        if (data[k + 3] < 93) continue;
        const shade = l + offset * dl;
        depth[i] = d;
        color[i] =
          0xff000000 |
          (Math.min(255, data[k + 2] * shade) << 16) |
          (Math.min(255, data[k + 1] * shade) << 8) |
          Math.min(255, data[k] * shade);
      }
    }
  }
  // X/Y/Z center, lateral and front radii, atlas coordinates, roll and yaw.
  function mesh(rows) {
    let last;
    for (const [p, w, r, u, v, uw, roll = 0, yaw = 0] of rows) {
      const row = [];
      for (let j = 0; j <= 8; j++) {
        const f = (j - 4) / 4,
          curve = Math.sqrt(1 - f * f);
        const z = facing * p.z + r * curve + f * yaw;
        const l =
          light *
          (0.81 + 0.19 * curve - 0.06 * f) *
          Math.max(0.52, 1 + z * 0.64);
        const pt = vertex(p.x + w * f, p.y + f * roll, z, u + uw * f, v, l);
        row.push(pt);
        if (last && j) {
          triangle(last[j - 1], last[j], pt);
          triangle(last[j - 1], pt, row[j - 1]);
        }
      }
      last = row;
    }
  }
  function offset(p, x, y, z = 0) {
    return { x: p.x + x, y: p.y + y, z: p.z + z };
  }
  function between(a, b, k) {
    return {
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      z: a.z + (b.z - a.z) * k,
    };
  }
  // Texture landmarks for the jacket, shirt, cardigan and uniform.
  const skins = [
    {
      center: 400,
      brow: 400,
      leg: [374, 376, 381, 387],
      rearLeg: [1110, 1118, 1120, 1123],
      arm: [353, 337, 332, 329, 329],
      cuff: 220,
      hem: 218,
      back: 1143,
    },
    {
      center: 400,
      brow: 400,
      leg: [423, 419, 411, 407],
      rearLeg: [1114, 1111, 1117, 1124],
      arm: [355, 345, 334, 337, 342],
      cuff: 195,
      hem: 210,
      back: 1142,
    },
    {
      center: 412,
      brow: 414,
      leg: [386, 390, 393, 393],
      rearLeg: [1168, 1169, 1170, 1168],
      arm: [354, 342, 331, 331, 335],
      cuff: 242,
      hem: 265,
      back: 1146,
    },
    {
      center: 408,
      brow: 408,
      leg: [431, 431, 421, 412],
      rearLeg: [1174, 1178, 1174, 1161],
      arm: [359, 345, 335, 332, 344],
      cuff: 157,
      hem: 233,
      back: 1147,
    },
  ];
  function resident(body, id, back) {
    const { pelvis, chest, head, limbs, lean, turn, angle } = body;
    const spec = skins[id],
      v = (id % 2) * 512,
      skirt = id === 2;
    const mid = back ? spec.back : spec.center;
    const wide = skirt ? 1.16 : 1;
    const twist = facing * turn * 0.025;
    const hU = back ? mid : spec.brow;
    for (const b of limbs) {
      const {
        side,
        hip,
        knee,
        ankle,
        heel,
        push,
        reach,
        shoulder,
        elbow,
        wrist,
      } = b;
      const [thigh, patella, shin, shoe] = back ? spec.rearLeg : spec.leg;
      const foot = offset(
        ankle,
        side * 0.006,
        -0.022 + 0.028 * heel - 0.035 * push,
        0.042,
      );
      mesh([
        [offset(hip, 0, 0.04), 0.054, 0.054, thigh, v + 239, 21],
        [between(hip, knee, 0.28), 0.056, 0.063, thigh, v + 273, 22],
        [between(hip, knee, 0.8), 0.047, 0.05, patella, v + 319, 19],
        [knee, 0.045, 0.05, patella, v + 345, 18],
        [between(knee, ankle, 0.34), 0.043, 0.042, shin, v + 386, 17],
        [
          between(knee, ankle, 0.9),
          skirt ? 0.024 : 0.037,
          0.035,
          shoe,
          v + 438,
          14,
        ],
        [ankle, 0.033, 0.031, shoe, v + 454, 12],
      ]);
      mesh([
        [offset(ankle, 0, 0.028), 0.031, 0.027, shoe, v + 449, 13],
        [offset(ankle, 0, -0.003), 0.036, 0.039, shoe, v + 465, 14],
        [foot, 0.037, 0.046, shoe, v + 478, 15],
        [offset(foot, 0, -0.018), 0.034, 0.04, shoe, v + 487, 15],
      ]);
      const [a, bicep, c, d, e] = spec.arm;
      const sleeve = id === 0 || skirt;
      const out = side > 0 ? -1 : 1;
      const hand = offset(
        wrist,
        -side * 0.009,
        -0.073 + 0.036 * reach,
        0.023 + 0.031 * reach,
      );
      mesh([
        [
          offset(shoulder, -0.008 * side, 0.036),
          0.019,
          0.026,
          a,
          v + 87,
          9 * out,
        ],
        [shoulder, 0.041, 0.046, a, v + 109, 15 * out],
        [
          between(shoulder, elbow, 0.52),
          0.038,
          0.036,
          bicep,
          v + 145,
          14 * out,
        ],
        [
          between(shoulder, elbow, 0.62),
          id === 3 ? 0.026 : 0.036,
          0.032,
          bicep,
          v + (id === 3 ? 166 : 155),
          13 * out,
        ],
        [
          elbow,
          sleeve ? 0.034 : 0.026,
          0.032,
          c,
          v + (id === 3 ? 182 : 190),
          13 * out,
        ],
        [
          between(elbow, wrist, 0.58),
          sleeve ? 0.032 : 0.023,
          0.028,
          d,
          v + (skirt ? 225 : id === 3 ? 215 : 208),
          11 * out,
        ],
        [
          wrist,
          0.021,
          0.022,
          d,
          v + spec.cuff + (id === 3 ? 79 : id === 1 ? 33 : 0),
          9 * out,
        ],
        [
          between(wrist, hand, 0.5),
          0.024,
          0.024,
          e,
          v + (skirt ? 265 : id === 0 ? 243 : 251),
          10 * out,
        ],
        [
          hand,
          0.016,
          0.014,
          e,
          v + (skirt ? 285 : id === 0 ? 262 : 270),
          7 * out,
        ],
      ]);
    }
    const hem = spec.hem;
    mesh([
      [
        offset(chest, 0, 0.078, 0.008),
        0.053,
        0.042,
        mid,
        v + 68,
        27,
        0,
        twist * 0.48,
      ],
      [
        offset(chest, 0, 0.044),
        0.105 * wide,
        0.064,
        mid,
        v + 83,
        47,
        0.01 * lean,
        twist,
      ],
      [chest, 0.124 * wide, 0.076, mid, v + 105, 58, 0.011 * lean, twist],
      [
        between(chest, pelvis, 0.38),
        0.111 * wide,
        0.078,
        mid,
        v + 155,
        50,
        0,
        twist * 0.5,
      ],
      [
        between(chest, pelvis, 0.82),
        0.105 * wide,
        0.064,
        mid,
        v + hem - 18,
        49,
        0,
        -twist * 0.55,
      ],
      [
        offset(pelvis, 0, -0.017),
        0.112 * wide,
        0.073,
        mid,
        v + hem,
        50,
        0.008 * lean,
        -twist,
      ],
      [
        offset(pelvis, 0, -0.053),
        0.106 * wide,
        0.069,
        mid,
        v + hem + 19,
        48,
        0.006 * lean,
        -twist,
      ],
    ]);
    if (skirt) {
      mesh([
        [pelvis, 0.116, 0.065, mid, v + 257, 52],
        [
          offset(pelvis, 0, -0.108, 0.024),
          0.134,
          0.108,
          mid,
          v + 303,
          56,
          0,
          -twist * 2,
        ],
        [
          offset(pelvis, -lean * 0.02, -0.24, 0.044),
          0.137,
          0.149,
          mid,
          v + 369,
          54,
          0,
          -twist * 2.7,
        ],
        [
          offset(pelvis, -lean * 0.032, -0.363, 0.014),
          0.143,
          0.12,
          mid,
          v + 412,
          53,
          0.02 * turn,
          -twist * 3,
        ],
      ]);
    }
    const tilt = 0.004 * Math.sin(angle + 0.8);
    const neck = offset(chest, 0, 0.047, 0.024);
    const size = skirt ? 0.083 : 0.069;
    mesh([
      [offset(head, 0, 0.083), size, 0.023, hU, v + 4, 38, tilt],
      [offset(head, 0, 0.03), size, 0.054, hU, v + 31, 36, tilt],
      [offset(head, 0, -0.017), size, 0.057, hU, v + 52, 36, tilt],
      [offset(head, 0, -0.056), size * 0.87, 0.046, hU, v + 71, 32, tilt],
      [
        neck,
        skirt ? 0.084 : size * 0.88,
        0.033,
        hU,
        v + 86,
        skirt ? 41 : 31,
        tilt,
      ],
    ]);
  }
  function wraith(body) {
    const { pelvis, chest, head, limbs, lean, angle, turn } = body;
    const twist = 0.042 * turn;
    for (const {
      side,
      hip,
      knee,
      ankle,
      shoulder,
      elbow,
      wrist,
      reach,
    } of limbs) {
      mesh([
        [hip, 0.057, 0.05, 177, 351, 40],
        [knee, 0.046, 0.047, 175, 516, 33],
        [between(knee, ankle, 0.45), 0.039, 0.036, 176, 616, 30],
        [ankle, 0.031, 0.03, 182, 746, 22],
        [
          offset(ankle, 0.006 * side, -0.036, 0.054),
          0.044,
          0.035,
          184,
          794,
          32,
        ],
      ]);
      mesh([
        [offset(shoulder, 0, 0.039), 0.029, 0.034, 137, 126, 23],
        [shoulder, 0.042, 0.046, 125, 159, 30],
        [between(shoulder, elbow, 0.7), 0.036, 0.042, 109, 235, 29],
        [elbow, 0.032, 0.03, 103, 273, 26],
        [between(elbow, wrist, 0.22), 0.025, 0.026, 96, 306, 20],
        [wrist, 0.016, 0.018, 69, 397, 11],
      ]);
      const palm = offset(wrist, side * 0.019, -0.041 + 0.019 * reach, 0.038);
      // Project the outstretched fingers past the wrist.
      mesh([
        [offset(wrist, 0, 0.018), 0.016, 0.016, 501, 199, -15 * side],
        [offset(wrist, side * 0.022, 0.01), 0.05, 0.022, 477, 211, -43 * side],
        [offset(palm, side * 0.016, 0.011), 0.069, 0.026, 468, 246, -61 * side],
        [
          offset(palm, side * 0.008, -0.013, 0.014),
          0.076,
          0.03,
          475,
          264,
          -68 * side,
        ],
        [offset(palm, 0, -0.04, 0.026), 0.082, 0.022, 485, 289, -74 * side],
        [
          offset(palm, side * 0.015, -0.055, 0.033),
          0.063,
          0.016,
          474,
          301,
          -52 * side,
        ],
        [
          offset(palm, side * 0.04, -0.117 + 0.023 * reach, 0.037),
          0.026,
          0.012,
          448,
          348,
          -22 * side,
        ],
      ]);
    }
    const tail = Math.sin(angle - 0.89);
    mesh([
      [offset(chest, 0, 0.067), 0.084, 0.052, 216, 114, 67, 0, twist],
      [chest, 0.127, 0.072, 210, 160, 95, 0.037 * lean, twist],
      [between(chest, pelvis, 0.62), 0.101, 0.068, 201, 267, 82, 0, -twist],
      [pelvis, 0.123, 0.086, 198, 336, 87, 0.018 * lean, -twist],
      [
        offset(pelvis, -0.024 * tail, -0.115, 0.044),
        0.129,
        0.134,
        199,
        418,
        94,
        0,
        -twist * 2.1,
      ],
      [
        offset(pelvis, -0.045 * tail, -0.241, 0.023),
        0.154,
        0.119,
        196,
        538,
        96,
        0.022 * turn,
        -twist * 2,
      ],
      [
        offset(pelvis, -0.04 * tail, -0.359, -0.046),
        0.17,
        0.071,
        184,
        682,
        119,
        0.045 * turn,
        -twist * 0.9,
      ],
    ]);
    const nod = 0.029 * Math.sin(angle * 0.56) + 0.005 * Math.sin(angle * 3);
    const skull = offset(
      head,
      0.031 + 0.023 * lean,
      0.003 + 0.01 * Math.sin(2 * angle),
      0.02,
    );
    const tilt = (x, y) => offset(skull, x - y * nod * 9, y + x * nod * 9);
    mesh([
      [tilt(0.021, 0.104), 0.108, 0.033, 238, 6, 90, nod],
      [tilt(0.01, 0.032), 0.109, 0.069, 231, 62, 89, nod],
      [tilt(0, -0.03), 0.105, 0.069, 224, 112, 87, nod],
      [tilt(-0.014, -0.09), 0.087, 0.054, 210, 159, 70, nod],
      [offset(chest, 0, -0.021, 0.079), 0.079, 0.018, 210, 188, 66, nod * 0.45],
    ]);
    // Two loose curtains of hair, trailing the turn of the skull.
    for (const side of [-1, 1]) {
      const u = side === 1 ? 276 : 164;
      mesh([
        [
          offset(tilt(side * 0.067, -0.062), 0, 0, 0.009),
          0.024,
          0.023,
          u,
          110,
          18,
          nod * 0.2,
        ],
        [
          offset(chest, 0.082 * side + 0.018 * lean, -0.074, 0.092),
          0.024,
          0.019,
          u,
          206,
          18,
        ],
        [
          offset(chest, 0.076 * side + 0.039 * tail, -0.226, 0.09),
          0.014,
          0.012,
          u,
          321,
          9,
        ],
        [
          offset(chest, 0.079 * side + 0.046 * tail, -0.302, 0.089),
          0.001,
          0,
          u,
          370,
          2,
        ],
      ]);
    }
  }
  function skitter(body) {
    const { pelvis, chest, head, limbs, lean, angle } = body;
    mesh([
      [offset(chest, 0, 0.08), 0.106, 0.067, 209, 989, 34],
      [chest, 0.152, 0.093, 204, 1012, 64, 0.034 * lean],
      [offset(chest, 0, -0.082), 0.113, 0.065, 199, 1040, 58],
      [offset(pelvis, 0, -0.092), 0.102, 0.06, 201, 1060, 81],
    ]);
    for (const { side, hip, knee, ankle, shoulder, elbow, wrist } of limbs) {
      const q = -side;
      mesh([
        [offset(hip, 0, 0.061), 0.049, 0.063, 110, 914, 35],
        [hip, 0.068, 0.055, 86, 947, 41],
        [offset(knee, 0, 0.043), 0.057, 0.058, 63, 901, 41],
        [knee, 0.062, 0.059, 53, 933, 40],
        [between(knee, ankle, 0.48), 0.041, 0.043, 54, 974, 26],
        [ankle, 0.036, 0.034, 276, 1106, 24],
        [offset(ankle, 0, -0.04, 0.063), 0.047, 0.033, 277, 1134, 35],
      ]);
      mesh([
        [offset(shoulder, 0, 0.046), 0.037, 0.04, 133, 912, 15 * q],
        [shoulder, 0.052, 0.049, 123, 937, 22 * q],
        [between(shoulder, elbow, 0.44), 0.046, 0.043, 101, 967, 19 * q],
        [elbow, 0.038, 0.04, 68, 1024, 22 * q],
        [between(elbow, wrist, 0.25), 0.034, 0.034, 71, 1052, 23 * q],
        [wrist, 0.023, 0.025, 96, 1141, 15 * q],
      ]);
      mesh([
        [offset(wrist, 0, 0.028), 0.031, 0.02, 96, 1127, 19 * q],
        [offset(wrist, 0, -0.008, 0.025), 0.063, 0.027, 87, 1154, 44 * q],
        [
          offset(wrist, side * 0.022, -0.038, 0.072),
          0.086,
          0.014,
          83,
          1182,
          62 * q,
        ],
        [
          offset(wrist, side * 0.023, -0.049, 0.104),
          0.086,
          0.009,
          83,
          1196,
          65 * q,
        ],
      ]);
    }
    const cant = 0.021 * Math.sin(angle - 0.5);
    mesh([
      [offset(head, 0, 0.121), 0.081, 0.048, 200, 818, 60, cant],
      [offset(head, 0, 0.069), 0.073, 0.064, 200, 857, 54, cant],
      [head, 0.075, 0.077, 200, 910, 54, cant],
      [offset(head, 0.005, -0.075, 0.005), 0.064, 0.069, 204, 965, 45, cant],
      [offset(head, 0.01, -0.124), 0.046, 0.043, 211, 1005, 33, cant],
    ]);
  }
  function shadow(ctx, x, z, radius, opacity) {
    const s = focal / Math.max(0.28, distance - z * facing);
    const y = 281 + 0.76 * s;
    if (y > H + 15) return;
    ctx.save();
    ctx.translate(480 + (lane + x) * s, y);
    ctx.scale(radius * s, radius * s * 0.26);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "rgba(0,0,0," + opacity + ")");
    shade.addColorStop(1, "#0000");
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  depth.fill(-Infinity);
  return function render(ctx, m, id, x, z, level, back = false) {
    distance = z;
    lane = x;
    light = level;
    facing = back ? -1 : 1;
    texture = m.ghost ? cloth[2] : cloth[id >> 1];
    const body = m.crawl ? Gait.crawler(m) : Gait.upright(m, id);

    minX = W;
    maxX = 0;
    minY = H;
    maxY = 0;
    if (m.crawl) skitter(body);
    else if (m.ghost) wraith(body);
    else resident(body, id, back);
    const left = Math.max(0, Math.floor(minX)),
      top = Math.max(0, Math.floor(minY));
    const w = Math.min(W, Math.ceil(maxX)) - left,
      h = Math.min(H, Math.ceil(maxY)) - top;
    if (w <= 0 || h <= 0) return;
    g.putImageData(pixels, 0, 0, left, top, w, h);
    // Only clear the area touched by this actor before drawing the next one.
    for (let y = top; y < top + h; y++) {
      const start = y * W + left;
      color.fill(0, start, start + w);
      depth.fill(-Infinity, start, start + w);
    }
    shadow(ctx, 0, 0, m.crawl ? 0.41 : 0.25, 0.55);
    for (const limb of body.limbs) {
      const contact = m.crawl ? limb.wrist : limb.ankle;
      shadow(
        ctx,
        contact.x,
        contact.z,
        0.095,
        Math.max(0, 0.94 - 5 * contact.y),
      );
    }
    if (top + h < H) {
      ctx.save();
      ctx.globalAlpha *= 0.11;
      ctx.translate(0, top + h);
      ctx.scale(1, -0.82);
      ctx.drawImage(layer, left, top, w, h, left, -h, w, h);
      ctx.restore();
    }
    ctx.drawImage(layer, left, top, w, h, left, top, w, h);
  };
}

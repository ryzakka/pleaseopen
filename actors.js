// Each ghost is drawn as a set of rounded, textured cross sections
// attached to the animated joints. A depth buffer lets limbs cross the body.
// Rasterize at the game's native resolution without requiring WebGL.
function makeGhostRenderer(image) {
  const W = 960,
    H = 540;
  const layer = document.createElement("canvas");
  layer.width = W;
  layer.height = H;
  const g = layer.getContext("2d");
  const pixels = g.createImageData(W, H);
  const color = new Uint32Array(pixels.data.buffer);
  const depth = new Float32Array(W * H);
  function atlas() {
    const source = document.createElement("canvas");
    const w = (source.width = image.width),
      h = (source.height = image.height);
    const paint = source.getContext("2d");
    paint.drawImage(image, 0, 0);

    // Isolate the raised hand from the sleeve and dress behind it.
    paint.globalCompositeOperation = "destination-out";
    const mask = new Path2D(
      "M400 190H565V360H479L485 288L517 276L556 299L540 271L515 245L519 190H480L478 228L456 207L400 204Z",
    );
    paint.fill(mask);
    return { width: w, data: paint.getImageData(0, 0, w, h).data };
  }
  const texture = atlas();
  let distance, lane, light, ceiling, minX, minY, maxX, maxY;
  let axis;
  const focal = 538;
  // Roll the articulated body around the corridor axis, keeping the
  // camera at eye level. Contact points project onto the ceiling plane.
  const ceilingHeight = 1.44;
  const projectY = (y, scale) =>
    281 + (0.76 - (ceiling ? ceilingHeight - y : y)) * scale;
  function vertex(x, y, z, u, v, l) {
    if (axis) {
      const dx = axis.x+axis.c*x-axis.s*y;
      y = axis.y+axis.s*x+axis.c*y;
      x = dx;
    }
    const scale = focal / Math.max(0.28, distance - z);
    const px = 480 + (lane + (ceiling ? -x : x)) * scale,
      py = projectY(y, scale);
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
    return { x: px, y: py, z, u, v, l };
  }
  function triangle(a, b, c, atlas) {
    if (a.y > b.y) [a, b] = [b, a];
    if (b.y > c.y) [b, c] = [c, b];
    if (a.y > b.y) [a, b] = [b, a];
    const top = Math.max(0, Math.ceil(a.y)),
      bottom = Math.min(H, Math.ceil(c.y));
    if (top >= bottom) return;
    const { data, width } = atlas;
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
  function mesh(rows, atlas = texture) {
    let last;
    for (const [p, w, r, u, v, uw, roll = 0, yaw = 0] of rows) {
      const row = [];
      for (let j = 0; j <= 8; j++) {
        const f = (j - 4) / 4,
          curve = Math.sqrt(1 - f * f);
        const z = p.z + r * curve + f * yaw;
        const l =
          light *
          (0.81 + 0.19 * curve - 0.06 * f) *
          Math.max(0.52, 1 + z * 0.64);
        const pt = vertex(p.x + w * f, p.y + f * roll, z, u + uw * f, v, l);
        row.push(pt);
        if (last && j) {
          triangle(last[j - 1], last[j], pt, atlas);
          triangle(last[j - 1], pt, row[j - 1], atlas);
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
  // Crown, temples, cheekbones and chin each have their own cross
  // section. Helmet brims stay rigid while the longer hair trails the head.
  function leapHead(m,head,angle) {
    const kind = m.identity.shape;
    const brim = ["cap","helmet","straw","torch","mask","gear"].includes(kind);
    const rigid = brim || ["lamp","steel","nurse"].includes(kind);
    const hair = ["wave","hair","torch","nurse"].includes(kind);
    const radius = (rigid ? .113 : .096) * (1-.26*m.stand);
    const height = radius*(rigid ? 1.09 : 1.23);
    const roll = (rigid ? .10 : .24)*Math.sin(angle-.48) + m.impact*.21;
    const profile = kind==="lamp" ? [.22,.76,.95,1,.94,.71,.22] :
      brim ? [.49,.81,.90,kind==="straw"?1.39:1.09,.77,.67,.3] :
      rigid ? [.68,.95,1,.98,.89,.72,.38] :
      [.45,.83,.98,1,.94,.76,.35];
    const rows = profile.map((width,i)=>{
      const f = [0,.14,.31,.39,.67,.88,1][i], y = height*(1-2*f);
      const w = width*radius;
      return [offset(head,-roll*y,y,brim&&i===3?.034:0),w,.075,
        120,2+251*f,117*Math.min(1,width),roll*w];
    });
    mesh(rows,m.costume);
    if (hair) {
      for (const side of [-1,1]) {
        for (let n=0;n<3;n++) {
          const u = side < 0 ? 164 : 275;
          const x = side*radius*(.73+.11*n);
          const sway = .043*Math.sin(angle+n)*(.3+m.air);
          const length = (kind==="hair"?.34:.23) - .025*n;
          mesh([
            [offset(head,x,.047),.023,.03,u,113,15],
            [offset(head,x*1.13,-.06,-.01),.022,.031,u,167,11],
            [offset(head,x*1.26+sway,-length*.72,-.055-.09*m.air),.012,.017,u,245,9],
            [offset(head,x*1.41+sway,-length,-.086-.17*m.air),.001,0,u,328,2],
          ]);
        }
      }
    }
  }

  function skitter(body,m) {
    const { pelvis, chest, head, limbs, lean, angle } = body;
    const cloth = m.costume;
    if (cloth) mesh([
      [offset(chest,0,.085),.103,.068,312,2,48],
      [chest,.159,.093,312,43,69,.034*lean],
      [offset(chest,0,-.094),.127,.073,312,104,66],
      [offset(pelvis,0,-.071),.121,.069,312,153,63],
    ],cloth);
    else mesh([
      [offset(chest, 0, 0.08), 0.106, 0.067, 209, 989, 34],
      [chest, 0.152, 0.093, 204, 1012, 64, 0.034 * lean],
      [offset(chest, 0, -0.082), 0.113, 0.065, 199, 1040, 58],
      [offset(pelvis, 0, -0.092), 0.102, 0.06, 201, 1060, 81],
    ]);
    for (const { side, hip, knee, ankle, shoulder, elbow, wrist } of limbs) {
      const q = -side;
      if (cloth) {
        mesh([
          [offset(hip,0,.05),.054,.067,310,158,58],
          [hip,.065,.055,310,174,61],
          [knee,.06,.06,310,202,64],
          [ankle,.038,.039,310,237,48],
          [offset(ankle,0,-.04,.063),.05,.034,310,254,51],
        ],cloth);
        const seam = 312+side*43;
        mesh([
          [offset(shoulder,0,.046),.039,.04,seam,6,21*q],
          [shoulder,.056,.05,seam,27,24*q],
          [between(shoulder,elbow,.54),.05,.045,seam,76,21*q],
          [elbow,.042,.042,seam,101,19*q],
          [between(elbow,wrist,.71),.035,.035,seam,137,19*q],
          [wrist,.028,.029,seam,153,18*q],
        ],cloth);
      } else {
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
      }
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
    if (cloth) return leapHead(m,head,angle);
    if (ceiling) {
      mesh([
        [offset(head, 0, 0.158, 0.028), 0.044, 0.024, 216, 12, 32],
        [offset(head, 0, 0.124, 0.042), 0.083, 0.059, 221, 22, 61],
        [offset(head, 0, 0.093, 0.055), 0.083, 0.059, 226, 32, 62],
        [offset(head, 0.012, 0.076, 0.05), 0.064, 0.051, 227, 39, 46, 0.013],
      ]);
      // Long wet strands hang below the temples and trail the crawling head.
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const sway = 0.027 * Math.sin(angle * 0.52 + j * 0.6);
          const x = side * (0.059 + j * 0.008);
          const u = side > 0 ? 275 : 164;
          mesh([
            [offset(head, x, 0.04), 0.018, 0.025, u, 114, 14],
            [
              offset(head, x + sway * 0.3, 0.132, 0.024),
              0.015,
              0.013,
              u,
              193,
              11,
            ],
            [
              offset(head, x + sway, 0.19 + j * 0.03, -0.012),
              0.009,
              0.006,
              u,
              257,
              7,
            ],
            [
              offset(head, x + sway * 1.55, 0.25 + j * 0.038, -0.049),
              0.0005,
              0,
              u,
              354,
              2,
            ],
          ]);
        }
      }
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
  function shadow(ctx, x, z, radius, opacity, surface=false) {
    if (opacity<=0) return;
    const s = focal / Math.max(0.28, distance - z);
    const y = projectY(surface ? axis.y+axis.s*x : 0, s);
    if (y > H + 15 || y < -15) return;
    ctx.save();
    if (surface) x = axis.x+axis.c*x;
    ctx.translate(480 + (lane + (ceiling ? -x : x)) * s, y);
    if (surface) ctx.rotate(-axis.angle);
    ctx.scale(radius * s, radius * s * 0.26);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "rgba(0,0,0," + opacity + ")");
    shade.addColorStop(1, "#0000");
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  depth.fill(-Infinity);
  return function render(ctx, m, x, z, level) {
    ceiling = m.ceiling;
    axis = m.axis;
    distance = z;
    lane = x;
    light = level;
    const body = m.crawl ? Gait.crawler(m) : Gait.upright(m);

    minX = W;
    maxX = 0;
    minY = H;
    maxY = 0;
    if (m.crawl) skitter(body,m);
    else wraith(body);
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
    const grounded = axis ? Math.max(0,1-m.elevation*2) : 1;
    shadow(ctx, 0, 0, m.crawl ? 0.41 : 0.25, (0.55 - .31*(m.air ?? 0))*grounded);
    for (const limb of body.limbs) {
      const contact = m.crawl ? limb.wrist : limb.ankle;
      // Occlusion under each hand follows the wall or the ceiling.
      const surface = axis && m.elevation>.15;
      shadow(ctx,contact.x,contact.z,.095,
        Math.max(0,.94-5*contact.y)*(surface ? 1 : grounded),surface);
    }
    if (!ceiling && !axis && !m.air && top + h < H) {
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

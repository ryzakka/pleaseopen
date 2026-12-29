// The route owns the deadlines. This sheet selection uses the runner's
// clock, with a separate interval for a grip of variable duration.
const Recovery = (() => {
  const ease = t => {
    const u = Math.max(0, Math.min(1, t));
    return u * u * (3 - 2 * u);
  };
  // The scrape starts with each pull, not at the end of the slide.
  const tugs = [0.14, 0.56];
  function grip(v, soft) {
    const pull = ease((v - tugs[0]) / 0.15);
    const resist = ease((v - 0.31) / 0.14);
    const wrench = ease((v - tugs[1]) / 0.15);
    const kick = ease((v - 0.79) / 0.21);
    const drag = pull - 0.55 * resist + 0.85 * wrench - 0.42 * kick;
    const brace = v < 0.16 ? 0 : v < 0.33 ? 1 : v < 0.48 ? 2 :
      v < 0.59 ? 0 : v < 0.74 ? 1 : v < 0.91 ? 2 : 3;
    return {
      frame: brace, drag,
      shift: 0.085 * drag + (soft ? 0 : 0.008 * Math.sin(8 * Math.PI * v)),
      lift: 0.069 * drag,
      scale: 1 - 0.083 * drag,
    };
  }

  // Rectangles end at the planted palm or sole, not the cell boundary.
  const ankle = [
    [[21,42,355,188],[382,42,377,190],[782,30,358,202],[1156,34,375,197]],
    [[11,288,365,196],[380,287,383,203],[778,284,370,201],[1155,286,374,199]],
    [[14,543,362,196],[376,544,384,205],[771,544,376,200],[1153,544,377,204]],
    [[12,800,359,194],[371,800,389,198],[762,800,388,195],[1152,799,377,199]],
  ];
  const plant = [
    [[26,2,259,315],[330,68,268,247],[645,184,277,132],[990,114,220,202]],
    [[0,366,313,250],[313,372,314,244],[631,368,311,247],[947,365,307,254]],
    [[28,702,259,230],[341,675,244,257],[655,633,262,300],[983,625,264,308]],
    [[14,1007,286,247],[313,977,313,277],[652,994,278,260],[986,937,212,317]],
  ];
  const palms = [315, 623, 932, 1246];
  const toes = [250, 507, 764, 1020];
  const tripX = [27,288,519,778,1021,1270,1517];
  function crop(sheet, skin, frame) {
    if (sheet === "shiftFall") return plant[frame >> 2][frame % 4];
    if (sheet === "struggle") return [1152, skin * 256, 384, 256];
    if (sheet === "ankle") return ankle[skin][frame];
    if (sheet === "scramble") {
      const x = [8,334,650,954,1254];
      const y = [9,326,632,940][skin];
      return [x[frame], y, x[frame+1] - x[frame], palms[skin] - y];
    }
    return [tripX[frame], skin * 256, tripX[frame+1] - tripX[frame], toes[skin] - skin * 256];
  }

  // Timings are in approach seconds. The number after the frame is the
  // height of the untrimmed image relative to a standing figure.
  const resident = [
    [0,"trip",0,.90], [.072,"scramble",0,.78], [.144,"trip",1,.75],
    [.219,"trip",3,.62], [.28,"trip",2,.64], [.39,"scramble",1,.67],
    [.535,"trip",3,.66], [.71,"scramble",2,.66], [.864,"trip",4,.79],
    [1.002,"scramble",3,.785], [1.115,"trip",5,.95],
  ];
  const machinist = [
    [0,"shiftFall",0,.84], [.14,"shiftFall",1,.61], [.28,"shiftFall",2,.28],
    [.39,"shiftFall",3,.39], [.535,"shiftFall",8,.47], [.735,"shiftFall",9,.56],
    [.915,"shiftFall",10,.68], [1.086,"shiftFall",11,.84],
  ];

  function action(fall, worker, ghost, soft) {
    const { age, struggle: held, sinceKick } = fall;
    if (held != null) {
      const m = grip(held, soft);
      return {
        sheet: worker ? "shiftFall" : "ankle",
        frame: (worker ? 4 : 0) + m.frame,
        height: (worker ? .55 : .408) * m.scale,
        // Both bodies occupy one image. Place the victim's chest over
        // the previous landing point, with the pursuer on the far side.
        shift: .19 + m.shift, lift: m.lift, paired: true,
      };
    }

    let [, sheet, frame, height] = (worker ? machinist : resident).findLast(k => age >= k[0]);
    if (ghost && !worker) {
      // These frames have registered eye positions for the false survivor.
      sheet = "trip";
      frame = fall.pose;
      height = [.66,.79,.95][frame-3];
    }
    // A foot has to get back underneath the hips after the kick. Do
    // not replay the face-first impact or reset the position at release.
    const recovery = sinceKick == null ? 0 : 1 - ease(sinceKick / .69);
    if (sinceKick != null && age < .535) {
      if (sinceKick < .145) {
        sheet = worker ? "shiftFall" : "struggle";
        frame = 3;
        height = worker ? .42 : .49;
      } else {
        sheet = worker ? "shiftFall" : "trip";
        frame = worker ? 8 : 3;
        height = worker ? .47 : .63;
      }
    }
    const skid = ease(age / .28) * (1 - ease((age - .53) / .62));
    const recoil = soft ? 0 : .009 * Math.sin(Math.PI * ease((age - .28) / .11));
    return {
      sheet, frame, paired: false,
      height: height * (1 - .073 * recovery),
      shift: -.025 * skid + .10 * recovery,
      lift: .061 * recovery - recoil,
    };
  }
  // Coordinates here precede actorSpace's horizontal correction.
  // Leave clearance for the door posts and for both faces during a yank.
  function fitPair(center, height, rect, aspect) {
    const half = 278 * aspect;
    const ratio = rect[2] / rect[3];
    const size = Math.min(height, 1.84 * half / ratio);
    const edge = half - size * ratio / 2;
    return { x: 480 + Math.max(-edge, Math.min(edge, center - 480)), size };
  }
  return { tugs, action, crop, grip, fitPair };
})();
if (typeof module !== "undefined") module.exports = Recovery;

function drawFall(a, motion, x, feet, h, light) {
  const worker = chapter === 5;
  const p = Recovery.action(motion.fall, worker, motion.ghost, reduced);
  const rect = Recovery.crop(p.sheet, a.skin, p.frame);
  const side = Math.sign(a.lane) || 1;
  let frame = [art[p.sheet], ...rect, side > 0];
  if (motion.ghost) {
    if (worker) frame = workerFrame(a, a.reveal + motion.revealAge, motion, frame);
    else frame = grinFrame(a, motion, frame);
  }
  const size = h * p.height * frame[4] / rect[3];
  const center = x - side * h * p.shift;
  const fit = p.paired ? Recovery.fitPair(center, size, rect, layout.aspect) : {x:center, size};
  const low = smooth((motion.fall.age - .08) / .2) * (1 - smooth((motion.fall.age - .71) / .42));
  const base = feet - low * Math.max(0, feet - 519);
  const shade = light * (p.paired ? .86 : .95);
  sprite(frame, fit.x, base - h * p.lift, fit.size, shade);
}

// The factory attacker crouches to catch the ankle, then rocks onto
// one knee before standing again. Keep the helmet on throughout.
function drawShiftGrab(a, clock, x, feet, h, light) {
  const {start, release} = a.grab;
  if (clock < start - .23 || clock >= release + .5) return false;
  const age = clock - release;
  const i = age < 0 ? 0 : age < .16 ? 1 : age < .34 ? 2 : 3;
  const frame = [art.shiftFall, ...Recovery.crop("shiftFall", 0, 12 + i), a.lane < 0];
  sprite(frame, x, feet, h * [.62,.69,.75,.98][i], light);
  return true;
}

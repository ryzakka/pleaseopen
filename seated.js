// Each sheet has four rows of whole poses: turning, standing up, pouncing
// and crawling. Trim each cell to the floor so the feet stay planted.
const seatedBases = {
  2: [296, 296, 296, 296, 611, 624, 631, 626, 924, 937, 933, 920, 1246, 1242, 1252, 1247],
  3: [303, 303, 303, 303, 617, 626, 626, 625, 932, 933, 935, 911, 1248, 1243, 1240, 1237],
  4: [302, 302, 302, 302, 615, 624, 625, 623, 932, 936, 938, 920, 1238, 1243, 1242, 1242],
  5: [297, 297, 297, 297, 612, 624, 629, 629, 925, 939, 938, 930, 1249, 1248, 1251, 1249],
};

function seatedFrame(chapter, pose) {
  const column = pose % 4;
  const x = Math.round(column * 313.5);
  const right = Math.round((column + 1) * 313.5);
  const top = [0, 308, 631, 944][Math.floor(pose / 4)];
  return [art["seat" + chapter], x, top, right - x, seatedBases[chapter][pose] - top];
}

function seatedPose(a, time) {
  const { turn, face, launch, attack } = a.seat;
  // Both identities share every frame up to the reaction cue.
  if (time < turn) return 0;
  if (time < face) {
    const look = (time - turn) / (face - turn);
    return look < 0.28 ? 1 : look < 0.66 ? 2 : 3;
  }
  const pivot = (time - face) / (launch - face);
  if (!attack || a.mask) return pivot < 0.25 ? 4 : pivot < 0.5 ? 5 : pivot < 0.76 ? 6 : 7;
  if (pivot < 0.42) return 8;
  if (pivot < 0.72) return 9;
  if (time < launch) return 10;
  if (attack === "leap") return 11;

  // Two alternating hand plants per cycle, timed to the four floor contacts.
  const progress = Math.min(1, (time - launch) / (a.at - launch));
  return 12 + Math.floor(progress * 8) % 4;
}

function seatedProjection(a,time) {
  const advance=clamp((time-a.seat.launch)/(a.at-a.seat.launch));
  const leap=!a.mask && a.seat.attack==="leap" && advance>0;
  const depth=leap ? advance**2 : advance*(.6+.4*advance);
  return {...Perspective.landing(.9*(1-depth)),advance,leap};
}

function drawSeated(a, time, projection) {
  const { face, launch } = a.seat;
  const attack = !a.mask && a.seat.attack;
  const pose = seatedPose(a, time);
  const frame = workerFrame(a, time, {}, seatedFrame(chapter, pose));
  const scale = chapters[chapter].height[a.role];
  const pivot = clamp((time - face) / (launch - face));
  const {advance,leap,feet}=projection;
  const ghost = attack && time >= face;
  const rise = !attack ? smooth((pivot - 0.25) / 0.75) : 0;
  const arc = leap && !reduced ? 4 * advance * (1 - advance) : 0;
  // The last bent-over pose meets the standing walk at the same floor line.
  const base = feet-Math.max(0,feet-498)*(leap ? .38 : .83)*advance;
  const height = frame[4]*scale*(.7+rise*.14)*projection.height/standingProjection(.9).height;
  // Both figures turn in the same shadow and enter the lift light as they move.
  const light = 0.72 + 0.28 * (ghost ? 0.4 * pivot + 0.6 * advance : rise);
  if (leap) {
    // Move the airborne figure independently of the ground reflection.
    ctx.translate(0, base - 540 - 102 * arc);
    sprite(frame, 480, 540, height, light);
  } else {
    sprite(frame, 480, base, height, light);
  }
}

if (typeof module !== "undefined") module.exports = { seatedPose };

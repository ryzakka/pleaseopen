// Stable scene IDs, independent of the order on the chapter select screen.
// The same physical response drives the actor, anything tied to it and sound.
const counterMoves = [
  ["vault","sidestep"],       // old stairwell
  ["blink","vault"],          // mirrored landing
  ["crawl","drop"],           // mall
  ["crawl","convulse"],       // ward
  ["drop","crawl"],           // school
  ["ratchet","crawl"],        // factory
  ["sidestep","vault"],       // bus steps
  ["blink","drop"],           // rural platform
  ["scrape","drag"],          // shutter
  ["climb","vault"],          // hoist
  ["ratchet","blink"],        // coal shaft
  ["crawl","vault"],         // display stockroom
  ["climb","drop"],          // ceiling grille
  ["sidestep","vault"],     // aisle
  ["blink","sidestep"],     // shrine
  ["drop","scrape"],         // ropeway
  ["crawl","blink"],         // ryokan
];

function planCounter(id, previous, start, random = Math.random) {
  const moves = counterMoves[id===17 ? 7 : id===18 ? 1 : id];
  const move = previous ? moves[Number(previous.move === moves[0])] : moves[Math.floor(random()*2)];
  const side = previous ? -previous.side : random() < .5 ? -1 : 1;
  return {id, move, side, start, previousHits: previous ? previous.previousHits+1 : 0};
}

function counterMotion(attack, time) {
  const {move, side, start} = attack;
  const age = time-start;
  if (age < 0 || age >= .56) return null;
  const ramp = (a,b) => {
    const p = Math.min(1, Math.max(0,(age-a)/(b-a)));
    return p*p*(3-2*p);
  };
  let gain = ramp(0,.17);
  const strike = gain*(1-ramp(.31,.56));
  const jump = Math.min(1,Math.max(0,(age-.038)/.29));
  const arc = 4*jump*(1-jump);
  const beat = Math.sin(age*37);
  let dx = 0, dy = 0, roll = 0, alpha = 1, force = strike;
  switch (move) {
    case "vault":
      dy = .08*ramp(0,.04)*(1-ramp(.04,.10)) - .34*arc + .065*ramp(.29,.34)*strike;
      dx = -.18*arc;
      roll = -.19*arc;
      break;
    case "sidestep":
      dx = .39*(ramp(0,.095)-2*ramp(.095,.24)+ramp(.24,.54));
      dy = -.12*arc;
      roll = -.61*dx;
      break;
    case "blink":
      alpha = 1-.94*ramp(0,.05)*(1-ramp(.095,.15));
      dx = .36*(ramp(0,.06)-ramp(.07,.2));
      gain = ramp(.095,.14);
      force = gain*(1-ramp(.33,.56));
      roll = .26*force;
      dy = -.1*force;
      break;
    case "drop":
      dy = -.69*ramp(0,.105)*(1-ramp(.11,.275)) + .09*strike;
      dx = .22*arc;
      roll = .39*arc;
      break;
    case "convulse":
    case "ratchet":
      gain = .53*ramp(0,.065)+.47*ramp(.18,.235);
      force = gain*(1-ramp(.32,.56));
      dx = (.12+.09*beat)*force;
      dy = move === "convulse" ? (.045*beat-.07)*strike : -.18*arc;
      roll = .25*beat*force;
      break;
    case "climb":
      dx = .14*beat*strike;
      dy = -.27*strike;
      roll = -.14*strike;
      break;
    case "drag":
      dx = .21*(ramp(0,.10)-ramp(.11,.29));
      dy = .06*strike;
      break;
    case "scrape":
    case "crawl":
      dx = .09*beat*strike;
      dy = .018*Math.cos(age*37)*strike;
      break;
  }
  return {move, age, side, gain, force, dx:dx*side, dy, roll:roll*side, alpha,
    step:Math.floor(age*15), beat};
}

// The jump, tilt and hand movement settle. The ground covered stays
// with this encounter, including the few frames when the doors seal.
function counterFrame(attack, time) {
  const age = time-attack.start;
  if (age < 0) return null;
  const pose = counterMotion(attack,time);
  if (pose) return {...pose, active:true, previousHits:attack.previousHits};
  return {
    active:false, gain:1, previousHits:attack.previousHits,
    move:attack.move, side:attack.side, age, step:8+Math.floor((age-.56)*8),
    dx:0, dy:0, roll:0, alpha:1, force:0, beat:Math.sin((age-.56)*13)
  };
}

// Each successive strike consumes a fraction of the distance still left,
// so a second strike starts at the first landing and cannot pass the sill.
function counterDepth(c, fraction) {
  if (!c) return 0;
  return 1 - (1-fraction)**c.previousHits * (1-fraction*c.gain);
}

if (typeof module !== "undefined")
  module.exports = {planCounter, counterMotion, counterFrame, counterDepth};

function counterPose(event) {
  return event?.counter ?? null;
}

// Use the actual five poses of each building's pursuer. Plant the wrists
// on the floor as the head dives, then advance on alternating palms.
function counterCrawl(c,x,feet,h,light) {
  const key = c.step === 0 && !c.previousHits ? 0 : [3,2,1,4][c.step%4];
  const frame = huntFrames[1][(chapter-2)*5+key];
  const height = h*(.46 + .025*c.beat + .11*counterDepth(c,1));
  sprite([art.huntScuttle,...frame],x+h*c.dx,Math.min(563,feet+h*c.dy),height,light);
}

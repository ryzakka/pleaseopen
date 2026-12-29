// Effects follow the pursuer's actual distance. Vibration, airborne debris
// and the player's pulse use wall seconds even during a counterattack.
const Distress = (() => {
  // Internal scene IDs. Direction follows the fault when one is specified.
  const rooms = [
    ["#ff5722","plaster","wood"],    // Kuroda
    ["#c6deee","glass","buzzB"],
    ["#ff5940","paper","runnerDoor"],
    ["#b8edef","glass","shards"],    // ward
    ["#f0b360","paper","wood"],
    ["#ff5219","spark","ironB"],
    ["#ff8b41","rain","stormB"],
    ["#b1dbff","rain","passing"],
    ["#d6e8b8","paper","can"],
    ["#ff9d41","spark","ironC"],
    ["#ff7c2b","grit","rubble"],
    ["#ffd4a2","glass","shards"],
  ];
  const rise = n => n <= 0 ? 0 : n >= 1 ? 1 : n*n*(3-2*n);
  function plan(id, side, random = Math.random) {
    const [color, material, sound] = rooms[id];
    return {
      color, material, sound, side:Math.sign(side) || (random()<.5 ? -1 : 1),
      // One failure midway through the pursuit. Some rooms stay quiet
      // unless a wrong press provokes an impact.
      at:random()<.22 ? Infinity : .26+.34*random(),
      shadow:random()<.32, seed:random()*80, time:0, phase:0, hit:-Infinity, faults:0,
    };
  }

  function tick(s, time, near, faults, rhythm, reduced) {
    const dt = time - s.time;
    s.time = time;
    const fear = Math.min(1, near + faults*.11);
    const quiet = rhythm ? .26 : 1;
    // Integrate frequency to avoid skipping a pulse when speed changes.
    s.phase += dt*(1.06+1.61*fear);
    const beat = s.phase >= 1;
    s.phase %= 1;
    const error = faults > s.faults;
    s.faults = faults;
    const failure = near >= s.at;
    if (failure) s.at = Infinity;
    const impact = (failure || error) && time-s.hit > 1.18;
    if (impact) {
      s.hit = time;
      s.reach = !s.seen && (error || s.shadow);
      if (s.reach) s.seen = true;
    }
    const age = time-s.hit;
    const dip = rise(age/.075)*(1-rise((age-.13)/.33));
    const jolt = reduced ? 0 : Math.exp(-6*age);
    const pulse = reduced ? 0 : Math.exp(-10*s.phase)*fear*quiet;
    const strength = rise(time/.38);
    const dark = reduced ? .13*strength : .09*strength + .18*fear + .36*dip + .1*pulse;
    return {
      ...s, age, near, fear, strength, dark, reduced,
      beat:beat && !impact ? (.055+.079*fear)*quiet : 0,
      crash:impact ? (error ? .53 : 1)*quiet : 0,
      x:s.side*jolt*5*Math.sin(time*41),
      y:jolt*6*Math.sin(time*57) + pulse*1.45,
      roll:s.side*jolt*.009*Math.cos(time*26),
      swing:reduced || age>2 ? 0 : s.side*.28*Math.sin(age*12)*Math.exp(-2.1*age),
    };
  }

  // During the last fraction of an unlisted stop the corridor loses
  // power from the far end towards the player. No additional input yet.
  function warning(remaining) {
    if (remaining<=0 || remaining>=.82) return null;
    return {warning:rise(1-remaining/.82), x:0, y:0, roll:0, swing:0, dark:0};
  }

  // Material thrown from the faulty guide or blown through the opening.
  // Stable fragments: the same positions are sampled on redraw and resize.
  function debris(g, f) {
    const {age, material, seed, side} = f;
    if (age > 1.42) return;
    const spark = material==="spark", rain = material==="rain", paper = material==="paper";
    const n = paper ? 11 : rain ? 58 : 38;
    g.save();
    g.scale(side,1);
    for (let i=0;i<n;i++) {
      const k = i+seed;
      const z = .5+.5*Math.sin(k*43.7);
      const a = age-.21*z;
      if (a<0) continue;
      const v = Math.cos(k*9.3);
      const size = .47+z*.7;
      // Fan of hot filings from the guide, or ceiling material falling
      // at different depths. Drag catches the paper before it falls.
      const x = spark ? 251-(262+206*Math.sin(11.2*k))*a :
        266*v - (rain ? 215 : 63)*a + (paper ? 78*Math.sin(k+5*a) : 0);
      const y = spark ? 54+v*230*a+680*a*a :
        rain ? (k%5)*54+612*a :
        paper ? 25+245*a*a+44*Math.sin(7*a+k) : 22+55*z+555*a*a;
      if (y<0 || y>538) continue;
      g.save();
      g.translate(x,y);
      g.globalAlpha = (1-rise((a-.66)/.54))*(spark ? .94 : rain ? .53 : .68);
      g.scale(size,size);
      if (spark || rain) {
        g.strokeStyle = spark ? (z>.6 ? "#ffda89" : "#f27127") : "#b9c8d0";
        g.lineWidth = spark ? 2 : 1.3;
        g.beginPath();
        g.moveTo(0,0);
        g.lineTo(spark ? 5+4*Math.sin(11.2*k) : 5,spark ? -2-v*4-19*a : -14);
        g.stroke();
      } else {
        g.rotate(k+v*8*a);
        const flip = Math.sin(k+a*9);
        g.scale(1,flip);
        g.fillStyle = flip<0 ? "#433b32" : material==="glass" ? "#e3ecf4" :
          material==="grit" ? "#8a6748" : "#b8aa91";
        if (paper) {
          g.fillRect(-9,-12,18,24);
          g.fillStyle="#493f35";
          for (let j=0;j<4;j++) g.fillRect(-6,4*j-8,11-j,1);
        } else {
          g.beginPath();
          g.moveTo(-3,0);
          g.lineTo(2,-2);
          g.lineTo(0,material==="glass" ? 10 : 4);
          g.fill();
        }
      }
      g.restore();
    }
    g.restore();
  }

  // Draw in painted scene coordinates BEFORE console dithering. The
  // emergency light and its reflection pass over the actual door leaves.
  function paint(g,f,cx=480,top=0,width=600,height=540) {
    if (!f) return;
    g.save();
    g.translate(cx,top);
    g.scale(width/600,height/540);
    if (f.material==="rain" || height<540) {
      // Keep spill off the train relay and the stop-name display.
      g.beginPath();
      g.rect(-543,0,1086,540);
      g.clip();
    }
    if (f.warning) {
      const radius = 80+f.warning*450;
      const shade = g.createRadialGradient(0,223,0,0,223,radius);
      shade.addColorStop(0,"#01030a9c");
      shade.addColorStop(.54,"#03040b81");
      shade.addColorStop(1,"#02030700");
      g.globalAlpha=f.warning;
      g.fillStyle=shade;
      g.fillRect(-300,0,600,540);
      g.restore();
      return;
    }
    const {side,age,color,time,dark,fear,strength} = f;
    const shade = g.createRadialGradient(0,264,47,0,264,346);
    shade.addColorStop(0,"#02020600");
    shade.addColorStop(.54,"#0302097b");
    shade.addColorStop(1,"#010308f5");
    g.globalAlpha=dark;
    g.fillStyle=shade;
    g.fillRect(-540,-18,1080,576);
    if (!f.reduced) {
      const flash = rise((age-.12)/.16)*(1-rise((age-.3)/.66));
      const arc = age<1 ? Math.cos(age*Math.PI) : 0;
      const x = side*(250*arc*flash + (1-flash)*115*Math.sin(time*2.5+f.seed));
      const beam = strength*(.11+.22*fear)+.46*flash;
      g.globalCompositeOperation="screen";
      for (const floor of [false,true]) {
        g.save();
        g.translate(x,floor ? 491 : 0);
        g.scale(floor ? .68 : 1,floor ? .23 : 1);
        const glow=g.createRadialGradient(0,0,0,0,0,260);
        glow.addColorStop(0,color);
        glow.addColorStop(.34,color+"80");
        glow.addColorStop(1,color+"00");
        g.globalAlpha=beam*(floor ? .7 : 1);
        g.fillStyle=glow;
        g.fillRect(-260,-260,520,520);
        g.restore();
      }
      g.globalCompositeOperation="source-over";
      // A hand briefly interrupts the returning light. Keep it high
      // and lateral so the figure at the threshold remains visible.
      if (f.reach && age<.91) {
        const reach = rise((age-.12)/.17)*(1-rise((age-.39)/.52));
        g.save();
        g.translate(side*(211-64*reach),-264+204*reach);
        g.rotate(side*(.18+.17*reach));
        g.scale(-side*1.19,1.11);
        // Exclude the torso next to the forearm in the crawler atlas.
        g.beginPath();
        g.rect(-18,0,76,163);
        g.rect(-58,163,116,85);
        g.clip();
        g.globalAlpha=.84*reach;
        g.filter="brightness(.16) blur(2px)";
        g.drawImage(art.ghosts,706,937,115,248,-58,0,115,248);
        g.restore();
      }
      debris(g,f);
    }
    g.restore();
  }
  // Used by the coach, carriage and shutter. Their controls are separate
  // from the camera, so a held touch cannot drift with the impact.
  function camera(g,f,x,y) {
    if (!f || f.reduced || f.warning) return;
    g.translate(x+f.x,y+f.y);
    g.rotate(f.roll);
    const scale=1+.012*f.fear+.04*Math.exp(-6*f.age);
    g.scale(scale,scale);
    g.translate(-x,-y);
  }
  return {plan,tick,warning,paint,camera};
})();
if (typeof module !== "undefined") module.exports = Distress;

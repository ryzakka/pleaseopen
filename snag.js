// Travel clock relative to the hoist starting, after any departure hold.
// A closed contact, not the final keypress, determines who wins.
function pumpCage(s, now) {
  if (now < s.release || now >= s.deadline || s.strokes.length >= s.needed) return false;
  const start = s.patterned ? now : Math.max(now, s.strokes.at(-1)?.end ?? 0);
  const duration = s.patterned ? Math.min(.095,s.deadline-now) : [.17,.21,.13,.18][s.strokes.length%4];
  s.strokes.push({ start, end:start+duration });
  s.lastTap = now;
  if (s.strokes.length === s.needed) s.end = start+duration;
  return true;
}

function snagOutcome(s, now) {
  if (s.end <= s.deadline && now >= s.end) return "sealed";
  return now >= s.deadline ? "caught" : "jam";
}

function snagPosition(s, now) {
  if (now <= 0) return s.from;
  if (now < s.jam) {
    const p = now / s.jam;
    // Slack runs out. The safety dogs catch between landings.
    const d = s.fault === "fall" ? .08*p + .92*Math.pow(p,3.4)
      : s.fault === "counterweight" ? p*p*(4.8-3.8*p) : p*p*(3-2*p);
    return s.from + (s.caughtAt-s.from)*d;
  }
  if (now <= s.restart) return s.caughtAt;
  const p = Math.min(1,(now-s.restart)/s.duration);
  return s.caughtAt + (s.to-s.caughtAt)*p*p*(3-2*p);
}

function snagFrame(s, now, reduced) {
  const bound = v => Math.max(0,Math.min(1,v));
  const ease = v => { const p=bound(v); return p*p*(3-2*p); };
  const age = now-s.jam;
  const struggle = now-s.release;
  const danger = s.path?.sample(now).u ?? bound(struggle/(s.deadline-s.release));
  const sealed = now-s.end;
  const fade = 1-ease(sealed/.51);
  let teeth=0, strain=0;
  for (const step of s.strokes) {
    const p = bound((now-step.start)/(step.end-step.start));
    teeth += ease(p);
    if (!reduced) strain += Math.sin(p*Math.PI)*Math.sin(p*12);
  }
  // Each tooth holds. Strain and fingers cannot reopen a locked gate.
  const pry = ease((age-.31)/(s.release-s.jam-.31));
  const aperture = bound((.235 + .21*danger + strain*.018)*pry*(1-teeth/s.needed));
  const jolt = (t,rate) => reduced || t<0 || t>1 ? 0 : Math.sin(rate*t)*Math.exp(-5*t);
  const knock = jolt(age,29) + .47*jolt(sealed,36);
  const cut = s.fault==="cut" ? ease((age+.46)/.23)*(1-ease((age-1.23)/.34)) : 0;
  const dip = ease((age+.15)/.26)*fade;
  const flicker = !reduced && struggle < -.32 && age>0 ? .14*Math.sin(21*age) : 0;
  return {
    now,age,struggle,danger,sealed,fade,aperture,
    blackout:cut*(reduced ? .27 : .91),
    x:4*jolt(age,42)+strain*1.3, y:13*knock+strain*2,
    roll: s.side*(.019*jolt(age,14) + (reduced ? 0 : .007*dip)),
    dim: bound(.52*dip + .49*cut + flicker),
    dark: bound((reduced ? .5 : .97)*cut + .46*dip + flicker),
  };
}
if (typeof module!=="undefined") module.exports = {pumpCage,snagOutcome,snagPosition,snagFrame};

function updateSnag(s, prev, now) {
  const cross = at => prev<at && now>=at;
  if (cross(0)) {
    impact = null;
    fx.hoistFault(s.fault,s.jam,s.side);
  }
  if (cross(s.jam)) {
    if (!logbook.testing) rememberOdd(chapter,s);
    fx.chain(true);
    closeButton.classList.remove("pushed");
  }
  if (cross(s.jam+.36)) fx.dragGate(.56,2);
  if (s.fault==="cut" && cross(s.jam-.44)) fx.powerCut();
  if (cross(s.release-1.26)) fx.hoistTooth(3);
  if (cross(s.release-.72)) fx.siteReveal(s.figure.role,s.side);
  if (cross(s.release)) fx.rattle();
  for (const [i,step] of s.strokes.entries())
    if (prev <= step.start && now > step.start) fx.hoistTooth(i);
  const result = snagOutcome(s,now);
  if (result === "caught") {
    cab.style.removeProperty("--dip");
    cab.style.removeProperty("--shift");
    closeButton.classList.remove("pushed");
    return catchPlayer(s.figure);
  }
  if (result === "sealed" && s.restart===Infinity) {
    fx.latch();
    s.restart = s.end+.65;
    ride = rideProfile(chapter,Math.ceil(s.caughtAt),s.to,passengers.length/chapters[chapter].target);
    s.duration = ride.duration;
    travel = hold+s.restart+s.duration;
  }
  if (cross(s.restart)) fx.motor(ride);
  if (cross(s.restart+ride.brake)) fx.brake();

  const active = now>=s.release && s.strokes.length<s.needed;
  closeButton.disabled = !active;
  closeButton.classList.toggle("pushed", now-s.lastTap < .085);
  const cue = now<s.jam || result==="sealed" ? "" :
    now<s.release ? words.odd : active ? words.strain(s.needed-s.strokes.length) : "";
  if (el("hint").textContent!==cue) el("hint").textContent=cue;
  const code = now>=s.jam && now<s.restart ? "--" : Math.round(snagPosition(s,now));
  if (code!==s.shown) {
    if (s.shown!=null && code!=="--" && s.shown!=="--") fx.rail(false);
    showFloor(code);
    s.shown = code;
  }
  if (t>=travel) {
    index++;
    arrive();
  }
}

// The three portraits share the same lighting as the site jumpscares.
// Shoulders stay outside the guides. The glove tips overlap the moving sill.
function drawSnag(g,s,f,aspect,reduced) {
  if (s.fault==="counterweight" && !reduced && f.age<.13) {
    // The loose stack of iron plates drops down the opposite guide.
    const p=smooth((f.now-.57)/1.35);
    g.save();
    g.translate(480+s.side*136,-378+p*976);
    g.rotate(.05*s.side*Math.sin(p*5));
    for (const x of [-70,70]) {
      g.fillStyle="#151616";
      g.fillRect(x,-560,11,560);
      g.fillStyle="#66533a";
      for (let i=0;i<100;i++) g.fillRect(x+1,-i*6,4,3);
    }
    for (let i=0;i<9;i++) {
      const y=i*37;
      g.drawImage(art.lift,1350,25+i*74,300,68,-102,y,204,36);
      g.fillStyle="#1b1715a8";
      g.fillRect(-102,y,204,36);
      g.fillStyle="#886441";
      g.fillRect(-102,y,204,2);
      g.fillStyle="#09090a";
      g.fillRect(-102,y+31,204,6);
      for (const x of [-82,82]) g.fillRect(x-6,y,12,37);
    }
    g.restore();
  }
  if (f.age < -.46 || !f.fade) return;
  g.save();
  g.fillStyle = "rgba(4,6,10,"+f.dark+")";
  g.fillRect(180,0,600,540);
  if (!reduced && f.age>=0 && f.age<.89 && s.fault!=="cut") {
    for (let i=0;i<42;i++) {
      const a=f.age-(i%7)*.045;
      if (a<0) continue;
      const side=i%2 ? 1 : -1;
      const x=480+side*(278-a*(52+i*6)), y=(i*47)%345+a*(a*560-120);
      g.fillStyle=i%3 ? "#f39242" : "#ffe09f";
      g.fillRect(x,y,2,2+a*12);
    }
  }
  const u=f.struggle;
  const swing=s.attack==="swing", rush=s.attack==="rush";
  const entry=smooth((u+1.45)/1.82);
  const lunge=smooth((f.danger-.63)/.37);
  if (entry>0) {
    // Keep the eye line in the opening on both wide and narrow screens.
    const actor=s.figure.role;
    const c = counterPose(s);
    const w=(rush ? 235+55*entry : 290)+220*f.danger+184*lunge;
    const breath=reduced ? 0 : Math.sin(u*4)*3;
    let x=0, y=270, tilt=0;
    if (swing) {
      y-=433*(1-entry);
      if (!reduced) {
        x=s.side*84*Math.sin(u*3.1)*Math.exp(-Math.max(0,u)*.94);
        tilt=-x*.003;
      }
    } else if (rush) {
      // The face disappears behind one guide, then breaks for the centre.
      x=s.side*(reduced ? 0 : (186-370*smooth((u+1.02)/.38)+184*smooth((u+.36)/.49)));
      tilt=x*.001;
      y-=16*(1-entry);
    } else {
      y+=334-132*smooth((u+1.54)/.6)-112*smooth((u+.96)/.58)-90*smooth((u+.34)/.64);
      if (!reduced) tilt=s.side*.093*Math.sin(u*5)*(1-f.danger);
    }
    g.save();
    if (c) {
      x += 267*c.dx;
      y += (swing ? -1 : 1)*Math.min(121,260*f.aperture)*c.dy;
      tilt += c.roll;
    }
    g.translate(480,y+breath+(swing?-1:1)*(1-f.fade)*440);
    g.scale(1/aspect,1);
    g.translate(x,0);
    g.rotate((swing ? Math.PI : 0)+tilt);
    g.globalAlpha=f.fade*(rush ? entry : 1);
    const sy=actor===3?625:0;
    const eyes=actor===3?.164:.23;
    g.drawImage(art.climbers,actor===1?632:3,sy,620,617,-w/2,-eyes*w,w,w);
    g.restore();
  }
  g.restore();
  drawGrip(g,s,f,aspect,false);
}

function drawGrip(g,s,f,aspect,front) {
  if (f.age<.27 || !f.fade) return;
  const upside=s.attack==="swing";
  const u=f.struggle;
  g.save();
  g.translate(480,270);
  g.scale(1/aspect,upside ? -1 : 1);
  // Reach with alternating hands, then hook the lip. The wrist disappears
  // behind the rim again when the last few teeth draw the panels together.
  for (const side of [-1,1]) {
    const lead=side===s.side;
    const grip=smooth((u+(lead?1.84:1.22))/.55);
    if (!grip) continue;
    const c = counterPose(s);
    const pull = c ? c.force*(1+side*c.beat)*.5 : 0;
    const height=143+13*f.danger+47*pull;
    const span=Math.min(300*aspect-39,lead ? 138 : 121);
    const x=side*(span+5*Math.sin((lead?2:4)+f.danger*3)-38*pull);
    const y=f.aperture*266;
    const hook=smooth(f.aperture/.091);
    const lift=grip*hook;
    g.save();
    g.translate(x,y);
    g.scale(side,1);
    g.globalAlpha=grip*f.fade;
    const top=-(height*.093)+128*(1-lift);
    // Only curled fingertips cross the leading edge. The rest of the arm
    // stays on the shaft side of the steel mesh, including on recoil.
    if (front) {
      g.globalAlpha*=lift;
      g.beginPath();
      g.rect(-60,-40,120,40);
      for (const [cx,cy,r] of [[-13,3,6],[1,1,6],[14,3,6],[25,8,5]]) {
        g.moveTo(cx+r,cy);
        g.arc(cx,cy,r,0,Math.PI*2);
      }
      g.clip();
    }
    g.drawImage(art.climbers,777,623,325,620,-height*.26,top,height*.52,height);
    g.restore();
  }
  g.restore();
}

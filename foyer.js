// Only count time with the title actually visible. Pick the next disturbance
// after the previous one has finished so two overdue events cannot pile up.
const foyerScenes = {
  fingers: [2.3], liftHead: [5.3], shade: [2.6], blink: [1.5, [.34, "relay"]],
  eyes: [4.1], face: [4.8], palm: [3.7, [1.1, "glass"]],
  tilt: [4.7, [.7, "relay"], [.92, "turn"]],
  floors: [6.1, [.25, "motor"], [3.9, "relay"], [5.22, "stop"]],
  doors: [8.9, [.2, "slide"], [1.7, "catch"], [2.7, "slide"], [4.18, "stop"], [6.6, "relay"]],
  outside: [6.8, [.68, "quiet"], [5.8, "hum"]],
  knock: [2.2, [.63, "reply"]],
  turn: [3.25, [.48, "turn"]],
  shatter: [5.9, [.43, "break"], [4.87, "relay"]],
  slam: [4.7, [.14, "scrape"], [.65, "slam"], [2.45, "slide"], [4, "stop"]],
};
function foyerSchedule(random = Math.random) {
  const between = (low, high) => low + random() * (high-low);
  const bags = {};
  function draw(group, names) {
    const bag = bags[group] ??= { pool: [] };
    if (!bag.pool.length) bag.pool = names.slice();
    const choices = bag.pool.filter(name => name !== bag.previous);
    const name = choices[Math.floor(random()*choices.length)];
    bag.pool.splice(bag.pool.indexOf(name), 1);
    return bag.previous = name;
  }
  let time = 0, current = null, rest = 0, touch = 0;
  let minor = between(12,21), major = between(40,68);
  let rare = random() < .32 ? between(115,195) : Infinity;
  function begin(name) {
    current = {name, side: random() < .5 ? -1 : 1, age: 0};
    const end = time + foyerScenes[name][0];
    rest = end + between(10,16);
    minor = end + between(13,24);
    return current;
  }
  return {
    tick(dt, sound) {
      time += dt;
      if (current) {
        const {name, age, side} = current;
        current.age += dt;
        const [duration,...sounds] = foyerScenes[name];
        for (const [at,cue] of sounds)
          if (age < at && current.age >= at) sound(cue,side);
        if (current.age >= duration) current = null;
      } else if (time >= rest) {
        if (time >= rare) {
          rare = Infinity;
          major = time + between(50,80);
          begin("outside");
        } else if (time >= major) {
          major = time + between(46,79);
          begin(draw("major", ["eyes","face","palm","tilt","floors","doors"]));
        } else if (time >= minor && Math.min(rare,major) - time > 14) {
          begin(draw("minor", ["fingers","liftHead","shade","blink"]));
        }
      }
      return current;
    },
    tap() {
      if (current || time < touch) return false;
      touch = time + between(12,22);
      if (random() < .38) return false;
      begin(draw("tap", ["knock","turn","shatter","slam"]));
      return true;
    },
    interrupt() {
      if (current) {
        current = null;
        rest = time + 12;
      }
    },
  };
}

// Coordinates in the rightmost 820 pixels of the original 1672 x 941 cover.
// Mirror its two CSS background-position rules, even across orientation changes.
function foyerBounds(w,h,portrait) {
  const scale = portrait ? h*.68/941 : Math.max(w/1672,h/941);
  return {
    left: (w-1672*scale)*(portrait ? .8 : .7) + 852*scale,
    top: portrait ? 0 : (h-941*scale)*.45,
    width: 820*scale, height: 941*scale,
  };
}
function foyerTarget(x,y) {
  return (x>=286 && x<=425 && y>=241 && y<=758) ||
    (x>=711 && x<=787 && y>=416 && y<=545) ||
    (x>=318 && x<=391 && y>=155 && y<=230);
}
function foyerPose(event, reduced) {
  const {name,age:t,side} = event || {};
  const p = {slide:0, grip:0, hide:false, outage:0, bulb:0, near:0, tilt:0, lift:0, turn:0, twitch:0};
  if (!name) return p;
  const ramp = (at,duration) => {
    const u = Math.max(0, Math.min(1,(t-at)/duration));
    return u*u*(3-2*u);
  };
  const hold = (a,b,c,d) => ramp(a,b-a)-ramp(c,d-c);
  const dip = at => reduced ? .44*hold(at-.32,at+.1,at+.3,at+.76) :
    hold(at,at+.1,at+.29,at+.55);
  if (name==="doors" || name==="slam") {
    const slam = name==="slam";
    const closed = slam ? hold(.14,.66,2.45,4) : hold(.2,1.72,2.7,4.18);
    p.grip = slam ? 0 : hold(1.31,1.68,2.74,3.26);
    p.slide = (slam ? 106 : 94)*closed;
    if (!reduced) p.slide += Math.sin(26*t)*closed*(1-closed)*4;
    p.hide = !slam && t>1.63 && t<6.8;
    if (!slam) p.outage = dip(6.6);
  }
  if (name==="fingers") p.twitch = hold(.45,.58,.66,.86)+.63*hold(1.04,1.2,1.35,1.62);
  if (name==="liftHead") p.lift = hold(.2,2.9,3.63,5.3);
  if (name==="turn") p.turn = hold(.47,reduced?1.1:.68,1.75,3.18);
  if (name==="tilt") {
    p.outage = .9*dip(.69)+.84*dip(3.74);
    p.tilt = side*hold(.79,reduced?1.4:.97,3.8,4.06);
  }
  if (name==="blink") p.bulb = dip(.34);
  if (name==="shatter") p.bulb = hold(.41,reduced ? .89 : .5,4.87,5.74);
  if (name==="floors") p.bulb = hold(3.87,4.08,5.17,5.66);
  if (name==="outside") {
    p.outage = hold(.2,.75,1.16,1.79)+hold(4.55,5.15,5.88,6.65);
    p.near = t>=.9 && t<5.54 ? 1 : 0;
  }
  return p;
}
if (typeof module !== "undefined")
  module.exports = {foyerSchedule,foyerTarget,foyerBounds,foyerPose,foyerScenes};

// Stage the original painting in layers. The wall behind the hanging figure
// borrows texture from the two unoccupied strips of the same recess.
function foyerPainter(canvas) {
  const g = canvas.getContext("2d");
  const plate = document.createElement("canvas");
  plate.width = 212;
  plate.height = 676;
  const wall = plate.getContext("2d");
  wall.drawImage(art.cover,1097,163,212,676,0,0,212,676);
  for (let i=0; i<6; i++) {
    wall.save();
    wall.translate(16+i*30,0);
    if (i%2) { wall.translate(30,0); wall.scale(-1,1); }
    wall.drawImage(art.cover,1105,237,30,534,0,74,30,534);
    wall.restore();
  }
  // Feather the join into the original spill from the emergency bulb.
  const spill = wall.createRadialGradient(108,31,14,108,31,133);
  spill.addColorStop(0,"#a00e077d");
  spill.addColorStop(1,"#31030200");
  wall.fillStyle=spill;
  wall.fillRect(16,74,180,130);
  for (let y=74;y<84;y++) {
    wall.globalAlpha=(84-y)/10;
    wall.drawImage(art.cover,1097,163+y,212,1,0,y,212,1);
  }
  const dress = new Path2D("M292 394L298 340Q298 318 326 316L370 302Q413 309 414 330L422 432L395 439L396 476L399 529L411 651L390 650L388 668L327 665L325 656L296 659L306 497L312 439L290 435Z");
  const feet = new Path2D("M331 648L381 648L372 696L380 750Q367 764 357 751Q352 763 339 750L342 713Z");
  const head = new Path2D("M307 322L307 282Q308 249 335 247Q360 244 374 273L387 315L389 355L388 390L384 376L379 405L375 388L369 401L364 386L351 410L348 396L340 408L338 397L328 416L328 395L315 419Z");
  const arms = [
    new Path2D("M299 427L320 429Q313 484 324 504L325 535L317 527L316 538L305 529L304 491Z"),
    new Path2D("M397 428L415 427L410 495L411 521L402 533L397 536L399 510L390 535L390 508L397 487Z"),
  ];
  function piece(path) {
    g.save();
    g.clip(path);
    g.drawImage(art.cover,1132,234,154,534,280,234,154,534);
    g.restore();
  }
  function pivot(x,y,angle) {
    g.translate(x,y);
    g.rotate(angle);
    g.translate(-x,-y);
  }
  function figure(p,time,side) {
    g.save();
    const sway = Math.sin(time*.83)*.008 + Math.sin(time*.37)*.004;
    if (p.near) {
      g.translate(351,875);
      g.scale(1.34,1.34);
      g.translate(-355,-756);
      shopShadow(g,355,756,64,8);
    }
    pivot(350,276,sway);
    g.translate(0,Math.sin(time*.95)*1.45);
    piece(feet);
    piece(dress);
    // The wrists overlap the dress in the painting. Continue two folds
    // underneath the hands before articulating them separately.
    g.save();
    g.clip(dress);
    for (const x of [304,390]) {
      g.drawImage(art.cover,1180,437,14,103,x,437,22,103);
      g.fillStyle="#150e0ecc";
      g.fillRect(x,437,22,103);
    }
    g.restore();
    for (let i=0;i<2;i++) {
      g.save();
      const sign=i?1:-1;
      pivot(i?405:310,433,-sway*.72-sign*.014*Math.sin(time*1.3)
        - (side===sign ? sign*.088*p.twitch : 0));
      const curl = side===sign ? p.twitch : 0;
      if (curl) {
        g.save();
        g.beginPath();
        g.rect(286,421,140,85);
        g.clip();
        piece(arms[i]);
        g.restore();
        pivot(i?402:312,503,sign*.26*curl);
        g.beginPath();
        g.rect(286,501,140,42);
        g.clip();
      }
      piece(arms[i]);
      g.restore();
    }
    // A narrow underlayer keeps the neckline covered as the head tips.
    if (p.tilt || p.turn || p.lift) {
      g.fillStyle="#100d0e";
      g.beginPath();
      g.ellipse(347,332,38,29,0,0,2*Math.PI);
      g.fill();
    }
    g.save();
    g.translate(0,-11*p.lift-7*p.turn);
    pivot(347,319,.54*p.tilt+.16*p.lift+.21*p.turn*side+.009*Math.sin(time*1.1));
    piece(head);
    if (p.turn) forestFace(g,0,0,345+side*5,301,66,0,.83*p.turn);
    g.restore();
    // Loose strands lag behind the shoulders.
    for(let k=0;k<23;k++){
      const x=312+k*3.1;
      const lag=Math.sin(time*1.22+k*.37)*3.6;
      g.strokeStyle=k%4?"#0b090bd4":"#211d1e84";
      g.beginPath();
      const angle=.54*p.tilt+.16*p.lift+.21*p.turn*side;
      g.moveTo(x-22*angle,335+(x-347)*angle);
      g.quadraticCurveTo(x+7+lag-90*angle,385,x+6+lag*1.6-92*angle,
        414+grainAt(k,1)*51-p.lift*13+(x-347)*angle);

      g.stroke();
    }
    g.restore();
  }
  function doors(p,side) {
    for (const sign of [-1,1]) {
      const x=sign<0?36:457;
      // Reveal the solid back edge from inside each fixed jamb.
      g.drawImage(art.cover,852+(sign<0?120:520),566,98,270,
        sign<0?36:652-p.slide,159,p.slide+1,685);
      g.drawImage(art.cover,852+x,159,sign<0?209:195,685,
        x-sign*p.slide,159,sign<0?209:195,685);
    }
    if (p.grip) {
      // Occlude the retreat into darkness through the last sliver of space.
      g.fillStyle="rgba(2,1,3,"+p.grip+")";
      g.fillRect(245+p.slide,163,212-2*p.slide,675);
      g.save();
      g.translate(351+side*(106-p.slide),407);
      g.scale(side,1);
      g.rotate(Math.PI/2);
      g.globalAlpha=p.grip;
      g.shadowColor="#000";
      g.shadowBlur=5;
      g.drawImage(art.shopProps,39,135,520,367,-40,10-51*p.grip,80,56);
      g.restore();
    }
  }
  function windowVisit({name,side,age}) {
    const x=side<0?150:554;
    const u=age/foyerScenes[name][0];
    const appear=smooth(u*4)*smooth((1-u)*4);
    g.save();
    g.beginPath();
    g.rect(x-35,229,70,320);
    g.clip();
    if (name==="shade") {
      g.globalAlpha=appear*.84;
      g.fillStyle="#020106";
      g.beginPath();
      g.ellipse(x+side*(u-.5)*210,392,32,126,-.11,0,2*Math.PI);
      g.fill();
    } else {
      // Screen through the glass so the embedded wire grid stays visible.
      g.globalCompositeOperation="screen";
      if (name==="palm") {
        g.globalAlpha=appear*.46;
        g.drawImage(art.straps,270,0,200,512,x-36,301+(1-appear)*67+u*35,75,193);
      } else if (name==="eyes") {
        g.globalAlpha=appear*.72;
        const eyes=g.createLinearGradient(0,308,0,353);
        eyes.addColorStop(0,"#000");
        eyes.addColorStop(.5,"#0000");
        eyes.addColorStop(1,"#000");
        g.drawImage(forestPrint(0,2),50,58,220,130,x-34,308,68,45);
        g.globalCompositeOperation="source-over";
        g.fillStyle=eyes;
        g.fillRect(x-35,308,70,45);
      } else forestFace(g,1,0,x+side*(1-appear)*42,354-u*21,112,-.12*side,.5*appear);
    }
    g.restore();
  }
  function display(t) {
    const digits = ["50","49","48","47","13","--","50"][t<.3?0:t<1?1:t<1.68?2:t<2.4?3:t<3.93?4:t<5.22?5:6];
    if (digits==="50") return;
    g.fillStyle="#10090a";
    g.fillRect(330,84,62,38);
    g.save();
    g.shadowBlur=6;
    g.shadowColor="#ff4700";
    for(let n=0;n<2;n++){
      const mask=digits[n]==="-"?64:segmentMasks[digits[n]];
      const seg=[[0,0],[17,1],[17,15],[0,28],[0,15],[0,1],[0,14]];
      seg.forEach(([x,y],k)=>{
        const lit=mask & (1<<k), flat=k===0||k===3||k===6;
        if(!lit)return;
        g.fillStyle="#ff8436";
        g.fillRect(340+n*26+x,88+y,flat?18:2.7,flat?2.6:13);
      });
    }
    g.restore();
  }
  return (event,time,reduce) => {
    const p=foyerPose(event,reduce);
    if (reduce) time=0;
    g.clearRect(0,0,820,941);
    g.drawImage(plate,245,163);
    if (!p.hide) {
      g.save();
      if (!p.near) {
        g.beginPath();
        g.rect(245,163,212,676);
        g.clip();
      }
      figure(p,time,event?.side);
      g.restore();
    }
    if (p.slide) doors(p,event.side);
    if (event) {
      if (["shade","eyes","face","palm"].includes(event.name)) windowVisit(event);
      if (event.name==="floors") display(event.age);
      if (event.name==="shatter" && event.age>.43 && event.age<1.32 && !reduce) {
        const fall=event.age-.43;
        for (let k=0;k<13;k++) {
          g.fillStyle=k%3?"#8e7464":"#ff9257";
          g.fillRect(353+fall*(grainAt(k,6)-.5)*216,191+fall*(fall*533-70*grainAt(k,7)),2,4);
        }
      }
    }
    if(p.bulb || p.outage) {
      g.fillStyle="rgba(2,1,4,"+Math.max(p.bulb*.96,p.outage)+")";
      g.fillRect(245+p.slide,163,212-2*p.slide,675);
      shopGlow(g,350,429,478,597,"rgba(1,1,3,"+p.outage+")");
      shopGlow(g,350,32,358,71,"rgba(1,1,3,"+p.outage+")");
    } else if (!reduce) {
      shopGlow(g,354,191,103,98,"rgba(223,35,12,"+(.035+.03*Math.sin(time*2.2))+")");
    }
  };
}

function mountFoyer() {
  const canvas=el("foyer"), backdrop=canvas.parentElement;
  const paint=foyerPainter(canvas);
  const schedule=foyerSchedule();
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let running=false, previous, request, seconds=0, lastEvent;
  function resize() {
    const bounds=foyerBounds(backdrop.clientWidth,backdrop.clientHeight,
      matchMedia("(max-aspect-ratio: 6/5)").matches);
    for(const [k,v] of Object.entries(bounds)) canvas.style[k]=v+"px";
  }
  new ResizeObserver(resize).observe(backdrop);
  function animate(now) {
    if (!running) return;
    request=requestAnimationFrame(animate);
    const dt=(now-previous)/1000;
    if (dt < (lastEvent ? 1/30 : 1/14)) return;
    previous=now;
    const elapsed=Math.min(.12,dt);
    seconds+=elapsed;
    // Keep the foyer still until Nao's farewell has faded.
    if(homeGreeting(elapsed))return;
    const event=schedule.tick(elapsed,fx.foyerCue);
    if (event || lastEvent || !motion.matches) paint(event,seconds,motion.matches);

    lastEvent=event;
  }
  function sync() {
    const visible=!document.hidden && !el("menu").hidden && !document.querySelector("dialog[open]:not(#chat), #chat.wide[open]");
    if (visible===running) return;
    running=visible;
    fx.foyerRoom(visible);
    resetGreeting(visible);
    if (!visible) {
      cancelAnimationFrame(request);
      schedule.interrupt();
      canvas.getContext("2d").clearRect(0,0,820,941);
      return;
    }
    resize();
    previous=performance.now();
    animate(previous);
  }
  // No extra menu buttons. Use the painted surface, including the red
  // lamp on narrow phones where the call plate is outside the crop.
  backdrop.addEventListener("click", e=>{
    if (!running) return;
    const r=canvas.getBoundingClientRect();
    if (foyerTarget((e.clientX-r.left)*820/r.width,(e.clientY-r.top)*941/r.height))
      schedule.tap();
  });
  motion.addEventListener("change",()=>paint(null,seconds,motion.matches));
  const unlock=()=>{if (running) fx.init();};
  document.addEventListener("click",unlock,true);
  document.addEventListener("keydown",unlock,true);
  document.addEventListener("visibilitychange",sync);
  const observer=new MutationObserver(sync);
  for(const node of document.querySelectorAll("dialog,#menu"))
    observer.observe(node,{attributes:true,attributeFilter:node.id==="chat" ? ["open","class"] : ["open","hidden"]});
  sync();
}

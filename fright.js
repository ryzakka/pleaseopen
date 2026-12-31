// All joints sample elapsed seconds directly, including at low FPS.
// The atlas and its unmodified crops remain available to the result screen.
const Fright = (() => {
  function ease(x) {
    x=Math.min(1,Math.max(0,x));
    return x*x*(3-2*x);
  }
  const pulse = (x, rise, decay) => ease(x/rise)*(1-ease((x-rise)/decay));
  // Sample once, on defeat. Repaints and pauses never reroll the strike.
  const duration=1.65;
  const lead={climb:.136,chase:.096,still:.185,grille:.135,fall:.158,wrist:.119,ward:.171};
  function plan(type,roll=Math.random()) {
    const hit=type ? lead[type]+.032*roll : 0;
    const late=roll>.78;
    const second=late ? .94+(roll-.78)*.5 : .45+roll*.22;
    return {type,hit,second,late};
  }
  function fade(age,plan) {
    const close=ease((age-1.17)/.45);
    if(!plan?.late)return close;
    return Math.max(close,.79*pulse(age-plan.second+.226,.16,.066));
  }
  const releases = [.135, .312];
  function looseEye(time, side) {
    const age = time - releases[side > 0 ? 1 : 0];
    const out = ease(age/.102);
    const fall = Math.min(1, Math.max(0, age/.244));
    const swing = Math.max(0, age-.244);
    const recoil = Math.exp(-swing*4.6);
    const angle = side*(.28*Math.cos(swing*18)*recoil+.03);
    const length = (side < 0 ? 147 : 133)*fall*fall
      - 39*Math.abs(Math.sin(swing*18))*recoil;
    const thrust = pulse(age, .116, .186);
    return {
      x: side*9*out + Math.sin(angle)*length + side*7*thrust,
      y: Math.cos(angle)*length - 13*thrust,
      radius: 21 + out*7 + 17*thrust,
      rotation: side*(.4*thrust + .38*Math.sin(swing*17)*recoil)
    };
  }

  function motion(actor, age, beat) {
    const side = Math.sign(actor.lane || actor.entry?.side || 1);
    const low = actor.crawl || actor.hunt?.kind === "scuttle";
    const neck = actor.form === "neck" && actor.role == null;
    const high = actor.entry?.type === "ceiling" || actor.hunt?.kind === "swing";
    const snap = neck ? .31 : low ? .37 : actor.leap ? .24 : .46;
    const after = Math.max(0, age-(beat?.second ?? snap));
    const strike = pulse(after,.095,.38);
    const kick = Math.sin(after*33)*Math.exp(-after*7);
    const tilt = neck ? -.46*(1-ease((age-.09)/.105)) + .21*kick
      : side*((high ? -.18 : .082)*(1-ease(age/.19)) + .089*kick);
    const force=actor.cast===6 ? .085 : actor.leap || beat?.late ? .24 : .15;
    return {tilt, scale:1+strike*force,
      x: side * (10*kick + 5*Math.sin(age*15)),
      y: (low ? 1 : high ? -1 : .24)*(75*(1-ease(age/.21))-31*strike)+8*kick};
  }
  function camera(g, actor, age, beat, w=960, h=540) {
    const m = motion(actor, age, beat);
    if (isGuard(actor) && layout.tall) {
      m.x=0;
      m.tilt*=.32;
      m.scale=1;
    }
    g.translate(w/2 + m.x*h/540, h/2 + m.y*h/540);
    g.rotate(m.tilt);
    g.scale(m.scale,m.scale);
    g.translate(-w/2,-h/2);
  }

  function surface(w,h) {
    const c = document.createElement("canvas");
    c.width=w; c.height=h;
    return c.getContext("2d");
  }
  // Remove the painted eyes and cords once. Blur only the surrounding
  // skin into the holes, then restore the fine grain under the moving eyes.
  let guardSkin;
  function cleanGuard() {
    const g=surface(836,470);
    g.drawImage(art.scares,-836,0);
    g.globalCompositeOperation="destination-out";
    g.shadowColor="black";
    g.shadowBlur=6;
    g.lineWidth=9;
    for (const side of [-1,1]) {
      g.beginPath();
      g.moveTo(435+side*94,117);
      g.lineTo(435+side*104,226);
      g.stroke();
      g.beginPath();
      g.ellipse(435+side*106,234,30,36,0,0,Math.PI*2);
      g.fill();
    }
    const under=surface(320,224);
    under.filter="blur(18px)";
    under.drawImage(g.canvas,-275,-90);
    const pixels=under.getImageData(0,0,320,224), data=pixels.data;
    let seed=17;
    for(let i=0;i<data.length;i+=4) {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const grain=(seed>>>28)-7;
      for(let c=0;c<3;c++) data[i+c]+=grain;
      data[i+3]=255;
    }
    under.putImageData(pixels,0,0);
    g.shadowColor="transparent";
    g.globalCompositeOperation="destination-over";
    g.drawImage(under.canvas,275,90);
    return g.canvas;
  }
  function guard(g,age,z,tall) {
    guardSkin ||= cleanGuard();
    g.save();
    const zoom = tall ? .92+.054*z : 1.19+.23*z;
    g.scale(zoom,zoom);
    g.translate(-435,-211);
    g.drawImage(guardSkin,0,0);
    for (const side of [-1,1]) {
      const eye = looseEye(age,side);
      const x = 435+side*(tall?68:73)+eye.x*(tall ? .29 : 1), y = 101+eye.y;
      g.save();
      if (eye.y>5) {
        g.beginPath();
        g.moveTo(435+side*85,110);
        g.quadraticCurveTo(x-side*eye.rotation*23,110+eye.y*.64,x,y);
        g.strokeStyle="#210e0b";
        g.lineWidth=3;
        g.stroke();
        g.strokeStyle="#b6a69d";
        g.lineWidth=1.1;
        g.stroke();
      }
      g.translate(x,y);
      g.rotate(eye.rotation);
      const r=eye.radius;
      g.beginPath();
      g.arc(0,0,r,0,Math.PI*2);
      g.fillStyle="#060202";
      g.shadowColor="#000";
      g.shadowOffsetY=5+Math.max(0,r-28);
      g.shadowBlur=12;
      g.fill();
      g.shadowColor="transparent";
      g.clip();
      g.drawImage(art.scares,side<0?1141:1353,204,51,52,-r,-r,r*2,r*2);
      g.restore();
    }
    g.restore();
  }

  // Jaw hinges in 200-unit portrait coordinates: gap centre, half-width,
  // maximum travel and tilt. A blank entry leaves a mask/helmet intact.
  const jaws = {
    shinjoFear:[[104,114,23,13],[106,132,39,10,-.12],[85,126,35,9,.38],[95,147,26,12]],
    innHaunts:[[102,128,24,10],[99,134,22,13],[123,113,22,9,-.31],[101,133,33,10]],
    shrineFaces:[[109,120,22,8],[109,108,21,14],null,null],
    shrineReveal:[[109,123,31,12],[109,104,24,9],null,[111,125,15,6,-.28]],
    ventFear:{3:[107,106,24,13,-.07],7:[124,139,14,5,-.29],11:[113,113,23,14,-.31]},
    ventCrawler:{5:[102,67,19,12,Math.PI]},
    twins:{14:[106,131,18,10,-.08]},
    shinkFaces:[[103,124,21,9],[104,134,18,11],[105,137,21,12],[109,119,19,10],[103,135,21,9],[110,138,17,10]],
    lastBus:Array.from({length:8},()=>[119,109,20,13,-.57]),
    drowned:[[119,138,10,9,-.31]],
    scares: [[90,87,11,6,1.43],null,[134,140,11,5,-.28],null],
    last: [null,null,null,null,
      [122,99,16,12,-.56],[124,104,15,13,-.43],[117,92,17,13,-.56],[139,109,16,11,-.49],
      [129,107,16,14,-.52],[113,104,17,13,-.54],[139,124,16,13,-.48],[133,113,16,14,-.46],
      null,[115,123,12,5,-.24],[124,116,12,6,-.51],[121,116,13,6,-.56],
      [131,111,17,13,-.6],[132,101,15,12,-.66],[137,104,15,12,-.6],[150,94,16,15,-.55]],
    mineFaces: [null,[87,117,22,19,.52],[105,113,24,13], [96,135,27,12]],
    siteFaces: [null,[96,124,21,10,.32],null,[125,85,25,9,-.76]],
    kasumiFaces: [null,[101,108,21,11,-.18],[104,109,56,21], [85,105,24,9,-.38]],
    rescueFaces: [null,[114,64,12,8,-.26],null,[133,51,15,9,2.6]],
    metroFaces: [[109,119,30,11,-.32],[105,119,21,12],[115,108,22,10,.91],[99,122,23,13]],
    railGhosts: [[116,117,28,12,-.33],[108,118,20,13],[141,126,18,8,-.60],[116,108,21,15,-.08]],
    aoneFaces: [[103,138,25,14],[121,125,31,14,-.16],null,[112,157,21,12,-.1]],
    minatoFaces: [null,[101,118,39,11],[103,104,48,16],[101,39,18,11,Math.PI]],
    kuroganeFaces: [[110,111,32,15],null,null,[106,151,22,8]],
    grin: [[102,124,23,9],[103,125,26,9],[103,119,26,9],[103,121,22,8]],
    shopFaces: [[123,121,28,10,-.18],[114,107,20,15,-.1],[127,103,26,10,-.4]],
    shopMasks: [[109,106,16,10,.22],[118,100,18,9,-.14],[118,96,25,10,.2]],
    omenFaces: [[108,124,31,12],[104,142,19,7],null,[109,133,22,15],[105,143,23,10],[135,115,22,12,-.51]],
    huntFaces: [[80,156,21,11,.41],[81,135,18,11,.43],[105,115,25,9,-.25],[97,148,21,13,.32],
      [89,149,20,9,.33],[107,142,20,12,-.26],[99,125,26,9],[119,131,23,11,-.5],
      [116,128,22,8,-.46],[117,147,20,13],[116,132,26,10,-.36],[125,146,22,12,-.58]]
  };
  const grids = {shinkFaces:3,lastBus:4,ventFear:4,ventCrawler:3,twins:4,drowned:1,last:4,shopFaces:3,shopMasks:3,huntFaces:4,omenFaces:3};
  // Keep a single source tile and its small moving parts, never a full
  // copy of every atlas. Rebuild on a different attacker, not every tick.
  let cached;
  function part(base,x,y,r,angle) {
    const s = Math.ceil(r*3.2), g=surface(2*s,2*s);
    g.translate(s,s);
    g.scale(s/(r*1.4),s/(r*1.4));
    g.rotate(-angle);
    g.drawImage(base,-x,-y,200,200);
    return g;
  }
  function feather(g) {
    g.resetTransform();
    const s=g.canvas.width/2;
    const mask=g.createRadialGradient(s,s,s*.57,s,s,s);
    mask.addColorStop(0,"black");
    mask.addColorStop(1,"transparent");
    g.globalCompositeOperation="destination-in";
    g.fillStyle=mask;
    g.fillRect(0,0,s*2,s*2);
    g.globalCompositeOperation="source-over";
    return g.canvas;
  }
  // Move the lower teeth and chin as one piece. Stretch only a narrow
  // strip inside the mouth so the moving lip never reveals a second jaw.
  function bite(g,cache,joint,open) {
    const [x,y,r,travel,angle=0]=joint, reach=travel*open;
    const radius=r+travel*.96;
    cache.mouth ||= part(cache.base,x,y,radius,angle).canvas;
    const source=cache.mouth, size=source.width, mid=size/2;
    const f=cache.chin ||= surface(size,size);
    f.clearRect(0,0,size,size);
    const dy=mid*reach/(radius*1.4);
    const seam=Math.max(2,mid*.08);
    const top=mid-seam, bottom=mid+seam;
    f.drawImage(source,0,0,size,top,0,0,size,top);
    f.drawImage(source,0,top,size,seam*2,0,top,size,seam*2+dy);
    f.drawImage(source,0,bottom,size,top,0,bottom+dy,size,top);
    const shadow=f.createRadialGradient(mid,mid+dy/2,0,mid,mid+dy/2,mid*.67);
    shadow.addColorStop(0,"rgba(9,2,2,"+Math.min(.78,open)+")");
    shadow.addColorStop(1,"rgba(9,2,2,0)");
    f.fillStyle=shadow;
    f.fillRect(0,0,size,size);
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.drawImage(feather(f),-radius*1.4,-radius*1.4,radius*2.8,radius*2.8);
    g.restore();
  }

  // Each irregular cluster has its own timing. Rotate toothed rings around
  // fixed hubs. The eyes underneath the welding mask follow a moving target.
  const joints = {
    innHaunts:{0:[[78,73,7],[130,70,7]],1:[[71,67,8],[132,61,7]],2:[[79,66,7],[134,43,7]],3:[[72,95,8],[126,91,8]]},
    shrineFaces:{0:[[86,75,7],[134,75,7]],1:[[86,57,7],[131,57,7]]},
    shrineReveal:{0:[[86,75,8],[134,75,8]],1:[[86,57,6],[131,57,6]],2:[[105,83,15]],3:[[123,74,7]]},
    ventFear:{3:[[79,50,7],[128,50,7]],7:[[80,88,12],[138,72,12]],11:[[65,65,9],[127,45,9]]},
    ventCrawler:{5:[[85,118,7],[126,114,7]]},
    twins:{14:[[85,94,4],[125,92,4]]},
    drowned:{0:[[91,81,5],[118,63,5]]},
    shinkFaces:[
      [[77,59,5],[128,59,5]],[[78,71,4],[126,70,4]],[[79,70,5],[131,69,5]],
      [[83,56,4],[131,55,4]],[[77,68,5],[127,68,5]],[[83,72,4],[130,72,4]]
    ],
    lastBus:Object.fromEntries(Array.from({length:8},(_,i)=>[i,[[93,87,4],[121,65,4]]])),
    siteFaces:{0:[[88,84,6],[128,88,6]]},
    mineFaces:{0:[[91,83,6],[125,85,6]],2:[[86,51,7],[140,54,7]]},
    scares: {0:[[131,48,3.3],[136,108,3.3]],
      2:[[58,109,5],[82,91,5],[106,70,3],[142,57,3]],3:[[93,58,3],[128,58,3]]},
    last: {0:[[85,83,5],[121,64,5]],1:[[81,89,5],[118,70,5]],2:[[82,76,4],[118,75,4]],
      3:[[83,92,5],[119,74,5]],12:[[85,82,5],[119,62,5]]},
    minatoFaces: {0:[[102,77,64]]},
    kuroganeFaces: {1:[[101,70,52],[101,153,52]],2:[[130,66,8],[113,82,8],[135,101,9],[110,118,9],[130,137,10],[111,161,11]]},
    kasumiFaces: {0:[[110,81,14]]},
    metroFaces: {0:[[76,67,7],[124,50,7]],2:[[67,86,6],[114,49,6]],3:[[73,76,6],[128,76,6]]},
    aoneFaces: {2:[[88,59,22],[146,97,14],[80,114,12],[125,140,10]]}
  };
  function detail(g,cache,joint,i,age,turn) {
    const [x,y,r]=joint;
    const patch=cache.parts[i] ||= feather(part(cache.base,x,y,r,0));
    const delay=i*.037;
    g.save();
    g.translate(x,y);
    if (r>40) {
      g.rotate((i ? -1:1)*(turn*.64+ease((age-.55)/.165)*.47));
    } else {
      const stare = pulse(age-.1-delay,.061,.19)-pulse(age-.42-delay,.052,.31);
      g.translate(.36*r*stare,.14*r*turn);
      g.rotate(.22*stare);
    }
    g.drawImage(patch,-r*1.4,-r*1.4,r*2.8,r*2.8);
    g.restore();
  }

  function portraitIndex(name,img,sx,sy) {
    if(name==="innHaunts")return Math.floor((sy+6)/(img.height/4));
    const cols=grids[name]||2;
    const w=img.width/cols;
    const h=name==="scares" ? img.height/2 : w;
    const n=Math.floor(sy/h)*cols+Math.floor(sx/w);
    return name.startsWith("shop") ? n-3 : n;
  }

  function portrait(g,age,img,sx,sy,sw,sh,x,y,w,h) {
    const plain = () => g.drawImage(img,sx,sy,sw,sh,x,y,w,h);
    if (age==null || reduced) return plain();
    const name = Object.keys(jaws).find(key=>art[key]===img);
    if (!name) return plain();
    const index=portraitIndex(name,img,sx,sy);
    const jaw=jaws[name][index], features=joints[name]?.[index];
    const visor=name==="siteFaces" && index===2;
    if (!jaw && !features && !visor) return plain();
    if (!cached || cached.img!==img || cached.sx!==sx || cached.sy!==sy || cached.sw!==sw || cached.sh!==sh) {
      const base=surface(Math.ceil(sw),Math.ceil(sh));
      base.drawImage(img,sx,sy,sw,sh,0,0,base.canvas.width,base.canvas.height);
      cached={img,sx,sy,sw,sh,base:base.canvas,parts:[],frame:surface(base.canvas.width,base.canvas.height)};
    }
    const f=cached.frame;
    f.setTransform(f.canvas.width/200,0,0,f.canvas.height/200,0,0);
    f.clearRect(0,0,200,200);
    f.drawImage(cached.base,0,0,200,200);
    const start=.075+.03*(index%3);
    const turn=ease((age-start)/.15)-.31*pulse(age-.36,.07,.19);
    const open=pulse(age-start,.132,.185)+1.24*pulse(age-.417,.084,.24)+.6*ease((age-.78)/.16);
    if (jaw && open>.01) bite(f,cached,jaw,open);
    features?.forEach((p,i)=>detail(f,cached,p,i,age,turn));
    if (visor || (index===0 && (name==="mineFaces" || name==="siteFaces"))) {
      // The work light dies, then the slit or the eyes surge through it.
      const flash=pulse(age-.21,.058,.16)+pulse(age-.58,.035,.21);
      const dark=pulse(age-.077,.075,.11)+pulse(age-.46,.07,.14);
      f.fillStyle="rgba(5,3,2,"+dark*.74+")";
      f.fillRect(0,0,200,200);
      f.save();
      f.globalCompositeOperation="screen";
      f.globalAlpha=flash*.92;
      // Reuse the lit pixels, fading their edges into the mask.
      const lights=visor ? [[130,70,38,.21]] : features;
      for(const [i,[cx,cy,r,angle=0]] of lights.entries()){
        const glow=cached.parts[i] ||= feather(part(cached.base,cx,cy,r,angle));
        f.save();
        f.translate(cx,cy);
        f.rotate(angle);
        const size=r*(visor?1.4:1.8+flash*.68);
        const height=visor?size*.33:size;
        f.drawImage(glow,-size,-height,size*2,height*2);
        f.restore();
      }
      f.restore();
    }
    if(name==="ventFear" || name==="ventCrawler") {
      // Feather the square edge of a transparent crop as it crosses the lens.
      const rim=f.createRadialGradient(100,100,79,100,100,101);
      rim.addColorStop(0,"black");rim.addColorStop(1,"transparent");
      f.globalCompositeOperation="destination-in";
      f.fillStyle=rim;
      f.fillRect(0,0,200,200);
      f.globalCompositeOperation="source-over";
    }
    g.drawImage(f.canvas,x,y,w,h);
  }

  // Higher resolution portraits share their identities with the last shot.
  function resident(g,actor,stage,age,z) {
    const w=art.last.width/4, h=art.last.height/5;
    const n=stage*4+actor.role, jaw=jaws.last[n];
    const size=(layout.tall?560:715)+z*(layout.tall?150:236);
    const center=jaw ? (jaw[0]+100)/2 : 100;
    portrait(g,age,art.last,w*actor.role+2,h*stage+2,w-4,h-4,
      -size*center/200,-size*.32,size,size);
  }

  function isGuard(a) {
    return a.form==="guard" && a.role==null && !a.leap && !a.hunt && !a.omen;
  }

  // The bus atlas stores multiple expressions of the same passenger.
  // Let the transformation catch up with the eyes before the mouth.
  function riderSize(aspect,z) {
    // A portrait phone sees only ~278 of the 960 units across the scene.
    const wide=ease((aspect-.5)/.9);
    return 488+wide*142+z*(69+wide*102);
  }
  function rider(g,actor,z,age) {
    const col=nightFaces.indexOf(actor.face), from=[3,0,1,2][col];
    const w=riderSize(layout.width/layout.height,z), top=-.34*w;
    g.translate(0,Math.min(0,-202-top));
    if(col<0) {
      const s=art.lastBus.width/4;
      g.save();
      if(actor.lane<0)g.scale(-1,1);
      g.rotate(reduced?0:.24*(1-z)-.12*pulse(age-.35,.095,.2));
      portrait(g,age,art.lastBus,(actor.role%4)*s+2,(actor.role>>2)*s+2,s-4,s-4,
        -w*.5,top,w,w);
      g.restore();
      return;
    }
    if(reduced)return g.drawImage(...faceTile(actor.role,col),-w/2,top,w,w);
    const reveal=ease((age-.085)/.22);
    if (reveal<1) g.drawImage(...faceTile(actor.role,from),-w/2,top,w,w);
    if (reveal===0) return;
    const tile=faceTile(actor.role,col);
    if (reveal===1) g.drawImage(...tile,-w/2,top,w,w);
    else {
      g.save();
      g.globalAlpha=reveal;
      g.drawImage(...tile,-w/2,top,w,w);
      g.restore();
      g.save();
      g.globalAlpha=pulse(age-.063,.058,.155);
      g.beginPath();
      for (const sign of [-1,1]) {
        g.moveTo(sign*w*.18,0);
        g.ellipse(sign*w*.18,0,w*.155,w*.078,0,0,2*Math.PI);
      }
      g.clip();
      g.drawImage(...tile,-w/2,top,w,w);
      g.restore();
    }
    const jolt=age-(scareBeat?.second ?? .45);
    if (jolt>0 && jolt<.23) {
      g.save();
      g.globalAlpha=pulse(jolt,.061,.169)*.94;
      g.drawImage(...faceTile(actor.role,col===2 ? 3 : 2),-w/2,top,w,w);
      g.restore();
    }
  }

  // A foreshortened arm crosses the lens on attacks from above/below.
  // Keep the cropped end of the arm beyond the frame, even on wide screens.
  function foreground(g,actor,age) {
    const low = actor.crawl || actor.hunt?.kind==="scuttle";
    const high = actor.entry?.type==="ceiling" || actor.hunt?.kind==="swing";
    const grasp = actor.form==="wraith" || actor.leap || actor.form==="runner" ||
      (actor.cast===siteId && actor.form!=="breach" && actor.role===0) ||
      (actor.cast===mineId && actor.role===0);
    if (!low && !high && !grasp) return;
    const side=Math.sign(actor.lane || actor.entry?.side || 1);
    const hit=age-(low ? .34 : actor.leap ? .2 : .42);
    for (const sign of actor.form==="teke" ? [1] : [side,-side]) {
      const reach=pulse(hit-(sign===side?0:.159),.145,.38);
      if (reach<=0) continue;
      g.save();
      g.translate(480+sign*(345-195*reach), high ? -100 : 640);
      g.scale(sign*(1.61+.42*reach),high?1.83:-1.83);
      g.rotate(.36-.25*reach);
      g.beginPath();
      g.moveTo(-28,0); g.lineTo(36,0); g.lineTo(19,81);
      g.lineTo(49,144); g.lineTo(111,209); g.lineTo(111,260);
      g.lineTo(-120,260); g.lineTo(-120,145); g.lineTo(-55,68);
      g.closePath();
      g.clip();
      g.filter="brightness(.52) contrast(1.14) blur(1.5px)";
      g.drawImage(art.ghosts,1008,989,231,262,-120,0,231,262);
      g.restore();
    }
  }

  return {plan, duration, fade, camera, motion, portraitIndex, looseEye, releases, guard, portrait, foreground, isGuard, riderSize, rider, resident};
})();
if (typeof module!=="undefined") module.exports=Fright;

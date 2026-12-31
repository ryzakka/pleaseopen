// Yomikawa line. The service ends at Central. Anonymous halts are inserted
// between scheduled calls, never in place of a passenger's station.
const Metro = (() => {
  const sheets = ["metroCast","metroFaces","metroStops","metroCars","metroCity","metroLandmarks","metroLost","metroGlass"];
  const names = ["AKEMI","KANDAI","KASUMI","NISHI","MIKAGE","SHIBA","MIYAKO","HIGASHI",
    "NAMIKI","SUMIDA","KITA","SAKAE","MIDORI","KYOBA","ASAHI","YOMIKAWA","YOMIKAWA 中央"];
  function route(soft,random=Math.random) {
    const take = deck => deck.splice(Math.floor(random()*deck.length),1)[0];
    const deck = [2,2,2,2,2,2,2,2,3,3,3,3,3,3]; // plus one on the first platform
    const omens = ["train","glass","march","dark"], faults = ["pressure","power","relay","rebound"];
    const tricks = ["vanish","relapse","double","swerve"];
    const pursuits = ["shadow","blackout","flank"];
    const alarms = new Set([3,6,10,14].map(i=>i+Math.floor(random()*2)));
    const connections = new Set([2]);
    for (const band of [[3,4,5],[6,7,8],[9,10],[11,12],[13,14,15]]) {
      connections.add(take(band.filter(i=>!alarms.has(i))));
    }
    const halts = new Set([3,7,11,15].map(i=>i-Math.floor(random()*2)));
    const levels = [], halls = [];
    for (const [i,name] of names.entries()) {
      const side = random()<.5 ? 1 : -1, heat=i/16, terminal=i===16;
      if (halts.has(i)) {
        const event = typeof module==="undefined" ? forestEvent : require("./forest.js").forestEvent;
        const hall = Math.floor(random()*3);
        const forest = event({hall,role:(i+hall)%3,omen:take(omens),fault:take(faults),side},heat,soft,random);
        Object.assign(levels.at(-1),{ride:"brake",duration:3.65});
        levels.push({chapter:17,number:levels.length+1,forest,name:"???",side,hall,actors:[],road:2,duration:4.3});
      }
      if (!halls.length) halls.push(0,1,2,3,4,5,6,7);
      // Preserve 0..8 for existing tapes. Landmarks occupy the second sheet.
      const hall = terminal ? 17 : i<8 ? 9+(!i ? halls.shift() : take(halls)) : take(halls);
      const transfer=connections.has(i);
      const traffic=terminal ? null : transfer ? "transfer" : !i || alarms.has(i) ? "pass" : null;
      const chase = alarms.has(i) ? pursuits.length ? take(pursuits) : "shadow" : null;
      const count=terminal ? 0 : !i ? 1 : i===1 ? 0 : take(deck);
      const danger=!terminal && (!!chase || i===1 || i===15 || (i>2 && random()<.45+.44*heat));
      const roles=[0,1,2,3], actors=[];
      const mixed=transfer && i>2 && random()<.6;
      let depart, at=4.9-heat+random()*.3;
      for (let j=0;j<count+Number(danger);j++) {
        const ghost=j===count, lane=j%2 ? -side : side;
        const crossing=transfer && !(mixed && !j);
        const order=j-Number(mixed);
        const start=crossing ? 2.37+order*.98 : 1.04+j*.52;
        if (crossing) depart=start+1.55;
        if (j) at+=ghost ? 1.67-.42*heat+(soft ? .42 : 0) : 1.53-.23*heat;
        if (crossing) at=Math.max(at,start+4.95-.75*heat);
        const trick=ghost && !chase && i>3 && tricks.length && random()<.6 ? take(tricks) : null;
        const role=ghost && (chase==="shadow" || trick==="double") ? actors.at(-1).role : take(roles);
        const reveal=ghost ? at-2.25+.63*heat-(soft ? .4 : 0) : Infinity;
        const run=ghost || (danger && j===count-1);
        actors.push({kind:ghost?"G":"H",cast:17,role,lane,heat,crossing,start,at,reveal,trick,
          chase:ghost ? chase : null,runAt:run ? at-1.32 : Infinity,
          offset:[0,78,-78,116][j]*side,flank:j||crossing ? lane : 0});
      }
      const ride=!terminal && i%3===1 ? ["reflection","crossing","tunnel"][Math.floor(i/3)%3] : null;
      levels.push({chapter:17,name,terminal,number:levels.length+1,hall,traffic,depart,side,
        actors,pursuer:chase ? actors.at(-1) : null,road:i%3,ride,duration:4.35+random()*.64-heat*.56});
    }
    const signals=typeof module==="undefined" ? planRailSignals : require("./railSignals.js").planRailSignals;
    signals(levels,{},soft,random);
    // A leap or struggle replaces an approach. Never replace a transfer.
    const platforms=levels.filter(s=>s.traffic!=="transfer");
    (typeof module==="undefined" ? Leap : require("./leap.js")).plan(platforms,7,soft,1,null,random);
    (typeof module==="undefined" ? Struggle : require("./struggle.js")).plan(platforms,7,1,soft,null,random);
    for (const s of platforms) if (s.clash) {
      // The shared railway rescue strip depicts a uniformed employee.
      Object.assign(s.clash.human,{cast:17,role:3});
      s.clash.spirit.cast=17;
    }
    return levels;
  }
  // Audio contacts, camera recoil and glass effects share the halt clock.
  // Finish the violent beats before the release cue, even on a short stop.
  const beats={
    train:[{at:.65,clip:"ironB",gain:.21,kick:3},{at:1.63,clip:"scream",gain:.22,kick:5}],
    glass:[{at:.77,clip:"shards",gain:.29,kick:6},{at:1.75,clip:"ironC",gain:.26,kick:5}],
    march:[{at:.95,clip:"toll",gain:.31,kick:2},{at:2.03,clip:"behind",gain:.26,kick:5}],
    dark:[{at:1.18,clip:"ghost",gain:.24,kick:2},{at:2.19,clip:"ironE",gain:.26,kick:6}],
  };
  function shock(e,now) {
    let jolt=0;
    for(const beat of beats[e.omen]) if(now>=beat.at)
      jolt+=beat.kick*Math.exp(-(now-beat.at)*10);
    return jolt;
  }
  return {route,sheets,beats,shock};
})();
if (typeof module!=="undefined") module.exports=Metro;

function metroPhoto(g,hall,w=g.canvas.width,h=g.canvas.height) {
  const sheet=hall<9 ? art.metroStops : art.metroLandmarks;
  const tile=hall%9, cell=sheet.width/3;
  const sw=(cell-8)*Math.min(1,w/h), sh=(cell-8)*Math.min(1,h/w);
  g.drawImage(sheet,(tile%3+.5)*cell-sw/2,(Math.floor(tile/3)+.5)*cell-sh/2,sw,sh,0,0,w,h);
}

function metroFrame(role,pose,step=0) {
  const center=[158,394,637,894,1143,1405][pose];
  return [art.metroCast,center-99,role*256+3,198,250,Math.floor(step/2)%2===1];
}

// In platform coordinates the opposite threshold stays at y=343. Both
// the sliding door and the first step use the same point on that line.
function metroDoor(level) { return 480-level.side*54; }
function metroTrain(level,age) {
  const pass=level.traffic==="pass", side=level.side;
  const pause=level.depart;
  const movement=pass ? 1760-1290*age :
    1550*(1-clamp(age/1.72))**2 - 1550*clamp((age-pause)/2.35)**2;
  if (Math.abs(movement)>1540) return;
  const x=metroDoor(level)+side*(reduced ? movement*.08 : movement);
  const row=[0,342,683][level.number%3];
  const gap=pass ? 0 : smooth((age-1.74)/.51)*(1-smooth((age-pause+.61)/.54));
  ctx.save();
  if (reduced) ctx.globalAlpha*=1-smooth(Math.abs(movement)/1500);
  ctx.translate(x,343);
  ctx.scale(.424,.424);
  for (const offset of [-1536,0,1536]) {
    ctx.drawImage(art.metroCars,0,row+22,1536,260,offset-768,-260,1537,260);
    ctx.save();
    ctx.globalAlpha*=.135;
    ctx.scale(1,-.56);
    ctx.drawImage(art.metroCars,0,row+22,1536,260,offset-768,-260,1537,260);
    ctx.restore();
  }
  if (gap>0) {
    ctx.beginPath();
    ctx.rect(-81,-208,162,204);
    ctx.clip();
    const shade=ctx.createLinearGradient(0,-204,0,-4);
    for(const [p,color] of [[0,"#988c63"],[.14,"#393a32"],[.62,"#0a0c0c"],[.8,"#181713"],[1,"#746c53"]])
      shade.addColorStop(p,color);
    ctx.fillStyle=shade;
    ctx.fillRect(-81,-208,162,204);
    ctx.fillStyle="#a7a48b66";
    ctx.fillRect(46,-210,4,171);
    for(const dir of [-1,1])
      ctx.drawImage(art.metroCars,dir<0?687:768,row+74,81,204,(dir<0?-81:0)+dir*81*gap,-208,81,204);
  }
  ctx.restore();
}

function metroPlatform(level,age,clock) {
  ctx.save();
  ctx.translate(287,91);
  if(level.hall>=9) {
    // Align the far platform edge with the feet of passengers transferring
    // from the opposite carriage, irrespective of the painting's horizon.
    const tile=level.hall-9, x=tile%3*418+4,y=Math.floor(tile/3)*418+4;
    ctx.drawImage(art.metroLandmarks,x,y,410,296,0,0,386,252);
    ctx.drawImage(art.metroLandmarks,x,y+296,410,114,0,252,386,134);
  } else metroPhoto(ctx,level.hall,386,386);
  ctx.restore();
  if (level.traffic) metroTrain(level,age);
  metroWeather(level,clock);
}

function metroScare(actor,zoom,shake) {
  const strike=scareBeat ? t-scareBeat.second : -1;
  // A momentary loss of light before the second, closer impact.
  if (strike>-.087 && strike<0) return;
  const snap=smooth(strike/.057)*(1-.58*smooth((strike-.1)/.4));
  const portrait=busFrame.width<busFrame.height;
  const size=portrait ? 419+90*zoom+143*snap : 544+230*zoom+223*snap;
  const role=actor.role;
  Fright.portrait(ctx,t,art.metroFaces,4+627*(role%2),4+627*(role>>1),619,619,
    480-size/2+shake+(portrait && role===2 ? -12 : 0),270-size/2+(role===2 ? -28 : 48)*snap,size,size);
}

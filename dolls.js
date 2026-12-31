// Shirogane: a route entry represents a delivery. Only the load can be
// haunted. H/M is the existing door's clearance flag for the whole group.
const Dolls = (() => {
  const releaseDepth = 2.35;
  const stageLock = 7;
  const wardrobe=typeof module==="undefined"?Showroom:require("./showroom.js");
  const sheets = [...wardrobe.sheets,"ballet","waltz","porcelain","balletTurn","balletRush","waltzTurn","waltzRush","velvetHall","watchers","warehouse","shirogane","carryA","carryB","carryC","carryTurn","carryGrip","after","broken","seized"];
  const extremes = ["pieces","head","inverted","hand","stowaway","spring"];
  const roles = {
    pieces:[0,2], head:[3], inverted:[6,7], hand:[2,3,5],
    stowaway:[1,8], spring:[5,6,7],
  };
  // Keep the same joint angles. Give small hand movements more frames.
  function tellSpan(role,soft,gesture) {
    if(gesture==="finger" || gesture==="cuff") return soft ? .70 : .60;
    if(["boxWrist","wrist","grip","pendulum"].includes(gesture)) return soft ? .66 : .56;
    return role === 2 ? (soft ? .56 : .46) : (soft ? .52 : .40);
  }
  // 130 frames per shot at 25 fps. The two longer turntable tells use
  // a shorter freeze to fit the same five-second comparison.
  function guideFrame(seconds) {
    const shot = Math.min(10, Math.floor((seconds * 25 + 1e-7) / 130));
    const age = seconds - shot * 5.2;
    if(shot>=9) return {shot,speed:age<1.4?"normal":age>=3.08 && age<3.68?"peak":"slow"};
    // The recorded guide has its own freeze frames, independent of live timing.
    const peak = 1.96 + 4 * (shot === 0 ? .46 : .40) * .38;
    const speed = age < 1.4 ? "normal" : age >= peak && age < peak + .88 ? "peak" : "slow";
    return { shot, speed };
  }
  const gesturesByLoad={
    0:["tilt","reverse","nod"],
    1:["tilt","reverse","nod","cuff"],
    2:["finger","boxWrist","boxHead"],
    3:["finger","grip","wrist"],
    4:["tilt","reverse","nod"],
    5:["tilt","reverse","nod"],
    6:["tilt","reverse","pendulum"],
    7:["tilt","reverse","nod","cuff"],
    8:["centre","left","right"],
    ballet:["reach","bow","crown"],
    waltz:["partner","glance","part"],
  };
  function route(seal,soft,random=Math.random,previous) {
    const clearPorter=.99, reactionTime=soft ? .70 : .60;
    const minSpacing=clearPorter+tellSpan(2,soft,"finger")+reactionTime+seal;
    const pick=list=>list[Math.floor(random()*list.length)];
    function shuffle(list) {
      for(let i=list.length-1;i>0;i--){
        const k=Math.floor(random()*(i+1));
        [list[i],list[k]]=[list[k],list[i]];
      }
      return list;
    }
    function deck(items) {
      let bag=[],last;
      return (avoid=[])=>{
        if(!bag.some(n=>!avoid.includes(n) && n!==last)) bag=shuffle([...items]);
        const index=bag.findIndex(n=>!avoid.includes(n) && n!==last);
        return last=bag.splice(index,1)[0];
      };
    }
    const hall=deck([0,1,2]), outfit=deck([0,1,2,3,4,5,6,7,8]);
    const reaction=deck(["empty","grip","shoulder","glass","stare","drag","struggle"]);
    const count=26+Math.floor(random()*5);
    const floors=[50,...shuffle(Array.from({length:48},(_,i)=>2+i))
      .slice(0,count-1).sort((a,b)=>b-a)];
    // Never draw an extreme twice or within six stops of the last one.
    const special=new Map();
    const pool=shuffle([...extremes]);
    for(let i=5+Math.floor(random()*5);i<count && special.size<3;i+=7+Math.floor(random()*6))
      special.set(i,pool.pop());
    const gallery=pick(floors.map((_,i)=>i).filter(i=>i>2 && !special.has(i)));
    // Eighteen staffed stops, seven with a second eligible employee.
    // Reserve the first delivery as a reference and extremes as solo calls.
    const eligible=[0,...shuffle(floors.map((_,i)=>i).filter(i=>i && !special.has(i))).slice(0,17)];
    const doubles=eligible.slice(1,8);
    const mixed=shuffle(eligible.slice(1)).slice(0,5+Math.floor(random()*3));
    const levels=floors.map((floor,i)=>{
      const side=random()<.5?-1:1, heat=i/(count-1);
      const level={floor,chapter:11,side,rate:1,hall:i===gallery?3:hall(),actors:[]};
      const danger=!eligible.includes(i)||mixed.includes(i);
      const attack=special.get(i);
      const actors=level.actors;
      const staff=eligible.includes(i)?(doubles.includes(i)?2:1):0;
      const pair=staff===2 && random()<.44;
      const duration=5.4-.8*heat+random()*.64+(soft?.65:0);
      let at=duration+1;
      function delivery(role,unsafe) {
        const lane=side*(actors.length%2 ? -.57 : .57);
        const a={stock:true,kind:unsafe?"M":"H",cast:11,role,lane,at,start:at-duration,
          trolley:role===1||role===8,face:[1,6,8].includes(role)?1:0};
        actors.push(a);
        return a;
      }
      // A worker fills the foreground for .98 s after crossing. Use the
      // same spacing for both loads so a delay never gives one away.
      const spacing=()=>minSpacing+.04+.15*(1-heat)+random()*.32;
      if(pair) {
        const a=delivery(7,false);
        actors.push({...a,helper:true}); // one image, two people crossing together
      } else for(let n=0;n<staff;n++){
        if(n) at+=spacing();
        delivery(outfit([7,...actors.map(a=>a.role)]),false);
      }
      if(danger) {
        if(staff) at+=spacing();
        const forbidden=actors.map(a=>a.role);
        if(staff===2) forbidden.push(7);
        const a=delivery(attack ? pick(roles[attack]) : outfit(forbidden),true);
        level.load=a;
        a.attack=attack;
        // The worker keeps walking through the tell.
        // Let the previous delivery pass before the one small movement.
        a.tell=pick(["early","middle","late"]);
        const lead={early:2.08,middle:1.78,late:1.52}[a.tell];
        a.cue=Math.max(staff?actors.at(-2).at+.99:1.7,at-lead-(soft?.18:0));
        if(attack) {
          a.cue=a.start+({early:1.26,middle:1.51,late:1.74}[a.tell]);
          a.drop=a.start+2.34;
          a.run=a.drop+(attack==="spring"?1.33:.89);
          a.at=a.run+(attack==="hand"?6.2:attack==="spring"?1.13:1.47)+(soft?.56:0);
          if(attack==="hand") level.wedge={kind:"plastic",launch:a.drop,release:a.run,
            deadline:a.at,needed:1,strokes:[],end:Infinity,lastTap:-Infinity};
        }
        const scenes=a.role===8 ? ["empty","stare","glass","struggle"] :
          a.trolley ? ["empty","stare","glass","drag"] :
          a.role===0 ? ["grip","stare","shoulder","glass"] :
          a.role===4 ? ["drag","glass","stare","struggle"] :
          ["shoulder","glass","stare","struggle"];
        level.scene=reaction(["empty","grip","shoulder","glass","stare","drag","struggle"]
          .filter(s=>!scenes.includes(s)));
        level.hold=2.34+random()*1.21;
      }
      if(i===gallery || random()<.24) level.flicker=1.34+random()*.33;
      return level;
    });
    exhibits(levels,soft,random,seal);
    addSolo(levels,soft,pick,previous);
    wardrobe.dress(levels,random);
    // Deal after casting. Never let the clue choose a floor, dress, attack
    // or music-box score. Avoid consecutive repeats across props and within each role.
    const gestures=new Map();
    let last;
    for(const {load:a,actors,flicker} of levels){
      if(!a)continue;
      const key=a.stage??a.role;
      const choices=gesturesByLoad[key];
      if(!gestures.has(key))gestures.set(key,deck(choices));
      const draw=gestures.get(key);
      a.gesture=draw([last]);
      last=a.gesture;
      if(!a.stage){
        a.span=tellSpan(a.role,soft,a.gesture);
        a.peak=.33+.24*random();
        // Slide the random window earlier if needed, keeping the entire flex
        // after the porter and flicker, and before a fall or the last safe tap.
        const clear=Math.max((actors.at(-2)?.at??0)+clearPorter,(flicker??0)+.65);
        const endBy=Math.min(a.at-seal-reactionTime,(a.drop??Infinity)-.06);
        const latest=Math.min(a.cue+.12,endBy-a.span);
        const earliest=Math.max(clear,latest-.26);
        a.cue=earliest+(latest-earliest)*random();
      }
    }
    levels.push({chapter:11,rate:1,hall:4,actors:[],floor:1,terminal:true});
    return levels;
  }
  // An unstaffed music box has no delivery, victim or passenger. Use an unused floor so
  // neither the two staffed exhibits nor the 25 rescues are displaced.
  function addSolo(levels,soft,pick,previous) {
    const gaps=[];
    for(let i=1;i<=levels.length;i++){
      const above=levels[i-1], below=levels[i];
      for(let floor=above.floor-1;floor>(below?.floor??1);floor--){
        const clear=i>=3 && i<=levels.length-2 && ![above,below].some(s=>
          s?.stageUnlock || s?.load?.attack || s?.hall===3);
        gaps.push({floor,i,clear});
      }
    }
    const quiet=gaps.filter(g=>g.clear);
    const {floor,i}=pick(quiet.length?quiet:gaps);
    const side=pick([-1,1]);
    const pair=pick([true,false,false]);
    const dancer={stage:pair?"waltz":"ballet",cast:11,face:pair?1:0,role:2,kind:"M",lane:0,
      spin:side,solo:true,span:soft?1.34:1};
    const melody=score(soft,pick,pair,previous);
    levels.splice(i,0,{chapter:11,rate:1,hall:5,floor,side,actors:[],dancer,melody});
  }

  // Four phrases on a single clock. The opening cell comes back in a
  // different register, then resolves to the tonic of the selected mode.
  const calls=[
    [3,4,7,5], [5,3,2,4], [3,6,5,4], [7,6,3,5],
    [4,2,3,6], [6,7,4,3], [2,5,4,6], [5,6,7,4]
  ];
  const rhythms=[
    // Shift the rests within each phrase and vary the length of the coda
    // without making a short note overlap either neighbour's tap window.
    [[2,2,3,3,2,2,3,3],[3,2,2,3,2,3,2,3],[2,3,2,2,3,3,2,3],[2,2,2,4,2,2,3,3]],
    [[2,3,2,2,2,3,2,2],[3,2,2,2,3,2,2,2],[2,2,2,3,2,2,3,2],[2,2,3,2,2,3,2,2]],
    [[2,2,3,2,2,2,2,2],[2,2,2,3,2,2,2,2],[2,3,2,2,2,2,2,2],[2,2,2,2,2,3,2,2]],
    [[2,2,2,2.5,2,2,2,2],[2,2.5,2,2,2,2,2,2],[2,2,2,2,2,2.5,2,2],[2,2,2,2,2,2,2,2]]
  ];
  function score(soft,pick,pair,previous) {
    const tempo=soft?1.28:pick([1,1.04,1.08]);
    // Semitones above A4. Keep the complete range on the brass cue strip.
    const scale=pick([
      [2,3,5,7,8,10,12,14,15,17],
      [2,4,6,7,9,10,12,14,16,18],
      [2,4,5,7,9,10,13,14,16,17],
      [2,3,6,7,8,11,12,14,15,18]
    ]);
    const motif=pick(calls.filter(c=>c!==previous?.motif));
    const [a,b,c,d]=motif;
    const reply=pair ? [a-2,b-2,c-2,d-2] : pick([[a,b,8,7],[a,c,b,3],[a,b,c,2]]);
    const peak=pick([[9,7,4,6],[8,6,4,2],[9,8,5,4]]);
    const ending=pick([[8,7,5,6,4,2,4,3],[7,5,4,2,0,1,2,3],
                       [5,8,7,4,5,2,6,3],[6,5,3,4,7,6,4,3]]);
    const phrases=[
      [...motif,...reply],
      [d,c,b,a,...pick([[2,4,5,7],[0,3,2,4],[4,3,5,6]])],
      [...motif.map(n=>n+1),...peak],
      ending
    ];
    const ticks=[.30,.264,.226,.20];
    const notes=[];
    let at=2.65;
    const openingBeat=pick(rhythms[0].filter(r=>r!==previous?.openingBeat));
    for(const [bar,degrees] of phrases.entries()){
      const beats=bar===0?openingBeat:pick(rhythms[bar]);
      for(const [i,degree] of degrees.entries()){
        notes.push({at,pitch:scale[degree]});
        at+=ticks[bar]*tempo*beats[i];
      }
    }
    return {notes,motif,openingBeat,pair,hits:0,scheduled:0,early:soft?.20:.155,late:soft?.28:.215,
      status:"playing",finish:notes.at(-1).at+.54};
  }

  // Keep the verdict latched while the player is still looking out of
  // the open elevator. All failure cues use time since that same input.
  const soloBeats={turn:.49,stare:2.05,release:2.61,impact:3.25};
  function soloScare(m,time,soft) {
    if(m?.failedAt==null) return null;
    const age=time-m.failedAt;
    const {turn,stare,release,impact}=soloBeats;
    const ease=(a,b)=>{
      const u=Math.max(0,Math.min(1,(age-a)/(b-a)));
      return u*u*(3-2*u);
    };
    const look=ease(turn,stare);
    return {
      age,head:Math.round(look*14),
      rush:age<release?-1:Math.min(23,Math.floor(24*(age-release)/(impact-release))),
      focus:soft?0:ease(.22,stare)*.62,
      dark:soft?0:ease(release-.092,release)*(1-ease(release,release+.09)),
    };
  }
  function judge(m,time,press=false) {
    if(m.status!=="playing") return m.status;
    const note=m.notes[m.hits];
    if(!note) {
      if(time>=m.finish) m.status="won";
    } else if(time>note.at+m.late) m.status="lost";
    else if(press && time>=m.notes[0].at-m.early) {
      if(time<note.at-m.early) m.status="lost";
      else m.hits++;
    }
    if(m.status==="lost") m.failedAt=time;
    return m.status;
  }
  function playNotes(m,time,play) {
    if(m.status!=="playing") return;
    // Schedule only the next few frames. The game clock can stop when
    // the tab is hidden or advance more slowly on a busy device.
    while(m.scheduled<m.notes.length && m.notes[m.scheduled].at<=time+.09){
      const note=m.notes[m.scheduled++];
      play(note.pitch,Math.max(0,note.at-time),m.scheduled-1,m.pair);
    }
  }

  // Use two existing solo calls. Preserve the staff roster count, first
  // delivery, blackout gallery and all emergency encounters. A turntable
  // can be safe or haunted independently of its dance and rotation.
  function exhibits(levels,soft,random,seal) {
    const calls=[];
    levels.forEach((s,i)=>{
      if(i>=2 && s.hall!==3 && !s.load?.attack && s.actors.length===1)
        calls.push(i);
    });
    const pairs=[];
    for(const i of calls) for(const j of calls) if(j-i>=5) pairs.push([i,j]);
    const order=random()<.5 ? ["ballet","waltz"] : ["waltz","ballet"];
    // Even a 26-stop route has at least six eligible single calls.
    const pair=pairs[Math.floor(random()*pairs.length)];
    pair.forEach((index,n)=>{
      const s=levels[index], a=s.actors[0];
      s.hall=5;
      delete s.flicker;
      // The same attendant follows with a crate of spare parts. Only the
      // dancers can move independently on these two floors.
      a.role=2;
      a.face=order[n]==="waltz" ? 1 : 0;
      a.trolley=false;
      a.stage=order[n];
      a.spin=random()<.5 ? -1 : 1;
      a.start=0;
      a.span=(soft ? 1.04 : .84)+random()*.1;
      // Count from the opening motor. Finish the tell before the release,
      // then leave a full second for the player plus time to seal the gap.
      s.stageUnlock=stageLock;
      a.cue=stageLock-a.span-.32-random()*1.38;
      a.at=stageLock+seal+1.04+random()*.18+(soft?.14:0);
      if(s.load) s.scene="glass";
      // Even a double catch clears before the observation window.
      a.stalls=[];
      if(!soft && random()<.4) {
        const start=1.5+.64*random();
        const duration=.22+.11*random();
        a.stalls.push({start,duration});
        if(random()<.38) a.stalls.push({
          start:start+duration+.125, duration:.12+.06*random(),
        });
      }
    });
    // Only one exhibit may lose power. The motor and music box keep
    // running, so the light returns partway through the existing pose.
    if(!soft && random()<.32) {
      const a=levels[pair[random()<.5?0:1]].actors[0];
      a.outage={off:a.cue-.14-.14*random(),on:a.cue+a.span*(.29+.08*random())};
    }
  }
  function stageDarkness(a,time) {
    if(!a?.outage) return 0;
    const {off,on}=a.outage;
    return Math.max(0,Math.min(1,(time-off)/.045,(on-time)/.075));
  }
  // The drum and the display share a shaft. Count only elapsed motion,
  // leaving the attendant and the door on the landing clock.
  function shaftTime(a,time) {
    let elapsed=time;
    for(const stop of a.stalls ?? []) {
      if(time<=stop.start) break;
      elapsed-=Math.min(stop.duration,time-stop.start);
    }
    return elapsed;
  }
  function musicTime(a,time) {
    if(a.stalls?.some(s=>time>=s.start && time<s.start+s.duration)) return null;
    return shaftTime(a,time);
  }
  // 80 azimuths around the spindle. Three runs of 13 replacement cels have
  // exactly the same camera and base angles (-6 to +6) as the safe ones.
  function danceFrame(a,time) {
    // Anchor the starting angle to the tell, so there is no catch-up
    // jump and no change to the duration or orientation of its 13 poses.
    if(a.solo) return (80+a.spin*(Math.floor(time*13/a.span)%80))%80;
    const elapsed=time>=a.cue ? time-a.cue : shaftTime(a,time)-shaftTime(a,a.cue);
    const step=Math.floor(elapsed*13/a.span);
    const angle=(step-6)*a.spin;
    if(a.kind==="M" && step>=0 && step<13){
      const take=a.gesture ? gesturesByLoad[a.stage].indexOf(a.gesture) : 0;
      return 86+angle+13*take;
    }
    return ((angle%80)+80)%80;
  }
  // Fixed in the gallery, independent of the worker and boarding camera.
  function stagePose(a,aspect) {
    const height=Math.min(348,aspect*640);
    return {x:480-Math.sign(a.lane)*height*.068,feet:281+height*.59,height};
  }
  function departure(level,time,seal) {
    const a=level.load;
    if(!a || a.at<time+seal-1e-9) return {type:"leave",hold:0};
    // A detached dummy cannot attack the carrier a second time.
    const scene=time>=a.drop ? "glass" : level.scene;
    return {type:"display",scene,hold:level.hold};
  }
  // The attendant speeds up after passing the fixed display.
  function escortClock(a,time) {
    if(!a.stage) return time;
    const roll=Math.max(0,time-(a.at-1.8));
    return (.86*time+.46*roll*roll)/2.55;
  }
  // Each foot plant shares its clock with the shoe (or wheel) sound.
  function steps(a,time) {
    return Math.max(0,time-a.start)*2.55;
  }
  function column(a,time) {
    return [0,1,2,1][Math.floor(steps(a,time)*2)%4];
  }
  function loadMotion(a,time,soft) {
    const phase=steps(a,time)*Math.PI;
    const cart=a.role===1 || a.role===8;
    const weight=cart ? .14 : a.role===7 ? .53 : 1;
    const sway=soft ? 0 : weight*Math.cos(phase-.47);
    // The knee dips just after contact. Keep the castors on the floor.
    const dip=soft || cart ? 0 : weight*(.5+.5*Math.cos(2*phase-.7));
    return {sway:.012*sway,dip:.014*dip};
  }
  function turnStage(u) {
    return u<.13 ? -1 : u<.345 ? 0 : 1;
  }
  // Hauling a load through a narrow door centres the entire group,
  // including the outside porter. No change to the time of crossing.
  function corridorX(requested,width,aspect) {
    const limit=Math.max(0,280*aspect-width/2);
    return 480+Math.max(-limit,Math.min(limit,requested-480));
  }
  function twitch(a,time) {
    if(a.kind!=="M" || time<=a.cue || time>=a.cue+a.span) return 0;
    // One continuous flex and release. No second giveaway at the threshold.
    const u=(time-a.cue)/a.span;
    const peak=a.peak??.38;
    const k=u<peak?u/peak:(1-u)/(1-peak);
    return k*k*(3-2*k);
  }

  // Same fractions for the glass, the sound and the elevator suspension.
  const beats={grab:.18,clamp:.34,cut:.42,glass:.59,drag:.61};
  // The two hands arrive in succession. Hold a few frames before the
  // second neck movement so even a low frame rate shows the change.
  const snapAt=.52;
  function porcelainFrame(time,soft) {
    if(soft) return 9;
    const at=(a,b)=>Math.max(0,Math.min(1,(time-a)/(b-a)));
    return Math.round(10*at(0,.24)+2*at(.24,.43)+4*at(snapAt-.045,snapAt+.055)
      +3*at(.58,.78)+4*at(.78,.94));
  }
  function disturbance(scene,age,hold,soft) {
    if(soft || age<0 || age>hold+.6) return null;
    const pulse=(elapsed,length)=>{
      const u=elapsed/length;
      return u<=0 || u>=1 ? 0 : Math.sin(Math.PI*u)**2;
    };
    // A small latch kick on every floor. The hall ballast goes first,
    // then the light in the car dips and recovers on its own circuit.
    const strike=scene==="glass"?beats.glass:scene==="empty"?beats.cut:beats.drag;
    const violence=scene==="glass"?1:scene==="empty"?.46:.78;
    const active=scene && scene!=="stare";
    const grip=active ? age-hold*beats.clamp : -1;
    const blow=active ? age-hold*strike : -1;
    return {
      latch:age,grip,blow,violence,
      hall:Math.max(.31*pulse(age-.01,.19),.62*pulse(grip+.09,.23),
        violence*.76*pulse(blow+.09,.21)),
      dim:Math.max(.37*pulse(age-.1,.2),.62*pulse(grip-.025,.22),
        violence*.93*pulse(blow-.02,.26)),
    };
  }
  return {judge,playNotes,soloBeats,soloScare,sheets,snapAt,porcelainFrame,shaftTime,musicTime,stageDarkness,danceFrame,stagePose,escortClock,route,departure,steps,loadMotion,turnStage,corridorX,column,tellSpan,guideFrame,twitch,disturbance,beats,extremes,releaseDepth};
})();
if(typeof module!=="undefined") module.exports=Dolls;


// Pixel bounds in the transparent atlases. Rows follow the delivery roles.
const carrierRects = [
  [[79,14,128,318],[335,15,128,314],[591,16,127,315]],
  [[51,348,158,319],[314,347,152,320],[573,349,149,318]],
  [[58,685,146,332],[314,686,146,325],[571,687,145,330]],
  [[73,7,146,316],[330,7,144,310],[585,7,145,319]],
  [[77,352,109,311],[333,353,107,312],[589,355,109,311]],
  [[61,695,136,322],[318,697,135,316],[574,690,135,331]],
  [[51,9,147,305],[307,9,147,293],[563,9,148,303]],
  [[38,346,175,312],[295,349,175,306],[550,348,176,308]],
  [[51,691,154,320],[308,690,154,313],[564,690,155,318]],
];
const seizedRects = [
  [[156,21,164,390],[469,10,280,403],[918,23,211,391]],
  [[109,426,242,402],[543,431,180,395],[937,426,196,401]],
  [[56,860,334,384],[488,845,274,398],[909,847,251,397]],
];
const brokenRects = [
  [[43,46,232,195],[348,28,237,216],[654,28,230,210],[952,20,241,217],[1247,13,263,232]],
  [[39,319,228,186],[359,288,193,217],[697,268,146,238],[951,268,244,181],[1312,264,143,250]],
  [[14,625,287,115],[334,560,262,188],[624,554,281,183],[943,520,260,201],[1229,523,302,227]],
  [[84,775,146,236],[385,777,158,234],[630,809,271,200],[936,832,274,171],[1270,777,230,236]],
];
const afterRects = [
  [[111,4,130,257],[408,10,165,253],[710,7,144,255],[1014,5,129,256],[1325,11,111,256]],
  [[101,272,141,242],[388,271,157,236],[645,281,235,227],[996,276,182,236],[1313,298,145,207]],
  [[65,523,205,241],[361,513,177,250],[657,520,218,242],[933,531,251,232],[1255,542,261,219]],
  [[86,769,141,251],[358,771,171,247],[584,776,263,242],[913,789,272,228],[1244,772,253,246]],
];

// One time base for the goods, footsteps and collision with the sill.
// Hands that catch in the door use the standard cadence and fault clock.
function soloTurn(press) {
  const m=stop.melody;
  const result=Dolls.judge(m,t,press);
  if(result==="playing") {
    Dolls.playNotes(m,t,fx.tine);
    closeButton.disabled=(!m.hits && t<m.notes[0].at-m.early) || m.hits===m.notes.length;
    if(t>=opening) paintMelody(m,t);
    return;
  }
  resetDrill();
  if(result==="lost"){
    closeButton.disabled=true;
    fx.stopTines();
    return;
  }
  sealWarehouse();
}

function sealWarehouse() {
  shut=t;
  departure=Dolls.departure(stop,shut,seal);
  hold=departure.hold;
  closeButton.disabled=true;
  closeButton.classList.add("pushed");
  el("hint").textContent="";
  fx.door(false);
}

function updateWarehouse(prev) {
  if(stop.melody && !isFinite(shut)){
    const m=stop.melody;
    if(m.status!=="lost") return soloTurn(false);
    const age=t-m.failedAt;
    for(const [cue,mark] of Object.entries(Dolls.soloBeats)){
      if(prev-m.failedAt<mark && age>=mark){
        if(cue==="impact") return catchPlayer(stop.dancer);
        fx.dancerCue(cue,stop.side);
      }
    }
    return;
  }
  const crossing=mark=>prev<mark && t>=mark;
  if(crossing(stop.stageUnlock ?? opening)) {
    closeButton.disabled=false;
    if(stop.stageUnlock) {
      closeButton.classList.remove("stageWait");
      fx.stageReady();
    }
  }
  if(stop.wedge && t>=stop.wedge.launch && !isFinite(shut)) {
    updateWedge(stop.wedge,prev,t);
    if(isFinite(shut)) {
      departure=Dolls.departure(stop,shut,seal);
      hold=departure.hold;
    }
  }
  if(!isFinite(shut) && crossing(stop.flicker)) {
    fx.dimLamp();
    if(stop.hall===3) fx.drag(stop.side);
  }
  for(const a of stop.actors) {
    if(a.stage && !isFinite(shut)) {
      if(a.outage && crossing(a.outage.off)) fx.dimLamp();
      for(const stall of a.stalls) {
        const release=stall.start+stall.duration;
        if(crossing(stall.start) || crossing(release)) {
          fx.exhibit(a.stage,Dolls.musicTime(a,t));
          fx.boxCatch(a.lane,t>=release);
        }
      }
    }
    if(!a.helper && t<shut+seal && t>=a.start && t<a.at){
      if(crossing(a.drop) && !isFinite(shut)) {
        fx.plastic(a.lane,true);
        fx.gasp(a.lane);
      }
      if(crossing(a.run)) fx.rush();
      if(t<a.drop || !a.attack) {
        const beat=time=>Math.floor(Dolls.steps(a,Dolls.escortClock(a,time)));
        if(beat(t)!==beat(prev)) {
          if(a.trolley) fx.wheel(a.at-t,a.lane);
          else fx.step(a.at-t,a.lane);
          if(!a.stage && beat(t)===4) fx.plastic(a.lane);
        }
      } else if(t>=a.run) {
        const step=time=>Math.floor(a.track ? a.track.sample(time).contacts : (time-a.run)*6);
        if(step(t)!==step(prev)) fx.overhead((a.at-t)*1.3,a.lane);
      }
    }
    if(crossing(a.at) && !blocked(a)) {
      if(a.kind!=="H") return catchPlayer(a);
      boardPassenger(a);
    }
  }
  if(t>=shut+closing) return leaveLanding();
  if(!isFinite(shut) && !index)
    el("hint").textContent=t<stop.actors[0].at ? words.wait : words.descend;
}

function displayAudio(prev,now) {
  const scene=departure.scene, beats=Dolls.beats;
  const side=Math.sign(stop.load.lane);
  const cue=f=>prev<hold*f && now>=hold*f;
  if(scene==="stare") {
    if(cue(beats.cut)) fx.plastic(side);
    return;
  }
  if(cue(beats.grab)) fx.gasp(side);
  if(cue(beats.clamp)) {
    fx.plastic(side,true);
    if(scene!=="empty") fx.dimLamp();
  }
  if(scene==="glass" && cue(beats.glass)) {
    fx.steelSlam(side,.64);
    fx.porcelain(side,true);
  }
  else if(scene==="empty" && cue(beats.cut)) fx.powerCut(hold*.25);
  else if(scene!=="glass" && scene!=="empty" && cue(beats.drag)) fx.drag(side);
}

function warehouseShock(moving) {
  if(reduced) return null;
  const side=Math.sign(stop.load?.lane ?? stop.side);
  if(!moving) {
    const solo=Dolls.soloScare(stop.melody,t,false);
    if(solo){
      const kick=recoil(solo.age-Dolls.soloBeats.release,39,9);
      return {x:3*kick,y:-5*kick,swing:.12*kick,dim:.48*solo.focus+solo.dark,
        blackout:solo.dark,hall:0};
    }
    const dark=Dolls.stageDarkness(stop.actors[0],t);
    if(dark) return {x:0,y:0,dim:dark,blackout:dark};
    // Only a delivery that actually breaks loose can shake an open car.
    const drop=stop.load?.drop;
    if(drop==null || drop>shut || t<drop || t>=drop+.55) return null;
    const age=t-drop;
    const kick=recoil(age,37,8);
    return {x:side*2*kick,y:3*kick,dim:.42*Math.abs(kick),hall:.55*Math.abs(kick)};
  }
  const f=Dolls.disturbance(departure.scene,t,hold,reduced);
  if(!f) return null;
  const latch=recoil(f.latch,37,9);
  const grab=recoil(f.grip,42,8);
  const slam=departure.scene==="glass" ?
    1.45*recoil(f.blow,36,8)-.52*recoil(f.blow-.104,29,9) :
    f.violence*recoil(f.blow,32,7);
  return {
    x:side*(2*latch+3*grab-5*slam),y:3*latch-3*grab+6*slam,
    swing:side*(.05*recoil(f.grip,15,5)-.12*f.violence*recoil(f.blow,14,4)),
    dim:f.dim,hall:f.hall,
  };
}

// Paired cells from the same shipment. The first two are the three-quarter
// and profile views, the second two the recoil and the loss of footing.
const turnLoads = [
  [[87,31,125,309],[288,32,175,308]],
  [[544,28,185,312],[758,31,241,309]],
  [[1075,31,137,309],[1288,32,204,308]],
  [[48,356,169,321],[286,359,187,318]],
  [[562,367,121,310],[792,368,174,307]],
  [[1049,362,152,315],[1276,364,218,315]],
  [[41,696,149,318],[279,696,181,315]],
  [[521,690,200,324],[746,691,241,322]],
  [[1030,704,197,310],[1228,706,289,307]],
];
const gripLoads = [
  [[75,25,149,315],[287,70,190,260]],
  [[521,18,225,323],[776,18,227,323]],
  [[1045,21,180,320],[1258,63,251,274]],
  [[44,349,201,339],[297,401,201,276]],
  [[559,353,164,334],[804,412,177,269]],
  [[1052,349,169,336],[1277,369,240,316]],
  [[16,698,256,313],[308,753,189,252]],
  [[518,687,237,326],[777,707,236,303]],
  [[1039,689,205,328],[1299,690,217,328]],
];
function turnLoad(role,stage,side) {
  return [art.carryTurn,...turnLoads[role][stage],side<0];
}
function gripLoad(a,stage) {
  return Showroom.struggle(a,[art.carryGrip,...gripLoads[a.role][stage],a.lane<0],stage+1);
}

// A few source rows lead with the same boot twice. Register the opposite
// leg below the coat once, keeping the box, face and joint on the same side.
const returnSteps=new Map();
function carrierImage(role,column,side=1) {
  const sheet=art[["carryA","carryB","carryC"][Math.floor(role/3)]];
  const seam=[182,0,190,192,179,0,207,0,0][role];
  if(column!==2 || !seam) return [sheet,...carrierRects[role][column],side<0];
  if(!returnSteps.has(role)) {
    // The loose head in the third photograph already looks sideways.
    // Keep the ordinary front view above the waist, even on safe trips.
    const [x,y,w,h]=carrierRects[role][role===4 ? 0 : 2];
    const canvas=document.createElement("canvas");
    canvas.width=w;
    canvas.height=h;
    const g=canvas.getContext("2d");
    g.drawImage(sheet,x,y,w,seam,0,0,w,seam);
    if(role===4) {
      const [sx,sy]=carrierRects[4][2];
      g.drawImage(sheet,sx,sy+seam,w,h-seam,0,seam,w,h-seam);
    } else {
      // Keep the hanging plastic arm outside the trouser cut.
      if(role===6) g.drawImage(sheet,x,y+seam,48,h-seam,0,seam,48,h-seam);
      g.translate([100,0,145,121,0,0,167][role],0);
      g.scale(-1,1);
      const left=role===6 ? 48 : 0;
      g.drawImage(sheet,x+left,y+seam,w-left,h-seam,left,seam,w-left,h-seam);
    }
    returnSteps.set(role,[canvas,0,0,w,h]);
  }
  return [...returnSteps.get(role),side<0];
}
function seizedImage(a) {
  return Showroom.struggle(a,[art.seized,...seizedRects[Math.floor(a.role/3)][a.role%3],a.lane<0],0);
}

// Pivot and clipping contour in the local pixels of each walking frame.
// Only the original photographed part rotates. The worker, the box lip,
// adjacent busts and the rest of the stride remain on the ordinary frame.
const deliveryJoints = [
  // x, y, peak radians, local outline, per-step horizontal/vertical offsets
  [99,55,-.11,"M76 0H127V56L99 58L81 53Z"],
  [107,52,.098,"M86 1H128V39L120 53H94L86 36Z",[[6,0],[0,0],[-3,0]]],
  [64,134,.32,"M53 129L64 131L64 138L58 151H48Z"], // little finger over cardboard
  [137,133,.15,"M125 130L144 130V173H121Z"], // dangling fingers
  [55,142,-.087,"M31 84H79L76 126L63 144H47L35 127Z"],
  [39,51,-.09,"M7 0H57L61 22L54 51L37 58L11 43Z"],
  [36,159,-.125,"M23 156H52L55 207H20L19 175Z"], // upside down
  [93,43,.116,"M71 0H114V40L92 47L74 41Z"],
  [78,149,-.125,"M58 106H97V145L80 155L58 146Z"],
];
// Alternate joints use the same walking photographs, including the
// small differences in hand position between the three source columns.
const alternateJoints={
  boxWrist:[77,130,.24,"M54 131L76 126L81 132L77 155H51Z"],
  boxHead:[45,122,.14,"M20 89H58L69 112L65 123H22Z"],
  grip:[17,66,-.23,"M4 62L18 60L23 69L24 96H2Z",[[0,0],[-1,-1],[-3,0]]],
  wrist:[137,108,.103,"M128 106H146V174H119L129 128Z"],
  pendulum:[12,220,-.18,"M2 217H20L32 255H1Z",[[0,0],[1,0],[-1,-1]]],
  left:[32,151,.112,"M11 107H51V144L34 155L13 147Z"],
  right:[120,150,-.112,"M101 107H138V144L120 155L101 147Z"],
};
let detailLayer;
function deliveryImage(a,time) {
  const col=Dolls.column(a,time);
  const frame=carrierImage(a.role,col,a.lane);
  const amount=Dolls.twitch(a,time);
  if(a.outfit!=null)return Showroom.frame(a,time,frame,col,amount,reduced);
  if(!amount) return frame;
  if(!detailLayer) {
    const layer=document.createElement("canvas");
    layer.width=180;
    layer.height=336;
    detailLayer=layer.getContext("2d");
  }
  const g=detailLayer;
  const [img,sx,sy,w,h,flip]=frame;
  const [x,y,angle,outline,offsets]=alternateJoints[a.gesture]??deliveryJoints[a.role];
  const [dx,dy]=offsets?.[col]??[0,0];
  g.clearRect(0,0,g.canvas.width,g.canvas.height);
  g.drawImage(img,sx,sy,w,h,0,0,w,h);
  g.save();
  g.translate(dx,dy);
  g.clip(new Path2D(outline));
  g.clearRect(-dx,-dy,w,h);
  g.translate(x,y);
  if(a.gesture==="nod"){
    // Let the chin sink into the hands, keeping the neck pivot fixed.
    g.scale(1,1-.077*amount);
    g.rotate(.036*amount);
  }else g.rotate(angle*amount*(a.gesture==="reverse" ? -1 : 1));
  g.drawImage(img,sx,sy,w,h,-x-dx,-y-dy,w,h);
  g.restore();
  return [g.canvas,0,0,w,h,flip];
}

function dressedTurn(a,time,stage,side){
  const rect=turnLoad(a.role,stage,side);
  return Showroom.frame(a,time,rect,stage+3,0,reduced);
}
function carrierFrame(a,phase,back) {
  if(back) return [art.after,...afterRects[Math.floor(a.role/5)][a.role%5],Math.floor(phase/2)%2===1];
  const col=[0,1,2,1][Math.floor(phase)%4];
  return Showroom.frame(a,(a.start??0)+phase/5.1,carrierImage(a.role,col),col,0,reduced);
}

function carrierPose(a,time,left) {
  // Approach beside the pedestal, passing in front only after the tell.
  const narrow=clamp((.65-layout.aspect)/.22);
  const distance=a.stage ? Math.max(0,left)*(.33+.35*clamp((2-left)/2)+.93*narrow) : left;
  const {height,feet}=standingProjection(distance);
  const m=Dolls.loadMotion(a,Dolls.escortClock(a,time),reduced);
  const lane=projectLane(a).lane;
  const h=height*chapters[dollId].height[a.role]*(1-m.dip);
  const [,,w,frameH]=carrierRects[a.role][0];
  const requested=a.stage
    ? 480+Math.sign(lane)*Math.min(126,layout.aspect*200)+height*m.sway
    : 480+height*(lane*(.235+.23*clamp(left))+m.sway);
  const span=w+(a.role===1 && a.outfit!=null?40:0);
  const x=Dolls.corridorX(requested,h*span/frameH,layout.aspect);
  return {x,feet,h};
}

// Rendered three-dimensional poses include the stationary castors and
// the revolving brass cap. Keep the escort on the far side of the axle.
function danceImage(a,clock) {
  const frame=Dolls.danceFrame(a,clock);
  return [art[a.stage],(frame%12)*240,Math.floor(frame/12)*264,240,264];
}
function drawExhibit(a,clock) {
  const p=Dolls.stagePose(a,layout.aspect);
  sprite(danceImage(a,clock),p.x,p.feet,p.height,.93);
}
// Each turn cel was rendered with the original turntable camera,
// including the arm crossing in front of her face at some angles.
// Composite it once at native resolution so the seam and reflection agree.
let turnLayer;
function frozenDance(a,at,head) {
  const body=danceImage(a,at);
  if(!head) return body;
  const tile=Dolls.danceFrame(a,at)*14+head-1;
  if(turnLayer?.tile!==tile || turnLayer.stage!==a.stage){
    const frame=turnLayer?.frame ?? document.createElement("canvas");
    frame.width=240;frame.height=264;
    const g=frame.getContext("2d");
    g.drawImage(...body,0,0,240,264);
    const [sheet,cols,x,y,w]=a.stage==="waltz"?[art.waltzTurn,32,72,16,96]:[art.balletTurn,35,88,12,64];
    g.clearRect(x,y,w,56);
    g.drawImage(sheet,(tile%cols)*w,Math.floor(tile/cols)*56,w,56,x,y,w,56);
    turnLayer={frame,tile,stage:a.stage};
  }
  return [turnLayer.frame,0,0,240,264];
}
function soloImage(level,clock,scare) {
  const a=level.dancer;
  if(!scare) return drawExhibit(a,clock);
  const {x,feet,height}=Dolls.stagePose(a,layout.aspect);
  if(scare.rush<0){
    sprite(frozenDance(a,level.melody.failedAt,scare.head),x,feet,height,.93);
    return;
  }
  const frame=scare.rush;
  const h=height*(1+(reduced?0:.32*smooth((frame-5)/17)));
  const pair=a.stage==="waltz";
  const rect=[pair?art.waltzRush:art.balletRush,frame%6*400,Math.floor(frame/6)*440,400,440];
  // Follow the rendered leap. The pair straddles the camera axis.
  const aim=reduced?0:smooth((frame-13)/10);
  const dx=pair?0:h*(.072*aim+.095*aim**3);
  const dy=pair?0:h*(.052*aim+.104*aim**3);
  sprite(rect,x+dx,feet+(h-height)*.62-dy,h,1);
}
function drawCarrier(g,a,time,left,light,position=carrierPose(a,time,left)) {
  const {x,feet,h}=position;
  const frame=a.stage ? carrierImage(a.role,Dolls.column(a,Dolls.escortClock(a,time)),a.lane)
    : deliveryImage(a,time);
  sprite(frame,x,feet,h,a.stage ? .78+.2*clamp(time/a.at) : light,g);
}

// The trolley pivots around its rear wheels as the pusher takes the turn.
function drawLoadInside(g,a,clock,pose,anchor) {
  const stage=Dolls.turnStage(pose.u);
  if(a.stage && stage<0) return drawCarrier(g,a,clock,0,pose.light);
  const {feet,h}=carrierPose(a,clock,0);
  const turn=smooth((pose.u-.09)/.36);
  const push=a.trolley ? .085 : a.role===7 ? .025 : .01;
  const frame=stage<0 ? deliveryImage(a,clock) : dressedTurn(a,clock,stage,pose.side);
  sprite(frame,anchor+pose.side*h*push*turn,feet,h,pose.light*(1-.14*turn),g);
}

// The lobby backdrop faces the lift. Walk out towards the camera and
// turn down the side aisles. The same load stays with the same worker.
function warehouseExit(seconds) {
  for(let i=passengers.length-1;i>=0;i--) {
    const a=passengers[i],age=seconds-.54*i;
    if(a.helper || age<0 || age>=3.4) continue;
    const side=i%2 ? 1 : -1;
    const u=age/3.4;
    const turn=smooth((u-.25)/.75);
    const depth=147/(1-.6*u);
    const feet=385+(depth-147)*.76;
    const m=Dolls.loadMotion(a,a.start+age,reduced);
    const h=depth*chapters[dollId].height[a.role]*(1-m.dip);
    const x=480+depth*m.sway+side*(depth*.2+turn*410*layout.aspect);
    const frame=u<.42 ? deliveryImage({...a,lane:side},a.start+age) :
      dressedTurn(a,a.start+age,u<.62 ? 0 : 1,side);
    ctx.save();
    ctx.globalAlpha*=smooth(age/.2)*(1-smooth((u-.82)/.18));
    sprite(frame,x,feet,h,.68+.21*turn);
    ctx.restore();
  }
}

// The same rendered poses play on the far side of the doors and inside
// the car. The head pivot, wrists and knuckles are animated in the atlas.
function porcelain(frame,x,y,size,side) {
  const cell=art.porcelain.width/6;
  // Keep the tipping head inside a narrow pane or portrait crop.
  const tilt=smooth((frame-12)/3)*(1-smooth((frame-18)/3));
  x-=side*size*.058*tilt;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(side,1);
  ctx.drawImage(art.porcelain,(frame%6)*cell,Math.floor(frame/6)*cell,cell,cell,
    -size/2,-size/2,size,size);
  ctx.restore();
}
function dollScare(a,age) {
  const side=Math.sign(a.lane)||1;
  const rush=reduced ? 1 : smooth(age/.23);
  const reach=reduced ? 0 : smooth((age-.72)/.23);
  const snap=reduced ? 0 : recoil(age-Dolls.snapAt,42,10);
  // The music-box dancers have already reached the camera on impact.
  const approach=a.solo?.89+.11*rush:rush;
  const size=404+516*approach+395*reach;
  const x=480+side*((1-approach)*99-54*snap+reach*42);
  const y=320+size*.081+96*(1-approach)+snap*23;
  const [sheet,tile]=locationTile(dollId,stop.hall);
  const hall=art[sheet];
  ctx.drawImage(hall,...tileRect(hall,sheet,tile),0,0,960,540);
  ctx.fillStyle="rgba(2,3,5,.78)";
  ctx.fillRect(0,0,960,540);
  if(a.stage==="waltz") {
    // The partner watches over the shoulder before turning a beat later.
    const partner=Dolls.porcelainFrame(age-.17,reduced);
    porcelain(a.solo?Math.max(8,partner):partner,480-side*(146+86*rush),277,539,-side);
  }
  const frame=Dolls.porcelainFrame(age,reduced);
  porcelain(a.solo?Math.max(8,frame):frame,x,y,size,side);
  if(!reduced) {
    const dim=.72*(1-smooth(Math.abs(age-.44)/.069));
    ctx.fillStyle="rgba(4,4,5,"+dim+")";
    ctx.fillRect(0,0,960,540);
  }
}

// Attack poses are complete figures. The prone body and the loose
// objects share the same vanishing point and accelerate independently.
function attackPlane(a,time) {
  const c=counterPose(stop.wedge);
  const u=a.track?.sample(time).u ?? clamp((time-a.run)/(a.at-a.run));
  return standingProjection(Dolls.releaseDepth*(1-u)*(1-counterDepth(c,.48)));
}
function brokenAttack(a,time) {
  const age=time-a.drop, run=time-a.run;
  const row=a.attack==="head"?1:["spring","inverted"].includes(a.attack)?2:0;
  const c=counterPose(stop.wedge);
  const phase=a.track?.sample(time);
  const u=phase?.u ?? clamp(run/(a.at-a.run));
  const {height,feet}=attackPlane(a,time);
  const side=Math.sign(a.lane);
  const x=480+side*44*(1-u)+height*(c?.dx??0);
  const ground=Math.min(542,feet)+(c?.dy??0)*height;
  const beat=Math.floor(phase?.contacts*1.9 || Math.max(0,run)*8);
  const takeoff=a.attack==="spring" && run>0;
  const arc=takeoff && !reduced ? Math.sin(u*Math.PI) : 0;
  const idle=a.attack==="spring" ? 0 : Number(run>-.28);
  const col=run<0 ? idle : takeoff ? u<.25?1:u<.54?3:4 : [2,3,4,3][beat%4];
  const h=height*(row===1 ? (col===0?.49:col===3?.7:1) :
    row===2 ? [.28,.45,.54,.66,.82][col] : .51);
  if(age<.57 || a.attack==="stowaway") {
    ctx.save();
    ctx.globalAlpha=1-smooth((age-.27)/(a.attack==="stowaway"?1.3:.3));
    // Stop the carrier where the load slipped, even as the loose
    // mannequin accelerates away from the stationary worker.
    const atDrop=carrierPose(a,a.drop,Dolls.releaseDepth);
    const recoil=smooth(age/.42);
    const prior=age<.09 ? deliveryImage(a,a.drop) :
      age<.25 ? gripLoad(a,0) : seizedImage(a);
    sprite(prior,atDrop.x+side*recoil*25,atDrop.feet,atDrop.h*(1-.08*recoil),.92);
    ctx.restore();
  }
  if(age>.23) {
    ctx.save();
    ctx.globalAlpha=smooth((age-.23)/.21)*(c?.alpha??1);
    const y=ground-arc*height*.85;
    const dx=a.attack==="stowaway"?side*60*smooth(age)*(1-u):0;
    const pose=c?.active && c.move==="vault" ? brokenRects[2][c.force>.5?4:3] : brokenRects[row][col];
    sprite([art.broken,...pose],x+dx,y,h,.76+.27*u);
    ctx.restore();
  }
  if(a.attack==="head"||a.attack==="pieces") {
    const roll=clamp(age/1.36);
    const size=22+roll*66;
    ctx.save();
    ctx.translate(x-side*roll*130,feet-size/2+roll*96);
    if(!reduced) ctx.rotate(-side*roll*6.28);
    const frame=brokenRects[3][a.attack==="pieces"?2:roll>.55?1:0];
    ctx.drawImage(art.broken,...frame,-size*frame[2]/frame[3]/2,-size/2,size*frame[2]/frame[3],size);
    ctx.restore();
  }
}

function drawPlasticHand(f) {
  if(f.snap>=1) return;
  const u=smooth(f.flight), side=stop.side;
  const rect=brokenRects[3][u<.89?2:3];
  const height=(36+91*u)*(1-f.snap);
  ctx.save();
  ctx.translate(480+side*283*f.aperture*u,316-117*Math.sin(u*Math.PI)+f.kick*6);
  ctx.scale(-side/Math.max(.65,layout.aspect),1);
  if(!reduced) ctx.rotate((1-u)*3.2);
  const w=height*rect[2]/rect[3];
  ctx.drawImage(art.broken,...rect,-w/2,-height/2,w,height);
  ctx.restore();
}

// Place the struggle behind a pane, not the centre mullion. All effects
// are part of the landing so they recede with it as the lift leaves.
function displayAttack(a,age) {
  const u=clamp(age/hold), scene=departure.scene;
  const side=Math.sign(a.lane);
  const beats=Dolls.beats;
  const collapse=smooth((u-beats.clamp)/.47);
  const offset=reduced || scene==="stare" ? 0 : side*(
    16*recoil(age-beats.grab*hold,24,6)-21*recoil(age-beats.clamp*hold,29,6));
  // Start at the exact sill pose, even when the player shuts very late.
  // The worker reels back into the pane as the mannequin seizes them.
  const detached=a.attack && shut>=a.drop;
  const contact=shut+closing;
  const entry=carrierPose(a,contact,deliveryDepth(a,contact));
  // Narrow glass needs extra headroom for the two porters and carts.
  const scale=Math.max(.72,Math.min(1,layout.aspect/.68));
  const windowH=342*scale;
  const settle=detached ? 1 : smooth(u/(entry.h>342 ? beats.clamp : beats.grab));
  const x=entry.x+(480+side*142*layout.aspect-entry.x)*settle;
  const height=entry.h+(windowH-entry.h)*settle;
  const base=entry.feet+(281+windowH*.5-entry.feet)*settle;
  const show=(img,h=height,dy=0,dx=0)=>sprite(img,x+offset+dx,base+dy,h,.95);
  // Use the worker's own hands, clothes and cargo throughout. The knees
  // bend at the clamp, before the drag sound. Keep wheels at floor level.
  const stagger=()=>{
    // The box hand and the headless arms reach up before covering a face.
    const reachFirst=a.role===2 || a.role===3 || a.role===5;
    if(u<beats.clamp) return (u<.25)===reachFirst ? gripLoad(a,0) : seizedImage(a);
    return gripLoad(a,1);
  };
  const kneel=[.74,.97,.79,.77,.78,.84,.79,.90,.96][a.role];
  const bent=height*(1-(1-kneel)*smooth((u-.29)/.13));
  if(!detached && (scene==="stare" || u<beats.grab)) {
    const time=contact+Math.min(age,hold*beats.grab);
    if(scene==="stare" && u>.32) {
      // A second silhouette rises in the other pane without a slam.
      const rise=smooth((u-.32)/.35);
      ctx.save();
      ctx.globalAlpha*=.54*rise;
      porcelain(reduced?9:Math.round(9*smooth((u-.68)/.18)),480-side*144*layout.aspect,
        333+(reduced?0:145*(1-rise)),318*scale,-side);
      ctx.restore();
    }
    return show(deliveryImage(a,Dolls.escortClock(a,time)));
  }
  if(scene==="glass") {
    // The hand in the crate reaches the attendant's mouth before their
    // knees buckle. Detached loads keep crawling instead of reappearing.
    if(!detached && u<.58) {
      const fall=smooth((u-beats.clamp)/.24);
      const pose=u<beats.clamp ? stagger() : gripLoad(a,1);
      show(pose,height*(1-(1-kneel)*smooth((u-beats.clamp)/.105)),
        301*fall,side*27*Math.sin(fall*Math.PI));
    }
    const strike=age-beats.glass*hold;
    if(detached && strike<-.12) {
      const crawl=smooth(u/.5);
      show([art.broken,...brokenRects[0][Math.min(4,Math.floor(crawl*5))]],
        134+126*crawl,-36+78*crawl);
    }
    if(a.stage && u>beats.clamp) {
      // The backlight dies as the hands reach the glass. Keep the display
      // in place but in shadow behind the foreground figures.
      ctx.fillStyle="rgba(1,2,4,"+.94*smooth((u-beats.clamp)/.16)+")";
      ctx.fillRect(150,0,660,540);
    }
    if(strike<-.24) return;
    const rush=reduced ? 1 : smooth((strike+.24)/.24);
    const flinch=reduced ? 0 : recoil(strike,31,9);
    const slip=reduced ? 0 : smooth((strike-.53)/.46);
    const size=(202+278*rush+22*flinch)*scale;
    const pane=side*145*layout.aspect;
    if(a.stage==="waltz" && strike>.09) {
      const partner=reduced?1:smooth((strike-.09)/.29);
      porcelain(Dolls.porcelainFrame(strike-.09,reduced),480-pane,296+(1-partner)*368,422*scale,-side);
    }
    porcelain(Dolls.porcelainFrame(strike+.24,reduced),480+pane,276+308*(1-rush)+126*slip+12*flinch,size,side);
    return;
  }
  if(scene==="empty") {
    if(u<.59) show(stagger(),bent);
    else if(a.role===8) show([art.after,...afterRects[1][4]],220);
    if(reduced) return;
    ctx.fillStyle="rgba(1,2,2,"+smooth((u-beats.cut)/.1)*(1-smooth((u-.64)/.12))+")";
    ctx.fillRect(0,0,960,540);
    return;
  }
  if(u<beats.clamp) return show(stagger(),bent);
  const pull=smooth((u-beats.drag)/.38);
  const resist=scene==="struggle" ? smooth((u-.39)/.11)*(1-smooth((u-.5)/.13)) : 0;
  const lean=reduced ? 0 : Math.sin(collapse*Math.PI)*side*18;
  if(scene==="grip") {
    // Pin the porter against the glass before his knees give way.
    // The mannequin never leaves his arms in this scene.
    const brace=smooth((u-beats.clamp)/.15)*(1-smooth((u-beats.drag)/.12));
    const size=height*(1+(reduced ? 0 : .17*brace));
    if(u<beats.drag) return show(gripLoad(a,0),size,28*brace,lean);
    const buckle=smooth((u-beats.drag)/.16);
    return show(stagger(),size*(1-(1-kneel)*buckle),28*brace+119*pull,lean);
  }
  if(scene==="drag") {
    // Both figures recede together instead of switching to a generic victim.
    const depth=1-.54*pull;
    return show(stagger(),bent*depth,-104*pull,lean-side*38*pull);
  }
  // During a struggle a loose palm braces on the far window, then
  // slips out of sight with the last pull.
  if(scene==="struggle" && u>.44 && !reduced) {
    const lift=smooth((u-.44)/.16), slide=smooth((u-.65)/.27);
    const [sx,sy,sw,sh]=brokenRects[3][4], size=139*scale;
    ctx.save();
    ctx.translate(480-side*143*layout.aspect,271+306*(1-lift+slide));
    ctx.scale(-side,1);
    ctx.rotate(.18-.5*slide);
    ctx.drawImage(art.broken,sx,sy,sw,sh,-size/2,-size/2,size,size);
    ctx.restore();
  }
  const fall=scene==="struggle" ? .62 : 1;
  const drop=fall*(90*collapse+250*pull)-30*resist;
  show(stagger(),bent*(1-.12*pull+.06*resist),drop,lean+side*22*pull);
}

function deliveryDepth(a,clock) {
  return a.attack ? Dolls.releaseDepth+Math.max(0,a.drop-clock)*1.25 : Math.max(0,a.at-clock);
}

function warehouseLanding(floor,shadow) {
  const level=floor===stop.floor ? stop : stops[index+1];
  const leaving=state==="travel", current=level===stop;
  const clock=!current?0:leaving?shut+closing+t:t;
  const scare=current && Dolls.soloScare(level.melody,clock,reduced);
  ctx.save();
  if(scare?.focus){
    // Push the camera toward the head, then follow it back to the sill.
    const f=scare.focus, y=185;
    ctx.translate(480,y);
    ctx.scale(1+f,1+f);
    ctx.translate(-480,-y);
  }
  const [key,tile]=locationTile(dollId,level.hall);
  const hall=art[key];
  const blackout=clock-level.flicker;
  const width=key==="velvetHall" ? 600 : Math.min(1080,600/Math.pow(layout.aspect,.68));
  if(level.hall===3 && blackout>.32 && !reduced)
    ctx.drawImage(art.watchers,480-width/2,0,width,540);
  else ctx.drawImage(hall,...tileRect(hall,key,tile),480-width/2,0,width,540);
  if(!current) {ctx.restore();return;}
  if(scare?.focus){
    ctx.fillStyle="rgba(2,3,5,"+scare.focus*.69+")";
    ctx.fillRect(0,0,960,540);
  }
  nightAir.draw(ctx,level.scenery,clock,180,0,600,540,layout.aspect);
  ctx.save();
  actorSpace();
  // Keep the plinth on the landing, including through the glass after
  // the attendant boards. Draw the nearer subject last.
  if(level.melody) soloImage(level,clock,scare);
  const exhibit=level.actors[0];
  const inFront=exhibit?.stage && !leaving && (clock<exhibit.cue+exhibit.span ||
    carrierPose(exhibit,clock,deliveryDepth(exhibit,clock)).feet<Dolls.stagePose(exhibit,layout.aspect).feet);
  if(exhibit?.stage && !inFront) drawExhibit(exhibit,clock);
  if(level.terminal) {
    if(state==="exit") warehouseExit(lobbyTime(t));
  } else if(leaving && departure.type==="display") {
    displayAttack(level.load,t);
  } else {
    const layers=Perspective.layers();
    for(let i=level.actors.length-1;i>=0;i--){
      const a=level.actors[i];
      if(a.helper || clock<a.start || (clock>=a.at && !blocked(a))) continue;
      if(a.attack && clock>=a.drop && a.drop<=shut) layers.add(attackPlane(a,clock).feet,()=>brokenAttack(a,clock));
      else {
        const depth=deliveryDepth(a,clock);
        const position=carrierPose(a,clock,depth);
        layers.add(position.feet,()=>drawCarrier(ctx,a,clock,depth,.56+.46*clamp(1.72/depth),position));
      }
    }
    layers.draw();
  }
  if(inFront) drawExhibit(exhibit,clock);
  ctx.restore();
  ctx.restore();
  if(shadow>0) {
    ctx.fillStyle="rgba(2,5,8,"+shadow+")";
    ctx.fillRect(0,0,960,540);
  }
  if(!reduced && blackout>=0 && blackout<.65) {
    const dim=level.hall===3 ? smooth(blackout/.12)*(1-smooth((blackout-.43)/.2)) :
      .52*Math.sin(blackout*9.6)**2;
    ctx.fillStyle="rgba(1,2,3,"+dim+")";
    ctx.fillRect(180,0,600,540);
  }
}

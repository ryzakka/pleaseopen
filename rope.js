// Kurotake. Each watch has six real passengers, but neither the number of
// carriers nor their seating is fixed. The station holds a car until signalled.
const Rope = (()=>{
  const patrol=typeof module==="undefined"?Inn:require("./inn.js");
  const rhythm=typeof module==="undefined"?{challengePattern,patternPress,advancePattern,crossedBeat}:require("./cadence.js");
  const sheets=["ropeStation","ropeCab","ropeDoors","ropeGuests","ropeFamily","ropeFaces","ropeWinter","ropeDial","ropeClash"];
  const anomalies=["echo","free","crowd","inverted","tracks","return"];
  const limit=x=>Math.max(0,Math.min(1,x));
  const holdTime=.76;
  function route(soft=false,random=Math.random){
    const pick=a=>a[Math.floor(random()*a.length)];
    function mix(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    const levels=[], oddBag=mix(anomalies.slice());
    // Reach full pressure at the start of the fifth watch even when
    // the last anomaly is followed by several ordinary carriers.
    function pattern(heat){
      const progress=soft?heat:Math.min(1,heat/.8);
      return rhythm.challengePattern(18,{},"rope",soft,random,progress,previous);
    }
    const strange=new Set([1,3,4]);
    if(random()<.48)strange.add(2);
    let number=1,roles=[],previous="",lastOdd=-5;
    const rescues=pick([2,3,4]);
    for(let hour=0;hour<5;hour++){
      const groups=hour===0?[1,2,1,2]:mix(pick([[3,2,1],[1,2,2,1],[3,1,1,1],[2,2,2]]));
      const cars=groups.map((n,i)=>({n,ghost:hour===0?i===3:i===1||random()<.13+hour*.105}));
      cars.splice(hour?Math.floor(random()*cars.length):1,0,{n:0,ghost:true});
      if(random()<.58)cars.push({n:0,ghost:random()<.35});
      if(strange.has(hour)){
        const first=Math.max(1,lastOdd+3-levels.length);
        const slot=Math.min(cars.length,first+Math.floor(random()*(cars.length-first+1)));
        cars.splice(slot,0,{n:0,ghost:true,odd:oddBag.pop()});
        lastOdd=levels.length+slot;
      }
      for(const [i,{n,ghost,odd}] of cars.entries()){
        const heat=(hour+i/cars.length)/5;
        const rescue=hour===rescues && n && ghost && !levels.some(l=>l.rescue);
        const count=n+Number(ghost),actors=[];
        const direction=random()<.5?-1:1;
        const mood=pick(["quiet","sleep","panic","cold","hurt"]);
        let exit=.68;
        for(let j=0;j<count;j++){
          const human=j<n;
          if(!roles.length)roles=mix([0,1,2,3,4,5,7]);
          const role=human?(mood==="hurt" && j===0?6:roles.pop()):pick([0,1]);
          const injured=human && mood==="hurt" && j===0;
          const seated=role!==5 && (mood==="sleep" || injured || (mood!=="panic" && random()<.34));
          const lane=count===1?0:direction*(j/(count-1)-.5);
          const move=human?mood:pick(["crawl","roof","rush","knock","float","twist","under"]);
          const speed=(injured?1.92:mood==="panic"?.84:1.27)-heat*.19;
          const start=human?exit:n?exit-.27:move==="rush"?.16:.41;
          const at=human?start+speed:start+(n?.9:1.36)-heat*.28+(soft?.39:0);
          actors.push({kind:human?"H":"G",role,lane,seated,injured,move,start,at,phase:random()*6});
          if(human)exit=at+.13;
        }
        if(rescue){
          const victim=actors[n-1],spirit=actors[n];
          // Keep the portrait and the two-person struggle in the same wardrobe.
          const other=actors.slice(0,n-1).find(a=>a.role===1);
          if(other)other.role=victim.role;
          Object.assign(victim,{role:1,injured:false,seated:false});
          Object.assign(spirit,{role:0,move:"rush"});
        }
        const level={actors,number:number++,floor:levels.length+1,hour,heat,span:1/cars.length,soft,odd,rescue:!!rescue,
          dark:hour>0 && !odd && random()<.17, mood,
          approach:2.58-.72*heat, departure:1.96-.4*heat, wind:random()*6};
        if(odd==="echo"){
          const original=levels.find(l=>l.actors.length===1 && l.actors[0].kind==="H");
          level.number=original.number;
          Object.assign(actors[0],{mask:original.actors[0].role,seated:original.actors[0].seated,move:"twist"});
        }
        if(odd||rescue){
          level.pattern=pattern(heat);
          previous=level.pattern.signature;
        }
        levels.push(level);
      }
    }
    // One optional breakaway, never on top of a rescue or scripted return.
    const lone=levels.filter(l=>l.hour>0 && !l.odd && l.actors.length===1 && l.actors[0].kind==="G");
    if(lone.length && random()<.33){
      const l=pick(lone);
      l.breakaway=true;
      l.pattern=pattern(l.heat);
    }
    return levels;
  }
  function visit(level){
    return {level,mode:"arrive",age:0,time:0,open:0,x:-1,angle:0,spin:0,sag:0,bounce:0,
      contact:null,entered:[],impact:-10,shed:-10,surge:-10,travel:0,walk:0,danger:0,threat:level.actors.find(a=>a.kind==="G")};
  }
  function mode(v,name){v.mode=name;v.time=0;v.contact=null;}
  function active(v){
    return ["inspect","open","recall","fight","escape","chase"].includes(v.mode);
  }
  function switchDoor(v,emit){
    if(v.mode==="inspect"){
      mode(v,"open");emit("open");
    }else if(v.mode==="recall"){
      mode(v,"brake");emit("slam");
    }else if(v.mode==="open" || v.mode==="escape"){
      mode(v,"shut");v.seal=v.open;emit("close");
    }
  }
  function press(v,id,emit){
    if(!active(v)||v.contact!==null)return false;
    if(v.mode==="chase"){
      // Commit on pointer down. Releasing this tap cannot count as a defence.
      mode(v,"duck");emit("open");
    }else if(v.mode==="fight"){
      v.contact=id;
      if(rhythm.patternPress(v.p,false))emit("key");
    }else if(v.mode==="inspect"){
      v.contact=id;v.down=v.time;emit("key");
    }else switchDoor(v,emit);
    return true;
  }
  function release(v,id,emit,cancel=false){
    if(v.contact!==id)return;
    v.contact=null;
    if(cancel){if(v.p)v.p.held=null;return;}
    if(v.mode==="inspect")switchDoor(v,emit);
    else if(v.mode==="fight" && rhythm.patternPress(v.p,false,true))emit("key");
  }
  function fight(v,kind,emit){
    mode(v,"fight");v.event=kind;
    v.p={...(kind==="barricade"?v.level.chase.pattern:v.level.pattern)};
    if(v.level.soft)v.p.budget+=.7;
    v.remaining=v.p.budget;
    v.danger=0;
    v.impact=v.age;emit("slam");
  }
  function catchPlayer(v,emit){
    mode(v,"caught");v.impact=v.age;emit("caught",v.threat);
  }
  function admit(v,a,emit){
    v.entered.push(a);
    v.lastExit={actor:a,at:v.age};
    v.bounce-=15;v.spin-=a.lane*.13;
    emit("safe",a);
  }
  // Shared phase for boot contact, body weight transfer and painted poses.
  function gait(a){
    return a.injured?5:a.move==="panic"?4:3;
  }
  function footfall(v,a,i,emit){
    const side=(i%2?1:-1);
    v.spin+=side*.042;
    v.bounce+=i?6:11;
    emit(a.injured?"drag":"step",a);
  }
  function weather(t){
    // The integral of this gust drives the drift of the flakes in both layers.
    return .54+.32*Math.cos(t*.83)+.14*Math.cos(t*2.91);
  }
  // Damped pendulum about the hanger, plus independent cable compliance.
  // Integrate in bounded steps so an impact doesn't depend on the refresh rate.
  function swing(v,dt,acc){
    const l=v.level, load=l.actors.length-v.entered.length;
    const gravity=32-1.3*load, wind=Math.sin(v.age*3.1+l.wind)*(.07+.16*l.heat)
      +.43*(weather(v.timeline??v.age)-.54)*(1+l.heat);
    for(let left=dt;left>0;left-=1/120){
      const h=Math.min(left,1/120);
      v.spin+=(acc+wind-gravity*Math.sin(v.angle)-2.14*v.spin)*h;
      v.angle+=v.spin*h;
      v.bounce+=(68*(load*.92-v.sag)-6*v.bounce)*h;
      v.sag+=v.bounce*h;
    }
  }
  function tick(v,dt,emit=()=>{}){
    const l=v.level,g=v.threat,before=v.time,lastX=v.x;
    v.age+=dt;v.time+=dt;
    const t=v.time,passed=x=>before<x && t>=x;
    let force=0;
    if(l.inn && v.mode==="arrive"){
      if(l.passage)patrol.cues(l,before,t,emit);
      if(passed(.12)||passed(.55)||passed(.97) || (l.passage && passed(l.approach-.72)))emit("step");
      if(passed(l.approach-.45))emit("creak");
      if(l.chase && t>=l.chase.start){
        v.threat=l.chase.actor;
        mode(v,"chase");emit("passage",{cue:"pursue",lane:v.threat.lane});
      }else if(t>=l.approach)mode(v,l.odd?"omen":"inspect");
    }else if(v.mode==="chase"){
      v.danger=limit(t/l.chase.window);
      if(passed(l.chase.window*.38))emit("passage",{cue:"run",lane:g.lane});
      if(passed(l.chase.window*.78))emit("lunge",g);
      if(v.danger>=1)catchPlayer(v,emit);
    }else if(v.mode==="duck"){
      if(passed(.25))emit("close");
      if(passed(.54)){v.impact=v.age;emit("pound");}
      if(t>=.76)fight(v,"barricade",emit);
    }else if(v.mode==="forced"){
      if(t>=.28)catchPlayer(v,emit);
    }else if(v.mode==="repelled"){
      if(passed(.45))emit("creak");
      if(t>=1.12){
        // The refuge is off the route. Resume at the untouched destination.
        v.threat=l.actors.find(a=>a.kind==="G");
        v.event=v.p=null;v.faults=v.danger=0;
        mode(v,"inspect");
      }
    }else if(l.inn && v.mode==="omen"){
      if(passed(.09)||passed(.64))emit(l.odd==="rafters"?"scratch":"knock");
      if(passed(1.12))emit("rush",g);
      v.open=limit((t-1.12)/.6);
      if(t>=1.72)fight(v,l.odd,emit);
    }else if(v.mode==="arrive"){
      const u=limit(t/l.approach);
      v.x=-((1-u)**2);
      force=-.55/(l.approach**2);
      if(passed(.05) && l.odd!=="tracks")emit("motor");
      if(passed(l.approach-.45) && l.odd!=="tracks")emit("brake");
      if(u>=1){
        v.spin-=.24;v.bounce=20;v.shed=v.age;
        emit(l.odd==="tracks"?"drag":"bell");
        mode(v,l.odd?"omen":"inspect");
      }
    }else if(v.mode==="omen"){
      if(passed(.25)){v.knock=v.age;emit(l.odd==="tracks"?"step":"knock");}
      if(passed(.82)){v.impact=v.age;emit(l.odd==="tracks"?"step":"slam");}
      if(l.odd==="return"){
        v.x=.27*Math.sin(Math.PI*limit(t/1.7))**2;
        force=1.6*Math.cos(t*3.7);
      }
      if(t>1.72)fight(v,l.odd,emit);
    }else if(v.mode==="inspect"){
      if(v.contact!==null && t-v.down>=holdTime){
        mode(v,"recall");emit("motor");
      }else if(l.actors.length && (Math.floor(t/2.85)!==Math.floor(before/2.85) || passed(.94))){v.knock=v.age;emit("knock");}
    }else if(v.mode==="recall"){
      v.x=.106*t*t;
      force=.57;
      if(passed(.24) && l.actors.some(a=>a.kind==="H")){v.knock=v.age;emit("pound");}
      if(t>=.78){v.offset=v.x;mode(v,"depart");}
    }else if(v.mode==="brake"){
      v.x*=Math.exp(-dt*9);
      force=-1.1*Math.exp(-8*t);
      if(t>.42){v.x=0;mode(v,"inspect");}
    }else if(v.mode==="open"){
      v.open=limit(t/.69);v.walk=t;
      for(const a of l.actors){
        if(a.kind!=="H")continue;
        if(l.rescue && a===l.actors.at(-2) && t>=a.start+.26){
          fight(v,"rescue",emit);return;
        }
        const steps=gait(a);
        for(let i=0;i<steps;i++){
          if(passed(a.start+(a.at-a.start)*(i+.52)/steps))footfall(v,a,i,emit);
        }
        if(passed(a.at))admit(v,a,emit);
      }
      if(g){
        v.danger=limit((t-g.start)/(g.at-g.start));
        if(passed(g.start))emit("rush",l.inn?g:undefined);
        if(l.inn && g.role>=4 && passed(g.start+(g.at-g.start)*.72))emit("lunge",g);
        if(v.danger>=1)catchPlayer(v,emit);
      }
    }else if(v.mode==="fight"){
      const p=v.p,old=p.time;
      if(!p.done){
        v.remaining-=rhythm.advancePattern(p,dt);
        if(rhythm.crossedBeat(p,old))emit("beat");
        if(p.mistakes!==(v.faults||0)){
          v.surge=v.age;
          v.faults=p.mistakes;v.impact=v.age;v.remaining-=.32;emit("slam");
        }
        const oldDanger=v.danger;
        v.danger=limit(1-v.remaining/p.budget);
        if(v.event==="barricade"){
          if(v.wave!==p.index){
            if(p.index)emit("close");
            v.wave=p.index;
          }
          if(p.time>=p.start && v.blows!==p.index){
            v.blows=p.index;v.impact=v.age;emit("pound");
          }
        }else if(l.inn && oldDanger<.62 && v.danger>=.62){
          if(l.odd==="rafters"){v.impact=v.age;emit("pound");}
          else emit("rush",g);
        }
        if(v.remaining<=0){
          if(v.event==="barricade"){
            mode(v,"forced");v.impact=v.age;emit("crack");
          }else catchPlayer(v,emit);
        }
      }else if(v.event==="barricade"){
        v.impact=v.age;mode(v,"repelled");emit("slam");
      }else if(v.event==="rescue"){
        mode(v,"escape");v.impact=v.age;emit("rush");
      }else{
        v.defeated=true;v.danger=0;mode(v,"shut");v.seal=v.open;emit("slam");
      }
    }else if(v.mode==="escape"){
      const a=l.actors.at(-2);
      v.walk=a.start+.26+t;
      if(passed(.18) || passed(.47))emit("step",a);
      if(passed(.62))admit(v,a,emit);
      v.danger=limit((t-.63)/(l.soft?1.22:.88));
      if(passed(.76))emit("rush");
      if(v.danger===1)catchPlayer(v,emit);
    }else if(v.mode==="shut"){
      v.open=Math.max(0,v.seal-t/.46);
      // The mechanical stop coincides with the last visible gap, even on a partial close.
      if(v.seal>0 && passed(v.seal*.46)){
        v.impact=v.age;emit(g && v.danger>.32?"pound":"slam");
        if(g && v.danger>.72)emit("crack");
      }
      if(t>=.62){mode(v,"depart");emit("motor");}
    }else if(v.mode==="depart"){
      const u=limit(t/l.departure);
      v.x=(v.offset||0)+u*u;
      force=.75/l.departure**2;
      if(l.breakaway && !v.event && u>.23){
        v.offset=v.x;fight(v,"break",emit);
      }else if(u>=1)return "next";
    }else if(v.mode==="caught" && t>1.53)return "lost";
    if(v.mode==="fight" && v.event==="tracks" && Math.floor(v.danger*13)>(v.prints||0)){
      v.prints=Math.floor(v.danger*13);emit("step");
    }
    if(v.impact===v.age){v.spin+=.32;v.bounce=31;v.shed=v.age;}
    v.travel+=v.x-lastX;
    if(v.mode==="arrive" && l.odd!=="tracks" && passed(l.approach*.62) && l.wind>3.9)emit("cable");
    if(!l.inn)swing(v,dt,force);
  }
  return {sheets,anomalies,gait,weather,route,visit,active,press,release,tick,holdTime,limit};
})();
if(typeof module!=="undefined")module.exports=Rope;

let carrier;
function soundSwitch(event,actor){
  if(chapter!==innId)return fx.rope(event,event==="caught"?actor.role:actor);
  const side=actor?.lane || 0;
  switch(event){
    case "passage":return fx.inn(actor.cue,side);
    case "lunge":return fx.inn("lunge",side);
    case "rush":
      if(actor.role>=4)return fx.inn(["keys","drag","drops","laugh"][actor.role-4],side);
      return fx.lodging("rush",actor.role,side);
    case "caught":
      if(actor.role>=4)return fx.inn("caught",side,actor.role-4,actor.scare);
      return fx.lodging("breach",actor.role,actor.scare);
    case "motor":case "creak":return fx.lodging("creep");
    case "open":case "close":return fx.lodging("track",event==="open");
    case "knock":case "scratch":return fx.lodging(event,actor?.role,side);
    case "step":return fx.lodging("step",actor?.panic ? .94 : .66,side);
    case "slam":case "pound":return fx.lodging("fall",0,side);
    case "bell":return fx.lodging("bell");
    default:return fx.rope(event,actor);
  }
}
function ropeSound(event,actor){
  if(event==="safe"){
    passengers.push(actor);
    showCount(passengers.length);
  }else if(event==="caught"){
    killer=actor;state="caught";cab.classList.add("breach");
    fx.stopEffects();soundSwitch(event,actor);
  }else soundSwitch(event,actor);
}
function ropeControls(v){
  const mode=v.mode,w=v.level.inn?words.inn:words.rope;
  const key=v.level.inn?innKey:ropeKey;
  const enabled=Rope.active(v);
  if(closeButton.disabled===enabled)closeButton.disabled=!enabled;
  if(v.keyMode!==mode){
    v.keyMode=mode;
    const open=mode==="inspect" || mode==="chase";
    key(open,mode==="recall");
    closeButton.setAttribute("aria-label",mode==="chase"?w.hide:mode==="fight" && v.event==="barricade"?w.brace:open?w.open:mode==="recall"?w.recall:w.close);
    if(mode!=="fight"){resetDrill();delete cab.dataset.recoil;}
  }
  const hold=v.contact!=null && mode==="inspect";
  if(hold || (v.holding && mode==="inspect"))key(true,false,hold?(v.time-v.down)/Rope.holdTime:0);
  v.holding=hold;
  if(mode==="chase"){
    cab.dataset.drill="now";cab.dataset.contact="close";
    showCue({icon:"hide",action:"hide",step:1,total:1,fill:1-v.danger,life:1-v.danger});
  }else if(mode==="fight" && !v.p.done){
    paintCue(v.p,chapter);
    el("cadence").style.setProperty("--life",1-v.danger);
    if(!reduced && v.age-v.impact<.19)cab.dataset.recoil="1";
    else delete cab.dataset.recoil;
  }
  const early=v.level.hour===0 || el("trainer").open;
  const hint=mode==="duck"?w.brace:mode==="dawn"?w.dawn:mode==="recall"?w.recall:mode==="inspect" && early?w.inspect:
    mode==="open" && (early || v.entered.length && !v.threat)?w.close:
    mode==="escape" && v.time>=.62?w.close:mode==="omen"?w.odd:"";
  if(el("hint").textContent!==hint)el("hint").textContent=hint;
}
function startRope(){
  stops=(chapter===innId?Inn:Rope).route(reduced);
  Album.cast(chapter,stops);
  index=t=missed=0;shut=Infinity;state="visit";
  passengers=[];missedFloors=[];killer=null;
  cab.classList.remove("breach");closeButton.classList.remove("stageWait","pushed");
  fx.building(chapter);
  stop=stops[0];carrier=Rope.visit(stop);
  ropeControls(carrier);
}
function updateRope(dt){
  t+=dt;
  if(carrier.mode==="dawn"){
    carrier.timeline=t;
    carrier.time+=dt;carrier.age+=dt;
    if(carrier.time>3)return finishRope(false);
    return;
  }
  if(state==="visit" && Math.floor(t/3.2)!==Math.floor((t-dt)/3.2))
    fx.rope("wind",Rope.weather(t+.78));
  carrier.timeline=t;
  const result=Rope.tick(carrier,dt,ropeSound);
  if(result==="lost")return finishRope(true);
  if(result==="next"){
    const people=stop.actors.filter(a=>a.kind==="H" && !carrier.entered.includes(a));
    if(people.length)missedFloors.push({people});
    missed+=people.length;
    if(++index<stops.length){
      const travel=carrier.travel;
      stop=stops[index];carrier=Rope.visit(stop);
      carrier.travel=travel;carrier.timeline=t;
    }else{
      carrier.mode="dawn";carrier.time=0;soundSwitch("bell");
    }
  }
  ropeControls(carrier);
}
function finishRope(lost){
  resetDrill();fx.stopEffects();state="result";
  const c=chapters[chapter],w=chapter===innId?words.inn:words.rope;
  const hunted=lost && stop.chase && killer===stop.chase.actor;
  prepareResult(lost,lost?(hunted?w.hall:w.unit+" "+digits(stop.number)):w.dawn);
  const hour=1+stop.heat*5;
  el("lastHour").textContent=chapter===innId?(lost?"06:"+digits(12+index):"06:30"):lost?digits(Math.floor(hour))+":"+digits(Math.floor(hour%1*60)):"06:00";
  el("outcome").textContent=lost?(hunted?w.caught:w.lost):missed?w.dawn:words.saved;
  el("summary").textContent=words.score(passengers.length,missed);
  el("clue").hidden=false;
  el("clue").textContent=lost?(hunted?w.escape:w.advice):missed?c.waiting:c.outside;
  if(!lost)logbook.complete(chapter,passengers.length);
  el("next").hidden=lost || logbook.nextAfter(chapter)==null;
  el("epilogue").hidden=true;
  el("retry").textContent=lost?words.retry:words.replay;
  el("retry").classList.toggle("primary",el("next").hidden);
  if(lost)return showResult();
  const ending=storyEnding(logbook.latest,words);
  el("summary").textContent+=" "+words.total(logbook.latest.reduce((n,v)=>n+v,0),!!ending,rescueTotal);
  menuLabel();
  const finale=chapter===innId && el("next").hidden;
  el("epilogue").hidden=finale || !ending;
  if(ending)el("summary").textContent+=" "+ending.title;
  playMemory(finale?ending:null,recordChapter(chapter,passengers,missedFloors.flatMap(s=>s.people)));
}

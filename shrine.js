// Akatsuki. Six night watches, from the hour of the rooster to the hare.
// Each watch has four visits. The dial waits if the shoji is still ajar.
const Shrine=(()=>{
  const odd=typeof module==="undefined"?ShrineOdd:require("./shrineOdd.js");
  const struggle=typeof module==="undefined"?ShrineStruggle:require("./shrineStruggle.js");
  const sheets=["shrineHall","shrineYard","shrineDawn","shrinePeople","shrineGuests","shrineSpirits","shrineFaces","shrineClock","shrineAttack","shrineRun","shrineReveal","shrinePaper","shrineStruggle"];
  const hours="酉戌亥子丑寅卯";
  const unit=x=>Math.max(0,Math.min(1,x));
  const slide=.41;
  function route(soft=false,random=Math.random){
    function shuffle(items){
      for(let n=items.length-1;n>0;n--){
        const i=Math.floor(random()*(n+1));
        [items[i],items[n]]=[items[n],items[i]];
      }
      return items;
    }
    function bag(size){
      let list=[],last;
      return ()=>{
        if(!list.length){
          list=shuffle(Array.from({length:size},(_,i)=>i));
          if(last===list.at(-1))list.push(list.shift());
        }
        return last=list.pop();
      };
    }
    const visitor=bag(8),spirit=bag(4),levels=[];
    const duration=soft?7.7:6.65;
    for(let watch=0;watch<6;watch++){
      const types=watch===0?["H","G",...shuffle(["H","HG"])]:
        shuffle(watch<3?["H","H","G","HG"]:random()<.5?["HH","G","HG","G"]:["H","HG","G","HG"]);
      for(const type of types){
        const side=random()<.5?-1:1;
        const heat=levels.length/23;
        const last=duration-1.05-random()*.56;
        const gap=type==="HH"?1.38:1.52-.62*heat+random()*.31+(soft?.42:0);
        const actors=Array.from(type,(kind,i)=>{
          const human=kind==="H";
          const role=human?visitor():spirit();
          const at=last-(type.length-i-1)*gap;
          const start=.53+random()*.28+(i?1+random()*.34:0);
          const disguise=!human && watch>0 && random()<.16+heat*.31;
          return {kind,role,start,at,lane:i?-side:side,disguise,
            reveal:at-(soft?2.14:1.96-.54*heat),rush:!human && random()<.24+.6*heat};
        });
        for(const a of actors){
          // An occasional unpursued runner keeps panic from identifying a spirit.
          if(a.kind==="H" && levels.length && random()<(type==="HG"?.84:.21)){
            a.panic=.28+random()*.2;
          }
          if(a.kind==="G"){
            a.strike=.53+random()*.2;
            a.scare=random()<.5?"ambush":"rush";
          }
        }
        levels.push({actors,watch,duration,floor:levels.length+1,hall:0,
          lightning:random()<.23?1.05+random()*.58:Infinity});
      }
    }
    odd.schedule(levels,soft,shuffle,random);
    // Deal encounters without replacement. The crooked hour keeps its own slots.
    const lone=shuffle(levels.filter(l=>!l.odd && l.actors[0].kind==="G" && l.watch>0));
    const mixed=shuffle(levels.filter(l=>l.actors[1]?.kind==="G" && l.watch>0));
    for(const l of levels)l.soft=soft;
    const deck=shuffle(["rip","peek","stretch"]);
    const assign=(l,scene)=>{
      const a=l.actors.at(-1);
      l.scene=scene;
      if(scene==="stretch")Object.assign(a,{role:0,disguise:true});
      if(scene==="peek" || scene==="pry")a.role=1;
      if(scene==="pry"){
        const early=l.watch<4;
        l.grip=[early?3:4,-(.42+random()*.15),3+Math.floor(random()*2)];
      }
    };
    assign(lone.pop() ?? mixed.pop(),"pry");
    // Genuine and false callers draw from the same rhythms. Never replace
    // a rescue or an odd hour, and leave several visits between impostors.
    function caller(l){
      const t=l.actors[0].start+1.26+random()*.4;
      l.actors[0].callAt=t;
      l.actors[0].panic=null; // No human-only gasp before the first knock.
      const rhythm=shuffle([[0,.17,.38,1.61],[0,.33,1.5,1.67,1.86],[0,.13,.62,1.95]])[0];
      l.knocks=rhythm.map(offset=>t+offset);
    }
    const guests=shuffle(levels.filter(l=>l.watch>0 && l.actors.length===1 && l.actors[0].kind==="H"));
    for(const l of guests.slice(0,2+Math.floor(random()*2)))caller(l);
    if(random()<.8){
      const first=lone.pop();
      const second=lone.findIndex(l=>Math.abs(l.floor-first.floor)>=6);
      const masks=shuffle([1,2,3]);
      const mimic=l=>{
        caller(l);
        l.scene="mimic";
        Object.assign(l.actors[0],{role:masks.pop(),rush:false,disguise:false,strike:null});
      };
      mimic(first);
      if(second>=0 && random()<.23)mimic(lone.splice(second,1)[0]);
    }
    for(const scene of deck)assign(lone.pop() ?? mixed.pop(),scene);
    // Reserve one of the later mixed arrivals. Swap costumes rather than
    // replacing a visitor so all eight roles still appear in the album.
    const rescue=mixed.pop();
    const [guest,attacker]=rescue.actors;
    const costume=shuffle(levels.flatMap(l=>l.actors).filter(a=>a.kind==="H" && [1,3].includes(a.role)))[0];
    [guest.role,costume.role]=[costume.role,guest.role];
    rescue.scene="rescue";
    guest.at=attacker.at-.12;
    Object.assign(attacker,{role:1,disguise:false,strike:null});
    caller(rescue);
    for(const l of levels)if(l.scene==="mimic" || l===rescue)struggle.plan(l,random);
    if(mixed.length && random()<.65)assign(mixed.pop(),"pry");
    for(const l of levels){
      if(l!==rescue && l.actors[1]?.kind==="G" && (!l.scene || random()<.5))l.plead=true;
      if(!l.odd && !l.scene && l.actors[0].kind==="G" && random()<.46)assign(l,deck[0]);
    }
    // Keep the full cast even when several encounters require a specific face.
    const ghosts=levels.filter(l=>l.actors.at(-1).kind==="G");
    for(let role=0;role<4;role++){
      if(ghosts.some(l=>l.actors.at(-1).role===role))continue;
      const spare=ghosts.find(l=>!l.scene &&
        ghosts.some(other=>other!==l && other.actors.at(-1).role===l.actors.at(-1).role));
      if(spare)spare.actors.at(-1).role=role;
    }
    return levels;
  }
  function visit(level){
    return {level,odd:level.odd?odd.enter(level):null,age:0,seal:Infinity,impact:-Infinity,
      gap:0,motion:null,entered:[],entryTimes:[],left:[],leftTimes:[],caught:null,blocked:false,peekAt:Infinity,rapAt:-Infinity,faceAt:Infinity};
  }
  // A quick press buys a notch. Longer presses travel continuously until
  // release. A reversal discards any remaining travel in the other direction.
  function can(v,out){
    if(v.caught || isFinite(v.seal) || !v.level.floor)return false;
    if(v.odd)return !out && v.age>=v.odd.start;
    if(v.blocked)return false;
    if(v.fight)return v.age<v.fight.end;
    return out?v.gap<1:v.gap>0;
  }
  function press(v,out,key,emit){
    if(!can(v,out))return false;
    if(v.odd){odd.press(v,emit);return true;}
    if(v.fight){struggle.press(v,out,key,emit);return true;}
    const m=v.motion;
    const from=m?.out===out?m.target:v.gap;
    v.motion={out,key,target:unit(from+(out?.29:-.36)),held:true};
    if(!m || m.out!==out)emit("track",out);
    return true;
  }
  function release(v,key,cancel=false){
    if(v.fight?.held?.key===key)v.fight.held=null;
    if(!v.motion || v.motion.key!==key)return;
    if(cancel)v.motion=null;
    else {
      const m=v.motion;
      m.held=false;
      m.target=(m.out?Math.max:Math.min)(m.target,v.gap);
    }
  }
  function close(v,emit){
    if(press(v,false,"tap",emit))release(v,"tap");
  }
  function travel(v,dt,emit){
    const m=v.motion;
    if(!m)return;
    const target=m.held?Number(m.out):m.target;
    const step=dt/(m.out?.86:slide);
    const delta=target-v.gap;
    if(Math.abs(delta)<=step){
      v.gap=target;
      v.motion=null;
      if(!v.gap)emit("latch");
    }else v.gap+=Math.sign(delta)*step;
  }
  function open(v){
    if(!v.level.floor)return unit(v.age/.9); // sunrise epilogue
    if(!v.odd)return v.gap;
    const o=v.odd;
    const forced=o.kind==="pry";
    const start=forced?o.start-.32:.48;
    const u=unit((v.age-start)/(forced?.32:.62));
    return odd.gap(v)*(forced?.36+.64*o.progress:1)*u*(1-unit((v.age-v.seal)/slide));
  }
  function progress(a,t){
    if(a.callAt){
      // Cover most of the path before knocking, then take the last step.
      return .91*unit((t-a.start)/(a.callAt-a.start))+.09*unit((t-a.callAt)/(a.at-a.callAt));
    }
    const u=unit((t-a.start)/(a.at-a.start));
    if(a.panic){
      const turn=a.panic;
      return .75*Math.min(u,turn)+Math.max(0,u-turn)*(1-.75*turn)/(1-turn);
    }
    if(!a.rush)return u;
    const split=.6;
    return .62*u+.38*unit((u-split)/(1-split));
  }
  function unmask(role,scare){
    return [.21,.34,.47,.26][role]+(scare==="ambush"?.21:0);
  }
  function waiting(v){
    return !v.odd && !v.caught && !isFinite(v.seal) && v.entered.length>0 &&
      v.entered.length===v.level.actors.length && v.age>=v.entryTimes.at(-1)+.48;
  }
  function clock(v){
    return v.level.floor ? (v.level.floor-1+unit(v.age/v.level.duration))/24 : 1;
  }
  function callerTick(v,passed,emit){
    const {knocks,actors,scene}=v.level;
    const a=actors[0];
    if(isFinite(v.faceAt))return;
    for(const [i,t] of knocks.entries()){
      if(!passed(t) || v.gap>=.66 || v.age>=a.at)continue;
      v.rapAt=t;
      const strength=i===knocks.length-1 ? 1 : i%2 ? .56 : .82;
      emit("rap",strength,a.lane);
    }
    if(passed(knocks[0]+.23) && v.gap<.66)emit("help",0,a.lane);
    if((scene==="mimic" || scene==="rescue") && v.age>=knocks[0]+.14 && v.gap>0 && !v.left.length)
      struggle.begin(v,emit);
  }
  function tick(v,dt,emit){
    const before=v.age;
    v.age+=dt;
    if(v.caught)return v.age>=v.caught.at+1.38?"lost":null;
    if(v.fight)return struggle.tick(v,before,emit);
    if(v.odd)return odd.tick(v,before,emit);
    const passed=time=>before<time && v.age>=time;
    const level=v.level;
    // Resolve collisions at the actual crossing, even between animation frames.
    const spirit=level.actors.find(a=>a.kind==="G");
    const arrival=spirit?.at;
    travel(v,spirit && passed(arrival)?arrival-before:dt,emit);
    if(level.knocks && !v.blocked)callerTick(v,passed,emit);
    if(v.fight)return;
    const hit=spirit && passed(arrival);
    if(passed(level.lightning))emit("wind");
    if(level.plead && passed(level.actors[0].at-1.26))emit("plead",0,level.actors[0].lane);
    if(level.scene==="peek" && v.gap>0 && v.gap<.51 && v.age>1.1 && v.age<spirit.at-.5 && !isFinite(v.peekAt)){
      v.peekAt=v.age;v.impact=v.age;emit("peek");
    }
    if(level.scene==="rip" && passed(spirit.at-1.62) && v.gap<.82){
      v.ripAt=v.age;v.impact=v.age;emit("paper",0,spirit.lane);
    }
    if(level.scene==="stretch" && passed(spirit.at-2.45))emit("creep");
    for(const a of level.actors){
      if(level.scene==="rescue" && a.kind==="G")continue;
      // Stop the footsteps at the screen, including on genuine calls.
      if(before<a.at && (!level.knocks || v.age<level.knocks[0])){
        const steps=a.callAt?4:a.kind==="H"?9:10;
        const step=time=>Math.floor(progress(a,time)*steps);
        if(step(before)<step(v.age) && step(v.age)<steps)emit("step",progress(a,v.age),a.lane);
        if(a.panic && passed(a.start+(a.at-a.start)*a.panic))emit("gasp",0,a.lane);
        if(a.disguise && passed(a.reveal))emit("tear");
        if(a.strike && progress(a,before)<a.strike && progress(a,v.age)>=a.strike)
          emit("rush",a.role,a.lane);
      }
      if(a.kind!=="H" || v.age<a.at || v.entered.includes(a) || v.left.includes(a))continue;
      const deadline=Math.min(a.at+(level.soft?.88:.58),spirit?spirit.at-(level.soft?.97:.76):Infinity);
      if(v.gap>=.66 && (passed(a.at) || v.age<=deadline)){
        v.entered.push(a);v.entryTimes.push(v.age);emit("safe",a);
      }else if(v.age>=deadline){
        v.left.push(a);v.leftTimes.push(v.age);emit(spirit?"snatch":"retreat",0,a.lane);
      }else if(passed(a.at))emit("knock",0,a.lane);
    }
    if(hit){
      if(v.gap>1e-6){
        v.caught=spirit;
        emit("caught",v.caught);return;
      }
      v.blocked=true;v.gap=0;v.motion=null;
      if(!level.knocks)v.impact=spirit.at;
      if(level.scene==="mimic")emit("retreat",0,spirit.lane);
      else emit("hit");
      if(level.grip){
        const start=v.age+.32;
        v.odd=odd.enter({odd:{kind:"pry",stages:level.grip,start,
          end:start+(level.soft?3.5:level.watch<4?2.98:2.68),soft:level.soft}});
        emit("creep");
        return;
      }
    }
    if(!v.gap && !v.motion && !isFinite(v.seal) &&
        v.entered.length+v.left.length+Number(v.blocked)===level.actors.length)v.seal=v.age;
    if(v.age>=level.duration && v.age>=v.seal+.24)return "next";
    return null;
  }
  function cue(v){return v.fight?struggle.cue(v):v.odd?odd.cue(v):null;}
  return {sheets,cue,hours,route,visit,can,press,release,close,tick,open,progress,unit,waiting,clock,unmask};
})();
if(typeof module!=="undefined")module.exports=Shrine;

let vigil;
function shrineSound(event,value,side){
  if(event==="safe"){
    passengers.push(value);
    el("aboard").textContent=digits(passengers.length);
  }else if(event==="caught"){
    killer=value;
    state="caught";
    cab.classList.add("breach");
    fx.stopEffects();
    fx.shrine("breach",value.role,value.scare);
  }else fx.shrine(event,value,side);
}
function shrineControls(v){
  const o=v.odd||v.fight;
  closeButton.disabled=!Shrine.can(v,false);
  el("railOpen").disabled=!Shrine.can(v,true);
  closeButton.classList.toggle("pushed",isFinite(v.seal));
  if(!o){
    const w=words.shrine;
    const hint=el("hint");
    const next=v.caught || isFinite(v.seal)?"":Shrine.waiting(v) || v.age>=v.level.duration?w.proceed:
      v.level.floor===1 || el("trainer").open ? v.entered.length?w.close:v.gap<.66?w.peek:w.wait:"";
    if(hint.textContent!==next)hint.textContent=next;
    return;
  }
  const cue=Shrine.cue(v);
  if(cue){
    showCue(cue);
    cab.dataset.drill=cue.action;
    cab.dataset.contact=cue.action==="stop"?"stop":cue.icon==="left"?"open":"close";
    if(!reduced && v.age-o.fault<.24)cab.dataset.recoil="1";
    else delete cab.dataset.recoil;
    el("hint").textContent="";
  }else{
    resetDrill();
    el("hint").textContent=v.odd && v.age>=.47 && v.age<o.start ? (o.kind==="pry"?words.shrine.pry:words.shrine.odd) : "";
  }
}
function enterShrine(){
  resetDrill();
  stop=stops[index];
  vigil=Shrine.visit(stop);
  if(index%4===0)fx.shrine("bell");
  fx.shrine("rain");
  shrineControls(vigil);
}
function startShrine(){
  stops=Shrine.route(reduced);
  Album.cast(shrineId,stops);
  passengers=[];missedFloors=[];
  index=t=missed=0;shut=Infinity;killer=null;state="visit";
  cab.classList.remove("breach");
  closeButton.classList.remove("stageWait");
  el("capacity").textContent="/"+chapters[shrineId].target;
  el("aboard").textContent="00";
  el("pauseBus").hidden=false;
  el("pauseBus").setAttribute("aria-label",words.bus.pause);
  fx.building(shrineId);
  enterShrine();
}
function sealShrine(){
  if(busPause.open || state!=="visit" || !vigil || index>=stops.length)return;
  Shrine.close(vigil,shrineSound);
  shrineControls(vigil);
  if(isFinite(vigil.seal))el("hint").textContent="";
}
function updateShrine(dt){
  t+=dt;
  if(index===stops.length){
    vigil.age+=dt;
    if(vigil.age>2.75)finishShrine(false);
    return;
  }
  const result=Shrine.tick(vigil,dt,shrineSound);
  shrineControls(vigil);
  if(result==="lost")return finishShrine(true);
  if(result!=="next")return;
  const people=vigil.left;
  if(people.length)missedFloors.push({people});
  missed+=people.length;
  if(++index<stops.length)return enterShrine();
  vigil=Shrine.visit({actors:[],lightning:Infinity});
  shrineControls(vigil);
  el("hint").textContent=words.shrine.dawn;
  fx.shrine("slide");fx.shrine("bell");
}
function finishShrine(lost){
  fx.stopEffects();state="result";
  const c=chapters[shrineId],w=words.shrine;
  prepareResult(lost,lost?w.hours[stop.watch]:w.dawn);
  el("lastHour").textContent=w.hours[lost?stop.watch:6];
  el("outcome").textContent=lost?w.lost:missed?w.dawn:words.saved;
  el("summary").textContent=words.score(passengers.length,missed);
  el("clue").hidden=false;
  el("clue").textContent=lost && vigil.fight ? (vigil.fight.rescue?w.rescue:w.mimic) :
    lost && vigil.odd ? w.advice : c[lost?"warning":missed?"waiting":"outside"];
  el("next").hidden=true;
  el("retry").textContent=lost?words.retry:words.replay;
  el("retry").classList.toggle("primary",lost);
  el("epilogue").hidden=true;
  if(lost)return showResult();
  logbook.complete(shrineId,passengers.length);
  const ending=storyEnding(logbook.latest,words);
  el("summary").textContent+=" "+words.total(logbook.latest.reduce((n,v)=>n+v,0),!!ending,rescueTotal);
  menuLabel();
  playMemory(ending,recordChapter(shrineId,passengers,missedFloors.flatMap(s=>s.people)));
}

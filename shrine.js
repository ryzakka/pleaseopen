// Akatsuki. Six night watches, from the hour of the rooster to the hare.
// Each quarter has a fixed end. A hurried seal cannot advance the clock.
const Shrine=(()=>{
  const odd=typeof module==="undefined"?ShrineOdd:require("./shrineOdd.js");
  const sheets=["shrineHall","shrineYard","shrineDawn","shrinePeople","shrineGuests","shrineSpirits","shrineFaces","shrineClock"];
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
        levels.push({actors,watch,duration,floor:levels.length+1,hall:0,
          lightning:random()<.23?1.05+random()*.58:Infinity});
      }
    }
    odd.schedule(levels,soft,shuffle,random);
    return levels;
  }
  function visit(level){
    return {level,odd:level.odd?odd.enter(level):null,age:0,seal:Infinity,impact:-Infinity,caught:null,entered:[],left:[]};
  }
  function close(v,emit){
    if(v.age<.55 || v.caught || isFinite(v.seal))return;
    if(v.odd)return odd.press(v,emit);
    v.seal=v.age;
    emit("slide");
    for(const a of v.level.actors)if(a.kind==="H" && !v.entered.includes(a))v.left.push(a);
  }
  function open(v){
    return (v.odd?odd.gap(v):1)*unit(v.age/.68)*(1-unit((v.age-v.seal)/slide));
  }
  function progress(a,t){
    const u=unit((t-a.start)/(a.at-a.start));
    if(!a.rush)return u;
    const split=.6;
    return .62*u+.38*unit((u-split)/(1-split));
  }
  function tick(v,dt,emit){
    const before=v.age;
    v.age+=dt;
    if(v.caught)return v.age>=v.caught.at+1.38?"lost":null;
    if(v.odd)return odd.tick(v,before,emit);
    const passed=time=>before<time && v.age>=time;
    const level=v.level;
    if(passed(.01))emit("slide");
    if(passed(level.lightning))emit("wind");
    for(const a of level.actors){
      if(!isFinite(v.seal)){
        const steps=a.kind==="H"?9:10;
        const step=time=>Math.floor(progress(a,time)*steps);
        if(step(before)<step(v.age) && step(v.age)<steps)emit("step",progress(a,v.age),a.lane);
        if(a.disguise && passed(a.reveal))emit("tear");
      }
      if(!passed(a.at))continue;
      if(a.kind==="H"){
        if(!isFinite(v.seal)){v.entered.push(a);emit("safe",a);}
      }else if(a.at-v.seal<slide*.65){
        v.caught=a;emit("caught",a);return;
      }else if(a.at-v.seal<1.18){
        v.impact=a.at;emit("hit");
      }
    }
    if(v.age>=level.duration-.84)close(v,emit);
    if(v.age>=level.duration)return "next";
    return null;
  }
  return {sheets,hours,route,visit,close,tick,open,progress,unit};
})();
if(typeof module!=="undefined")module.exports=Shrine;

let vigil;
function shrineSound(event,value,side){
  if(event==="safe"){
    passengers.push(value);
    el("aboard").textContent=digits(passengers.length);
  }else if(event==="caught"){
    killer=value;
    fx.stopEffects();
    fx.alarm(null,value.role);
  }else fx.shrine(event,value,side);
}
function shrineControls(v){
  const o=v.odd;
  closeButton.disabled=!!v.caught || isFinite(v.seal) || v.age<(o?o.start:.55);
  closeButton.classList.toggle("pushed",isFinite(v.seal));
  if(!o)return;
  const cue=ShrineOdd.cue(v);
  if(cue){
    showCue(cue);
    cab.dataset.drill=cue.action;
    cab.dataset.contact=cue.action==="stop"?"stop":"close";
    if(!reduced && v.age-o.fault<.24)cab.dataset.recoil="1";
    else delete cab.dataset.recoil;
    el("hint").textContent="";
  }else{
    resetDrill();
    el("hint").textContent=v.age>=.47 && v.age<o.start ? words.shrine.odd : "";
  }
}
function enterShrine(){
  stop=stops[index];
  vigil=Shrine.visit(stop);
  if(index%4===0)fx.shrine("bell");
  fx.shrine("rain");
  el("hint").textContent=index===0?words.shrine.wait:"";
  closeButton.disabled=true;
  closeButton.classList.remove("pushed");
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
  if(vigil.age>2.55)el("hint").textContent="";
  if(result==="lost")return finishShrine(true);
  if(result!=="next")return;
  const people=vigil.left;
  if(people.length)missedFloors.push({people});
  missed+=people.length;
  if(++index<stops.length)return enterShrine();
  vigil=Shrine.visit({actors:[],lightning:Infinity});
  el("hint").textContent=words.shrine.dawn;
  fx.shrine("slide");fx.shrine("bell");
}
function finishShrine(lost){
  fx.stopEffects();state="result";
  const c=chapters[shrineId],w=words.shrine;
  prepareResult(lost,lost?Shrine.hours[stop.watch]+"ノ刻":w.dawn);
  el("lastHour").textContent=Shrine.hours[lost?stop.watch:6]+"ノ刻";
  el("outcome").textContent=lost?w.lost:missed?w.dawn:words.saved;
  el("summary").textContent=words.score(passengers.length,missed);
  el("clue").hidden=false;
  el("clue").textContent=c[lost?"warning":missed?"waiting":"outside"];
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

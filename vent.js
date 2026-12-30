// Tsukishiro. A room ends only when the grille shuts or a spirit gets through.
// Use the same clock for the feet, the grip, the last safe tap and the drawing.
const Vent = (() => {
  const rooms = 23;
  const goal = 18;
  const unit = x => Math.min(1,Math.max(0,x));
  function route(random=Math.random,soft=false) {
    function shuffle(list) {
      for(let i=list.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [list[i],list[j]]=[list[j],list[i]];
      }
      return list;
    }
    function cycle(n) {
      let bag=[], last;
      return () => {
        if (!bag.length) {
          bag=shuffle(Array.from({length:n},(_,i)=>i));
          if(bag.at(-1)===last) bag.reverse();
        }
        return last=bag.pop();
      };
    }
    const hall=cycle(4), human=cycle(4), ghost=cycle(3), approach=cycle(3);
    const sequence=["clear",...shuffle(["clear","lone","clear"])];
    // One struggle per stretch. Its neighbours cannot be struggles.
    const pulls=["slip",...shuffle(["slip","grab","grab"])];
    for (const [i,kind] of pulls.entries()) {
      const group=shuffle(i===0 ? ["clear","lone","tail"] :
        i===3 ? ["tail","tail","lone","clear"] : ["clear","tail","lone","clear"]);
      group.splice(1+Math.floor(random()*(group.length-1)),0,kind);
      sequence.push(...group);
    }
    return sequence.map((kind,i)=>{
      const heat=i/(rooms-1), side=random()<.5 ? -1 : 1;
      const actor=kind==="lone" ? null : {kind:"H",role:human(),lane:side};
      const threat=["grab","lone","tail"].includes(kind);
      const spirit=threat ? {kind:"G",role:ghost(),move:approach()} : null;
      const steps=2.14+random()*.42-heat*.61;
      const reach=.68+steps;
      const need=kind==="grab" || kind==="slip" ? 4+Math.floor(heat*3)+Math.floor(random()*2) : 0;
      return {kind,actor,actors:actor?[actor]:[],spirit,hall:hall(),floor:i+1,side,reach,need,
        margin:1.42-.58*heat+random()*.23+(soft?.57:0),
        window:(.94+need*(.27-.06*heat))*(soft?1.5:1),
        flicker:random()<.31 ? 1.05+random()*.48 : Infinity};
    });
  }
  function enter(room) {
    return {room,age:0,phase:"watch",since:0,taps:0,safe:false,failed:false,shut:Infinity,
      attack:room.kind==="lone" ? room.reach : Infinity};
  }
  function change(v,phase) {v.phase=phase;v.since=v.age;}
  // The pursuer keeps all the ground it gained while the player pulled.
  // Neither lifting the survivor nor missing the grip resets this clock.
  function pursuit(v,time=v.age) {
    const r=v.room;
    return r.kind==="grab" ? unit((time-r.reach-.94)/r.window) : 0;
  }
  function active(v) {
    return v.phase==="assist" || v.phase==="watch" && v.age>=.65;
  }
  function press(v,emit=()=>{}) {
    if (!active(v)) return false;
    if (v.phase==="assist") {
      emit("tug");
      if (++v.taps===v.room.need) change(v,"pull");
    } else {
      v.shut=v.age;
      change(v,"closing");
      emit("slide");
    }
    return true;
  }
  function tick(v,dt,emit=()=>{}) {
    const r=v.room, before=v.age;
    v.age+=dt;
    const crossed=t=>before<t && v.age>=t;
    const elapsed=v.age-v.since;
    if (v.phase==="closing") {
      if(crossed(v.shut+.48)) emit("seal");
      if(crossed(v.shut+.72) && r.spirit && v.shut>v.attack-.65) emit("hit");
      if(elapsed>1.22) {change(v,"travel"); emit("crawl");}
      return;
    }
    if (v.phase==="travel") {
      if (crossed(v.since+.71)) emit("crawl");
      if (elapsed>=1.52) return "next";
      return;
    }
    if (v.phase==="caught") return elapsed>1.48 ? "lost" : undefined;
    if(crossed(.04)) emit("slide");
    if (v.phase==="assist") {
      if(elapsed>=r.window) {
        v.failed=true;
        v.dropAt=v.age;
        change(v,"watch");
        if(r.spirit) v.attack=v.age+.5;
        emit("drop");
      }
      return;
    }
    if (v.phase==="pull") {
      if (elapsed>=.86) {
        v.safe=true;
        change(v,"watch");
        if (r.spirit) v.attack=v.age+(r.kind==="grab"?.35:.62);
        emit("saved");
      }
      return;
    }
    if (!v.safe && !v.failed) {
      for (let k=0;k<5;k++) if(crossed(.69+(r.reach-.68)*k/5)) emit("step");
      if (crossed(r.flicker)) emit("short");
      if (r.actor && crossed(r.reach+.94)) {
        change(v,r.need?"assist":"pull");
        emit(r.kind==="grab"?"grab":r.need?"slip":"tug");
      }
    }
    if(crossed(v.attack)) emit("rush");
    if(v.age>=v.attack+r.margin) {change(v,"caught");emit("caught");}
  }
  return {route,enter,press,active,tick,goal,rooms,pursuit,unit};
})();
if(typeof module!=="undefined") module.exports=Vent;

let ventVisit;
function ventSound(name) {
  if(name==="saved") passengers.push(ventVisit.room.actor);
  if(name==="step") fx.step(Math.max(.4,ventVisit.room.reach-ventVisit.age)*2,ventVisit.room.side*.38);
  else fx.duct(name,ventVisit.room.side,passengers.length);
}
function ventControls() {
  const v=ventVisit, w=words.vent, r=v.room;
  const help=v.phase==="assist";
  closeButton.disabled=!Vent.active(v);
  cab.classList.toggle("gripping",help);
  closeButton.setAttribute("aria-label",help?w.pull:w.close);
  if(el("aboard").textContent!==digits(passengers.length)) el("aboard").textContent=digits(passengers.length);
  const hint=help ? w.pull+" × "+(r.need-v.taps)
    : v.phase!=="watch" ? "" : v.safe||v.failed ? w.close : w.wait;
  if(el("hint").textContent!==hint) el("hint").textContent=hint;
}
function enterVentRoom() {
  stop=stops[index];
  el("ventNumber").textContent=ventLabel();
  ventVisit=Vent.enter(stop);
  ventControls();
}
function startVent() {
  stops=Vent.route(Math.random,reduced);
  Album.cast(ventId,stops);
  index=missed=t=0;
  passengers=[];
  missedFloors=[];
  state="visit";
  killer=null;
  shut=Infinity;
  cab.classList.remove("breach");
  closeButton.classList.remove("pushed","stageWait");
  el("capacity").textContent="/"+Vent.goal;
  el("pauseBus").hidden=false;
  el("pauseBus").setAttribute("aria-label",words.bus.pause);
  fx.building(ventId);
  enterVentRoom();
}
function pressVent() {
  if(state==="visit" && !busPause.open && Vent.press(ventVisit,ventSound)) ventControls();
}
function updateVent(dt) {
  t+=dt;
  const result=Vent.tick(ventVisit,dt,ventSound);
  if(result==="lost") return finishVent(true);
  if(result==="next") {
    if(stop.actor && !ventVisit.safe) {
      missed++;
      missedFloors.push({floor:stop.floor,people:[stop.actor]});
    }
    if(++index===stops.length) return finishVent(false);
    enterVentRoom();
  }
  ventControls();
}
function ventLabel() {
  return words.vent.room+" "+digits(stop.floor)+" / "+Vent.rooms;
}
function finishVent(lost) {
  fx.stopEffects();
  state="result";
  const w=words.vent;
  killer=stop.spirit;
  prepareResult(lost,lost?ventLabel():w.exit);
  el("outcome").textContent=lost?w.lost:missed?w.exit:words.saved;
  el("summary").textContent=words.score(passengers.length,missed);
  el("clue").hidden=false;
  el("clue").textContent=lost?chapters[ventId].warning:chapters[ventId][missed?"waiting":"outside"];
  el("next").hidden=lost;
  el("retry").textContent=lost?words.retry:words.replay;
  el("retry").classList.toggle("primary",lost);
  el("epilogue").hidden=true;
  if(lost) return showResult();
  logbook.complete(ventId,passengers.length);
  el("epilogue").hidden=!storyEnding(logbook.latest,words);
  menuLabel();
  playMemory(null,recordChapter(ventId,passengers,missedFloors.flatMap(s=>s.people)));
}

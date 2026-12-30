// Tsukishiro. A room ends only when the grille shuts or a spirit gets through.
// Use the same clock for the feet, the grip, the last safe tap and the drawing.
const Vent = (() => {
  const rooms = 23;
  const goal = 18;
  const unit = x => Math.min(1,Math.max(0,x));
  // Metres from the ward floor. The playable plane is the TOP of the lip.
  const hatch=Object.freeze({ceiling:2.40,rim:.10,width:1.10,arm:.60,eye:1.50});
  const deck=hatch.ceiling+hatch.rim;
  const climb=Object.freeze({brace:.72,knee:1.24,clear:2.10,breach:.87,end:2.30});
  const ease=x=>unit(x)**2*(3-2*unit(x));
  const stature=[1.60,1.67,1.76,1.63];
  // The first occupant can already be at the grille. They recoil into the
  // ward before the usual reach or lunge. A pursuer starts further back.
  const slide = .62;
  function proximity(v,ghost) {
    const r=v.room;
    if(r.entry!=="close" || (ghost && r.actor)) return 0;
    return 1-ease((v.age-slide)/(r.reach-slide));
  }
  // Follow the head through the duct, including the short hop to grasp
  // the player's wrists. Keep the feet and their floor shadow separate.
  function height(v,ghost=false) {
    const r=v.room, actor=ghost?r.spirit:r.actor;
    const tall=stature[actor.role], at=v.age-r.reach;
    const reach=ghost?0:ease((at-.16)/.78);
    const grip=Math.max(0,deck-hatch.arm-tall-.25)*reach;
    const pull=v.phase==="pull"?v.age-v.since:0;
    const fall=v.failed?ease((v.age-v.dropAt)/.48):0;
    const jump=ghost?unit((v.age-v.attack)/r.margin):0;
    const caught=ghost && v.phase==="caught"?v.age-v.since:0;
    let feet;
    if(ghost) {
      // The last possible input is just before the claws reach the lip.
      feet=(deck-tall-.23)*jump**2;
      if(caught>0) feet+=.54*ease(caught/.31)+.62*ease((caught-.30)/.40);
    } else {
      const effort=progress(v);
      const lift=ease(pull/climb.brace);
      feet=(grip+effort*.22)*(1-lift)*(1-fall)+(deck-tall+.20)*lift
        +.58*ease((pull-climb.brace)/(climb.knee-climb.brace))
        + (tall-.78)*ease((pull-climb.knee)/.52);
    }
    const close=proximity(v,ghost);
    feet+=(hatch.ceiling-.08-tall)*close;
    // Fold at the waist once shoulders clear the opening.
    const head=Math.min(tall+feet,deck+.54);
    const hands=Math.min(deck,head+(ghost ? .23*(1-close) : .25*reach));
    const scale=hatch.eye/(hatch.eye+deck-head);
    return {feet,head,hands,scale,reach,jump,fall,pull,caught,close};
  }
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
    // Introduce both surprises after a normal walk. Shuffle independently
    // of the occupants so even the first close face could be a survivor.
    const entrances=["walk","below","close"];
    const opening=["walk",...shuffle(["below","close",entrances[Math.floor(random()*entrances.length)]])];
    const visitorEntry=cycle(entrances.length), loneEntry=cycle(entrances.length);
    const gripStyle=cycle(3);
    return sequence.map((kind,i)=>{
      const heat=i/(rooms-1), side=random()<.5 ? -1 : 1;
      const actor=kind==="lone" ? null : {kind:"H",role:human(),lane:side};
      const threat=["grab","lone","tail"].includes(kind);
      const spirit=threat ? {kind:"G",role:ghost(),move:approach()} : null;
      const entry=opening[i] ?? entrances[actor ? visitorEntry() : loneEntry()];
      const reach=entry==="walk" ? 2.82+random()*.42-heat*.61
        : entry==="below" ? 1.38+random()*.63 : 1.12+random()*.28;
      const reveal=entry==="below" ? reach-.34 : entry==="close" ? .32 : reach;
      const struggle=kind==="grab" || kind==="slip";
      const tapsOnly=actor && !struggle && i>0 && gripStyle()===0;
      const hold=!actor || tapsOnly ? 0 : struggle ? .52+.18*heat : .75+.33*heat;
      const need=struggle ? 4+Math.floor(heat*3)+Math.floor(random()*2)
        : tapsOnly ? 3+Math.floor(heat*2.5) : 0;
      return {kind,entry,reveal,hold,actor,actors:actor?[actor]:[],spirit,hall:hall(),floor:i+1,side,reach,need,
        margin:1.42-.58*heat+random()*.23+(soft?.57:0),
        window:(1.58-.42*heat+hold+need*(.28-.06*heat)+(struggle?.57:0))*(soft?1.5:1),
        flicker:entry==="walk" && random()<.31 ? 1.05+random()*.48 : Infinity};
    });
  }
  function enter(room) {
    return {room,age:0,phase:"sealed",since:0,held:0,source:null,taps:0,safe:false,failed:false,shut:Infinity,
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
    return v.phase==="sealed" || v.phase==="watch" && v.age>=.65 ||
      v.phase==="assist" && v.source==null;
  }
  // One switch runs the grille. Closing early always abandons the visitor.
  function press(v,emit=()=>{}) {
    if (!active(v)) return false;
    if (v.phase==="sealed") {
      change(v,"watch");
    } else {
      v.shut=v.age;
      change(v,"closing");
    }
    emit("slide");
    return true;
  }
  function holding(v) {
    return v.held<v.room.hold;
  }
  function progress(v) {
    const r=v.room;
    const weight=r.hold ? r.need ? .4 : 1 : 0;
    const taps=v.taps-1+ease((v.age-(v.lastTug??-1))/.14);
    return weight*(v.held/(r.hold||1))+(1-weight)*unit(taps/(r.need||1));
  }
  // Each contact belongs to one room and one input. A held press never
  // supplies a tap when the grip slips and the instruction changes.
  function tug(v,source,emit=()=>{}) {
    if(v.phase!=="assist" || v.source!=null)return false;
    v.source=source;
    emit("tug");
    if(!holding(v)){
      v.lastTug=v.age;
      if(++v.taps===v.room.need) {
        v.source=null;
        change(v,"pull");
      }
    }
    return true;
  }
  function release(v,source) {
    if(v.source===source)v.source=null;
  }
  function tick(v,dt,emit=()=>{}) {
    if(v.phase==="sealed")return;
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
    if (v.phase==="caught") {
      if(crossed(v.since+climb.breach)) emit("caught");
      return elapsed>climb.end ? "lost" : undefined;
    }
    if (v.phase==="assist") {
      if(holding(v)) {
        const remaining=Math.min(dt,Math.max(0,v.since+r.window-before));
        v.held=Math.max(0,Math.min(r.hold,v.held+(v.source==null?-.55:1)*remaining));
        if(!holding(v)){
          if(!r.need) {
            v.source=null;
            change(v,"pull");
            emit("tug");
            return;
          }
          emit(r.kind==="grab"?"grab":"slip");
        }
      }
      if(elapsed>=r.window) {
        v.source=null;
        v.failed=true;
        v.dropAt=v.age;
        change(v,"watch");
        if(r.spirit) v.attack=v.age+.5;
        emit("drop");
      }
      return;
    }
    if (v.phase==="pull") {
      if(crossed(v.since+climb.brace)) emit("brace");
      if(crossed(v.since+climb.knee)) emit("scrape");
      if (elapsed>=climb.clear) {
        v.safe=true;
        change(v,"watch");
        if (r.spirit) v.attack=v.age+(r.kind==="grab"?.35:.62);
        emit("saved");
      }
      return;
    }
    if (!v.safe && !v.failed) {
      if(r.entry==="walk") {
        for (let k=0;k<5;k++) if(crossed(.69+(r.reach-.68)*k/5)) emit("step");
      } else if(crossed(r.reveal)) emit(r.entry==="close" ? "rattle" : "rustle");
      if (crossed(r.flicker)) emit("short");
      if (r.actor && crossed(r.reach+.94)) {
        change(v,"assist");
        emit("ready");
      }
    }
    if(crossed(v.attack)) emit("rush");
    if(v.age>=v.attack+r.margin) {change(v,"caught");emit("claws");}
  }
  return {route,enter,press,active,tug,release,holding,progress,tick,goal,rooms,pursuit,unit,height,hatch,deck,climb,slide};
})();
if(typeof module!=="undefined") module.exports=Vent;

let ventVisit;
function ventSound(name) {
  if(name==="saved") passengers.push(ventVisit.room.actor);
  if(name==="step") fx.step(Math.max(.4,ventVisit.room.reach-ventVisit.age)*2,ventVisit.room.side*.38);
  else fx.duct(name,ventVisit.room.side,passengers.length);
}
function ventControls(v=ventVisit,practice=false) {
  const w=words.vent, r=v.room, hand=el("railOpen");
  const help=v.phase==="assist", sealed=v.phase==="sealed";
  closeButton.disabled=!Vent.active(v);
  hand.disabled=!help;
  cab.classList.toggle("gripping",help);
  cab.classList.toggle("pulling",v.source!=null);
  const grille=sealed?w.open:w.close;
  if(closeButton.getAttribute("aria-label")!==grille){
    closeButton.setAttribute("aria-label",grille);
    ventKey(el("key"),sealed?"open":"close");
  }
  if(!practice && el("aboard").textContent!==digits(passengers.length))
    el("aboard").textContent=digits(passengers.length);
  const cue=Vent.holding(v) ? words.cadence.hold : words.cadence.tap+" × "+(r.need-v.taps);
  const hint=sealed ? w.open : help ? w.pull+" · "+cue :
    v.phase!=="watch" ? "" : v.safe||v.failed ? w.close : w.wait;
  if(el("hint").textContent!==hint)el("hint").textContent=hint;
  if(help)cab.style.setProperty("--grip",Vent.progress(v));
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

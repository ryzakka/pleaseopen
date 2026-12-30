// Tsukishiro. A room ends only when the grille shuts or a spirit gets through.
// Use the same clock for the feet, the grip, the last safe tap and the drawing.
const Vent = (() => {
  const odd=typeof module!=="undefined"?require("./ventOdd.js"):VentOdd;
  const rooms = 23;
  const goal = 18;
  const unit = x => Math.min(1,Math.max(0,x));
  // Metres from the ward floor. The playable plane is the TOP of the lip.
  const hatch=Object.freeze({ceiling:2.40,rim:.10,width:1.10,arm:.60,eye:1.50});
  const deck=hatch.ceiling+hatch.rim;
  const climb=Object.freeze({brace:.72,knee:1.24,clear:2.10});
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
      if(caught>0) feet+=.54*ease(caught/.083)+.62*ease((caught-.074)/.09);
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
      return {kind,entry,reveal,hold,soft,actor,actors:actor?[actor]:[],spirit,hall:hall(),floor:i+1,side,reach,need,
        margin:1.42-.58*heat+random()*.23+(soft?.57:0),
        window:(1.58-.42*heat+hold+need*(.28-.06*heat)+(struggle?.57:0))*(soft?1.5:1),
        flicker:entry==="walk" && random()<.31 ? 1.05+random()*.48 : Infinity};
    });
  }
  function enter(room) {
    const v={room,age:0,phase:"sealed",since:0,held:0,source:null,taps:0,safe:false,failed:false,shut:Infinity,
      snatch:Infinity,liftAt:Infinity,slipped:false,jerk:-Infinity,beat:-Infinity,
      attack:room.kind==="lone" ? room.reach : Infinity};
    if(room.incident && !["ward","wrist"].includes(room.incident.type))odd.begin(v);
    return v;
  }
  function change(v,phase) {v.phase=phase;v.since=v.age;}
  // The pursuit starts during the rescue. The longer a grip takes, the
  // further the ghost is through its jump by the time both feet clear.
  function pursuit(v,time=v.age) {
    const r=v.room;
    if(!r.actor || !r.spirit)return 0;
    const wait=unit((time-r.reach-.94)/r.window);
    const leap=ease((time-v.snatch)/.20);
    const climbUp=ease((time-v.liftAt)/climb.clear);
    return .31*wait+.29*leap+.4*climbUp;
  }
  function lift(v) {
    v.source=null;
    change(v,"pull");
    v.liftAt=v.age;
    const r=v.room;
    if(!r.spirit)return;
    const delay=unit((v.age-r.reach-.94)/r.window);
    // Reserve a full response after the switch lights, even at low FPS.
    const limit=r.margin-.67-(r.soft?.50:0);
    // Leave room for hesitation to matter even in the final rooms.
    const start=Math.min(limit*.54,r.kind==="grab"?.48:.30);
    const lead=start+(limit-start)*Math.min(1,.82*delay+(v.slipped?.25:0));
    v.attack=v.liftAt+climb.clear-lead;
  }
  function pressure(v) {
    if(v.odd)return odd.danger(v.odd);
    if(!v.room.spirit)return 0;
    const jump=unit((v.age-v.attack)/v.room.margin);
    return Math.max(pursuit(v)*.82,jump);
  }
  function closeCall(v) {
    return v.phase==="closing" && v.shut>v.attack+v.room.margin-.38;
  }
  function active(v) {
    if(v.odd)return odd.ready(v.odd);
    return v.phase==="sealed" || v.phase==="watch" && v.age>=.65 ||
      v.phase==="assist" && v.source==null;
  }
  // One switch runs the grille. Closing early always abandons the visitor.
  function press(v,emit=()=>{},source="click") {
    if(v.odd)return odd.down(v,"gate",source,emit);
    if (!active(v)) return false;
    if (v.phase==="sealed") {
      if(!v.cleared && v.room.incident?.type==="ward"){
        odd.begin(v);
        emit("open");
        return true;
      }
      change(v,"watch");
    } else {
      v.shut=v.age;
      change(v,"closing");
    }
    emit(v.phase==="watch"?"open":"slide");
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
    if(v.odd)return odd.down(v,"hand",source,emit);
    if(v.phase!=="assist" || v.source!=null)return false;
    v.source=source;
    emit("tug");
    if(!holding(v)){
      v.lastTug=v.age;
      if(++v.taps===v.room.need) {
        lift(v);
      }
    }
    return true;
  }
  function release(v,source) {
    if(v.source===source)v.source=null;
  }
  function tick(v,dt,emit=()=>{}) {
    if(v.odd){
      const result=odd.tick(v,dt,emit);
      if(result==="lost")return result;
      if(result==="clear"){
        v.cleared=true;
        v.source=null;
        if(v.odd.type==="wrist"){
          v.held=v.room.hold;
          lift(v);
        }
        v.odd=null;
      }
      return;
    }
    if(v.phase==="sealed")return;
    const r=v.room, before=v.age;
    v.age+=dt;
    const crossed=t=>before<t && v.age>=t;
    const elapsed=v.age-v.since;
    if (v.phase==="closing") {
      if(crossed(v.shut+.26) && closeCall(v))emit("rake");
      if(crossed(v.shut+.48)) emit("seal");
      if(crossed(v.shut+.72) && r.spirit && v.shut>v.attack-.65) emit("hit");
      if(elapsed>1.22) {change(v,"travel"); emit("crawl");}
      return;
    }
    if (v.phase==="travel") {
      if(r.echo && (crossed(v.since+.29)||crossed(v.since+.52)))emit("scuttle");
      if (crossed(v.since+.71)) emit("crawl");
      if (elapsed>=1.52) return "next";
      return;
    }
    if(v.phase==="caught")return odd.caught(v,elapsed,dt,emit);
    if(crossed(v.attack)) emit("rush");
    const danger=pressure(v);
    if(danger>.07 && v.age-v.beat>.63-.29*danger){
      v.beat=v.age;
      emit("pulse");
    }
    if (v.phase==="assist") {
      if(holding(v)) {
        const remaining=Math.min(dt,Math.max(0,v.since+r.window-before));
        v.held=Math.max(0,Math.min(r.hold,v.held+(v.source==null?-.55:1)*remaining));
        if(r.incident?.type==="wrist" && v.held>=.32){
          odd.begin(v);
          return;
        }
        if(!holding(v)){
          if(!r.need) {
            lift(v);
            emit("tug");
            return;
          }
          v.jerk=v.age;
          if(r.kind==="grab")v.snatch=v.age;
          emit(r.kind==="grab"?"grab":"slip");
        }
      }
      // One extra yank when the player freezes mid-rescue. Keep all
      // successful taps and leave the original grip deadline intact.
      if(!v.slipped && v.age-Math.max(v.snatch,v.lastTug??0)>(r.soft?.91:.54)) {
        v.slipped=true;
        v.jerk=v.age;
        emit("yank");
      }
      if(elapsed>=r.window) {
        v.source=null;
        v.failed=true;
        v.dropAt=v.age;
        change(v,"watch");
        if(r.spirit) v.attack=v.age;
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
        if(r.spirit) v.attack=Math.max(v.attack,v.age+.58-r.margin);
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
    if(v.age>=v.attack+r.margin) {change(v,"caught");odd.seize(v,"climb",emit);}
  }
  return {route,enter,press,active,tug,release,holding,progress,tick,goal,rooms,pursuit,unit,height,hatch,deck,climb,slide,pressure,closeCall};
})();
if(typeof module!=="undefined") module.exports=Vent;

let ventVisit;
function ventSound(name) {
  const target=ventVisit.odd || ventVisit;
  if(name==="claws") {
    beginBreach(target.scare);
    fx.ductBreach(target.scare.type,ventVisit.room.side);
    return;
  }
  if(name==="caught") {
    fx.alarm(null,ventVisit.odd?.role ?? ventVisit.room.spirit.role);
    return;
  }
  if(name==="recoil") {
    if(!reduced)fx.aftershock(target.scare.type,target.scare.late);
    return;
  }
  if(name==="saved") passengers.push(ventVisit.room.actor);
  if(name==="step") fx.step(Math.max(.4,ventVisit.room.reach-ventVisit.age)*2,ventVisit.room.side*.38);
  else fx.duct(name,ventVisit.room.side,passengers.length,Vent.pressure(ventVisit));
}
function ventControls(v=ventVisit,practice=false) {
  const w=words.vent, r=v.room, hand=el("railOpen");
  const help=v.phase==="assist", sealed=v.phase==="sealed";
  const o=v.odd;
  cab.classList.toggle("ventOdd",!!o);
  if(o){
    const s=VentOdd.step(o), live=VentOdd.ready(o);
    const grip=live && s.key==="hand", gate=live && s.key==="gate";
    cab.classList.toggle("gripping",grip);
    cab.classList.toggle("pulling",grip && v.source!=null);
    cab.classList.toggle("ventDanger",gate);
    hand.disabled=closeButton.disabled=!live;
    if(closeButton.getAttribute("aria-label")!==w.close){
      closeButton.setAttribute("aria-label",w.close);
      ventKey(el("key"),"close");
    }
    if(el("hint").textContent)el("hint").textContent="";
    if(live || (!o.end && s.key==="still" && o.age>o.intro-.83)) {
      const urgency=VentOdd.urgency(o);
      paintVentCue(v,s,o.index,o.steps.length,s.key==="still" ? urgency : VentOdd.progress(o),
        1-urgency,o.done,o.steps[o.index-1]?.hold);
    } else if(!el("cadence").hidden) el("cadence").hidden=true;
    return;
  }
  closeButton.disabled=!Vent.active(v);
  hand.disabled=!help;
  cab.classList.toggle("gripping",help);
  cab.classList.toggle("ventDanger",v.phase==="watch" && v.age>=v.attack);
  cab.classList.toggle("pulling",v.source!=null);
  const grille=sealed?w.open:w.close;
  if(closeButton.getAttribute("aria-label")!==grille){
    closeButton.setAttribute("aria-label",grille);
    ventKey(el("key"),sealed?"open":"close");
  }
  if(!practice && el("aboard").textContent!==digits(passengers.length))
    el("aboard").textContent=digits(passengers.length);
  if(help) {
    // Rescue practice and real rescues share one deadline across both actions.
    const hold=Vent.holding(v), index=!hold && r.hold ? 1 : 0;
    const s={key:"hand",hold,n:r.need};
    paintVentCue(v,s,index,r.hold && r.need ? 2 : 1,
      hold ? v.held/r.hold : v.taps/r.need,1-(v.age-v.since)/r.window,v.taps,index===1);
  } else if(!el("cadence").hidden) el("cadence").hidden=true;
  const hint=sealed ? w.open : v.phase!=="watch" ? "" : v.safe||v.failed||v.age>=v.attack ? w.close : w.wait;
  if(el("hint").textContent!==hint)el("hint").textContent=hint;
}
function enterVentRoom() {
  stop=stops[index];
  el("ventNumber").textContent=ventLabel();
  ventVisit=Vent.enter(stop);
  ventControls();
}
function startVent() {
  stops=VentOdd.plan(Vent.route(Math.random,reduced));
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
  killer=lost && ventVisit.odd?{kind:"G",role:ventVisit.odd.role,incident:ventVisit.odd.type}:stop.spirit;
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

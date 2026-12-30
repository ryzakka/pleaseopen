// A visit pauses while the player is facing away from the hatch. Only
// the encounter clock advances. No substitute actors enter the ledger.
const VentOdd=(()=>{
  const fright=typeof module!=="undefined" ? require("./fright.js") : Fright;
  function seize(target,type,emit) {
    target.scare=fright.plan(type);
    emit("claws");
  }
  function caught(target,elapsed,dt,emit) {
    const {hit,second}=target.scare;
    if(elapsed-dt<hit && elapsed>=hit)emit("caught");
    if(elapsed-dt<second && elapsed>=second)emit("recoil");
    if(elapsed>=fright.duration)return "lost";
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const pick=(items,rng)=>items[Math.floor(rng()*items.length)];
  function plan(rooms,rng=Math.random) {
    const bands=[[5,8],[10,12],[18,19]];
    if(rng()<.64)bands.push([14,16]);
    if(rng()<.68)bands.push([21,23]);
    const slots=bands.sort((a,b)=>a[0]-b[0]).map(([lo,hi])=>
      rooms.filter(r=>r.floor>=lo && r.floor<=hi));
    const bag=["still","grille","ward","chase","fall"];
    // Reserve a real survivor for the third hand. Never overlap a
    // snatch, a slip or a second ghost's closing deadline.
    const candidates=slots.flat().filter(r=>r.kind==="clear" && r.floor>=10);
    const wrist=candidates.length && rng()<slots.length/6 ? pick(candidates,rng) : null;
    for(const slot of slots) {
      const room=slot.includes(wrist)?wrist:pick(slot,rng);
      const type=room===wrist?"wrist":pick(room.floor<10?bag.slice(0,3):bag,rng);
      if(room===wrist){
        room.hold=.9;
        room.need=0;
      } else bag.splice(bag.indexOf(type),1);
      room.incident={type,variant:rng(),role:Math.floor(rng()*3)};
    }
    // A false trail is only a sound or a glance. It never takes input.
    for(const r of rooms)if(r.floor<rooms.length && !r.incident && !rooms[r.floor].incident &&
        rng()<(r.floor<=4?.31:.09)) r.echo=true;
    return rooms;
  }
  function begin(v) {
    const {type,role,variant}=v.room.incident;
    const heat=(v.room.floor-5)/18, soft=v.room.soft;
    const time=(1.14-heat*.24)*(soft?1.48:1);
    const tap=(key,n)=>({key,n,limit:(.98+n*.255)*time});
    const hold=(key,n)=>({key,hold:n,limit:n+1.23*time});
    const shut={...tap("gate",1),limit:1.16*time};
    const extra=Math.floor(variant*2+heat*2);
    const front=type==="chase" && variant>.73;
    const [intro,steps]={
      chase:[front?2.65:2.03,[tap("hand",7+extra),shut]],
      still:[1.87,[{key:"still",limit:3.1+variant*1.48}]],
      grille:[1.44,[hold("gate",1.1),tap("gate",4+extra)]],
      ward:[4.06,[shut,tap("hand",4+extra)]],
      wrist:[.87,[hold("hand",.8),tap("hand",4+extra)]],
      fall:[1.78,[tap("hand",5+extra),hold("hand",1.12)]]
    }[type];
    v.odd={type,role,variant,front,intro,steps,age:0,index:0,since:intro,done:0,
      penalty:0,hit:-10,ankle:-10,beat:-10,scuff:0,end:null};
  }
  const step=o=>o.steps[o.index];
  const ready=o=>!o.end && o.age>=o.since;
  const progress=o=>clamp(o.done/(step(o).hold||step(o).n||1));
  const urgency=o=>clamp((o.age-o.since+o.penalty)/step(o).limit);
  const danger=o=>o.end?(o.end==="lost"?1:0):clamp(.25*o.age/o.intro+.5*urgency(o));
  function end(o,result,emit) {
    o.end=result;
    o.ended=o.age;
    if(result==="lost")return seize(o,o.type,emit);
    emit(({grille:"slide",chase:"slide",still:"rustle",wrist:"tug",ward:"crawl",fall:"brace"})[o.type]);
  }
  function advance(o,emit) {
    if(o.index+1===o.steps.length)return end(o,"clear",emit);
    o.index++;
    o.since=o.age;
    o.penalty=o.done=0;
    emit(({chase:"ready",ward:"slide",wrist:"yank",grille:"rake",fall:"scrape"})[o.type]);
  }
  function down(v,key,source,emit) {
    const o=v.odd;
    if(!ready(o)||v.source!=null)return false;
    const s=step(o);
    if(s.key==="still") {
      end(o,"lost",emit);
      return true;
    }
    if(s.key!==key){
      o.hit=o.age;
      o.penalty+=.25;
      emit("rattle");
      if(urgency(o)>=1)end(o,"lost",emit);
      return true;
    }
    v.source=source;
    o.last=o.age;
    emit(key==="gate"?"brace":"tug");
    if(s.n && ++o.done>=s.n)advance(o,emit);
    return true;
  }
  const cues={
    chase:[[.16,"scuttle"],[.58,"scuttle"],[.88,"scuttle"],[1.1,"scuttle"],[1.29,"rush"]],
    still:[[.21,"scuttle"],[.72,"scuttle"],[1.16,"ear"]],
    grille:[[.44,"hit"],[.85,"rattle"],[1.13,"rake"]],
    ward:[[1.39,"short"],[1.63,"chorus"],[2.57,"short"],[3.54,"scuttle"],[3.86,"ear"]],
    wrist:[[.06,"yank"],[.42,"grab"]],
    fall:[[.14,"split"],[.66,"split"],[.93,"hit"],[1.28,"chorus"]]
  };
  function tick(v,dt,emit) {
    const o=v.odd, prev=o.age;
    o.age+=dt;
    const crossed=t=>prev<t && t<=o.age;
    if(o.end){
      const lost=o.end==="lost", elapsed=o.age-o.ended;
      if(lost)return caught(o,elapsed,dt,emit);
      if(crossed(o.ended+.43) && ["chase","grille","ward"].includes(o.type))emit("seal");
      if(o.type==="grille" && crossed(o.ended+.68))emit("falling");
      if(elapsed>1.08)return o.end;
      return;
    }
    for(const [at,name] of cues[o.type])if(crossed(o.front && name==="rush"?2.15:at))emit(name);
    if(crossed(o.intro))emit("ready");
    if(!ready(o))return;
    const s=step(o), p=urgency(o);
    if(o.age-o.beat>.59-.26*p){o.beat=o.age;emit("pulse");}
    if(o.type==="still" && crossed(o.intro+s.limit*.59))emit("ear");
    if(o.type==="chase" && !o.index && o.age-o.scuff>.35-.2*p){
      o.scuff=o.age;
      emit("scuttle");
    }
    if(o.type==="chase" && !o.index && crossed(o.since+s.limit*.62) && o.variant<.62){
      o.ankle=o.hit=o.age;
      emit("yank");
    }
    if(p>=1)return end(o,s.key==="still"?"clear":"lost",emit);
    if(s.hold){
      o.done=Math.max(0,o.done+(v.source==null?-.48:1)*dt);
      if(o.done>=s.hold)advance(o,emit);
    }
  }
  return {seize,caught,plan,begin,ready,down,tick,step,progress,urgency,danger};
})();
if(typeof module!=="undefined")module.exports=VentOdd;

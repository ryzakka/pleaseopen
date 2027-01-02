// Nao's lift has its own stops, clock and save. Scene IDs in the father's
// campaign also index the archive and must never be reused here.
const NaoLift = (() => {
  const stride = typeof module === "undefined" ? Stride : require("./stride.js");
  const goal=13, key="pleaseopen.nao.1", intro=43, ending=18;
  const clamp=n=>Math.max(0,Math.min(n,1));
  function journal(storage,slot=key,limit=goal) {
    let record=null;
    try {
      const n=JSON.parse(storage?.getItem(slot));
      if(Number.isInteger(n)&&n>=0&&n<=limit)record=n;
    } catch {}
    return {
      get best(){return record},
      finish(v) {
        if(v.phase!=="done")return;
        record=Math.max(record??0,v.saved);
        try{storage?.setItem(slot,JSON.stringify(record))}catch{}
      }
    };
  }
  // Holds and changes of pace happen at measured floor positions. Animation,
  // footsteps and the crossing check all follow this same clock.
  function approach(points){
    const legs=[];
    let contacts=0;
    for(let i=1;i<points.length;i++){
      const [from,left]=points[i-1],[to,end]=points[i];
      const speed=(left-end)/(to-from)/2;
      const steps=(left-end)/(1+.38*Math.max(0,speed-1));
      legs.push({from,to,left,end,speed,steps,contacts});
      contacts+=steps;
    }
    function sample(t){
      const l=legs.find(s=>t<s.to)||legs.at(-1);
      const f=clamp((t-l.from)/(l.to-l.from));
      const left=l.left+(l.end-l.left)*f;
      return {left,u:1-left/16,speed:t<l.from?0:l.speed,contacts:l.contacts+l.steps*f};
    }
    return {start:legs[0].from,end:legs.at(-1).to,sample};
  }
  // One possible ambush per trip, tied to the runner who actually shoved
  // a neighbour. True means the left switch, false the right one.
  function pattern(random){
    const side=()=>random()<.5;
    const burst=()=>({keys:Array(random()<.5?4:5).fill(side())});
    const sequence=()=>{
      const first=side();
      return {keys:[first,!first,side(),side(),!first]};
    };
    const brace={hold:.72+random()*.32};
    const middle=side()?[brace,sequence()]:[sequence(),brace];
    return [burst(),...middle,sequence(),{keys:Array(side()?4:5).fill(false)}]
      .map((part,i)=>({...part,rest:i===0?0:.34+random()*.2}));
  }
  function survivors(call){
    return call.actors.slice(call.fatal?1:0,(call.fatal?1:0)+(call.rescued||0));
  }
  function startFight(v,emit){
    const rounds=v.call.ambush;
    const taps=rounds.reduce((n,r)=>n+(r.keys?.length||0),0);
    const budget=rounds.reduce((n,r)=>n+r.rest+(r.hold||0),0)+taps*.26+(v.soft?5.8:3.65);
    v.fight={rounds,budget,left:budget,index:0,hit:0,rest:0,down:false,held:0,
      kick:0,error:0,push:0,beat:0,release:v.soft?.98:.68};
    v.holding=false;v.fear=1;v.open=.39;v.shake=.85;
    phase(v,"turn");emit("turn");
  }
  function ejected(v,emit){
    v.ejected=true;v.shake=1;
    phase(v,"ejected");emit("ejected");
  }
  function miss(v,emit){
    const f=v.fight;
    f.left=Math.max(0,f.left-.48);
    f.held=0;f.down=false;f.hit=Math.max(0,f.hit-1);
    f.error=.48;v.shake=.87;v.flash=.24;
    emit("wrong");
    if(!f.left)ejected(v,emit);
  }
  function advanceRound(v,emit){
    const f=v.fight;
    f.held=0;f.hit=0;f.down=false;
    f.kick=.28;v.shake=.41;
    if(++f.index===f.rounds.length){
      phase(v,"repel");emit("repel");
    }else{
      f.rest=f.rounds[f.index].rest;emit("tap");
    }
  }
  function resist(v,left,down,emit){
    const f=v.fight,part=f.rounds[f.index];
    if(!down){
      if(!left||!f.down)return;
      if(f.held<part.hold)return miss(v,emit);
      return advanceRound(v,emit);
    }
    if(f.rest>0)return miss(v,emit);
    if(part.hold){
      if(!left||f.down)return miss(v,emit);
      f.down=true;emit("tap");return;
    }
    if(part.keys[f.hit]!==left)return miss(v,emit);
    f.side=left?-1:1;f.kick=.17;
    if(++f.hit===part.keys.length)advanceRound(v,emit);
    else emit("tap");
  }
  function fightTick(v,dt,cue,emit){
    const f=v.fight,t=v.time;
    if(v.phase==="turn"){
      cue(.65,"shove");
      if(t>=1.45)phase(v,"resist");
    }else if(v.phase==="resist"){
      const part=f.rounds[f.index];
      f.left=Math.max(0,f.left-dt);
      if(!f.left)return ejected(v,emit);
      f.rest=Math.max(0,f.rest-dt);
      f.error=Math.max(0,f.error-dt);
      f.kick=Math.max(0,f.kick-dt);
      if(f.down){
        f.held+=dt;
        if(f.held>=part.hold&&f.held-dt<part.hold)emit("release");
        if(f.held>part.hold+f.release)return miss(v,emit);
      }
      // Each mistake costs both time and ground. The periodic heave is
      // cosmetic and never takes a tap away.
      const progress=(f.index+(part.hold?clamp(f.held/part.hold):f.hit/part.keys.length))/f.rounds.length;
      f.push+=(progress-f.push)*Math.min(1,dt*10);
      f.beat-=dt;
      if(f.beat<=0){
        f.beat=1+f.left/f.budget*.75;v.shake=.42;emit("strain");
      }
    }else if(v.phase==="repel"){
      v.open=.39+.55*clamp(t/.46)-.58*clamp((t-.57)/.34);
      cue(.54,"slam");
      if(t>=.89&&t-dt<.89){v.shake=1;emit("jam")}
      if(t>=1.64&&!v.call.fatal){
        v.shake=1;v.flash=.16;
        v.call.fatal=true;v.call.rescued--;v.saved--;
        emit("crush");
      }
      if(t>=1.64)v.open=.36-.105*clamp((t-1.64)/.19)+.29*clamp((t-2.33)/.35)
        -.545*clamp((t-3.29)/.61);
      cue(2.38,"rattle");cue(2.87,"collapseBody");cue(3.29,"close");
      if(t>=4.18)travel(v,emit);
    }else if(v.phase==="ejected"){
      v.open=.39+.61*clamp(t/.4)-clamp((t-.75)/.79);
      cue(.72,"close");
      if(t>=2.35)phase(v,"lost");
    }
  }
  function travel(v,emit){
    const target=v.line[++v.index].floor;
    v.span=target===50?3.4:1.65+Math.min(1.85,Math.abs(target-v.floor)*.16);
    v.shake=.66;v.open=0;v.fight=null;phase(v,"travel");emit("travel",v.span,target);
  }
  function route(random=Math.random) {
    const choose=a=>a[Math.floor(random()*a.length)];
    const shuffle=a=>{
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    };
    const floors=(a,n,k)=>shuffle(Array.from({length:n},(_,i)=>a+i)).slice(0,k).sort((a,b)=>b-a);
    const calls=[40,...floors(11,29,7),10,50,...floors(2,8,3),1];
    const queue=[1,...shuffle([2,1,1,0,2,1,2]),1,0,1,0,1,0];
    const push=choose([2,3,4,5,6,7].filter(i=>queue[i]===1));
    const twin=choose([2,4,6,7].filter(i=>i!==push));
    const styles=shuffle(["ash","smoke","guard","ash","smoke","guard"]);
    const roles=shuffle([0,1,2,3,4,5,6,0,1,2,3,4]);
    const slots=queue.map((_,i)=>i);
    const pairs=shuffle(slots.filter(i=>queue[i]===2));
    const crush=pairs[0],limp=pairs[1];
    const critical=choose(slots.filter(i=>i>0 && queue[i]===1 && ![push,twin].includes(i)));
    const mourn=choose(slots.filter(i=>i>1 && queue[i]<2 && ![push,twin,critical,9,11,13].includes(i)));
    let hall=-1;
    const line=calls.map((floor,i)=>{
      hall=choose([0,1,2].filter(n=>n!==hall));
      const type=floor===50?"echo":floor===1?"lobby":i===11?"father":i===twin?"twin":
        i===mourn?"grief":i===0||i===push?"quiet":
        !queue[i]||i===8||i===12||random()<.55?styles.pop()||"smoke":"quiet";
      const actors=[];
      let arrival=0;
      function add(kind,role,seconds,at,lane,condition,points) {
        const start=points?points[0][0]:at-seconds;
        const path=points?approach(points):kind==="father"
          ? stride.course(at-.62,at,.62,5,6)
          : stride.course(start,at,seconds,16,kind==="person"?0:6,1,0,true);
        actors.push({kind,role,start,at,lane,path,condition});
      }
      if(i===crush){
        // Both reach the same spot together. The shove changes their order
        // before the door, so a rushed close can leave the second person.
        const contact=4.15+random()*.46;
        arrival=contact+3.86;
        add("person",roles.pop(),contact+1.68-2.28,contact+1.68,-1,"selfish",
          [[2.28,16],[contact,7],[contact+1.68,0]]);
        add("person",roles.pop(),arrival-1.1,arrival,1,"shoved",
          [[1.1,16],[contact,7],[contact+.93,7],[arrival,0]]);
        for(const a of actors)a.contact=contact;
      }else if(i===critical){
        const rest=5.1+random()*.9;
        arrival=rest+4.85;
        add("person",roles.pop(),arrival-1.1,arrival,-1,"critical",
          [[1.1,16],[rest,6],[rest+1.08,6],[arrival,0]]);
        actors[0].rest=rest;
      }else{
        for(let j=0;j<queue[i];j++){
          const role=i===push?7:roles.pop();
          const condition=i===limp&&j===1?"injured":i===push?"pusher":
            i && role>=4 && random()<.65?"panic":"normal";
          const duration=condition==="injured"?7.35+random()*.55:
            condition==="panic"?3.8+random()*.4:4.4+random()*1.15-i*.05;
          arrival=j?Math.max(duration+1.1,arrival+2.05+random()*.5):duration+1.1;
          const start=arrival-duration;
          add("person",role,duration,arrival,j?1:-1,condition,
            condition==="injured"?[[start,16],[start+3.2,9],[start+3.85,9],[arrival,0]]:null);
        }
      }
      if(type==="grief"){
        // Let the last resident clear the sill before the wail turns into a rush.
        const rush=Math.max(5.4,arrival+1.18)+random()*.48,at=rush+1.32;
        const start=rush-4.38;
        add(type,null,at-start,at,1,null,[[start,16],[rush-.82,9],[rush,9],[at,0]]);
        actors.at(-1).rush=rush;
      }else if(!["quiet","echo","lobby"].includes(type)){
        const duration=type==="father"?6.3:4.4+random()*.8;
        const at=arrival?Math.max(duration+.85,arrival+2.35+random()*.72):duration+1;
        add(type,null,duration,at,1);
      }
      return {floor,hall,type,actors,people:queue[i],pusher:i===push,
        taps:type==="echo"?[choose([2,3]),choose([3,4]),choose([2,3])]:null};
    });
    if(random()<.30)line[crush].ambush=pattern(random);
    return line;
  }
  function begin(random,soft=false) {
    const line=route(random);
    return {line,call:line[0],index:0,phase:"intro",time:0,age:0,open:0,floor:50,
      fear:.16,hug:0,holding:false,saved:0,pushed:null,soft,shake:0,flash:0,breath:0};
  }
  function phase(v,name){v.phase=name;v.time=0}
  function enter(v,emit){
    const c=v.call=v.line[v.index];
    v.floor=c.floor;v.elapsed=0;v.crossed=0;v.freed=false;v.grip=0;v.open=0;
    v.shake=.36;
    emit("bell");
    if(c.type==="echo"){
      v.stage=v.hit=v.rest=0;
      v.budget=v.limit=v.soft?8:6.6;
      phase(v,"memory");
    }else{
      if(c.type==="lobby")v.holding=false;
      phase(v,c.type==="lobby"?"ending":"visit");
    }
  }
  function skip(v,emit=()=>{}){
    if(v.phase==="intro"){emit("cut");enter(v,emit)}
    else if(v.phase==="ending")phase(v,"done");
  }
  function hold(v,on,emit=()=>{}) {
    if(v.phase==="resist")return resist(v,true,on,emit);
    if(on&&!["visit","closing","travel","memory","struggle"].includes(v.phase))return;
    v.holding=on;
  }
  function cancelHold(v){
    v.holding=false;
    if(v.fight){v.fight.down=false;v.fight.held=0}
  }
  function close(v,emit) {
    v.from=v.open;v.sealedAt=v.elapsed;
    v.call.rescued=v.crossed;
    if(v.call.pusher)v.pushed=v.crossed>0;
    v.holding=false;
    phase(v,"closing");emit("close");
  }
  function press(v,emit=()=>{}) {
    if(v.phase==="resist")return resist(v,false,true,emit);
    if(v.phase==="struggle"){
      if(v.rest>0){
        v.limit=Math.max(0,v.limit-.23);v.shake=.7;v.flash=.22;emit("wrong");
        if(!v.limit)fail(v,emit);
        return;
      }
      emit("tap");
      if(++v.hit===v.call.taps[v.stage]) {
        v.hit=0;v.shake=.35;
        if(++v.stage===v.call.taps.length){close(v,emit);return}
        v.rest=.46;
      }
    }else if(v.phase==="visit" && v.open===1 && (v.call.type!=="father"||v.freed)){
      close(v,emit);
    }
  }
  function fail(v,emit){
    v.holding=false;phase(v,"breach");emit("lost",v.call.type);
  }
  // The red end of the gauge gives a short, recoverable warning. Travel is
  // a safe opportunity to hug the rabbit, even after a forced struggle.
  function calm(v,dt,danger,emit){
    const rate=v.holding?-.53:v.phase!=="visit"?0:danger?.082:.028;
    const previous=v.fear;
    v.fear=clamp(previous+dt*rate);
    const fullTime=rate>0?Math.max(0,dt-(1-previous)/rate):0;
    v.panic=v.fear===1&&v.phase==="visit"?(v.panic||0)+fullTime:0;
    v.breath-=dt;
    if(v.fear>.44&&v.breath<=0){
      v.breath=2.7-v.fear*1.52;
      emit(v.fear>.85?"cry":"breath");
    }
    if(v.panic<(v.soft?3.5:2.6))return true;
    v.panicked=true;
    return false;
  }
  function tick(v,dt,emit=()=>{}) {
    if(["done","lost"].includes(v.phase))return;
    const prior=v.time;
    v.time+=dt;v.age+=dt;
    const t=v.time;
    const cue=(at,name)=>{if(prior<at&&t>=at)emit(name)};
    v.shake=Math.max(0,v.shake-dt*1.9);
    v.flash=Math.max(0,v.flash-dt);
    v.hug=clamp(v.hug+(v.holding?3.4:-4.5)*dt);
    if(v.fight)return fightTick(v,dt,cue,emit);
    if(v.phase==="intro"){
      v.floor=50-Math.round(10*clamp((t-19)/7.8));
      cue(1,"fire");cue(6,"knocks");cue(12,"fire");cue(19,"crowd");cue(25,"overload");
      cue(27,"bell");cue(28,"crowd");cue(30,"fall");cue(33,"cry");cue(36,"steps");cue(41,"bell");
      if(t>=intro)enter(v,emit);
      return;
    }
    if(v.phase==="ending"){
      v.open=clamp(t/1.2);cue(.4,"exit");cue(6,"dawn");cue(13,"wind");
      if(t>=ending)phase(v,"done");
      return;
    }
    if(v.phase==="breach"){if(t>1.72)phase(v,"lost");return}
    const c=v.call;
    const threat=c.actors.at(-1);
    const danger=v.phase==="visit" && threat?.kind!=="person" && t>=threat.start;
    if(["visit","travel","closing"].includes(v.phase)&&!calm(v,dt,danger,emit))return fail(v,emit);
    switch(v.phase){
      case "visit":
        v.elapsed=t;
        v.open=clamp(t/.92);
        cue(.02,"open");
        for(const a of c.actors){
          if(t<a.start||prior>=a.at)continue;
          const pose=a.path.sample(t);
          if(Math.floor(pose.contacts)>Math.floor(a.path.sample(prior).contacts))emit("foot",a,pose);
          if(a.kind==="person"){
            if(a.condition==="critical"){
              cue(a.start+.38,"cough");
              cue(a.rest,"collapse");
            }
            if(a.condition==="injured")cue(a.start+3.2,"cough");
            if(a.condition==="selfish" && prior<a.contact && t>=a.contact){
              v.shake=.54;emit("shove");
            }
            if(t>=a.at){
              if(a.condition==="selfish")v.shake=.43;
              v.saved++;v.crossed++;emit("board",a);
            }
          }else{
            if(a.kind==="grief"){
              cue(a.start,"weep");
              if(prior<a.rush && t>=a.rush){
                v.shake=.8;v.flash=.17;emit("wail");
              }
            }else if(prior<a.start)emit(a.kind==="twin"?"laugh":a.kind==="father"?"call":"rush");
            if(a.kind==="father"&&!v.freed){
              v.grip=clamp(v.grip+(v.holding?1:-.32)*dt);
              if(v.grip>=1){v.freed=true;v.shake=.7;emit("snap")}
            }
            if(a.kind==="father" && prior<a.path.start && t>=a.path.start)emit("rush");
            if(t>=a.at){fail(v,emit);return}
          }
        }
        break;
      case "closing":
        v.elapsed+=dt;
        v.open=v.from*(1-clamp(t/.83));
        if(c.ambush && v.crossed>0 && t>=.51)startFight(v,emit);
        else if(t>=.83)travel(v,emit);
        break;
      case "travel":{
        const u=clamp(t/v.span);
        const next=v.line[v.index].floor;
        v.floor=Math.round(c.floor+(next-c.floor)*u*u*(3-2*u));
        if(t>=v.span)enter(v,emit);
        break;
      }
      case "memory":
        v.open=clamp(t/1.2);cue(.1,"open");cue(1,"knocks");cue(4.9,"fire");cue(7,"black");
        if(t>=7.9){v.shake=.9;phase(v,"struggle");emit("rush")}
        break;
      case "struggle":{
        v.limit-=dt;
        v.rest=Math.max(0,v.rest-dt);
        const progress=(v.stage+v.hit/c.taps[v.stage])/3;
        v.open+=Math.min(1,dt*9)*(1-.72*progress-v.open);
        if(v.limit<=0)fail(v,emit);
        break;
      }
    }
  }
  return {goal,intro,ending,journal,route,begin,skip,press,hold,cancelHold,tick,calm,survivors};
})();
if(typeof module!=="undefined")module.exports=NaoLift;

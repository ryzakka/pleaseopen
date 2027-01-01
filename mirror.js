// Nao IV. All cue deadlines, the release band and the reflection share one clock.
const NaoMirror=(()=>{
  const goal=10,rescues=2;
  function route(random){
    const kinds=["still","tap","hold"];
    let last;
    return Array.from({length:goal},(_,i)=>{
      const level=i/(goal-1);
      const floor=i===goal-1?40:1+i*4+Math.floor(random()*4);
      const length=i<3?1:i<7?2:3;
      const steps=Array.from({length},(_,n)=>{
        const pool=kinds.filter(k=>k!==last);
        const kind=i<3?kinds[i]:i===9&&n===2&&last!=="tap"?"tap":pool[Math.floor(random()*pool.length)];
        last=kind;
        const count=2+Math.floor(level*2+random()*1.6);
        const hold=.57+random()*.55,band=.64-.30*level;
        const limit=kind==="still"?1.7-.58*level+random()*.28:
          kind==="tap"?1.25-.68*level+count*.215:hold+band+1.28-.63*level;
        return {kind,limit,count,hold,band,side:random()<.5?-1:1,
          face:Math.floor(random()*3),gap:.59-level*.3+random()*.13};
      });
      return {floor,steps,type:["grief","guard","crawl","father"][Math.floor(random()*4)]};
    });
  }
  function begin(random=Math.random){
    return {phase:"intro",time:0,age:0,index:-1,floor:-1,line:route(random),saved:0,chances:rescues};
  }
  function enter(v,phase){v.phase=phase;v.time=0}
  function travel(v,emit){
    if(++v.index===goal){enter(v,"ending");emit("bell");return}
    v.call=v.line[v.index];v.from=v.floor;v.pos=0;v.failed=false;
    v.duration=2.5-.1*v.index;
    enter(v,"travel");emit("travel",v.duration);
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");travel(v,emit)}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function reveal(v,emit){
    v.step=v.call.steps[v.pos];v.hit=0;v.held=null;
    enter(v,"sign");
    emit({tap:"rush",still:"echoTap",hold:"glass"}[v.step.kind]);
  }
  function pass(v,emit){
    v.held=null;
    if(v.pos+1<v.call.steps.length){enter(v,"between");emit("keys")}
    else{
      if(!v.failed)v.saved++;
      enter(v,"clear");emit("release");
    }
  }
  function lose(v,emit){enter(v,"breach");emit("cut");emit("lost","ash")}
  function fail(v,emit){
    v.lunge=v.step.kind==="tap"?Math.min(1,v.time/v.step.limit):.82;
    v.held=null;
    if(!v.chances)return lose(v,emit);
    v.chances--;v.failed=true;v.hit=0;
    v.count=5+Math.floor(v.index/4);
    v.budget=2.36-v.index*.055;
    enter(v,"jam");emit("jam");emit("snap");
  }
  function press(v,emit){
    if(v.phase==="jam"){
      if(v.time<.2)return;
      emit("tap");
      if(++v.hit===v.count)pass(v,emit);
    }else if(v.phase==="sign"){
      const s=v.step;
      if(s.kind==="still")return fail(v,emit);
      if(s.kind==="hold"){
        if(v.held===null){v.held=v.time;emit("strain")}
      }else{
        emit("tap");
        if(++v.hit===s.count)pass(v,emit);
      }
    }
  }
  function release(v,emit,cancel=false){
    if(v.phase!=="sign"||v.held===null)return;
    const elapsed=v.time-v.held;
    if(cancel){v.held=null;return}
    if(elapsed>=v.step.hold&&elapsed<=v.step.hold+v.step.band)pass(v,emit);
    else fail(v,emit);
  }
  function tick(v,dt,emit){
    const before=v.time,t=v.time+=dt;
    v.age+=dt;
    const at=n=>before<n&&t>=n;
    switch(v.phase){
      case "intro":
        if(at(.18))emit("echoTap");
        if(at(2.9))emit("turn");
        if(at(5.7))emit("radio");
        if(t>=9)travel(v,emit);
        break;
      case "travel":
        v.floor=Math.round(v.from+(v.call.floor-v.from)*Math.min(1,t/v.duration));
        if(at(v.duration-.48))emit("bell");
        if(t>=v.duration)reveal(v,emit);
        break;
      case "sign":{
        const s=v.step;
        if(v.held!==null){
          if(at(v.held+s.hold))emit("release");
          if(t-v.held>s.hold+s.band)return fail(v,emit);
        }
        if(s.kind==="tap"&&at(s.limit*.58))emit("turn");
        if(t>=s.limit){
          if(s.kind==="still")pass(v,emit);else fail(v,emit);
        }
        break;
      }
      case "jam":
        if(at(.2))emit("rush");
        if(t>=v.budget)lose(v,emit);
        break;
      case "between":
        if(t>=v.step.gap){v.pos++;reveal(v,emit)}
        break;
      case "clear":
        if(t>=1.05)travel(v,emit);
        break;
      case "breach":
        if(t>=1.75)enter(v,"lost");
        break;
      case "ending":
        if(at(.25))emit("open");
        if(at(3.6))emit("child");
        if(at(7.4))emit("breath");
        if(at(11.4))emit("slam");
        if(at(12.1))emit("echoTap");
        if(t>=16)enter(v,"done");
        break;
    }
  }
  return {goal,rescues,route,begin,skip,press,release,tick};
})();
if(typeof module!=="undefined")module.exports=NaoMirror;

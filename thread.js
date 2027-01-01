// Nao V. One continuous rescue. A floor is a memory caught in the yarn.
// Lost ground is never reset on a change of cue or a missed input.
const NaoThread=(()=>{
  const goal=10,rescues=2;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function route(random){
    const patterns=[
      ["pull rest"],["pull burst","burst pull"],["pull beat rest"],
      ["burst rest pull","pull rest burst","beat pull burst"],
      ["pull burst beat","burst pull rest","rest pull beat"],
      ["beat burst rest pull","pull rest burst pull","burst pull beat rest"],
      ["rest pull burst beat","burst beat pull burst","pull burst rest pull"],
      ["beat rest pull burst","pull burst pull beat","burst pull rest beat"],
      ["pull burst beat rest pull","beat pull rest burst pull","rest pull burst pull beat"],
      ["burst pull rest beat pull","pull rest burst beat pull","beat pull burst rest pull"]
    ];
    const foes=["grief","crawl","runner","father","guard"];
    let last="",foe=-1;
    return patterns.map((options,i)=>{
      const phase=i/(goal-1);
      const pool=options.filter(s=>s!==last);
      last=pool[Math.floor(random()*pool.length)];
      foe=foe<0?Math.floor(random()*5):(foe+1+Math.floor(random()*4))%5;
      const steps=last.split(" ").map(kind=>{
        const count=3+Math.floor(phase*2+random()*1.7);
        const hold=.52+random()*.63,band=.56-.27*phase;
        const beat=.84+random()*.32-.26*phase;
        const window=(480-200*phase)/1000;
        const limit=kind==="pull"?hold+band+1.12-.58*phase:
          kind==="beat"?beat+window:kind==="rest"?.66+random()*.46:
          1.08-.56*phase+count*.19;
        return {kind,count,hold,band,beat,window,limit,pause:.39-.2*phase+random()*.09};
      });
      return {floor:i+41,type:foes[foe],lane:random()<.5?-1:1,steps,
        pulls:steps.filter(s=>s.kind==="pull").length,fire:i===9||i>0&&random()<.18+phase*.56,
        blackout:i>1&&i<9&&random()<.35};
    });
  }
  function begin(random=Math.random){
    return {line:route(random),index:-1,floor:40,phase:"intro",age:0,time:0,saved:0,
      chances:rescues,open:0,progress:0,threat:0,held:null};
  }
  function enter(v,p){v.phase=p;v.time=0}
  function next(v,emit){
    if(++v.index===goal){enter(v,"ending");emit("board", {lane:0,condition:"panic"});return}
    v.call=v.line[v.index];v.pos=v.pulls=0;v.failed=false;
    v.threat=0;v.duration=v.index===0?1.6:1.34;
    enter(v,"shift");
    emit(v.index?"travel":"open",v.duration);
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");next(v,emit)}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function cue(v,emit){
    v.step=v.call.steps[v.pos];v.hit=0;v.held=null;
    v.startThreat=v.threat;
    enter(v,"sign");
    emit({pull:"keys",burst:"rush",rest:"glass",beat:"breath"}[v.step.kind]);
  }
  function pass(v,emit){
    const s=v.step;
    v.held=null;
    if(s.kind==="pull")v.progress=(v.index+(++v.pulls)/v.call.pulls)/goal;
    emit(s.kind==="burst"?"shove":"release");
    if(v.pos+1<v.call.steps.length)enter(v,"between");
    else{
      if(!v.failed)v.saved++;
      enter(v,"clear");
    }
  }
  function lose(v,emit){
    enter(v,"breach");emit("cut");emit("lost","ash");
  }
  function fail(v,emit){
    v.held=null;
    if(!v.chances)return lose(v,emit);
    v.chances--;v.failed=true;v.hit=0;v.startThreat=v.threat;
    v.caught=v.step.kind==="burst"?clamp(v.time/.3):0;
    v.count=6+Math.floor(v.index/4);
    v.budget=2.32-v.index*.04;
    enter(v,"snag");emit("snap");emit("rush");
  }
  function press(v,emit){
    if(v.phase==="snag"){
      if(v.time<.18)return;
      emit("tap");
      if(++v.hit===v.count){v.startThreat=v.threat;enter(v,"retry");emit("shove")}
      return;
    }
    if(v.phase!=="sign")return;
    const s=v.step;
    if(s.kind==="rest")return fail(v,emit);
    if(s.kind==="beat")return v.time>=s.beat?pass(v,emit):fail(v,emit);
    if(s.kind==="pull"){
      if(v.held===null){v.held=v.time;emit("strain")}
    }else{
      emit("tap");
      if(++v.hit===s.count)pass(v,emit);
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
    const prev=v.time,t=v.time+=dt,c=v.call;
    v.age+=dt;
    const at=x=>prev<x&&t>=x;
    switch(v.phase){
      case "intro":
        if(at(.2))emit("child");
        if(at(3.7))emit("paper");
        if(at(7.4))emit("collapse");
        if(t>=10)next(v,emit);
        break;
      case "shift":
        v.open=v.index===0?clamp(t/.92):1;
        if(at(.53)){v.floor=c.floor;emit(c.blackout?"rattle":"bell")}
        if(c.fire&&at(.8))emit("fire");
        if(t>=v.duration)cue(v,emit);
        break;
      case "sign":{
        const s=v.step,u=clamp(t/s.limit);
        const target=(v.pos+.96)/c.steps.length;
        v.threat=s.kind==="burst"?v.startThreat+(1-v.startThreat)*clamp(t/.3):
          v.startThreat+Math.max(0,target-v.startThreat)*u;
        if(s.kind==="beat"&&at(s.beat))emit("echoTap");
        if(s.kind==="burst"&&at(.34))emit("cry");
        if(v.held!==null){
          const pull=clamp((t-v.held)/s.hold);
          const contacts=Math.floor(v.progress*14);
          v.progress=Math.max(v.progress,(v.index+(v.pulls+pull)/c.pulls)/goal);
          if(Math.floor(v.progress*14)>contacts)emit("foot",{lane:0},{left:1-v.progress,speed:1,contacts});
          if(at(v.held+s.hold))emit("release");
          if(t-v.held>s.hold+s.band)return fail(v,emit);
        }
        if(t>=s.limit){
          if(s.kind==="rest")pass(v,emit);else fail(v,emit);
        }
        break;
      }
      case "between":
        if(v.step.kind==="burst")v.threat=1-clamp(t/v.step.pause)*(1-(v.pos+1)/c.steps.length);
        if(t>=v.step.pause){v.pos++;cue(v,emit)}
        break;
      case "snag":
        v.threat=v.startThreat+(1-v.startThreat)*clamp(t/.29);
        if(at(.18))emit("jam");
        if(t>=v.budget)lose(v,emit);
        break;
      case "retry":
        v.threat=v.startThreat-clamp(t/.66)*(v.startThreat-v.pos/c.steps.length);
        if(t>=.71)cue(v,emit);
        break;
      case "clear":
        if(at(.1))emit(v.index===9?"fall":"keys");
        if(t>=.64)next(v,emit);
        break;
      case "breach":
        if(t>=1.75)enter(v,"lost");
        break;
      case "ending":
        if(at(1.15))emit("slam");
        if(at(4.85))emit("weep");
        if(at(8.2))emit("knocks");
        if(at(11.2))emit("turn");
        if(at(14.6))emit("black");
        if(t>=17)enter(v,"done");
        break;
    }
  }
  return {goal,rescues,begin,route,tick,press,release,skip};
})();
if(typeof module!=="undefined")module.exports=NaoThread;

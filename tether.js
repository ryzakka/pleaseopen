// Kuroda 40F. The car stays still. Only a firm grip on the thread moves Dad.
const NaoTether=(()=>{
  const goal=30,rescues=3;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function route(random=Math.random){
    const pick=a=>a[Math.floor(random()*a.length)];
    const plan=Array(goal).fill("walk");
    const place=(a,b,event)=>plan[a+Math.floor(random()*(b-a+1))]=event;
    plan[0]="rise";
    place(3,5,"fall");
    place(6,7,"rush");
    const pool=["fork","false","bite","ride","surrender","reel"];
    for(const i of [8,11,15,19,23]){
      const n=Math.floor(random()*pool.length);
      place(i,i+1,pool.splice(n,1)[0]);
    }
    plan[10]="ankle";
    plan[13]="drag";
    plan[14]="crawl";
    plan[17]="rise";
    place(20,21,"rush");
    plan[22]="rush";
    place(25,26,"rush");
    plan[27]="reach";plan[28]="drag";plan[29]="last";
    let last="",rush=0;
    return plan.map((event,i)=>{
      const d=i/29;
      const choices=i<6?["hbh","hth","hsh","bhh"]:i<17?
        ["htbh","hsth","bthb","tbhh"]:["thbsh","btsth","hbtbh","tshbh"];
      let pattern=pick(choices.filter(x=>x!==last));
      last=pattern;
      const special={
        rise:"tbhh",fall:"tthb",ankle:"ttsbth",drag:"tbtbhh",crawl:"bbhbb",
        bite:"tstbh",ride:"hthbh",surrender:"sbhhh",reel:"thtbh",reach:"hbsh",last:"tbhtsbh"
      };
      pattern=special[event]||pattern;
      if(event==="fork"||event==="false")pattern="f"+pattern;
      if(event==="rush")pattern=pattern.slice(0,1)+"d"+pattern.slice(1);
      const steps=[...pattern].map(code=>{
        const kind={h:"hold",t:"tap",s:"stop",b:"beat",f:"check",d:"door"}[code];
        const hold=.87+random()*.64-.35*d;
        const band=(kind==="beat"?.46:.55)-.22*d;
        const beat=.97+random()*.34-.42*d;
        const count=3+Math.floor(d*2+random()*1.85);
        const limit=kind==="hold"?hold+band+1.02-d*.48:
          kind==="tap"?.92+count*.235-d*.38:kind==="beat"?beat+band:
          kind==="door"?1.78-.79*d:kind==="check"?4.6-d:.76+random()*.51;
        return {kind,hold,band,beat,count,limit,gap:.51-.28*d+random()*.16};
      });
      const moves=steps.filter(s=>["hold","beat","tap"].includes(s.kind)).length;
      return {event,steps,moves,lane:random()<.5?-1:1,real:random()<.5,
        face:Math.floor(random()*3),black:i>1&&random()<.28,
        impact:event==="rush"?(++rush===2||random()<.42):false,
        wait:1.45+random()*1.35,lead:event==="walk"?1.02:1.95};
    });
  }
  function begin(random=Math.random){
    return {phase:"intro",age:0,time:0,index:-1,floor:40,open:0,held:null,line:route(random),
      grip:-1,side:-1,lift:0,distance:goal,target:goal,saved:0,chances:rescues,pull:0,impact:0,strain:0,hit:0};
  }
  function enter(v,p){v.phase=p;v.time=0}
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");enter(v,"ready")}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function next(v,emit){
    if(++v.index===goal){enter(v,"ending");emit("board",{lane:0,condition:"panic"});return}
    const c=v.call=v.line[v.index];
    v.pos=v.moves=0;v.step=null;v.failed=false;v.checked=false;
    v.start=v.target=v.distance;
    v.setback=c.event==="drag"?(v.index===28?3:2):c.event==="reel"?1:0;
    v.origin=v.target=v.distance+v.setback;
    enter(v,"scene");
    if(v.setback)emit("rush");
    else if(c.event==="bite")emit("snap");
    else if(c.event==="ride")emit("cry");
    else if(c.event==="surrender")emit("weep");
    else if(["fall","ankle"].includes(c.event))emit("collapse");
    else if(c.black||["false","fork"].includes(c.event))emit("rattle");
    else if(c.event!=="walk")emit("breath");
  }
  function cue(v,emit){
    v.step=v.call.steps[v.pos];v.anchor=v.distance;v.hit=0;v.held=null;
    enter(v,"sign");
    const kind=v.step.kind;
    if(kind==="door")emit("rush");
    if(kind==="stop")emit("glass");
    if(kind==="hold")emit("keys");
    if(kind==="check")emit("turn");
  }
  function pass(v,emit){
    v.held=null;
    if(["hold","beat","tap"].includes(v.step.kind)){
      v.moves++;v.side*=-1;
      v.target=v.origin+(goal-1-v.index-v.origin)*v.moves/v.call.moves;
      v.pull=1;emit("release");
    }
    if(v.step.kind==="check")v.checked=true;
    enter(v,"between");
  }
  function lose(v,emit){
    v.held=null;enter(v,"breach");emit("cut");emit("snap");emit("lost","ash");
  }
  function fail(v,emit){
    v.held=null;v.impact=1;
    if(!v.chances||v.step.kind==="door"||v.step.kind==="check")return lose(v,emit);
    v.chances--;v.failed=true;v.hit=0;
    v.count=5+Math.floor(v.index/10);v.budget=.85+v.count*.21;
    v.back=v.distance;enter(v,"save");emit("jam");emit("rush");
  }
  function press(v,emit,thread=false){
    const p=v.phase,s=v.step;
    if(p==="ready"||p==="unseal"){
      if(thread)return;
      enter(v,"opening");emit("open");return;
    }
    if(p==="guard"){
      if(!thread)return lose(v,emit);
      return;
    }
    if(p==="save"){
      if(v.time<.2)return;
      if(!thread)return lose(v,emit);
      v.pull=1;emit("tap");
      if(++v.hit===v.count){enter(v,"recover");emit("repel")}
      return;
    }
    if(p!=="sign")return;
    if(s.kind==="check"){
      if(thread!==v.call.real)return lose(v,emit);
      if(thread){emit("repel");pass(v,emit);return}
    }else if(thread){
      if(s.kind==="hold"){
        if(v.held===null){v.held=v.time;emit("strain")}
        return;
      }
      if(s.kind==="tap"){
        v.pull=1;emit("tap");
        if(++v.hit===s.count)pass(v,emit);
        return;
      }
      if(s.kind==="beat"&&v.time>=s.beat)return pass(v,emit);
      return fail(v,emit);
    }
    // Either button remains a physical action. Closing for shelter on a
    // quiet stretch costs time and restarts the interrupted cue.
    if(s.kind==="stop")return fail(v,emit);
    v.aperture=v.open;
    v.held=null;v.shelter=s.kind!=="door"&&s.kind!=="check";
    v.charge=s.kind==="door"?v.time/s.limit:0;
    enter(v,"closing");emit("close");
  }
  function release(v,emit,cancel=false){
    if(v.phase!=="sign"||v.held===null)return;
    const elapsed=v.time-v.held;
    if(cancel){v.held=null;return}
    if(elapsed>=v.step.hold&&elapsed<=v.step.hold+v.step.band)pass(v,emit);
    else fail(v,emit);
  }
  function tick(v,dt,emit){
    const prev=v.time,t=v.time+=dt,c=v.call,s=v.step;
    const at=x=>prev<x&&t>=x;
    v.age+=dt;
    v.grip+=Math.sign(v.side-v.grip)*Math.min(dt*4.8,Math.abs(v.side-v.grip));
    v.lift=clamp(v.lift+dt*(v.phase==="sign"&&s.kind==="check"?5:-4));
    v.pull=clamp(v.pull-dt*3.7);v.impact=clamp(v.impact-dt*2.8);
    v.strain=v.held==null?clamp(v.strain-dt*3):clamp((t-v.held)/s.hold);
    switch(v.phase){
      case "intro":
        if(at(.38))emit("bell");
        if(at(3.6))emit("knocks");
        if(at(7.4))emit("breath");
        if(t>=11)enter(v,"ready");
        break;
      case "opening":
        v.open=clamp(t/.92);
        if(v.open===1){
          if(!c)next(v,emit);
          else if(v.shelter)cue(v,emit);
          else pass(v,emit);
        }
        break;
      case "scene":
        if(v.setback){
          v.distance=v.start+v.setback*clamp(t/1.16)**.7;
          if(at(.73)){v.impact=1;emit("collapse")}
        }
        if(t>=c.lead)cue(v,emit);
        break;
      case "sign":{
        // A partial pull advances part of the current stride. Regripping
        // never grants a fresh stride or rewinds the previous tug.
        if(s.kind==="tap"||s.kind==="hold"){
          const end=v.origin+(goal-1-v.index-v.origin)*(v.moves+1)/c.moves;
          const effort=s.kind==="tap"?v.hit/s.count:v.strain;
          const aim=v.anchor+(end-v.anchor)*effort*.82;
          v.distance+=Math.min(0,aim-v.distance)*clamp(dt*14);
        }
        if(s.kind==="beat"&&at(s.beat))emit("echoTap");
        if(s.kind==="door"&&at(s.limit*.43))emit("foot",c,{left:.4,speed:2});
        if(s.kind==="check"&&Math.floor(prev/.88)!==Math.floor(t/.88))emit("echoTap");
        if(v.held!==null){
          if(at(v.held+s.hold))emit("release");
          if(t-v.held>s.hold+s.band)return fail(v,emit);
        }
        if(t>=s.limit){if(s.kind==="stop")pass(v,emit);else fail(v,emit)}
        break;
      }
      case "closing":
        v.open=v.aperture*(1-clamp(t/.65));
        if(!v.open){
          if(v.shelter)enter(v,"unseal");
          else{v.impact=1;enter(v,"guard");emit(c.impact?"crush":"jam")}
        }
        break;
      case "guard":
        if(c.impact&&at(.61)){v.impact=1;emit("pane",c.lane>0,true)}
        if(t>=c.wait){enter(v,"unseal");emit("release")}
        break;
      case "unseal":
        if(t>3.6)lose(v,emit);
        break;
      case "save":
        v.distance=v.back+.92*clamp(t/.46);
        if(t>=v.budget)lose(v,emit);
        break;
      case "recover":
        v.distance=v.back+(v.distance-v.back)*Math.max(0,1-dt*8);
        if(t>.71){v.distance=v.back;cue(v,emit)}
        break;
      case "between":
        v.distance+=(v.target-v.distance)*Math.min(1,dt/Math.max(dt,s.gap-prev));
        if(t>=s.gap){
          v.distance=v.target;
          if(++v.pos<c.steps.length)cue(v,emit);
          else{
            if(!v.failed)v.saved++;
            enter(v,"clear");if(v.distance>2)emit("foot",c,{left:v.distance*.14,speed:1});
          }
        }
        break;
      case "clear":
        if(!v.distance&&at(.62))emit("breath");
        if(t>=(v.distance?.62:1.45))next(v,emit);
        break;
      case "breach":if(t>1.76)enter(v,"lost");break;
      case "ending":
        if(at(1.35))emit("slam");
        if(at(4.8))emit("weep");
        if(at(9.6))emit("knocks");
        if(at(13.7))emit("turn");
        if(t>=18.4)enter(v,"done");
        break;
    }
    if(v.index===29&&v.phase==="sign")v.open=Math.max(.35,v.open-dt*.65/v.step.limit);
    else if(v.phase==="between"||v.phase==="clear")v.open=clamp(v.open+dt*2.3);
  }
  return {goal,rescues,route,begin,skip,tick,press,release};
})();
if(typeof module!=="undefined")module.exports=NaoTether;

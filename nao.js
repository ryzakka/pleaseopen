// Nao's lift has its own stops, clock and save. Scene IDs in the father's
// campaign also index the archive and must never be reused here.
const NaoLift = (() => {
  const stride = typeof module === "undefined" ? Stride : require("./stride.js");
  const goal=13, key="pleaseopen.nao.1", intro=43, ending=18;
  const clamp=n=>Math.max(0,Math.min(n,1));
  function journal(storage) {
    let record=null;
    try {
      const n=JSON.parse(storage?.getItem(key));
      if(Number.isInteger(n)&&n>=0&&n<=goal)record=n;
    } catch {}
    return {
      get best(){return record},
      finish(v) {
        if(v.phase!=="done")return;
        record=Math.max(record??0,v.saved);
        try{storage?.setItem(key,JSON.stringify(record))}catch{}
      }
    };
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
    let hall=-1;
    return calls.map((floor,i)=>{
      hall=choose([0,1,2].filter(n=>n!==hall));
      const type=floor===50?"echo":floor===1?"lobby":i===11?"father":i===twin?"twin":
        i===0||i===push?"quiet":!queue[i]||i===8||i===12||random()<.55?styles.pop()||"smoke":"quiet";
      const actors=[];
      let arrival=0;
      function add(kind,role,seconds,at,lane) {
        const start=at-seconds;
        // The impostor waits on his knees, then covers the final metres
        // in one short rush. A kneeling pose never walks down the hall.
        const path=kind==="father"
          ? stride.course(at-.62,at,.62,5,6)
          : stride.course(start,at,seconds,16,kind==="person"?0:6,1,0,true);
        actors.push({kind,role,start,at,lane,path});
      }
      for(let j=0;j<queue[i];j++){
        const duration=4.4+random()*1.15-i*.05;
        arrival=j?arrival+2.05+random()*.5:duration+1.1;
        add("person",i===push?7:roles.pop(),duration,arrival,j?1:-1);
      }
      if(!["quiet","echo","lobby"].includes(type)){
        const duration=type==="father"?6.3:4.4+random()*.8;
        const at=arrival?Math.max(duration+.85,arrival+2.35+random()*.72):duration+1;
        add(type,null,duration,at,1);
      }
      return {floor,hall,type,actors,people:queue[i],pusher:i===push,
        taps:type==="echo"?[choose([2,3]),choose([3,4]),choose([2,3])]:null};
    });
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
  function hold(v,on) {
    if(on&&!["visit","closing","travel","memory","struggle"].includes(v.phase))return;
    v.holding=on;
  }
  function close(v,emit) {
    v.from=v.open;v.sealedAt=v.elapsed;
    v.call.rescued=v.crossed;
    if(v.call.pusher)v.pushed=v.crossed>0;
    v.holding=false;
    phase(v,"closing");emit("close");
  }
  function press(v,emit=()=>{}) {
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
  function tick(v,dt,emit=()=>{}) {
    if(["done","lost"].includes(v.phase))return;
    const prior=v.time;
    v.time+=dt;v.age+=dt;
    const t=v.time;
    const cue=(at,name)=>{if(prior<at&&t>=at)emit(name)};
    v.shake=Math.max(0,v.shake-dt*1.9);
    v.flash=Math.max(0,v.flash-dt);
    v.hug=clamp(v.hug+(v.holding?3.4:-4.5)*dt);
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
    v.fear=clamp(v.fear+dt*(v.holding?-.57:danger?.113:v.phase==="travel"?.008:.026));
    v.breath-=dt;
    if(v.fear>.44&&v.breath<=0){
      v.breath=2.7-v.fear*1.52;
      emit(v.fear>.85?"cry":"breath");
    }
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
            if(t>=a.at){v.saved++;v.crossed++;emit("board",a)}
          }else{
            if(prior<a.start)emit(a.kind==="twin"?"laugh":a.kind==="father"?"call":"rush");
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
        if(t>=.83){
          const target=v.line[++v.index].floor;
          v.span=target===50?3.4:1.65+Math.min(1.85,Math.abs(target-v.floor)*.16);
          v.shake=.66;phase(v,"travel");emit("travel",v.span,target);
        }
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
  return {goal,intro,ending,journal,route,begin,skip,press,hold,tick};
})();
if(typeof module!=="undefined")module.exports=NaoLift;

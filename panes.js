// Nao VI. Each side of the doors has its own approaching reflection.
// The same clock drives the pressure, the knocks, and the two switches.
const NaoPanes=(()=>{
  const goal=10,rescues=2;
  const unit=n=>Math.max(0,Math.min(1,n));
  // t = ordered taps, h = hold, b = beat, s = silence.
  function route(random=Math.random){
    const pick=a=>a[Math.floor(random()*a.length)];
    const floors=Array.from({length:goal},(_,i)=>i===9?1:49-5*i-Math.floor(random()*4));
    return floors.map((floor,i)=>{
      const d=i/(goal-1),steps=[];
      const patterns=[
        ["ths"],["tbh","htb"],["bths","tsbh"],["thbt","btsh","htsb"],
        ["btshb","tbhst","shbtb"],["hbtsb","tshbt","bthsb"],
        ["btbht","tbhst","hstbt"],["bhstbt","htbthb","tbhbst"],
        ["btbhts","tbhstb","stbhbt"],["htbsbt","bstbht","tbhsbt"]
      ];
      let left=random()<.5;
      for(const kind of pick(patterns[i])){
        const n=3+Math.floor(3*d+random()*1.85);
        const keys=[left];
        if(kind==="t"){
          for(let j=1;j<n;j++){
            if(j===1||keys[j-1]===keys[j-2]||random()<.56)left=!left;
            keys.push(left);
          }
        }
        const hold=.49+random()*.52;
        const beat=.87+random()*.27-d*.34;
        const band=kind==="b"?.43-.19*d:.48-.23*d;
        const limit=kind==="t"?.76-.26*d+n*(.27-.07*d):
          kind==="b"?beat+band:kind==="h"?hold+band+.95-.45*d:.67+random()*.58;
        steps.push({kind,keys,beat,band,hold,limit,pause:.38-.19*d+random()*.08});
        if(random()<.8)left=!left;
      }
      return {floor,steps,storm:pick(i<2?["dim"]:["dim","black","fire"]),
        crawl:i>=2&&random()<.42,side:random()<.5};
    });
  }
  function begin(random=Math.random){
    return {index:-1,line:route(random),phase:"intro",time:0,age:0,floor:50,
      pressure:[0,0],chances:rescues,held:null,saved:0,impact:0};
  }
  function enter(v,phase){v.phase=phase;v.time=0}
  function travel(v,emit){
    v.from=v.floor;
    if(++v.index===goal){enter(v,"ending");emit("cut");emit("bell");return}
    v.call=v.line[v.index];v.pos=0;v.failed=false;
    v.duration=v.index===3||v.index===7?3.3:1.75;
    enter(v,"travel");emit("travel",v.duration);
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");travel(v,emit)}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  const side=v=>v.step.keys[v.hit]?0:1;
  function cue(v,emit){
    v.step=v.call.steps[v.pos];v.hit=0;v.held=null;
    enter(v,"sign");
    emit(({t:"rush",s:"glass",b:"breath",h:"keys"})[v.step.kind]);
  }
  function strike(v,k){
    v.impact=1;v.struck=k;
  }
  function lose(v,emit){
    enter(v,"breach");emit("cut");emit("crush");emit("lost",v.struck?"father":"twin");
  }
  function fail(v,emit){
    v.held=null;
    const k=side(v);
    strike(v,k);
    if(!v.chances)return lose(v,emit);
    v.chances--;v.failed=true;v.hit=0;
    const keys=[k===0,...v.step.keys.slice().reverse(),k!==0];
    const n=5+Math.floor(v.index/3);
    while(keys.length<n)keys.push(!keys.at(-1));
    v.rescue={kind:"t",keys:keys.slice(0,n),limit:.82+n*(.27-v.index*.006)};
    enter(v,"snag");emit("snap");emit("rush");
  }
  function pass(v,emit){
    v.held=null;
    emit(v.step.kind==="t"?"shove":"release");
    if(v.pos+1<v.call.steps.length)enter(v,"between");
    else{
      if(!v.failed)v.saved++;
      enter(v,"clear");emit("slam");
    }
  }
  function press(v,emit,left=false){
    if(v.phase==="snag"){
      if(v.time<.24)return;
      if(left!==v.rescue.keys[v.hit])return lose(v,emit);
      emit("pane",left?0:1);
      if(++v.hit===v.rescue.keys.length){enter(v,"retry");emit("repel")}
      return;
    }
    if(v.phase!=="sign")return;
    const s=v.step,k=side(v);
    if(s.kind==="s"||left!==s.keys[v.hit])return fail(v,emit);
    if(s.kind==="h"){
      if(v.held===null){v.held=v.time;emit("strain")}
      return;
    }
    if(s.kind==="b"){
      if(v.time<s.beat)return fail(v,emit);
      return pass(v,emit);
    }
    v.pressure[k]=Math.max(.08,v.pressure[k]-.075);
    emit("pane",k);
    if(++v.hit===s.keys.length)pass(v,emit);
  }
  function release(v,emit,cancel=false){
    if(v.phase!=="sign"||v.held===null)return;
    const t=v.time-v.held;
    if(cancel){v.held=null;return}
    if(t>=v.step.hold&&t<=v.step.hold+v.step.band)pass(v,emit);
    else fail(v,emit);
  }
  function tick(v,dt,emit){
    const prev=v.time,t=v.time+=dt;
    const at=x=>prev<x&&t>=x;
    v.age+=dt;v.impact=Math.max(0,v.impact-dt*3.7);
    switch(v.phase){
      case "intro":
        if(at(.1))emit("knocks");
        if(at(3.5))emit("child");
        if(at(6.9))emit("turn");
        if(t>=10.5)travel(v,emit);
        break;
      case "travel":{
        const u=unit(t/v.duration);
        v.floor=Math.round(v.from+(v.call.floor-v.from)*u);
        if(at(v.duration-.52))emit(v.call.storm==="fire"?"fire":"bell");
        if(t>=v.duration)cue(v,emit);
        break;
      }
      case "sign":{
        const s=v.step,k=side(v),silent=s.kind==="s";
        const pace=.8+.35*v.index/9;
        for(let j=0;j<2;j++){
          const rate=j!==k?.055:silent?.18:s.kind==="t"?.58:.41;
          const last=v.pressure[j];
          v.pressure[j]=Math.min(.94,last+rate*dt*pace);
          if(last<.43&&v.pressure[j]>=.43&&s.kind!=="b")
            emit("foot",{lane:j?1:-1},{left:.56,speed:2});
        }
        if(s.kind==="b"&&at(s.beat))emit("pane",k,true);
        if(silent&&at(.28)){strike(v,k);emit("pane",k,true);emit("rattle")}
        if(v.held!==null){
          if(at(v.held+s.hold))emit("release");
          if(t-v.held>s.hold+s.band)return fail(v,emit);
        }
        if(t>=s.limit){if(silent)pass(v,emit);else fail(v,emit)}
        break;
      }
      case "between":
        v.pressure=v.pressure.map(x=>Math.max(.12,x-dt*1.14));
        if(t>=v.step.pause){v.pos++;cue(v,emit)}
        break;
      case "snag":
        v.pressure[v.struck]=Math.min(1,v.pressure[v.struck]+dt*4.5);
        if(at(.22)){emit("jam");emit("pane",v.struck,true)}
        if(t>=v.rescue.limit)lose(v,emit);
        break;
      case "retry":
        v.pressure=v.pressure.map(x=>Math.max(.16,x-dt*1.65));
        if(t>=.69)cue(v,emit);
        break;
      case "clear":
        v.pressure=v.pressure.map(x=>Math.max(0,x-dt*2.45));
        if(t>=.68)travel(v,emit);
        break;
      case "breach":
        if(at(.32))emit("rush");
        if(t>=1.85)enter(v,"lost");
        break;
      case "ending":
        if(at(2.6))emit("paper");
        if(at(7.8))emit("snap");
        if(at(11.4))emit("knocks");
        if(at(14.3))emit("child");
        if(t>=18)enter(v,"done");
        break;
    }
  }
  return {goal,rescues,begin,route,press,release,tick,skip};
})();
if(typeof module!=="undefined")module.exports=NaoPanes;

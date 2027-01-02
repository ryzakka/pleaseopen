// Eight minutes on the guard's clock. Only the final telephone call unlocks a safe exit.
const NaoWatch=(()=>{
  const goal=28,duration=480,rescues=3;
  function route(random=Math.random){
    const pick=a=>a[Math.floor(random()*a.length)];
    const mob=18+Math.floor(random()*8),visitors=["father","glass","handle","child","inside","camera"];
    const line=[];
    let bag=[],last,previous;
    for(let i=0;i<goal;i++){
      if(!bag.length)bag=visitors.slice();
      const type=i===mob?"mob":!i?"father":pick(bag.filter(k=>k!==last));
      if(type!=="mob")bag.splice(bag.indexOf(type),1);
      last=type;
      const d=i/(goal-1),steps=[];
      // A live silhouette on the monitor means a body is pushing the latch.
      // A face behind the glass alone is no reason to touch the door.
      const real=type==="mob"||type==="handle"||i>1&&random()<.28;
      const n=type==="mob"?3:real&&random()<.49?1+Math.floor(d*1.6):0;
      for(let j=0;j<n;j++){
        const kind=type==="mob"&&!j||i===1?"tap":pick(["hold","beat","tap","stop"].filter(k=>k!==previous));
        previous=kind;
        const count=kind==="tap"?4+Math.round(3*d):1;
        const mark=.83+random()*.62,band=.71-.31*d;
        const limit=kind==="tap"?1.04+count*(.3-.09*d):kind==="stop"?mark:
          mark+band+(kind==="hold"?1.42-.49*d:0);
        steps.push({kind,count,mark,band,limit});
      }
      line.push({type,real,steps,at:i?i*duration/goal+random()*4:2,look:.91+random()*.57,
        margin:1.48-.83*d,limit:6.8-2.6*d,face:Math.floor(random()*4),side:random()<.5});
    }
    return line;
  }
  function begin(random=Math.random){
    return {line:route(random),age:0,clock:0,time:0,phase:"intro",saved:0,index:0,
      chances:rescues,zoom:0,impact:0,gap:0,alarm:0,held:null,peeking:false,shadow:0};
  }
  function enter(v,p){
    v.phase=p;v.time=0;v.held=null;v.hit=0;v.peeking=false;
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");enter(v,"quiet")}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function start(v,emit){
    v.early=v.clock<v.line[v.index].at;v.knocked=v.clock;
    v.call=v.line[v.index];v.pos=0;v.failed=false;
    enter(v,"knock");v.impact=.45;
    emit(v.call.type==="mob"?"crowd":"pane",v.call.side,true);
  }
  function fail(v,emit){
    v.failed=true;v.impact=1;
    if(v.phase==="resist"||!v.chances){
      enter(v,"breach");emit("cut");emit("lost","echo");emit("snap");return;
    }
    v.chances--;v.alarm=0;
    v.count=5+Math.floor(v.index/10);v.limit=1.14+v.count*.24;
    enter(v,"resist");emit("shove");
  }
  function clear(v,emit){
    if(!v.failed)v.saved++;
    if(!v.early)v.index++;
    v.impact=.45;v.alarm=0;
    enter(v,"sealed");emit("slam");
  }
  function recoil(v,emit){
    enter(v,"recoil");emit("repel");v.pos++;v.impact=.5;
  }
  function defend(v,emit){
    if(v.pos>=v.call.steps.length)return clear(v,emit);
    v.step=v.call.steps[v.pos];enter(v,"defend");v.impact=.61;emit("jam");
  }
  function press(v,emit,left=false){
    if(v.phase==="arrived"){
      if(!left){enter(v,"ending");emit("open")}
      return;
    }
    if(v.phase==="judge"){
      if(left)return;
      if(!v.call.real)return fail(v,emit);
      v.impact=.85;emit("slam");return defend(v,emit);
    }
    if(v.phase==="quiet"||v.phase==="knock"){
      if(v.index===goal)return;
      if(left){
        if(v.phase==="knock")enter(v,"peek");
        v.peeking=true;emit("breath");
      }else{
        if(v.phase==="quiet"&&v.index<goal)start(v,emit);
        enter(v,"ajar");emit("open");
      }
      return;
    }
    if(v.phase==="resist"&&v.time>.23&&!left){
      emit("tap");v.impact=.36;
      if(++v.hit===v.count)clear(v,emit);
    }else if(v.phase==="defend"){
      const s=v.step;
      if(left||s.kind==="stop"||s.kind==="beat"&&v.time<s.mark)return fail(v,emit);
      if(s.kind==="hold"){
        if(v.held===null){v.held=v.time;emit("strain")}
      }else{
        emit("tap");v.impact=.25;
        if(++v.hit===s.count)recoil(v,emit);
      }
    }
  }
  function release(v,emit,cancel=false){
    v.peeking=false;
    if(v.phase==="peek"){
      if(cancel||v.time<.46){
        enter(v,"knock");v.time=v.clock-v.knocked;return;
      }
      enter(v,"shock");v.impact=.52;
      const sounds={glass:"snap",father:"cough",inside:"pane",child:"laugh",camera:"call",mob:"crowd",handle:"turn"};
      emit(sounds[v.call.type],true,true);
    }else if(v.phase==="defend"&&v.held!==null){
      const t=v.time-v.held,s=v.step;
      if(cancel){v.held=null;return}
      if(t<s.mark||t>s.mark+s.band)return fail(v,emit);
      recoil(v,emit);
    }
  }
  function tick(v,dt,emit){
    const before=v.time,t=v.time+=dt,p=v.phase,c=v.call;
    const at=x=>before<x&&t>=x;
    v.age+=dt;v.impact=Math.max(0,v.impact-3.1*dt);
    v.zoom=Math.max(0,Math.min(1,v.zoom+dt*(v.peeking?2.1:-3.3)));
    const gap=p==="ajar"||p==="breach"?1:p==="resist"?.84-.49*v.hit/v.count:
      p==="judge"&&c.real?.18*Math.min(1,t):p==="defend"?.25+.41*t/v.step.limit:p==="recoil"?.085:0;
    v.gap+=(gap-v.gap)*Math.min(1,dt*7);
    if(!["intro","ending","lost","done","breach"].includes(p))v.clock=Math.min(v.index===goal?duration:duration-1,v.clock+dt);
    switch(p){
      case "intro":
        if(at(.55))emit("echoTap");
        if(at(3.6))emit("slam");
        if(at(4.3))emit("ring");
        if(at(13.6))emit("release");
        if(at(14.2))emit("knocks");
        if(t>=17.4)enter(v,"quiet");
        break;
      case "quiet":
        if(v.index===goal){
          if(v.clock>=duration){enter(v,"arrived");emit("ring")}
          break;
        }
        v.alarm=Math.max(0,v.alarm+dt*(v.peeking?1:-.58));
        if(v.alarm>=2.5){start(v,emit);fail(v,emit);break}
        if(v.clock>=v.line[v.index].at){
          const watching=v.peeking;
          start(v,emit);
          if(watching){enter(v,"peek");v.peeking=true}
        }
        else if(at(3.2))emit(v.line[v.index].side?"exit":"rattle");
        break;
      case "knock":
        if(at(.52)||at(1.23)||at(3.44)){v.impact=.38;emit("pane",c.side,t>1)}
        if(t>=c.limit)fail(v,emit);
        break;
      case "peek":
        v.shadow=Math.min(1,v.shadow+dt*.039);
        if(at(c.look))emit("release");
        if(t>=2.4+c.margin)fail(v,emit);
        break;
      case "shock":
        if(at(.33)&&c.type==="glass"){v.impact=1;emit("crush")}
        if(at(1.05)&&c.type==="camera")emit("cry");
        if(at(1.4)&&c.type==="mob")emit("rush");
        if(t>=2.54){
          enter(v,"judge");
          if(c.real)emit("turn");
        }
        break;
      case "judge":
        if(t>=1.32+c.margin){
          if(c.real)fail(v,emit);
          else clear(v,emit);
        }
        break;
      case "ajar":if(t>=.48)fail(v,emit);break;
      case "defend":{
        const s=v.step;
        if(s.kind==="beat"&&at(s.mark))emit("echoTap");
        if(v.held!==null){
          if(at(v.held+s.mark))emit("release");
          if(t-v.held>s.mark+s.band)return fail(v,emit);
        }
        if(t>=s.limit)s.kind==="stop"?recoil(v,emit):fail(v,emit);
        break;
      }
      case "recoil":if(t>=.55)defend(v,emit);break;
      case "resist":if(t>=v.limit)fail(v,emit);break;
      case "sealed":
        if(t>=1.62){v.call=null;enter(v,"quiet")}
        break;
      case "arrived":if(at(1.8))emit("pane",false,false);break;
      case "breach":
        if(at(1.18))emit("ring");
        if(t>=1.85)enter(v,"lost");
        break;
      case "ending":
        if(at(3.4))emit("breath");
        if(at(7.7))emit("weep");
        if(at(11.4))emit("knocks");
        if(at(13.7))emit("cut");
        if(t>=14.6)enter(v,"done");
        break;
    }
  }
  return {goal,rescues,duration,begin,skip,route,tick,press,release};
})();
if(typeof module!=="undefined")module.exports=NaoWatch;

// A reply releases the brake for three floors. The visitor inside can
// imitate the sound on either pane, but cannot pull the rabbit's thread.
const NaoKnocks=(()=>{
  const goal=13,rescues=3;
  function route(random=Math.random){
    const pick=a=>a[Math.floor(random()*a.length)];
    const plans=[],styles=["grip","beat","push","flurry"];
    const attacks=new Set([2,4,6,7,9,10,11,12]);
    let bag=[],last=-1;
    for(let i=0;i<goal;i++){
      const d=i/(goal-1);
      const code=pick([0,1,2,3,4,5,6,7].filter(n=>n!==last&&(i>=2||n!==0&&n!==7)));
      last=code;
      const keys=[4,2,1].map(bit=>!!(bit&code));
      const knocks=keys.map(left=>({left,real:true}));
      const decoys=i<2?0:i<5?1:i<9?1+Math.floor(random()*2):2+Math.floor(random()*2);
      for(let n=0;n<decoys;n++){
        const slots=[];
        for(let j=i===2?1:0;j<=knocks.length;j++){
          if(knocks[j-1]?.real!==false&&knocks[j]?.real!==false)slots.push(j);
        }
        knocks.splice(pick(slots),0,{left:random()<.5,real:false});
      }
      let at=1.13;
      for(const k of knocks){
        k.at=at;
        at+=1.05-.46*d+random()*.17;
      }
      const trials=[];
      if(attacks.has(i)){
        for(let j=0;j<(i===12?3:i>8?2:1);j++){
          if(!bag.length)bag=styles.slice();
          const kind=pick(bag.filter(k=>k!==trials.at(-1)?.kind));
          bag.splice(bag.indexOf(kind),1);
          const left=random()<.5;
          const count=kind==="flurry"?4+Math.floor(d*3):kind==="push"?4+Math.floor(d*2):1;
          const hold=.85+random()*.47,beat=.78+random()*.38,band=.54-.24*d;
          const limit=kind==="grip"?hold+band+1.12-.43*d:kind==="beat"?beat+band:
            .96+count*(kind==="push"?.27:.21)-.37*d;
          trials.push({kind,left,count,hold,beat,band,limit,
            keys:Array.from({length:count},(_,n)=>kind==="push"&&n%2?!left:left)});
        }
      }
      plans.push({floor:40-3*i,keys,knocks,trials,duration:at+.43,limit:3.55-d*1.7,
        side:random()<.5,shade:pick(["black","fire","cold"]),face:Math.floor(random()*3)});
    }
    return plans;
  }
  function begin(random=Math.random){
    return {line:route(random),phase:"intro",floor:40,time:0,age:0,index:0,
      chances:rescues,saved:0,held:null,impact:0,flash:null,grip:0,hit:0};
  }
  function enter(v,phase){v.phase=phase;v.time=0;v.held=null;v.hit=0}
  function listen(v,emit){
    v.call=v.line[v.index];v.next=v.heard=v.pos=0;v.flash=null;
    enter(v,"listen");emit("keys");
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");listen(v,emit)}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function travel(v,emit){
    if(!v.failed)v.saved++;
    enter(v,"travel");emit("travel",3.32,v.floor);
  }
  function defend(v,emit){
    v.step=v.call.trials[v.pos];
    enter(v,"defend");
    v.impact=.55;emit(v.pos?"jam":"rush");
  }
  function fail(v,emit){
    v.impact=1;v.failed=true;
    if(v.phase==="resist"||v.chances===0){
      enter(v,"breach");emit("cut");emit("lost","echo");emit("snap");return;
    }
    v.chances--;
    v.count=5+Math.floor(v.index/5);v.limit=1.1+v.count*.255;
    v.first=v.call.side;
    enter(v,"resist");emit("shove");
  }
  function parry(v,emit){
    enter(v,"recoil");v.impact=.47;emit("repel");
  }
  function press(v,emit,left=false){
    if(v.phase==="reply"){
      if(left!==v.call.keys[v.hit])return fail(v,emit);
      v.flash={left,real:true,age:v.age};emit("pane",!left,false);
      if(++v.hit===3){enter(v,"release");emit("release")}
    }else if(v.phase==="resist"&&v.time>=.25){
      if(left!==v.first)return fail(v,emit);
      emit("tap");v.first=!left;
      if(++v.hit===v.count){enter(v,"retry");emit("repel")}
    }else if(v.phase==="defend"){
      const s=v.step;
      if(left!==s.keys[v.hit])return fail(v,emit);
      if(s.kind==="grip"){
        if(v.held===null){v.held=v.time;emit("strain")}
        return;
      }
      if(s.kind==="beat"&&v.time<s.beat)return fail(v,emit);
      emit("tap");
      if(++v.hit===s.count)parry(v,emit);
    }
  }
  function release(v,emit,cancel=false){
    if(v.phase!=="defend"||v.held===null)return;
    const t=v.time-v.held,s=v.step;
    if(cancel){v.held=null;return}
    if(t<s.hold||t>s.hold+s.band)return fail(v,emit);
    parry(v,emit);
  }
  function tick(v,dt,emit){
    const before=v.time,t=v.time+=dt,c=v.call;
    const at=x=>before<x&&t>=x;
    v.age+=dt;v.impact=Math.max(0,v.impact-dt*3.4);
    const force=v.phase==="breach"?1:v.phase==="resist"?.93-.44*v.hit/v.count:
      v.phase==="defend"?.48+.39*t/v.step.limit:v.phase==="listen"?.07+.29*v.index/12:0;
    v.grip+=(force-v.grip)*Math.min(1,dt*6);
    switch(v.phase){
      case "intro":
        if(at(.35))emit("knocks");
        if(at(4.2))emit("turn");
        if(at(8.1))emit("breath");
        if(t>=12.5)listen(v,emit);
        break;
      case "listen":
        while(v.next<c.knocks.length&&t>=c.knocks[v.next].at){
          const k=c.knocks[v.next++];
          v.flash={...k,age:v.age};v.impact=k.real?.27:.14;
          if(k.real)v.heard++;
          emit("pane",!k.left,k.real);
        }
        if(t>=c.duration){enter(v,"reply");v.flash=null;emit("release")}
        break;
      case "reply":if(t>=c.limit)fail(v,emit);break;
      case "release":
        if(t>=.87){
          if(c.trials.length)defend(v,emit);else travel(v,emit);
        }
        break;
      case "defend":
        if(v.step.kind==="beat"&&at(v.step.beat))emit("echoTap");
        if(v.held!==null){
          if(at(v.held+v.step.hold))emit("release");
          if(t-v.held>v.step.hold+v.step.band)return fail(v,emit);
        }
        if(t>=v.step.limit)fail(v,emit);
        break;
      case "recoil":
        if(t>.73){
          if(++v.pos<c.trials.length)defend(v,emit);else travel(v,emit);
        }
        break;
      case "resist":if(t>v.limit)fail(v,emit);break;
      case "retry":if(t>.93)listen(v,emit);break;
      case "travel":
        v.floor=c.floor-Math.min(3,Math.floor(t/1.02));
        if(at(1.36)&&c.shade==="black")emit("rattle");
        if(t>=3.32){
          v.failed=false;
          if(++v.index===goal){enter(v,"ending");emit("bell")}
          else listen(v,emit);
        }
        break;
      case "breach":if(t>=1.8)enter(v,"lost");break;
      case "ending":
        if(at(2.9))emit("collapse");
        if(at(7.2))emit("open");
        if(at(11.7))emit("knocks");
        for(const knock of [14.02,14.46,14.92])if(at(knock))emit("echoTap");
        if(t>=17.3)enter(v,"done");
        break;
    }
  }
  return {goal,rescues,begin,skip,route,tick,press,release};
})();
if(typeof module!=="undefined")module.exports=NaoKnocks;

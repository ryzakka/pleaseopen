// Hoshimi, an eight-car formation. A secured door commits the evacuation
// count for that car. Fallen infected never consume a passenger slot.
const Shink = (() => {
  const goal=44, cars=8;
  const civilians=9, infected=6;
  // Balance the entire run, drawing a different costume for each person
  // in a car. Carry the last draw across the connecting door.
  function casting(count,random){
    const uses=Array(count).fill(0);
    let last;
    return seen=>{
      if(seen.size===count)seen.clear();
      const pool=uses.map((_,i)=>i).filter(i=>!seen.has(i) && i!==last);
      const min=Math.min(...pool.map(i=>uses[i]));
      const choices=pool.filter(i=>uses[i]===min);
      last=choices[Math.floor(random()*choices.length)];
      uses[last]++;
      seen.add(last);
      return last;
    };
  }
  function route(random=Math.random) {
    const counts=[3,4,5,5,6,6,7,8];
    for(let i=6;i>1;i--) {
      const j=1+Math.floor(random()*i);
      [counts[i],counts[j]]=[counts[j],counts[i]];
    }
    const traveler=casting(civilians,random), attacker=casting(infected,random);
    return counts.map((n,i)=>{
      const actors=[], floor=cars-i;
      const riders=new Set(), threats=new Set();
      const addZombie=()=>{
        const before=actors.at(-1);
        const chase=before.kind==="H" && random()<.47;
        const lane=chase ? -before.lane : random()<.5?-1:1;
        if(chase)before.panic=true;
        const role=civilians+attacker(threats);
        actors.push({kind:"G",role,chase,lane,
          style:Math.floor(random()*(i<1?2:i<4?4:6)),speed:.86+.24*random(),
          surge:random()<.43, heavy:random()<.5});
      };
      // Divide into small parties. Consecutive threats can separate two
      // groups, but there is always someone to rescue after an ambush.
      let party=0;
      for(let j=0;j<n;j++) {
        if(j && ((i===0 && j===2) || party>=3 || (party>=2 && random()<.34+i*.065) || (i>=4 && random()<.17))) {
          addZombie();
          if(i>=2 && random()<.10+i*.035)addZombie();
          party=0;
        }
        actors.push({kind:"H",role:traveler(riders),lane:random()<.5?-1:1});
        party++;
      }
      addZombie();
      return {floor,actors,hall:i%2,people:n,aftershock:random()<.42};
    });
  }
  function pattern(style,random) {
    const tap=(key,n)=>({key,n}), hold=(key,d)=>({key,hold:d});
    const a=tap("throw",2+Math.floor(random()*2));
    const jam=tap("door",3+Math.floor(random()*2));
    const push=hold("door",.57+random()*.25);
    const heavy=hold("throw",.67+random()*.21);
    return [[a],[heavy],[a,push],[a,{wait:.4},tap("throw",2)],[jam,heavy],[heavy,jam,push]][style];
  }
  function enter(car,practice=false) {
    return {car,practice,age:0,phase:"sealed",pos:0,open:0,safe:0,held:0,source:null,
      progress:0,elapsed:0,shake:0,flash:0,steps:[],hit:0,stage:0,impact:0};
  }
  const actor=v=>v.car.actors[v.pos];
  const current=v=>v.steps[v.stage];
  function phase(v,name) {v.phase=name;v.elapsed=0;v.source=null;v.held=0;}
  function arrive(v,random,emit) {
    const a=actor(v), depth=(cars-v.car.floor)/7;
    v.progress=a.chase ? .36 : v.pos ? .14 : 0;
    v.start=v.progress;
    v.force=false;v.grab=0;v.dent=0;v.flash=0;
    if(a.kind==="H") {
      phase(v,"walk");
      v.span=(v.pos?1.32:1.85)-.36*depth;
      return;
    }
    phase(v,"fight");
    v.stage=v.hit=0;
    v.steps=pattern(a.style,random);
    // Time is budgeted from the actual sequence, including mandatory
    // pauses, holds and the change of grip between switches.
    const work=v.steps.reduce((t,s)=>t+(s.wait || s.hold || s.n*.21),0);
    v.budget=work+.21*v.steps.length+(1.47-.76*depth)*a.speed+(v.practice ? .78 : 0);
    v.limit=v.budget;
    v.final=v.pos===v.car.actors.length-1;
    emit("rush",a);
  }
  function fault(v,emit) {
    v.limit-=.22;
    v.flash=.68;
    v.shake=1;
    emit("fault");
  }
  function advance(v,emit) {
    v.hit=0;v.held=0;v.source=null;
    if(++v.stage<v.steps.length)return;
    v.contact=contact(v);
    v.pressure=pressure(v);
    phase(v,"strike");
    v.impact=0;
    emit("throw");
  }
  function pressure(v){
    if(v.phase==="strike")return v.pressure;
    return .36+.13*(v.stage+(v.hit+v.held)/4)/v.steps.length;
  }
  function contact(v){
    if(!v.force)return 0;
    if(v.phase==="strike")return v.contact;
    const f=Math.max(0,Math.min(1,(v.elapsed-v.grab)/.22));
    return f*f*(3-2*f);
  }
  function press(v,key,id,emit=()=>{}) {
    if(v.phase==="sealed" && key==="door") {
      phase(v,"opening");emit("open");return true;
    }
    if(v.phase==="strike" && v.final && key==="door") {
      v.closeAfter=true;
      return true;
    }
    if(v.phase==="walk" && key==="door") {
      phase(v,"closing");emit("close");return true;
    }
    if(v.phase!=="fight" || v.source!=null)return false;
    // A clean close is possible until the infected reaches the door.
    // A jammed door must be freed, even on the final pursuit.
    const s=current(v);
    if(key==="door" && !v.force && s.key!=="door" && !s.wait && !v.stage){
      phase(v,"closing");emit("close");return true;
    }
    if((v.lastChance || v.final && !v.force && !v.stage) && key==="door"){phase(v,"closing");emit("close");return true;}
    if(s.key!==key){fault(v,emit);return false;}
    if(s.hold){v.source=id;emit("wind");return true;}
    emit("tap");
    if(++v.hit>=s.n)advance(v,emit);
    return true;
  }
  function release(v,id) {
    if(v.source!==id)return;
    v.source=null;v.held=0;
  }
  function tick(v,dt,emit=()=>{},random=Math.random) {
    v.age+=dt;v.elapsed+=dt;
    v.shake=Math.max(0,v.shake-dt*3.9);
    v.flash=Math.max(0,v.flash-dt*6);
    const a=actor(v);
    switch(v.phase){
      case "opening":
        v.open=Math.min(1,v.elapsed/.48);
        if(v.open===1)arrive(v,random,emit);
        break;
      case "walk":{
        const prev=v.progress;
        v.progress=Math.min(1,v.progress+dt/v.span);
        if(a.panic && prev<.48 && v.progress>=.48)emit("gasp",a);
        if(Math.floor(prev*5)!==Math.floor(v.progress*5))emit("step",a);
        if(v.progress===1){
          v.safe++;emit("saved",a);v.pos++;
          arrive(v,random,emit);
        }
        break;
      }
      case "fight":{
        v.limit-=dt;
        if(v.limit<=0){phase(v,"caught");emit("lost",a);break;}
        const s=current(v);
        const was=v.progress;
        // Acceleration affects the silhouette and footfalls, never the
        // input window. A pursuing figure starts where it was last seen.
        const t=1-v.limit/v.budget;
        const travel=a.surge && !v.lastChance ? .47*t+.53*Math.min(1,Math.max(0,(t-.23)/.33)) : t;
        v.progress=Math.max(v.progress,v.start+(1-v.start)*travel);
        if(Math.floor(was*8)<Math.floor(v.progress*8))emit("step",a);
        if(!v.force && !v.lastChance && (t>.56 || s.key==="door" && (!v.final || v.elapsed>.64))){
          v.force=true;v.grab=v.elapsed;v.shake=1;emit("jam",a);
        }
        if(v.force && Math.floor(v.elapsed*3)>Math.floor((v.elapsed-dt)*3)){
          v.shake=.58;v.dent=v.age;emit("pound",a);
        }
        if(s.wait || v.source!=null) {
          v.held+=dt;
          if(v.held>=(s.wait||s.hold))advance(v,emit);
        }
        break;
      }
      case "strike":
        if(!v.impact && v.elapsed>=.185){
          v.impact=1;v.shake=1;v.flash=1;emit("hit");
        }
        if(v.elapsed>=.59) {
          if(v.closeAfter){phase(v,"closing");emit("close");break;}
          if(v.final){
            // A throw only buys a short reprieve against the last infected.
            phase(v,"fight");v.force=false;v.grab=0;v.start=v.progress=.24;v.stage=v.hit=0;
            v.budget=1.72;v.limit=v.budget;v.steps=[{key:"door",n:1}];v.lastChance=true;
          }else {v.pos++;arrive(v,random,emit);}
        }
        break;
      case "closing":
        v.open=Math.max(0,1-v.elapsed/.36);
        if(v.open===0){
          v.slam=a.kind==="G" && v.car.aftershock;
          phase(v,"cross");emit("seal");
        }
        break;
      case "cross":
        if(v.slam && v.elapsed-dt<.16 && v.elapsed>=.16){
          v.shake=1;v.flash=.52;emit("slam",a);
        }
        if(v.elapsed>=1.45)return "next";
        break;
      case "caught":
        if(v.elapsed>=1.65)return "lost";
    }
  }
  return {cars,goal,civilians,infected,contact,pressure,route,enter,actor,current,pattern,press,release,tick};
})();
if(typeof module!=="undefined")module.exports=Shink;

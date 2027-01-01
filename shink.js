// Hoshimi, an eight-car formation. A secured door commits the evacuation
// count for that car. Fallen infected never consume a passenger slot.
const Shink = (() => {
  const goal=44, cars=8;
  const civilians=17, infected=6;
  const stride=typeof module==="undefined"?Stride:require("./stride.js");
  const atSteps=n=>1-n/stride.length;
  const caughtAt=atSteps(4.5), grasp=atSteps(5.5);
  function firstPosition(a,position){
    if(a.attack==="seat")return atSteps(5);
    if(a.attack==="leap")return atSteps(10);
    if(a.attack==="snatch")return grasp;
    return a.chase?atSteps(10):position?atSteps(14):0;
  }
  // Distribute three surprises over four cars. No identical back-to-back set
  // pieces, and always leave ordinary chases between some of the encounters.
  function encounters(random){
    const result=[];
    for(let block=0;block<2;block++){
      const bag=["leap","seat","snatch",null];
      while(bag.length){
        const options=bag.filter(item=>item!==result.at(-1));
        const pick=options[Math.floor(random()*options.length)];
        result.push(pick);bag.splice(bag.indexOf(pick),1);
      }
    }
    return result;
  }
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
    const surprises=encounters(random);
    // Two detours, with at least two regular cars between appearances.
    const first=1+Math.floor(random()*2), second=first+3+Math.floor(random()*(4-first));
    const scene=Math.floor(random()*4);
    const other=(scene+1+Math.floor(random()*3))%4;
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
        if(j && ((i===0 && j===2) || party>=3 || (party>=2 && random()<.34+i*.065) || (i>=4 && j>1 && random()<.17))) {
          addZombie();
          if(i>=2 && random()<.10+i*.035)addZombie();
          party=0;
        }
        actors.push({kind:"H",role:traveler(riders),lane:random()<.5?-1:1});
        party++;
      }
      addZombie();
      const attack=surprises[i];
      if(attack){
        // Keep the final close and the first passenger of each car intact.
        const slots=actors.flatMap((a,k)=>k>1 && k<actors.length-1 &&
          a.kind==="G" && actors[k-1].kind==="H"?[k]:[]);
        if(slots.length){
          const k=slots[Math.floor(random()*slots.length)];
          const a=actors[k], rider=actors[k-1];
          a.attack=attack;
          a.chase=rider.panic=attack!=="seat";
          a.lane=-rider.lane;
          if(attack==="snatch")a.rescue=Math.floor(random()*3);
        }
      }
      const detour=i===first?{scene,late:false}:i===second?{scene:other,late:true}:null;
      return {floor,actors,hall:i%2,people:n,detour,aftershock:random()<.42};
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
  function rescuePattern(a,random){
    const tap=n=>({key:"throw",n}), hold={key:"throw",hold:.56+.16*random()};
    const first=tap(2+Math.floor(random()*2));
    return [[first,{wait:.34},tap(2)],[first,hold],[hold,{wait:.29},tap(2)]][a.rescue??0];
  }
  function enter(car,practice=false) {
    return {car,practice,age:0,phase:"sealed",pos:0,open:0,safe:0,held:0,source:null,
      progress:0,elapsed:0,shake:0,flash:0,steps:[],hit:0,stage:0,impact:0};
  }
  const actor=v=>v.car.actors[v.pos];
  const current=v=>v.steps[v.stage];
  function phase(v,name) {v.phase=name;v.elapsed=0;v.source=null;v.held=0;}
  // Car 00 borrows the two live switches and the regular cue display, but
  // has no passenger slots. Finishing it always returns to the pending car.
  function oddCar({scene,late=false},practice=false,soft=false,random=Math.random){
    const a={kind:"G",scene,role:civilians+[2,3,4,5][scene],lane:random()<.5?-1:1,
      heavy:scene===2 || scene===0, chase:true};
    const v=enter({floor:0,hall:scene,people:0,actors:[a]},practice);
    const tap=(key,n)=>({key,n}),hold=(key,d)=>({key,hold:d});
    const repeat=2+Math.floor(random()*2), pause={wait:.34+.12*random()};
    const pull=hold("throw",.53+.18*random()), lock=hold("door",.55+.19*random());
    const volley=tap("throw",repeat), bolt=tap("door",repeat+Number(late));
    v.steps=[
      [volley,pause,tap("throw",2),lock],
      [lock,volley,bolt],
      [pull,bolt,tap("throw",2),hold("door",.47)],
      [tap("door",2),pause,pull,bolt]
    ][scene];
    const work=v.steps.reduce((t,s)=>t+(s.wait || s.hold || s.n*.21),0);
    v.budget=work+.22*v.steps.length+(late?.88:1.24)+(practice?.85:0)+(soft?.66:0);
    v.limit=v.budget;
    v.odd=true;v.air=0;v.landed=false;v.throwAt=-10;v.bumpAt=-10;
    v.intro=[2.38,2.72,2.16,2.87][scene]+random()*.32;
    v.flight=soft ? 1.08 : late ? .72 : .84;
    phase(v,"rift");
    return v;
  }
  // Contacts follow animation phases, even in the quicker second detour.
  const contacts=[[.13],[.14,.43,.71],[.17,.50,.83],[.14,.43,.72]];
  function oddApproach(v,emit){
    const a=actor(v), clock=v.budget-v.limit;
    const previous=v.air;
    v.air=Math.min(1,clock/v.flight);
    if(v.air<1 && contacts[a.scene].some(t=>previous<t && v.air>=t))emit("scrape",a);
    if(!v.landed && v.air>=1-1e-8){
      v.air=1;v.landed=true;v.shake=1;v.flash=.43;v.bumpAt=v.age;
      emit("land",a);
    }
    // A 10.5 m rush along the car-specific route. Only the last 1.5 m are spent fighting the seal.
    const crawl=Math.max(0,(clock-v.flight)/(v.budget-v.flight));
    v.progress=atSteps(stride.length-(stride.length-2)*v.air-2*crawl);
    if(v.landed && Math.floor((clock-v.flight)*1.85)>v.blows){
      v.blows++;v.bumpAt=v.age;v.shake=.6;emit("pound",a);
    }
  }
  function arrive(v,random,emit) {
    const a=actor(v), depth=(cars-v.car.floor)/7;
    v.progress=firstPosition(a,v.pos);
    v.start=v.progress;v.contacts=0;v.air=0;v.rise=0;v.landed=false;
    v.force=false;v.grab=0;v.dent=0;v.flash=0;
    if(a.kind==="H") {
      phase(v,"walk");
      const steps=(1-v.start)*stride.length;
      v.span=Math.max(stride.seconds(steps,6),((v.pos?1.32:1.85)-.36*depth)*(1-v.start));
      v.path=stride.course(0,v.span,v.span,steps,a.panic?6:0);
      return;
    }
    phase(v,"fight");
    v.stage=v.hit=0;
    v.steps=v.victim?rescuePattern(a,random):pattern(a.style,random);
    // Time is budgeted from the actual sequence, including mandatory
    // pauses, holds and the change of grip between switches.
    const work=v.steps.reduce((t,s)=>t+(s.wait || s.hold || s.n*.21),0);
    v.budget=work+.21*v.steps.length+(1.47-.76*depth)*a.speed+(v.practice ? .78 : 0);
    v.limit=v.budget;
    v.final=v.pos===v.car.actors.length-1;
    const distance=(1-v.start)*stride.length;
    v.path=stride.course(0,1,v.budget,distance,0,1,0,true);
    if(v.victim || a.attack==="seat")v.shake=.62;
    emit(v.victim?"snatch":a.attack==="seat"?"seat":"rush",a);
  }
  // Visuals only. Progress, rescue deadlines and footfalls still come from
  // the original stride course. Continue the same step through a snatch.
  function passengerMotion(v,a,p,active,soft=false){
    const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    const held=v.victim===a;
    const release=held && v.phase==="strike" ? ease((v.elapsed-.205)/.34):0;
    const grip=held ? ease((v.age-v.snaredAt)/.135)*(1-release):0;
    const drop=held && v.phase==="overrun"?ease(v.elapsed/.32):0;
    const burst=a.panic?ease((p-.36)/.24):0;
    const start=firstPosition(a,1);
    const steps=held ? (release>0?0:v.snaredStep) : active ? (v.contacts||0) : (p-start)*6;
    // Each contact lands on a different leg, with a passing pose in between.
    const phase=soft?0:((steps*2)%4+4)%4;
    const beat=Math.floor(phase);
    const mix=ease((phase-beat-.31)/.38);
    const sway=soft?0:Math.sin(steps*Math.PI);
    const struggle=soft || !held?0:grip*Math.sin((v.age-v.snaredAt)*16);
    const push=soft?0:release*(1-release)*4;
    const turn=ease((p-.765)/.235);
    const past=Math.max(0,(p-.79)/.21);
    const depth=.18+.22*p+.67*p*p+.37*turn;
    const lane=.046+.061*burst;
    return {beat,mix,grip,depth,drop,
      shift:a.lane*(lane+(.142-lane)*grip+.018*struggle+.48*drop+.037*push),
      // Ease into the turn, then keep moving beyond the actual screen edge.
      pass:a.lane*past*past,
      lift:(.021+.008*burst)*sway*sway*(1-grip),
      sway:.019*sway*(1-grip),
      lean:a.lane*(.024*burst+.14*turn+.065*grip+.046*struggle+.09*push+drop)+sway*.017*(1-grip),
      crouch:.06*grip+.055*push+.012*struggle};
  }
  function pursue(v,a,t,emit){
    let position,contacts;
    if(v.victim)return; // The attacker stays behind the same shoulder.
    if(a.attack==="leap"){
      // A crouch, a ballistic arc, then two remaining floor intervals.
      const seconds=t*v.budget;
      const air=v.air=seconds>=.55-1e-8?1:Math.max(0,(seconds-.15)/.4);
      const run=Math.max(0,(seconds-.55)/(v.budget-.55));
      position=atSteps(10-8*air-2*run);
      contacts=2*run;
      if(!v.landed && air===1){v.landed=true;v.shake=.83;emit("land",a);}
    }else if(a.attack==="seat"){
      const seconds=t*v.budget;
      v.rise=Math.min(1,seconds/.42);
      const run=Math.max(0,(seconds-.42)/(v.budget-.42));
      position=atSteps(5*(1-run));
      contacts=4*run;
    }else{
      const surge=a.surge && !v.lastChance ? .47*t+.53*Math.min(1,Math.max(0,(t-.23)/.33)):t;
      const sample=v.path.sample(surge);
      position=atSteps(sample.left);
      contacts=sample.contacts;
    }
    v.progress=Math.max(v.progress,position);
    if(Math.floor(contacts)>Math.floor(v.contacts))emit("step",a);
    v.contacts=contacts;
  }
  function fault(v,emit) {
    v.limit-=.22;
    v.flash=.68;
    v.shake=1;
    emit("fault");
  }
  function advance(v,emit) {
    if(v.odd && current(v).key==="throw"){
      v.throwAt=v.age;emit("throw",actor(v));
    }
    v.hit=0;v.held=0;v.source=null;
    if(++v.stage<v.steps.length)return;
    if(v.odd){
      v.closeFrom=v.open;
      phase(v,"locking");emit("close",actor(v));
      return;
    }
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
    if(!v.odd && key==="door" && !v.force && s.key!=="door" && !s.wait && !v.stage){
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
    if(v.odd && v.age-dt<v.throwAt+.185 && v.age>=v.throwAt+.185){
      v.shake=.7;v.flash=.42;v.bumpAt=v.age;emit("hit",a);
    }
    switch(v.phase){
      case "rift":{
        const cue=(time,name)=>{if(v.elapsed-dt<time && v.elapsed>=time)emit(name,a);};
        cue(.04,"derail");cue(.42,"open");cue(.95,"omen");cue(v.intro-.29,"inhale");
        v.open=Math.min(1,Math.max(0,(v.elapsed-.42)/.72));
        if(v.elapsed>=v.intro){
          phase(v,"fight");v.blows=0;emit("launch",a);
        }
        break;
      }
      case "locking":
        if(!v.landed){
          v.limit-=dt;
          oddApproach(v,emit);
        }
        v.open=v.closeFrom*Math.max(0,1-v.elapsed/.34);
        if(v.open===0){
          v.slam=true;phase(v,"cross");emit("seal",a);
        }
        break;
      case "opening":
        v.open=Math.min(1,v.elapsed/.48);
        if(v.open===1)arrive(v,random,emit);
        break;
      case "walk":{
        const prev=v.progress;
        const sample=v.path.sample(v.elapsed);
        v.progress=atSteps(sample.left);
        const next=v.car.actors[v.pos+1];
        if(!v.freed && next?.attack==="snatch" && v.progress>=caughtAt){
          v.snaredAt=v.age;
          v.snaredStep=sample.contacts;
          v.victim=a;
          v.pos++;
          arrive(v,random,emit);
          break;
        }
        if(a.panic && prev<.48 && v.progress>=.48)emit("gasp",a);
        if(Math.floor(sample.contacts)>Math.floor(v.contacts))emit("step",a);
        v.contacts=sample.contacts;
        if(v.progress===1){
          v.safe++;emit("saved",a);v.pos+=v.freed?2:1;v.freed=false;
          arrive(v,random,emit);
        }
        break;
      }
      case "fight":{
        v.limit-=dt;
        if(v.limit<=0){
          if(v.victim){phase(v,"overrun");v.shake=1;emit("rush",a);}
          else {v.progress=1;phase(v,"caught");emit("lost",a);}
          break;
        }
        const s=current(v);
        const t=1-v.limit/v.budget;
        if(v.odd){
          oddApproach(v,emit);
          // The leaf moves with completed actions, including partial holds.
          const fraction=s.n?v.hit/s.n:s.hold?v.held/s.hold:0;
          const target=1-.5*(v.stage+fraction)/v.steps.length;
          v.open+=Math.min(1,dt*12)*(target-v.open);
        }else pursue(v,a,t,emit);
        const ready=a.attack==="leap"?v.landed:a.attack!=="seat" || v.rise===1;
        if(!v.odd && ready && !v.victim && !v.force && !v.lastChance && (t>.56 || s.key==="door" && (!v.final || v.elapsed>.64))){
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
      case "overrun":
        v.progress=grasp+(1-grasp)*Math.min(1,v.elapsed/.49);
        if(v.progress===1){phase(v,"caught");emit("lost",a);}
        break;
      case "strike":
        if(!v.impact && v.elapsed>=.185){
          v.impact=1;v.shake=1;v.flash=1;emit("hit");
        }
        if(v.elapsed>=.59) {
          if(v.victim){
            // Resume the same person, then skip only the defeated attacker.
            v.pos--;v.victim=null;v.freed=true;
            phase(v,"walk");v.start=v.progress=caughtAt;v.contacts=0;
            v.span=.51;v.path=stride.course(0,v.span,v.span,4.5,6);
            break;
          }
          if(v.closeAfter){phase(v,"closing");emit("close");break;}
          if(v.final){
            // A throw only buys a short reprieve against the last infected.
            phase(v,"fight");v.force=false;v.grab=0;v.start=v.progress=.24;v.stage=v.hit=0;
            v.budget=1.72;v.limit=v.budget;v.contacts=0;v.path=stride.course(0,1,v.budget,stride.length*(1-v.start));v.steps=[{key:"door",n:1}];v.lastChance=true;
          }else {v.pos++;arrive(v,random,emit);}
        }
        break;
      case "closing":
        v.open=Math.max(0,1-v.elapsed/.36);
        if(v.open===0){
          v.slam=!v.victim && a.kind==="G" && v.car.aftershock;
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
  function leftBehind(v){
    return v.car.actors.slice(v.pos-(v.victim?1:0)).filter(a=>a.kind==="H");
  }
  return {cars,goal,passengerMotion,oddCar,civilians,infected,firstPosition,caughtAt,leftBehind,contact,pressure,route,enter,actor,current,pattern,press,release,tick};
})();
if(typeof module!=="undefined")module.exports=Shink;

// Kuroda, twenty years later. Ordinary encounters have no timed input script.
// Every crossing (including a dragged person) uses the same 12 m as the Keeper.
const NaoNight=(()=>{
  const reel=typeof module==="undefined"?NaoReel:require("./naoReel.js");
  const stride=typeof module==="undefined"?Stride:require("./stride.js");
  const manual=i=>[2,5,7].includes(i);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const floors=[
    [],[1,5,10,15,20,25,30,35,40,45,50],
    [-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],
    [1,5,10,15,20,25,30,35,38,40],
    [41,42,43,44,45,46,47,48,49,50],
    [50,45,40,35,30,25,20,15,10,5,1],
    [40],[40,37,35,30,26,25,20,16,15,10,7,5,1]
  ];
  // Residents, empty landings haunted by a double, and real pursuits.
  const plans=["","SSSXPPXSPXS","SSPPXXPSPX","SXPPSXPXPX","STXPSTXPTT","PSXPPXPSXPX","F","STPXXPTSPXTPX"];
  const goal=i=>[...plans[i]].filter(k=>k!=="X").length;
  // Retiming the same path keeps contact sounds and the final crossing together.
  function pursuit(start,at,behavior){
    const path=stride.course(start,at,at-start,16,5,1,0,true);
    if(!["freeze","lunge","vanish"].includes(behavior))return path;
    return {...path,sample(time){
      const u=clamp((time-start)/(at-start));
      const step=behavior==="lunge"?(u<.64?u*.55:.352+(u-.64)*1.8):
        u<.36?u:u<.56?.36:.36+(u-.56)*.64/.44;
      return path.sample(u===1?at:start+step*(at-start));
    }};
  }
  function route(i,random=Math.random){
    const pick=a=>a.length?a[Math.floor(random()*a.length)]:null;
    const side=()=>random()<.5?-1:1;
    const plan=[...plans[i]];
    for(let j=plan.length-1;j>1;j--){
      const k=1+Math.floor(random()*j);
      [plan[k],plan[j]]=[plan[j],plan[k]];
    }
    // Never let a shuffle move the last rescue of little Nao into the prologue.
    if(i===4){
      const last=plan.lastIndexOf("T");
      [plan[last],plan[9]]=[plan[9],plan[last]];
    }
    let hall=-1,lastGhost,lastRole;
    const snare=pick(plan.flatMap((k,j)=>j>0&&k==="P"?[j]:[]));
    const second=i===5?pick(plan.flatMap((k,j)=>k==="X"&&Math.abs(j-snare)>1?[j]:[])):null;
    return plan.map((k,j)=>{
      hall=pick([0,1,2].filter(n=>n!==hall));
      const lane=side(),actors=[],person=k!=="X",chase="XPTF".includes(k);
      const cord=k==="F"||k==="T",dad=k==="F";
      const type=chase?pick(["smoke","crawl","guard","ash","twin"].filter(s=>s!==lastGhost)):"quiet";
      if(chase)lastGhost=type;
      const knocks=i===2||i===7?(k==="X"?4:3):0;
      const start=1.12+random()*.55;
      const role=pick([0,1,2,3,4,5,6].filter(r=>r!==lastRole));
      lastRole=role;
      const condition=cord?"normal":pick(["normal","normal","injured",role>=4?"panic":"normal"]);
      const walk=condition==="injured"?7.8:condition==="panic"?4.2:5.3+random()*1.3;
      let arrival=start+walk;
      const pulls=dad?11:3+Math.floor(random()*2);
      const duration=dad?19.2:5.2;
      const turns=Array.from({length:pulls},(_,n)=>n%2?-lane:lane);
      for(let n=2;n<pulls;n+=2)turns[n]=side();
      const pauses=dad?[.27+random()*.09,.62+random()*.08]:[];
      if(person){
        if(cord)arrival=start+duration;
        actors.push({kind:"person",role,condition,lane,start,at:arrival,
          child:i===4&&j===9,dad,path:stride.course(start,arrival,arrival-start,16,0,1,0,true)});
      }
      if(chase){
        const at=cord?arrival+(dad?10:3.9):person?arrival+1.85-.12*i+random()*.32:start+4.6+random()*1.35;
        const from=Math.max(start+(person?.84:0),at-(dad?26:cord?10:6.2));
        const behavior=pick(person?["trail","vanish","freeze","lunge"]:["limp","vanish","lunge","freeze"]);
        actors.push({kind:type,behavior,lane:-lane,start:from,at,path:pursuit(from,at,behavior)});
      }
      return {floor:floors[i][j],hall,actors,type,people:+person,knocks,
        pulses:[.51,.93+random()*.17,1.46+random()*.18,2.02+random()*.17],
        mirror:i===3,masked:(i===3||i===7)&&k==="X",role,
        cord:cord?{turns,duration,pauses,progress:0,grip:0,index:0,stuck:0}:null,
        jam:!cord&&(j===snare||j===second),
        taps:[2+Math.floor(random()*3),3+Math.floor(random()*2)],
        disturbance:random()<.34?pick(knocks?["flicker","steps"]:["knock","flicker","steps"]):null};
    });
  }
  function phase(v,p){v.phase=p;v.time=0;v.hand=0}
  function begin(i,random,soft){
    const line=route(i,random);
    return {chapter:i,line,call:line[0],floor:line[0].floor,index:0,age:0,phase:"intro",
      open:0,shake:0,flash:0,saved:0,soft,time:0,hand:0};
  }
  function visit(v,emit){
    phase(v,manual(v.chapter)?"landing":"visit");v.call=v.line[v.index];v.floor=v.call.floor;v.elapsed=v.crossed=v.beats=0;
    v.open=0;v.shake=.42;emit("bell");
    // Same listening window for both answers. No light gives away the fourth knock.
    v.listen=v.call.knocks?2.48:.56;
    v.window=v.soft?3.4:2.5-.12*v.chapter;
    v.mistake=false;
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");visit(v,emit)}
    else if(v.phase==="ending"){emit("cut");phase(v,"done")}
  }
  function fail(v,emit){
    phase(v,"breach");emit("lost",v.call.type);
  }
  function seal(v,emit){
    const c=v.call;
    c.rescued=v.crossed;
    v.from=v.open;if(v.phase!=="struggle")v.sealedAt=v.elapsed;
    phase(v,"closing");emit("close");
  }
  function pulling(v){
    return v.phase==="visit"&&v.call.cord&&!v.crossed&&v.elapsed>=v.call.actors[0].start;
  }
  function press(v,emit,left=false){
    if(v.phase==="landing"){
      if(v.time<v.listen)return;
      if(!left){
        if(!v.call.knocks)return;
        if(v.call.people)emit("wrong");
        return seal(v,emit);
      }
      phase(v,"visit");
      v.mistake=v.call.knocks===4;
      if(v.mistake){
        // A fourth knock is already at the door. Its lunge follows the
        // same crossing clock as a normal pursuit.
        const foe=v.call.actors[0];
        foe.start=.24;foe.at=1.85;
        foe.path=stride.course(foe.start,foe.at,foe.at-foe.start,16,5,1,0,true);
        v.shake=.9;emit("rush");
      }
      return;
    }
    if(v.phase==="struggle"){
      if(left||v.rest>0){v.limit=Math.max(0,v.limit-.34);v.shake=.6;emit("wrong");return}
      emit("tap");
      if(++v.hit===v.call.taps[v.stage]){
        if(++v.stage===v.call.taps.length)return seal(v,emit);
        v.hit=0;v.rest=.46;
      }
      return;
    }
    if(pulling(v)){
      v.hand=left?-1:1;
      if(v.hand!==v.call.cord.turns[v.call.cord.index]){
        v.call.cord.stuck=Math.max(v.call.cord.stuck,.46);
        v.shake=.65;emit("wrong");
      }else emit("strain");
      return;
    }
    if(left||v.phase!=="visit"||v.open<1||v.call.cord&&!v.crossed)return;
    if(v.call.jam&&!v.mistake&&v.call.actors.at(-1).at-v.elapsed<=2.9){
      v.sealedAt=v.elapsed;
      phase(v,"struggle");v.stage=v.hit=v.rest=0;v.shake=.9;
      v.limit=v.budget=(v.soft?5.4:4.65)-v.chapter*.12;
      emit("jam");
    }else seal(v,emit);
  }
  function release(v){v.hand=0}
  function pull(v,dt,emit){
    const r=v.call.cord,a=v.call.actors[0];
    const correct=v.hand===r.turns[r.index];
    r.grip+=(Number(correct)-r.grip)*Math.min(1,dt*7);
    if(r.stuck>0){r.stuck=Math.max(0,r.stuck-dt);return}
    if(!correct)return;
    const last=r.progress;
    r.progress=clamp(last+dt/r.duration);
    if(r.pauses.some(n=>last<n&&r.progress>=n)){
      v.hand=0;r.stuck=1.15;v.shake=.7;emit("collapse");
    }
    if(Math.floor(last*16)<Math.floor(r.progress*16))emit("foot",a,a.path.sample(a.start+r.progress*r.duration));
    if(r.progress===1){
      a.at=v.elapsed;v.hand=0;v.saved++;v.crossed=1;emit("board",a);
    }else{
      const next=Math.floor(r.progress*r.turns.length);
      if(r.index!==next){r.index=next;emit("pane",r.turns[next]<0,false)}
    }
  }
  function tick(v,dt,emit){
    if(["done","lost"].includes(v.phase))return;
    const c=v.call,before=v.time,t=v.time+=dt;
    const at=n=>before<n&&t>=n;
    v.age+=dt;v.shake=Math.max(0,v.shake-2*dt);
    if(v.phase==="intro"||v.phase==="ending"){
      if(reel.play(v.chapter,v.phase,before,t,emit)){
        if(v.phase==="intro")visit(v,emit);
        else phase(v,"done");
      }
      return;
    }
    if(v.phase==="breach"){if(t>=1.8)phase(v,"lost");return}
    if(v.phase==="landing"){
      while(v.beats<c.knocks&&at(c.pulses[v.beats])){
        v.beats++;emit("pane",c.actors[0].lane<0,true);
      }

      if(t>=v.listen+v.window)fail(v,emit);
      return;
    }
    if(v.phase==="travel"){
      v.floor=Math.round(v.call.floor+(v.line[v.index].floor-v.call.floor)*t/v.span);
      if(t>=v.span)visit(v,emit);
    }else if(v.phase==="closing"){
      v.elapsed+=dt;v.open=v.from*(1-clamp(t/.86));
      if(t>=.86){
        if(++v.index===v.line.length){
          v.abandoned=v.saved<Math.ceil(goal(v.chapter)*.6);
          phase(v,v.abandoned?"lost":"ending");emit(v.abandoned?"weep":"exit");
        }else{
          v.span=2.35+Math.min(1.3,Math.abs(v.line[v.index].floor-c.floor)*.11);
          phase(v,"travel");emit("travel",v.span,v.line[v.index].floor);
        }
      }
      return;
    }else if(v.phase==="struggle"){
      v.limit-=dt;v.rest=Math.max(0,v.rest-dt);
      const foe=c.actors.at(-1);
      v.elapsed=v.sealedAt+(foe.at-v.sealedAt)*clamp(t/v.budget);
      v.open=.54+.46*(1-clamp(t/.37))-.35*(v.stage+v.hit/c.taps[v.stage])/c.taps.length;
      v.shake=.5;
      if(v.limit<=0)fail(v,emit);
      return;
    }else if(v.phase==="visit"){
      v.elapsed=t;v.open=clamp(t/.92);
      if(at(.02))emit("open");
      if(c.disturbance&&at(1.48))emit(c.disturbance==="steps"?"exit":c.disturbance==="knock"?"rattle":"tap");
      for(const a of c.actors){
        if(t<a.start)continue;
        if(a.kind==="person"&&c.cord){
          if(!v.crossed)pull(v,dt,emit);
          continue;
        }
        if(before>=a.at)continue;
        const pose=a.path.sample(t);
        if(Math.floor(pose.contacts)>Math.floor(a.path.sample(before).contacts))emit("foot",a,pose);
        if(a.behavior==="limp"&&at(a.start+.54))emit("cough");
        if(a.behavior==="vanish"&&at(a.start+(a.at-a.start)*.6))emit("snap");
        if(a.kind!=="person"&&at(a.at-.85))emit("rush");
        if(t>=a.at){
          if(a.kind!=="person")return fail(v,emit);
          v.saved++;v.crossed++;emit("board",a);
        }
      }
    }
  }
  function chapter(i){
    return {goal:goal(i),begin:(random,soft)=>begin(i,random,soft),tick,skip,press,release};
  }
  // A completed old chapter keeps its seal even if its scoring unit changed.
  // Never turn thirty steps into thirty passengers, or rewrite the old record.
  function journals(storage,episodes,lift){
    const limits=[13,5,8,10,10,10,30,13,28];
    return episodes.map((engine,i)=>{
      const old=i<limits.length?lift.journal(storage,"pleaseopen.nao."+(i+1),limits[i]):{best:null};
      const current=lift.journal(storage,"pleaseopen.nao.night."+(i+1),engine.goal);
      return {
        get cleared(){return current.best!=null||old.best!=null},
        get best(){
          if(i!==0&&i!==8)return current.best;
          if(old.best==null)return current.best;
          return Math.max(old.best,current.best??0);
        },
        finish:current.finish
      };
    });
  }
  function unlocked(books,i,testing){
    return testing||books.slice(0,i).every(entry=>entry.cleared);
  }
  return {chapter,pulling,route,manual,journals,unlocked};
})();
if(typeof module!=="undefined")module.exports=NaoNight;

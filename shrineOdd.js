// Only replace solitary spirits. Keep the 24 quarters of the night and
// the human visitors untouched. The clock can lie, but dawn cannot move.
const ShrineOdd=(()=>{
  const kinds=["procession","mirrors","toll","siege"];
  const unit=n=>Math.max(0,Math.min(1,n));
  // Match the reference hands in cadence.js. Pay every mandatory silence
  // in full, then allow a fresh reaction for the next burst.
  function budget(stages,heat){
    const work=stages.reduce((sum,n)=>sum+(n<0?-n:.30+.19*(n-1)),0);
    return work+.60-.20*unit(heat);
  }
  function schedule(levels,soft,shuffle,random){
    const lonely=levels.filter(l=>l.watch>0 && l.actors.length===1 && l.actors[0].kind==="G");
    const pick=list=>list[Math.floor(random()*list.length)];
    const first=pick(lonely.filter(l=>l.watch<=2));
    const last=pick(lonely.filter(l=>l.watch>=4));
    const middle=lonely.filter(l=>l.floor-first.floor>=4 && last.floor-l.floor>=4);
    const slots=[first,last];
    if(middle.length && random()<.58)slots.splice(1,0,pick(middle));
    const order=shuffle(kinds.slice());
    slots.forEach((level,i)=>{
      const kind=order[i], late=level.watch>=4;
      const heat=i/(slots.length-1);
      const extra=heat===1 && !soft ? 1:0;
      const burst=3+Math.floor(random()*2);
      // Positive counts are taps. Negative values are seconds of silence.
      const rest=-(.39+random()*.22+(soft?.18:0));
      const stages={
        procession:[burst+extra,rest,3+extra],
        mirrors:[2,rest,burst+extra,-.4,1],
        toll:[1,-.57,1,rest,burst+extra],
        siege:[burst+1,rest,4+extra]
      }[kind];
      // At the final rewind, interrupt even the two long volleys with
      // a second false finish. Keep the same number of taps.
      if(extra && stages.length===3){
        const last=stages.pop(),tail=1+Math.floor(random()*2);
        stages.push(last-tail,-(.36+random()*.16),tail);
      }
      const start=1.87+random()*.24;
      const end=soft?level.duration-(late?1.32:1.05):start+budget(stages,heat);
      level.odd={kind,stages,start,end,soft};
      level.lightning=Infinity;
      Object.assign(level.actors[0],{disguise:false,at:end,start,rush:true});
    });
  }
  function enter(level){
    return {...level.odd,index:0,hits:0,total:level.odd.stages.reduce((n,v)=>n+Math.max(v,0),0),
      taps:0,penalty:0,fault:-Infinity,press:-Infinity,resume:0,progress:0};
  }
  function advance(v,emit){
    const o=v.odd;
    o.hits=0;
    const next=o.stages[++o.index];
    if(next==null){
      v.seal=v.age;
      emit("slide");
    }else if(next<0){
      o.resume=v.age-next;
      emit("brake");
    }else emit("strike");
  }
  function press(v,emit){
    const o=v.odd;
    if(v.age<o.start || isFinite(v.seal) || v.caught)return;
    if(o.stages[o.index]<0){
      if(v.age-o.fault<.16)return;
      o.fault=v.impact=v.age;
      o.penalty+=o.soft?.24:.44;
      emit("tear");emit("hit");
      return;
    }
    o.taps++;
    o.press=v.age;
    emit("latch");
    if(++o.hits===o.stages[o.index])advance(v,emit);
  }
  function tick(v,before,emit){
    const o=v.odd,t=v.age,passed=x=>before<x && t>=x;
    if(passed(.48))emit("slide");
    if(passed(.48))emit("rewind");
    if(passed(.89))emit(o.kind==="toll"?"gong":"wind");
    if(o.kind==="procession" && t>.96 && t<o.start+.55 &&
      Math.floor((t-.96)*13)>Math.floor((before-.96)*13))emit("crowd",unit((t-.96)/1.36));
    if(o.kind==="siege" && (passed(.81)||passed(1.42))){
      v.impact=t;emit("hit");
    }
    if(o.kind==="mirrors" && (passed(.83)||passed(1.45)))emit("tear");
    if(t<o.start)return null;
    if(passed(o.start))emit("strike");
    if(isFinite(v.seal)){
      if(passed(v.seal+.32)){v.impact=t;emit("hit");}
      return t>=Math.max(v.level.duration,v.seal+.64)?"next":null;
    }
    if(o.stages[o.index]<0 && t>=o.resume)advance(v,emit);
    // Every fault consumes real distance. Ease the surge over a few frames
    // without moving the pursuer back when the recoil fades.
    const surge=o.penalty-(o.soft?.24:.44)*(1-unit((t-o.fault)/.13));
    const p=unit((t-o.start+surge)/(o.end-o.start));
    const previous=o.progress;
    if(o.kind==="toll" && !o.soft){
      const phase=p*4;
      o.progress=(Math.floor(phase)+unit((phase%1-.45)/.55))/4;
    }else o.progress=p;
    if(o.kind==="toll" && Math.floor(o.progress*4)>Math.floor(previous*4))emit("gong");
    if(Math.floor(o.progress*11)>Math.floor(previous*11))
      emit("step",o.progress,v.level.actors.at(-1).lane);
    if(o.progress>=1){
      v.caught={...v.level.actors.at(-1),at:t};
      emit("caught",v.caught);
    }
    return null;
  }
  function gap(v){
    const o=v.odd;
    const pump=unit((v.age-o.press)/.105);
    const grip=(o.taps-1+pump)/o.total;
    const kick=o.kind==="siege"?.33*Math.max(0,1-Math.abs(v.age-1.03)*3.4):0;
    return 1-.69*unit(grip)-kick;
  }
  function cue(v){
    const o=v.odd;
    if(!o || v.age<o.start || v.caught || isFinite(v.seal))return null;
    const n=o.stages[o.index],stop=n<0;
    return {icon:stop?"stop":"close",action:stop?"stop":n===1?"now":"tap",
      count:n>1?n-o.hits:null,step:o.index+1,total:o.stages.length,life:1-o.progress,
      fill:stop?1-(o.resume-v.age)/-n:o.hits/n,segments:stop?1:n};
  }
  return {schedule,budget,enter,press,tick,gap,cue,kinds};
})();
if(typeof module!=="undefined")module.exports=ShrineOdd;

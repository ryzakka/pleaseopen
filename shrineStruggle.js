// Akatsuki's screen fights use fresh presses. A finger left on 開 from
// the initial peek cannot perform the first hold or the final seal.
const ShrineStruggle=(()=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  function plan(level,random){
    const late=level.watch>=4;
    const burst=()=>({taps:3+Math.floor(random()*(late?3:2))});
    const hold={hold:.46+random()*.23};
    const stop={stop:.38+random()*.19};
    const stages=random()<.5?[burst(),stop,hold,burst()]:[hold,burst(),stop,burst()];
    const seconds=stages.reduce((t,s)=>t+(s.stop||s.hold||s.taps*.172),0);
    level.contest={stages,jerk:random()<.5?1:2,
      time:seconds+(level.soft?2.65:late?1.51:1.9),
      leap:(level.soft?1.93:late?1.29:1.49)+random()*.13};
  }
  function begin(v,emit){
    const rescue=v.level.scene==="rescue";
    const {time}=v.level.contest;
    v.motion=null;
    v.fight={rescue,start:v.age,stageAt:v.age,end:v.age+time,index:0,hits:0,
      fault:-Infinity,jerk:v.age,held:null,shove:Infinity,progress:0};
    v.impact=v.age;
    const a=v.level.actors[0];
    if(!rescue)v.faceAt=v.age;
    emit(rescue?"smother":"atSlit",a.role,a.lane);
  }
  function cue(v){
    const f=v.fight;
    if(v.caught || isFinite(v.seal))return null;
    const {stages}=v.level.contest;
    const s=stages[f.index];
    const life=(f.end-v.age)/(f.end-f.start);
    const base={step:f.index+1,total:stages.length+Number(f.rescue),life};
    if(!s)return f.rescue?{...base,icon:"close",action:f.held?"keep":"hold",fill:1-v.gap}:null;
    const icon=f.rescue?"left":"close";
    if(s.stop)return {...base,icon:"stop",action:"stop",fill:(v.age-f.stageAt)/s.stop};
    if(s.hold)return {...base,icon,action:f.held?"keep":"hold",fill:f.held?(v.age-f.held.at)/s.hold:0};
    return {...base,icon,action:"tap",count:s.taps-f.hits,segments:s.taps,fill:f.hits/s.taps};
  }
  function pull(v,emit){
    const f=v.fight;
    f.jerk=v.impact=v.age;
    emit("scratch",0,v.level.actors.at(-1).lane);
  }
  function advance(v,emit){
    const f=v.fight,{stages,jerk,leap}=v.level.contest;
    f.index++;f.hits=0;f.held=null;f.stageAt=v.age;
    if(f.index<stages.length){
      if(f.index===jerk)pull(v,emit);
      else emit("latch");
    }else if(f.rescue){
      f.shove=f.start=v.age;
      f.end=v.age+leap;
      v.gap=1;
      emit("strike");
    }else{
      v.blocked=true;
      v.seal=v.impact=v.age;
      v.gap=0;
      emit("hit");
    }
  }
  function press(v,out,key,emit){
    const f=v.fight,s=v.level.contest.stages[f.index];
    if(v.age>=f.end)return;
    if(out!==(f.rescue && !!s) || s?.stop || f.held){
      if(v.age-f.fault<.13)return;
      f.fault=v.age;
      f.end-=v.level.soft?.14:.26;
      f.held=null;
      if(!s)v.gap=1;
      pull(v,emit);
    }else if(!s || s.hold){
      f.held={at:v.age,key};
      emit("track",out);
    }else if(++f.hits===s.taps)advance(v,emit);
    else emit("brake");
  }
  function tick(v,before,emit){
    const f=v.fight,level=v.level,ghost=level.actors.at(-1);
    const {stages}=level.contest;
    if(v.blocked)return v.age>=Math.max(level.duration,v.impact+.72)?"next":null;
    const s=stages[f.index];
    const until=Math.min(v.age,f.end);
    if(!s){
      // The guest passes the sill during the shove. Only the player
      // can close the door, even if the ghost is on the ground.
      if(!v.entered.length && v.age>=f.shove+.24){
        v.entered.push(level.actors[0]);v.entryTimes.push(v.age);
        emit("safe",level.actors[0]);
      }
      if(before<f.shove+.45 && v.age>=f.shove+.45)emit("fall",0,ghost.lane);
      if(!f.launched && v.age>=f.end-.52){
        f.launched=true;emit("rush",ghost.role,ghost.lane);
      }
      if(f.held && v.entered.length && !isFinite(v.seal)){
        v.gap=Math.max(0,v.gap-Math.max(0,until-Math.max(before,f.shove+.24))/.41);
        if(v.gap<=1e-6){v.gap=0;v.seal=v.age;f.held=null;emit("latch");}
      }
    }else{
      const part=s.stop?(until-f.stageAt)/s.stop:s.hold?(f.held?(until-f.held.at)/s.hold:0):f.hits/s.taps;
      f.progress=(f.index+clamp(part))/stages.length;
      const yank=Math.exp(-5*Math.max(0,v.age-f.jerk-.1));
      const target=f.rescue ? .63+.31*f.progress-.33*yank : .57-.46*f.progress+.35*yank;
      const step=(v.age-before)*(v.age-f.jerk<.2?4.4:2);
      v.gap+=Math.sign(target-v.gap)*Math.min(step,Math.abs(target-v.gap));
      if(part>=1){advance(v,emit);return;}
    }
    if(v.age>=f.end){
      if(isFinite(v.seal)){
        v.impact=v.age;v.blocked=true;emit("hit");
      }else{
        v.caught={...ghost,at:v.age};
        emit("caught",v.caught);
      }
    }
  }
  return {plan,begin,cue,press,tick};
})();
if(typeof module!=="undefined")module.exports=ShrineStruggle;

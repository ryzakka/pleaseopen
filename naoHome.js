// A stop is credited only once the leaves meet. The spirit inside the car
// and the girl outside it leave no adult reflection on the wet floor.
const NaoHome=(()=>{
  const stride=typeof module==="undefined"?Stride:require("./stride.js");
  const goal=25;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function route(random=Math.random,soft=false){
    // Five groups with a guaranteed mixture, a safe first lesson and no
    // long series of identical decisions. Preserve the 12 metre crossing.
    const line=[];
    let hall=-1,role=-1;
    for(let group=0;group<5;group++){
      const bag=["tenant","trail","trail","double","mask"];
      for(let n=0;n<5;n++){
        const j=line.length,d=j/(goal-1);
        const type=bag.splice(j?Math.floor(random()*bag.length):0,1)[0];
        const real=type==="tenant"||type==="trail";
        hall=(hall+1+Math.floor(random()*3))%4;
        role=(role+1+Math.floor(random()*6))%7;
        const lane=random()<.5?-1:1;
        const start=.54,at=start+4.35+random()*1.65;
        const person={kind:"person",role,lane,start,at,condition:"normal",
          path:stride.course(start,at,at-start,16,0,1,0,true)};
        const catchAt=at+(1.78-.77*d+random()*.18)*(soft?1.36:1);
        const behind=type==="trail",from=behind?start+1.32:start;
        const end=behind?catchAt:at;
        const girl={kind:"twin",start:from,at:end,lane:-lane,
          path:stride.course(from,end,end-from,16,5,1,0,true)};
        line.push({type,real,person,girl,at,catchAt,hall,floor:2+j*2,
          wait:.91+random()*.32,window:(j?2.65-1.18*d:4.8)*(soft?1.35:1),
          fire:clamp((j-6)/17),turn:n===3&&group%2===1,voice:random()<.52});
      }
    }
    line.find((c,i)=>i>=2&&c.real&&!c.turn).reply=true;
    return line;
  }
  function begin(random,soft=false){
    const line=route(random,soft);
    return {line,call:line[0],age:0,time:0,index:0,saved:0,phase:"intro",open:0,
      floor:1,elapsed:0,shake:0,soft};
  }
  function phase(v,name){v.phase=name;v.time=0}
  function arrive(v,emit){
    v.call=v.line[v.index];v.floor=v.call.floor;
    v.open=v.elapsed=v.crossed=0;v.shake=.3;
    phase(v,"look");emit("bell");
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");arrive(v,emit)}
    else if(v.phase==="ending"){emit("cut");phase(v,"done")}
  }
  function fail(v,emit,reason){
    v.reason=reason;phase(v,"breach");emit("cut");emit("behindDad");
  }
  function enabled(v,left){
    if(v.phase==="look")return v.time>=v.call.wait;
    return !left&&v.phase==="visit"&&v.open===1;
  }
  function press(v,emit,left=false){
    if(!enabled(v,left))return;
    if(v.phase==="look"){
      if(left){
        if(!v.call.real)return fail(v,emit,"impostor");
        phase(v,"visit");emit("open");return;
      }
      if(v.call.real)return fail(v,emit,"abandonedResident");
    }else if(!v.crossed)return fail(v,emit,"abandonedResident");
    v.from=v.open;phase(v,"closing");emit("close");
  }
  function tick(v,dt,emit){
    if(v.phase==="lost"||v.phase==="done")return;
    const last=v.time,t=v.time+=dt,c=v.call;
    const cue=(at,key)=>{if(last<at&&t>=at)emit(key)};
    v.age+=dt;v.shake=Math.max(0,v.shake-dt*2);
    switch(v.phase){
      case "intro":
        cue(.4,"ring");cue(3.42,"turn");cue(5.32,"exit");cue(8.56,"bell");cue(11.8,"knocks");cue(15.64,"copyVoice");
        if(t>=21.4)arrive(v,emit);
        break;
      case "look":
        v.open=.56*clamp(t/.78);
        cue(.04,"rattle");cue(.61,c.voice?"copyVoice":"breath");
        cue(c.wait,"tap");
        if(t>=c.wait+c.window)fail(v,emit,"late");
        break;
      case "visit":
        v.open=.56+.44*clamp(t/.5);
        v.elapsed=t;
        for(const a of c.type==="trail"?[c.person,c.girl]:[c.person]){
          if(t<a.start||last>=a.at)continue;
          const pose=a.path.sample(t);
          if(Math.floor(pose.contacts)>Math.floor(a.path.sample(last).contacts))emit("foot",a,pose);
        }
        if(c.type==="trail")cue(c.at-.62,"copyVoice");
        if(!v.crossed&&t>=c.at){v.crossed=1;emit("board",c.person)}
        if(t>=c.catchAt)fail(v,emit,"late");
        break;
      case "closing":
        v.open=v.from*(1-clamp(t/.84));
        if(t>=.84){
          v.saved++;
          if(v.saved===goal){phase(v,"ending");emit("cut");emit("bell")}
          else{phase(v,"travel");v.span=c.turn?3.9:2.25;emit("travel",v.span,v.line[v.index+1].floor)}
        }
        break;
      case "travel":
        v.floor=Math.round(c.floor+2*clamp(t/v.span));
        if(c.turn){cue(.54,"behindDad");cue(1.72,"rush");cue(2.06,"snap")}
        if(t>=v.span){v.index++;arrive(v,emit)}
        break;
      case "breach":
        cue(.64,"rush");cue(.85,"insideStrike");
        if(t>=2.58)phase(v,"lost");
        break;
      case "ending":
        cue(.4,"open");cue(2.7,"breath");cue(6.35,"exit");cue(9.45,"close");
        cue(11.17,"slam");cue(12.8,"breath");cue(14.6,"cry");cue(18.15,"knocks");
        if(t>=22)phase(v,"done");
    }
  }
  return {begin,route,tick,skip,enabled,press,release(){},goal};
})();
if(typeof module!=="undefined")module.exports=NaoHome;

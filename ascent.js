// Nao II. The lift rises independently of the twenty chapters of the Keeper.
const NaoAscent=(()=>{
  const stride=typeof module==="undefined"?Stride:require("./stride.js");
  const goal=5, threshold=3, beats=[.52,.95,1.42];
  function route(random){
    function shuffle(list){
      for(let i=list.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [list[i],list[j]]=[list[j],list[i]];
      }
      return list;
    }
    const types=["tenant",...shuffle(["mother","grip","ashes","guard"]),
      ...shuffle(["crawl","father","grip"]),"child",...shuffle(["runner","father"])];
    const clues=[0,1+Math.floor(random()*2),3+Math.floor(random()*2),5+Math.floor(random()*3),8];
    return types.map((type,i)=>{
      const floor=i<8?3+4*i+Math.floor(random()*4):i===8?40:42+(i-9)*4+Math.floor(random()*4);
      const clue=clues.indexOf(i);
      const end=(type==="child"?4.9:5.1-i*.245)+random()*.4;
      const knock=clue<0?null:(end-1.42-1.85+i*.065);
      const hall=type==="child"?3:type==="ashes"?1:[2,0,1,2,1,0][i%6];
      const lane=random()<.5?-1:1;
      const path=stride.course(0,end,end,16,i===0?0:i<5?3:5,1,.68,true);
      return {floor,type,clue,knock,end,hall,lane,path,taps:3+Math.floor(i/4)};
    });
  }
  function begin(random=Math.random){
    return {phase:"intro",time:0,age:0,line:route(random),index:-1,floor:1,open:0,saved:0};
  }
  function enter(v,phase){v.phase=phase;v.time=0}
  function travel(v,emit){
    v.from=v.floor;
    v.call=v.line[++v.index];
    v.to=v.call?.floor??50;
    v.duration=v.from===40?4.6:1.65+(v.to-v.from)*.17;
    v.open=v.beats=v.elapsed=0;
    enter(v,"travel");emit("travel",v.duration);
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");travel(v,emit)}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function close(v,emit){
    v.aperture=v.open;
    enter(v,"closing");emit("close");
  }
  function press(v,emit){
    if(v.phase==="visit")close(v,emit);
    else if(v.phase==="jam"){
      emit("tap");
      if(++v.hit===v.call.taps){emit("snap");close(v,emit)}
    }
  }
  function lose(v,emit){
    enter(v,"breach");emit("cut");emit("lost",v.call.type==="child"?"twin":"ash");
  }
  function tick(v,dt,emit){
    const phase=v.phase,prev=v.time,t=v.time+=dt,c=v.call;
    v.age+=dt;
    const at=x=>prev<x&&t>=x;
    switch(v.phase){
      case "intro":
        if(at(.1))emit("wind");
        if(at(4))emit("paper");
        if(at(7.8))emit("keys");
        if(t>=10)travel(v,emit);
        break;
      case "travel":{
        const u=Math.min(1,t/v.duration);
        v.floor=v.from+Math.round((v.to-v.from)*u*u*(3-2*u));
        if(v.from===40&&at(1.2))emit("call");
        if(at(v.duration-.48))emit("bell");
        if(t>=v.duration){
          emit("open");
          enter(v,c?"opening":"ending");
        }
        break;
      }
      case "opening":
        v.open=Math.min(1,t/.92);
        if(v.open===1){
          enter(v,"visit");
          if(c.type==="mother")emit("weep");
          if(c.type==="child")emit("child");
          if(c.type==="ashes")emit("crowd");
          if(c.type==="father")emit("call");
        }
        break;
      case "visit":
        if(c.knock!==null){
          for(const beat of beats)if(at(c.knock+beat))emit("echoTap");
          v.beats=beats.filter(x=>t>=c.knock+x).length;
          if(at(c.knock+beats[2]))v.saved++;
        }
        if(c.type==="ashes"&&at(1.4))emit("collapse");
        if(at(c.end-.68))emit("rush");
        break;
      case "closing":{
        const u=Math.min(1,t/.83);
        v.open=v.aperture*(1-u*u*(3-2*u));
        if(v.aperture===1&&at(.4)&&(c.type==="grip"||c.end-v.elapsed<.5)){
          v.open=.48;v.hit=0;v.budget=2.3-v.index*.046;
          enter(v,"jam");emit("jam");
        }else if(u===1){emit("rattle");enter(v,"sealed")}
        break;
      }
      case "jam":
        // A caught intruder lunges to the slit, but cannot cross until the latch fails.
        v.elapsed=Math.min(c.end-.04,v.elapsed+dt*5);
        v.open=.48-.32*v.hit/c.taps+.12*t/v.budget;
        if(t>=v.budget)lose(v,emit);
        break;
      case "sealed":
        if(t>=1.46)travel(v,emit);
        break;
      case "breach":
        if(t>=1.75)enter(v,"lost");
        break;
      case "ending":
        v.open=Math.min(1,t/.92)*Math.max(0,Math.min(1,(6.22-t)/.52));
        if(at(3.45))emit("knocks");
        if(at(5.7))emit("slam");
        if(at(6.3))emit("fall");
        if(at(7.2))emit("rush");
        if(at(8.2))emit("black");
        if(t>=13)enter(v,"done");
        break;
    }
    // Crossing the sill and the sound of each footfall use the rendered track.
    if(phase==="visit"||phase==="closing"&&v.aperture===1&&prev<.4){
      const before=c.path.sample(v.elapsed);
      v.elapsed+=phase==="visit"?dt:Math.min(dt,.4-prev);
      const now=c.path.sample(v.elapsed);
      if(Math.floor(now.contacts)>Math.floor(before.contacts))emit("foot",c,now);
      if(!now.left)lose(v,emit);
    }
  }
  return {goal,threshold,begin,route,skip,press,tick};
})();
if(typeof module!=="undefined")module.exports=NaoAscent;

// The fourth knock. The same switch sends a reply and drives the doors.
// A round is scored only if the first reply was correct, even after a rescue.
const NaoBelow=(()=>{
  const stride=typeof module==="undefined"?Stride:require("./stride.js");
  const goal=8,rescues=3;
  function unlocked(books,chapter,testing){
    return testing||books.slice(0,chapter).every(book=>book.best!=null);
  }
  function route(random){
    function shuffle(a){
      for(let i=a.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    }
    const counts=[3,4,...shuffle([3,2,3,random()<.5?4:5]),...shuffle([4,3])];
    const cast=shuffle(["tenant","guard","crawl","grip","runner","mother","father","ashes"]);
    return counts.map((n,i)=>{
      const knocks=[.46+random()*.24];
      while(knocks.length<n){
        const late=knocks.length===3&&n===4;
        knocks.push(knocks.at(-1)+(late?.75:.43)+random()*.27);
      }
      const listen=knocks.at(-1)+.54;
      const window=2.65-i*.16;
      const end=listen+window;
      const path=stride.course(0,end,end,16,4,1,.52,true);
      return {knocks,listen,end,path,window,type:cast[i],hall:1+(i%2),
        lane:random()<.5?-1:1,taps:4+Math.floor(i/3),
        flicker:i>1&&random()<.35};
    });
  }
  function begin(random=Math.random){
    return {phase:"intro",age:0,time:0,saved:0,chances:rescues,index:-1,open:0,line:route(random)};
  }
  function enter(v,phase){v.phase=phase;v.time=0}
  function next(v,emit){
    if(++v.index===goal){enter(v,"ending");emit("ring");return}
    v.call=v.line[v.index];
    v.elapsed=v.beats=v.hit=v.lastTap=v.lunge=0;
    v.mistake=false;
    enter(v,"opening");emit("open");
  }
  function skip(v,emit){
    if(v.phase==="intro"){emit("cut");next(v,emit)}
    else if(v.phase==="ending"){emit("cut");enter(v,"done")}
  }
  function jam(v,emit){
    if(v.chances===0)return lose(v,emit);
    v.chances--;
    v.mistake=true;
    v.lunge=v.elapsed;
    v.hit=0;v.budget=2.45-v.index*.072;
    enter(v,"jam");emit("rush");emit("jam");
  }
  function close(v,emit){
    v.aperture=v.open;
    if(!v.mistake)v.saved++;
    enter(v,"closing");emit("close");
  }
  function press(v,emit){
    if(v.phase==="listen")return jam(v,emit);
    if(v.phase==="jam"){
      emit("tap");
      if(++v.hit===v.call.taps){emit("snap");close(v,emit)}
      return;
    }
    if(v.phase!=="answer")return;
    v.hit++;v.lastTap=v.time;emit("tap");
    if(v.hit>3||v.hit>1&&v.call.knocks.length!==3)jam(v,emit);
  }
  function lose(v,emit){
    enter(v,"breach");emit("cut");emit("lost","ash");
  }
  function tick(v,dt,emit){
    const prev=v.time,t=v.time+=dt,c=v.call;
    v.age+=dt;
    const at=x=>prev<x&&t>=x;
    switch(v.phase){
      case "intro":
        if(at(.08))emit("fall");
        if(at(1.6))emit("ring");
        if(at(5))emit("radio");
        if(t>=9)next(v,emit);
        break;
      case "opening":
        v.open=Math.min(1,t/.92);
        if(v.open===1)enter(v,"listen");
        break;
      case "listen":
      case "answer":{
        const before=c.path.sample(v.elapsed);
        v.elapsed+=dt;
        const now=c.path.sample(v.elapsed);
        if(Math.floor(now.contacts)>Math.floor(before.contacts))emit("foot",c,now);
        if(v.phase==="listen"){
          for(const beat of c.knocks)if(at(beat)){v.beats++;emit("echoTap")}
          if(t>=c.listen){enter(v,"answer");emit("release")}
        }else{
          const target=c.knocks.length===3?3:1;
          if(v.hit===target&&(t-v.lastTap>=.44||now.left===0))close(v,emit);
          else if(now.left===0){
            if(v.hit)jam(v,emit);else lose(v,emit);
          }
        }
        break;
      }
      case "jam":{
        const rush=Math.min(1,t/.4);
        v.elapsed=v.lunge+(c.end-v.lunge)*rush;
        v.open=1-rush*.5-.31*v.hit/c.taps+.12*t/v.budget;
        if(t>=v.budget)lose(v,emit);
        break;
      }
      case "closing":{
        const u=Math.min(1,t/.83);
        v.open=v.aperture*(1-u*u*(3-2*u));
        v.elapsed=Math.min(c.end,v.elapsed+dt);
        if(u===1){enter(v,"sealed");emit("rattle")}
        break;
      }
      case "sealed":
        if(at(.5))emit(v.mistake?"strain":"keys");
        if(t>=1.8)next(v,emit);
        break;
      case "breach":
        if(t>=1.75)enter(v,"lost");
        break;
      case "ending":
        if(at(3.5))emit("radio");
        if(at(7.2))emit("breath");
        for(const beat of [11.4,11.88,12.36,13.35])if(at(beat))emit("echoTap");
        if(at(13.35))emit("turn");
        if(t>=16.7)enter(v,"done");
        break;
    }
  }
  return {goal,rescues,unlocked,route,begin,skip,press,tick};
})();
if(typeof module!=="undefined")module.exports=NaoBelow;

// Kiri no Yado. Each wing has two rooms without living guests. The
// unoccupied screens and the cursed one trade places on every run.
const Inn=(()=>{
  const rhythm=typeof module==="undefined"?{challengePattern}:require("./cadence.js");
  function route(soft=false,random=Math.random){
    const rooms=[],ghosts=[],guests=[];
    function mix(items){
      for(let i=items.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [items[i],items[j]]=[items[j],items[i]];
      }
      return items;
    }
    function draw(bag,count){
      if(!bag.length)bag.push(...mix(Array.from({length:count},(_,i)=>i)));
      return bag.pop();
    }
    const omens=mix(["rafters","returning","blackout"]);
    let previous="";
    for(let wing=0;wing<3;wing++){
      const counts=mix([1,2,2,wing===2?1:2,0,0]);
      const haunted=counts.indexOf(0);
      // Keep a quiet room before the first forced attack and space the wings.
      const slot=2+Math.floor(random()*3);
      [counts[slot],counts[haunted]]=[counts[haunted],counts[slot]];
      if(!wing && counts[0]===0){
        const guest=counts.findIndex(n=>n);
        [counts[0],counts[guest]]=[counts[guest],0];
      }
      const chased=mix(counts.flatMap((n,i)=>n && (wing || i)?[i]:[])).slice(0,wing+1);
      for(const [i,n] of counts.entries()){
        const floor=rooms.length+1,heat=(floor-1)/17;
        const odd=i===slot?omens[wing]:null;
        const ghost=odd || chased.includes(i) || (!n && random()<.7);
        const side=random()<.5?-1:1;
        const actors=[];
        let at=.6;
        for(let j=0;j<n;j++){
          const start=at,role=draw(guests,8);
          const panic=ghost && j===n-1;
          at=start+(panic?1.53:2.13)*(1-.22*heat)*(soft?1.3:1);
          actors.push({kind:"H",role,lane:(j?-1:1)*side,start,at,move:panic?"panic":"quiet",panic});
          at+=.19;
        }
        if(ghost){
          const role=draw(ghosts,4);
          const duration=n?.98-.59*heat:2.14-.62*heat;
          actors.push({kind:"G",role,lane:-side,start:n?at-1.33:.35,
            at:(n?at-.19:0)+duration+(soft?.58:0),scare:random()<.5?"ambush":"rush"});
        }
        const l={inn:true,number:(wing+1)*100+i+1,floor,hour:wing,heat,actors,soft,
          hall:random()<.5?2:3,approach:soft?1.1:1.64,departure:.55,wind:0,odd,
          dark:!odd && wing>0 && random()<.23};
        if(odd){
          l.pattern=rhythm.challengePattern(17,{},"inn",soft,random,wing/2,previous);
          previous=l.pattern.signature;
        }
        rooms.push(l);
      }
    }
    return rooms;
  }
  return {route};
})();
if(typeof module!=="undefined")module.exports=Inn;

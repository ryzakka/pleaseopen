// Kiri no Yado. Each wing has two rooms without living guests. The
// unoccupied screens and the cursed one trade places on every run.
const Inn=(()=>{
  const rhythm=typeof module==="undefined"?{challengePattern}:require("./cadence.js");
  // The clock is a fraction of the walk. Both the camera and the sound
  // cues use it, so a skipped frame cannot lose a knock or play it twice.
  const scares={
    keys:[[.11,"keys"],[.32,"keys"],[.47,"run"],[.68,"scream"]],
    crawl:[[.08,"drag"],[.29,"scratch"],[.46,"run"],[.69,"impact"]],
    drowned:[[.09,"drops"],[.32,"dark"],[.54,"dark"],[.65,"gasp"]],
    porter:[[.11,"bell"],[.28,"laugh"],[.52,"run"],[.7,"impact"]],
    guests:[[.08,"crowd"],[.41,"run"],[.64,"slam"]],
    paper:[[.13,"knock"],[.27,"paper"],[.43,"knock"],[.61,"scratch"],[.69,"slam"]]
  };
  function cues(l,before,t,emit){
    const {kind,lane}=l.passage;
    for(const [u,cue] of scares[kind]){
      const at=u*l.approach;
      if(before<at && at<=t)emit("passage",{cue,lane:kind==="paper"&&u>.4?-lane:lane});
    }
  }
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
          const role=draw(ghosts,8);
          const duration=n?.98-.59*heat:2.14-.62*heat;
          actors.push({kind:"G",role,lane:-side,start:n?at-1.33:.35,
            at:(n?at-.19:0)+duration+(soft?.58:0),scare:random()<.5?"ambush":"rush"});
        }
        const l={inn:true,number:(wing+1)*100+i+1,floor,hour:wing,heat,actors,soft,
          hall:random()<.5?2:3,approach:soft?1.1:1.64,departure:.55,wind:0,odd,
          dark:!odd && wing>0 && random()<.23};
        if(odd){
          l.pattern=rhythm.challengePattern(19,{},"inn",soft,random,wing/2,previous);
          previous=l.pattern.signature;
        }
        rooms.push(l);
      }
    }
    // Leave the introduction and the approach to a cursed door quiet.
    // Every incident has at least one clear stretch before the next one.
    const kinds=mix(Object.keys(scares));
    const count=random()<.5?4:5;
    for(const i of mix(rooms.map((_,i)=>i))){
      if(!i || rooms[i].odd || rooms[i-1].passage || rooms[i+1]?.passage)continue;
      rooms[i].passage={kind:kinds.pop(),lane:random()<.5?-1:1};
      rooms[i].approach=3.1+random()*.45;
      if(kinds.length===Object.keys(scares).length-count)break;
    }
    // Convert sightings into real pursuits, without adding more noisy walks.
    // Preserve the first two approaches and leave room between two chases.
    const roles={keys:4,crawl:5,drowned:6,porter:7,guests:7,paper:4};
    const pool=mix(rooms.filter(l=>l.floor>2 && l.passage));
    const first=pool[0];
    const pursuer=l=>roles[l.passage.kind];
    const second=random()<.36 && pool.find(l=>Math.abs(first.floor-l.floor)>=4 &&
      pursuer(l)!==pursuer(first));
    let last="";
    for(const l of [first,second].filter(Boolean)){
      const pattern=rhythm.challengePattern(19,{},"barricade",soft,random,l.heat,last);
      last=pattern.signature;
      l.chase={
        start:l.approach*(.23+.08*random()),
        window:(1.68-.45*l.heat+.12*random())*(soft?1.38:1),
        actor:{kind:"G",role:pursuer(l),lane:l.passage.lane,scare:random()<.5?"ambush":"rush"},
        pattern
      };
    }
    return rooms;
  }
  function hit(role,scare){
    return [.21,.13,.39,.29][role]+(scare==="ambush"?.14:0);
  }
  return {route,cues,hit};
})();
if(typeof module!=="undefined")module.exports=Inn;

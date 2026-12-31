// Shinjō. A reflection identifies the impostor before its physical lunge.
// One lift second is one actor second. Motion and footsteps use the shared floor grid.
const Office = (() => {
  const stride=typeof module==="undefined" ? Stride : require("./stride.js");
  const sheets = ["shinjoCargo","shinjoStaff","shinjoRear","shinjoShift","shinjoBack","shinjoRooms","shinjoFear"];
  const incidents = {typing:0, copier:2, phones:5, archive:3, watchers:6, reverse:1};
  function route(soft, random=Math.random, sealTime=.56) {
    const take = deck => deck.splice(Math.floor(random()*deck.length),1)[0];
    const available = Array.from({length:48},(_,i)=>i+2);
    const floors = [50,...Array.from({length:24},()=>take(available)).sort((a,b)=>b-a)];
    // Two whole casts plus six distinct extras, four of whom lead a jam.
    const roles=Array.from({length:12},(_,i)=>i);
    const extras=roles.slice();
    const escorts=Array.from({length:4},()=>{
      const role=take(extras.filter(id=>id!==4 && id!==6));
      extras.splice(extras.indexOf(role),1);
      return role;
    });
    const roster=[];
    const loadedSet=random()<.5 ? 1 : 2;
    let sets=0;
    function employee(previous) {
      if(!roster.length)roster.push(...(sets++<2 ? roles : extras));
      const role=take(roster.filter(id=>id!==previous));
      roster.splice(roster.indexOf(role),1);
      return role;
    }
    const pool = [], events=Object.keys(incidents);
    const schedule = new Map();
    for(let i=2;i<24;i+=4) schedule.set(i+Math.floor(random()*2),take(events));
    const levels=[];
    const counts=[1];
    const jams=new Set([4,8,16,20].map(i=>i+Math.floor(random()*2)));
    const props=[];
    for(let i=0;i<2;i++) {
      const pair=["briefcase","trolley"];
      props.push(take(pair),pair[0]);
    }
    const parties=[...Array(9).fill(1),...Array(8).fill(2),0,0,0];
    for(let i=1;i<25;i++) counts.push(jams.has(i) ? 1 : take(parties));
    for (const [i,floor] of floors.entries()) {
      const side=random()<.5 ? 1 : -1, actors=[], heat=i/24;
      const incident=schedule.get(i), jam=jams.has(i);
      const count=counts[i], hostile=jam || !count || i>0 && (i===24 || random()<.41+.48*heat);
      if(!pool.length)pool.push(0,1,2,3,4,5,6,7);
      const hall=incident ? incidents[incident] : i===0 ? 0 : i===1 ? 1 : take(pool);
      const level={floor,hall,side,actors,officeEvent:incident,
        ambience:["rain","rain","relay","paper","vent","neon","rain","cooler"][hall]};
      let at=4.5+random()*.41-.88*heat;
      for(let j=0;j<count;j++) {
        if(j)at+=1.57-.27*heat+random()*.26;
        const role=jam ? escorts.pop() : employee(actors[0]?.role);
        // Either worker also travels empty-handed in the other rotation.
        const cargo=sets!==loadedSet ? null : role===6 ? "briefcase" : role===4 ? "trolley" : null;
        actors.push({kind:"H",cast:18,role,at,cargo,lane:(j ? -side : side)*.58});
      }
      if(jam) {
        const kind=props.pop(), cart=kind==="trolley";
        // As the employee crosses the light curtain, the other visitor
        // draws back. Closing before that point leaves the employee behind.
        const launch=at-sealTime, toss=at+.32;
        const impact=toss+(cart ? 1.08 : .76), release=impact+.24;
        const deadline=release+5+(soft?1.8:0);
        level.wedge={kind,fault:"office",launch,toss,impact,release,deadline,
          needed:12,strokes:[],end:Infinity,lastTap:-Infinity};
        const left=cart ? 7 : 5;
        const approach=stride.course(0,launch,launch,stride.length-left);
        level.breach={kind:"M",cast:18,role:cart ? 4 : 6,lane:-side*.66,cargo:kind,
          at:deadline,approachPath:approach,remaining:left,reveal:Infinity};
      } else if(hostile) {
        const extra=soft ? .56 : 0;
        const reach=at+(count ? 1.57-.27*heat+random()*.26 : 0)+extra;
        const reveal=reach-(.94-.42*heat+extra);
        const tell=reach-(1.64-.48*heat+random()*.12+extra);
        const role=take(roles.filter(id=>!actors.some(a=>a.role===id)));
        level.breach={kind:"M",role,cast:18,lane:(count===1 ? -side : side)*.58,
          at:reach,reveal,tell,tellEnd:tell+.55-.14*heat+(soft?.13:0)};
      }
      if(level.breach)actors.push(level.breach);
      for(const actor of actors) {
        if(!actor.approachPath)actor.track=stride.course(0,actor.at,actor.at);
      }
      levels.push(level);
    }
    levels.push({floor:1,hall:8,side:1,actors:[]});
    return levels;
  }
  function pose(a,time) {
    const attack=time>=a.reveal;
    const approach=a.approachPath?.sample(time);
    const path=a.track && time>=a.track.start ? a.track.sample(time) : null;
    const left=path ? path.left : approach.left+a.remaining;
    const contacts=(approach?.contacts??0)+(path?.contacts??0);
    return {attack,distance:left/2,phase:contacts*2,
      distorted:attack || (time>=a.tell && time<a.tellEnd)};
  }
  function pursuit(a,path) {
    // Preserve the thrower's actual remaining distance and foot phase.
    a.track=path;
    a.reveal=path.clockAt(Math.min(3.7,path.steps*.62));
  }
  return {sheets,route,pose,incidents,pursuit};
})();
if(typeof module!=="undefined")module.exports=Office;

function updateOffice(prev) {
  const crossed=at=>prev<at && t>=at;
  const open=!isFinite(shut);
  if(crossed(opening))closeButton.disabled=false;
  const w=stop.wedge;
  if(w && open && t>=w.launch) {
    if(crossed(w.toss))fx.office(w.kind,Math.sign(stop.breach.lane));
    if(crossed(w.impact))fx.office(w.kind+"Hit",0);
    updateWedge(w,prev,t);
    if(t<w.impact)el("hint").textContent="";
  }
  if(open && stop.officeEvent) {
    if(crossed(.88))fx.office(stop.officeEvent,stop.side);
    if(crossed(1.84))fx.office("turn",stop.side);
  }
  for(const a of stop.actors) {
    if(a.at<=prev)continue;
    if(open && !stop.wedge && crossed(a.tell))fx.office("mirror",Math.sign(a.lane));
    if(open && crossed(a.reveal))fx.unmask(a.lane);
    const m=Office.pose(a,t);
    if(open && Math.floor(m.phase/2)!==Math.floor(Office.pose(a,prev).phase/2))
      fx.step(m.distance,a.lane,m.attack);
    if(crossed(a.at) && !blocked(a)) {
      if(a.kind!=="H")return catchPlayer(a);
      boardPassenger(a);
    }
  }
  if(open && index<2) {
    el("hint").textContent=index ? chapters[chapter].warning :
      t<stop.actors[0].at ? words.wait : words.descend;
  }
  if(t>=shut+closing)leaveLanding();
}

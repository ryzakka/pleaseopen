// Shinjō. A reflection identifies the impostor before its physical lunge.
// All time stamps use the lift clock (rate 1), including the cable jams.
const Office = (() => {
  const sheets = ["shinjoStaff","shinjoRear","shinjoRooms","shinjoFear"];
  const incidents = {typing:0, copier:2, phones:5, ceiling:3, watchers:6, reverse:1};
  function route(soft, random=Math.random) {
    const take = deck => deck.splice(Math.floor(random()*deck.length),1)[0];
    const available = Array.from({length:48},(_,i)=>i+2);
    const floors = [50,...Array.from({length:24},()=>take(available)).sort((a,b)=>b-a)];
    const roster = Array.from({length:30},(_,i)=>i%6);
    const pool = [], events=Object.keys(incidents);
    const schedule = new Map();
    for(let i=2;i<24;i+=4) schedule.set(i+Math.floor(random()*2),take(events));
    const levels=[];
    // One unambiguous passenger, then a lone impostor. A jam always
    // starts before the close key unlocks and never competes with a rescue.
    const counts = [1,0];
    const jams = new Set([4,12,20].map(i=>i+Math.floor(random()*2)));
    const parties = [...Array(9).fill(1),...Array(10).fill(2),0];
    for(let i=2;i<25;i++) counts.push(jams.has(i) ? 0 : take(parties));
    for (const [i,floor] of floors.entries()) {
      const side=random()<.5 ? 1 : -1, actors=[], heat=i/24;
      const incident=schedule.get(i), jam=jams.has(i);
      const count=counts[i], hostile=!count || i>1 && (i===24 || random()<.41+.48*heat);
      if(!pool.length)pool.push(0,1,2,3,4,5,6,7);
      const hall=incident ? incidents[incident] : i===0 ? 0 : i===1 ? 1 : take(pool);
      const level={floor,hall,side,actors,officeEvent:incident,
        ambience:["rain","rain","relay","paper","vent","neon","rain","cooler"][hall]};
      let at=4.5+random()*.41-.88*heat;
      for(let j=0;j<count;j++) {
        if(j)at+=1.52-.24*heat;
        actors.push({kind:"H",cast:18,role:take(roster),at,lane:j ? -side*.58 : side*.58});
      }
      if(hostile) {
        const extra=soft ? .56 : 0;
        const reach=count ? at+1.92-.63*heat+extra : at+.28+extra;
        const reveal=jam ? .81 : reach-1.26+.78*heat-extra;
        const lane=count===1 ? -side : side;
        const ghost={kind:"M",role:Math.floor(random()*6),cast:18,lane:lane*.61,
          at:reach,reveal,rushAt:reveal,tell:jam ? .42 : Math.max(1.03,reveal-2.12)};
        if(jam) {
          const release=reveal+.55, deadline=release+5+(soft?1.8:0);
          ghost.at=deadline;
          level.wedge={kind:"cable",launch:reveal,release,deadline,needed:12,
            strokes:[],end:Infinity,lastTap:-Infinity};
        }
        level.breach=ghost;
        actors.push(ghost);
      }
      levels.push(level);
    }
    levels.push({floor:1,hall:8,side:1,actors:[]});
    return levels;
  }
  function pose(a,time) {
    const attack=time>=a.reveal;
    const left=a.at-time;
    const distance=a.track && time>=a.track.start ? a.track.sample(time).left/2 :
      left+(a.kind==="H"?0:Math.max(0,Math.min(left,a.at-a.reveal))*.48);
    return {attack,distance,phase:(time+Math.max(0,time-(a.reveal??Infinity))*.67)*5.4};
  }
  return {sheets,route,pose,incidents};
})();
if(typeof module!=="undefined")module.exports=Office;

function updateOffice(prev) {
  const crossed=at=>prev<at && t>=at;
  const open=!isFinite(shut);
  if(crossed(opening))closeButton.disabled=false;
  if(stop.wedge && t>=stop.wedge.launch && open) updateWedge(stop.wedge,prev,t);
  if(open && stop.officeEvent) {
    if(crossed(.88))fx.office(stop.officeEvent,stop.side);
    if(crossed(1.84))fx.office("turn",stop.side);
  }
  for(const a of stop.actors) {
    if(a.at<=prev)continue;
    if(open && crossed(a.tell))fx.office("mirror",stop.side);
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
    el("hint").textContent=index ? (t>=stop.breach.tell ? chapters[chapter].warning : "") :
      t<stop.actors[0].at ? words.wait : words.descend;
  }
  if(t>=shut+closing)leaveLanding();
}

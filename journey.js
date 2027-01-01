// A separate, unscored visit. Nothing here writes a campaign slot or film.
const Journey=(()=>{
  const id=19;
  const ready=(order,book)=>order.length===19 && (book.testing || order.every(book.cleared));
  const length={opening:2.25,approach:7.2,listen:11.6,closing:2.4,travel:2.6,walk:82,tribute:82};
  function visit(order,library,expected){
    return order.map((c,index)=>{
      const good=library.get(c,true), bad=library.get(c,false);
      // Transport records and the shop retain a best, not a last run.
      // A real surviving tape always takes priority over an inferred cast.
      const saved=expected(c);
      const tape=saved===true ? good??bad : bad??good;
      const people=tape?.people??[];
      const bonded=people.find(p=>p.bond && people.some(q=>q.name===p.bond.other));
      const visitor=people.find(p=>!p.safe && (p===bonded || p.name===bonded?.bond.other))
        ??people.find(p=>!p.safe)??bonded??people.find(p=>p.age<13)??people[0];
      const partner=bonded && (visitor===bonded ? people.find(p=>p.name===bonded.bond.other) :
        visitor?.name===bonded.bond.other ? bonded : null);
      return {c,index,visitor,partner,missing:visitor ? !visitor.safe : saved===false};
    });
  }
  function begin(){
    return {index:0,stage:"intro",time:0,age:0,held:0,step:0};
  }
  function enter(v,stage){
    v.stage=stage; v.time=0; v.held=0; v.step=0;
    return stage;
  }
  function press(v,key){
    if(key==="open" && v.stage==="waiting")return enter(v,"opening");
    if(key==="close" && v.index<19){
      if(v.stage==="thanks")return enter(v,"closing");
      if(["opening","approach","listen"].includes(v.stage) && !v.held){
        v.held=1.9;
        return "hold";
      }
    }
    if(key==="exit" && v.stage==="leave")return enter(v,"walk");
  }
  function tick(v,dt){
    // Give the full subtitle its time even after a premature close.
    if(!v.held || v.stage==="opening")v.time+=dt;
    v.age+=dt;
    v.held=Math.max(0,v.held-dt);
    switch(v.stage){
      case "intro":if(v.time>=8)return enter(v,"waiting");break;
      case "opening":if(v.time>=length.opening && !v.held)return enter(v,"approach");break;
      case "approach":if(v.time>=length.approach)return enter(v,"listen");break;
      case "listen":
        if(v.time>=length.listen && !v.held)return enter(v,v.index===19?"leave":"thanks");
        break;
      case "closing":if(v.time>=length.closing)return enter(v,"travel");break;
      case "travel":
        if(v.time>=length.travel){v.index++;return enter(v,v.index===19?"knocks":"waiting")}
        break;
      case "knocks":if(v.time>=3.4)return enter(v,"waiting");break;
      case "walk":if(v.time>=length.walk)return enter(v,"tribute");break;
      case "tribute":if(v.time>=length.tribute)return enter(v,"end");break;
    }
  }
  return {id,ready,visit,begin,press,tick,length};
})();
if(typeof module!=="undefined")module.exports=Journey;

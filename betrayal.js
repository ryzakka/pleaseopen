// A failed rescue can branch only after a previous loss. The helper
// keeps their biography and their original place in the human roster.
// Both attackers reach the sill together, with one collision deadline.
const Betrayal = (() => {
  const lens=typeof module==="undefined" ? Perspective : require("./entrances.js").Perspective;
  const unit=x=>Math.min(1,Math.max(0,x));
  const ease=x=>unit(x)**2*(3-2*unit(x));
  const shove=1.42, separate=1.97, caught=2.18, cross=3.34;
  function decide(c,missed,rate,random=Math.random) {
    if (!c?.friend || c.kind!=="help" || c.decided) return;
    c.decided=true;
    if (!missed || random()>=.4) return;
    const rise=cross+1.05+random()*.74;
    const leap=rise+1.07;
    const land=leap+(c.soft ? .63 : .46);
    const entry=land+(c.soft ? 1.53 : 1.01);
    c.betrayal={rise,leap,land,entry};
    c.safe=c.hit+cross;
    c.danger=c.hit+entry;
    c.human.at=c.safe*rate;
    c.friend.captured=true;
    c.spirit.at=c.danger*rate;
    c.spirit.rushAt=(c.hit+leap)*rate;
    c.spirit.reveal=(c.hit+rise+.57)*rate;
    c.spirit.returned=c.worker ? "pitBetrayal" : "betrayal";
  }

  function escape(age) {
    const run=unit((age-separate)/(cross-separate));
    const plane=lens.approach(run*(.58+.42*run),294);
    return {...plane, run, x:plane.height*(.29-.18*ease(run))};
  }

  // Depth keeps increasing during the jump. Height off the floor is a
  // separate arc so the landing cannot make either figure recede.
  function rush(c,age,helper) {
    const {rise,leap,land,entry}=c.betrayal;
    const offset=helper ? 0 : .064;
    const air=unit((age-leap-offset)/(land-leap));
    const charge=unit((age-land-offset)/(entry-land-offset));
    const far=helper ? 244 : 220;
    const near=helper ? 415 : 382;
    const jump=lens.approach(air,far,{...lens.lift,height:near});
    const plane=charge ? lens.approach(charge*(.32+.68*charge),near) : jump;
    const wake=ease((age-rise+.1)/.83);
    const lane=helper ? -.18-.044*wake : -.09+.32*wake;
    const x=lane*plane.height*(1-.27*charge);
    const lift=4*air*(1-air)*plane.height*(c.soft ? .08 : .34);
    return {...plane,x,lift,air,charge};
  }
  return {decide,escape,rush,shove,separate,caught,cross};
})();
if (typeof module!=="undefined") module.exports=Betrayal;

// Registered pairs through the shove and bite, then individual bodies.
// The throw and the runner's first footfall are separate in cell four.
const betrayalFrames={
  betrayal:[
    [47,2,234,314],[346,3,268,316],[625,12,316,308],[941,35,158,280],
    [42,316,257,319],[371,323,221,312],[631,366,307,270],[946,413,306,222],
    [14,786,289,147],[330,710,283,227],[641,636,278,301],[958,649,283,289],
    [35,937,260,316],[335,989,284,265],[651,973,263,281],[976,936,250,318],
    [1099,0,155,316]
  ],
  pitBetrayal:[
    [39,1,260,337],[330,2,278,343],[625,17,352,323],[939,29,157,285],
    [45,343,262,333],[352,363,263,300],[638,368,288,294],[939,415,315,262],
    [22,797,285,153],[335,728,269,224],[655,677,248,276],[960,695,270,259],
    [25,949,271,265],[337,1009,263,245],[654,976,236,278],[939,953,309,301],
    [1099,5,155,354]
  ]
};
function betrayalSprite(name,n) {
  return [art[name],...betrayalFrames[name][n]];
}

function queueBetrayal(add,c,m) {
  const a=m.a, name=c.spirit.returned, b=c.betrayal;
  const shake=c.soft ? 0 : 1;
  function pose(n,x,plane,ratio,lean,light,lift=0) {
    add(plane.feet,()=>{
      ctx.translate(x,plane.feet);
      ctx.rotate(lean*shake);
      const h=ratio*plane.height;
      // The stretched boot and recoiling helmet share a column in the
      // industrial strip. Separate their outlines at the empty diagonal.
      if (c.worker && (n===2 || n===3)) {
        const [,,w,srcH]=betrayalFrames[name][n];
        const k=h/srcH;
        const edge=n===2 ? [[0,0],[305,0],[305,170],[352,276],[352,323],[0,323]]
          : [[0,0],[157,0],[157,285],[51,285],[0,184]];
        ctx.beginPath();
        for(const [x,y] of edge) ctx.lineTo((x-w/2)*k,(y-srcH)*k);
        ctx.closePath();
        ctx.clip();
      }
      sprite(betrayalSprite(name,n),0,0,h,light,ctx,null,lift);
    });
  }
  if (a<Betrayal.caught) {
    const track=smooth((a+.85)/3.03);
    const plane=Perspective.approach(track,88,{...Perspective.lift,height:229});
    const crawl=Math.sin(m.stride*Math.PI);
    pose(14,-plane.height*(.28+.032*crawl),plane,.64,.054*crawl,.36+.48*track,
      shake*plane.height*.018*crawl*crawl);
    if (a<Betrayal.shove) return false; // Regular fall and helping hand.
    if (a<Betrayal.separate) {
      const n=a<1.62 ? 0 : a<1.81 ? 1 : 2;
      const twist=smooth((a-1.55)/.4);
      pose(n,5-13*twist,Perspective.atHeight(294),[.97,.95,.91][n],
        -.065*twist,.95);
      return true;
    }
    const recoil=smooth((a-Betrayal.separate)/(Betrayal.caught-Betrayal.separate));
    pose(3,-78-9*recoil,Perspective.atHeight(287-37*recoil),.92,-.09*recoil,.92);
  } else if (a<b.rise) {
    const n=a<2.44 ? 4 : a<2.79 ? 5 : a<3.06 ? 6 : 7;
    const pull=smooth((a-Betrayal.caught)/.83);
    const bite=Math.sin((a-2.44)*18)*Math.exp(-Math.abs(a-2.44)*3);
    const plane=Perspective.atHeight(250-6*pull);
    const struggle=n===7 ? .035*Math.sin(9*a) : .056*bite;
    pose(n,-72+37*pull,plane,[1.02,.86,.75,.51][n-4],struggle,.91-.27*pull);
  } else {
    // Both bodies arise from the same spot, separating before takeoff.
    for (const helper of [false,true]) {
      const plane=Betrayal.rush(c,a,helper);
      const {x,air,lift,charge}=plane;
      const wake=a-b.rise;
      const stagger=.032*Math.sin(wake*17);
      const n=air===0 ? (helper ? wake<.2 ? 8 : wake<.48 ? 9 : wake<.81 ? 10 : 11 : 14)
        : helper ? (air<1 || charge>.47 ? 12 : 13) : (air<1 || charge>.34 ? 15 : 14);
      const ratios=[.33,.47,.69,.55,c.worker ? .62 : .71,.51,.63,.78];
      // Keep planted hands within the view as the bodies cross the sill.
      const rise=Math.max(0,plane.feet-514)*.82;
      const spring=air>0 && air<1 ? .045*Math.sin(air*Math.PI) : stagger;
      const landing=charge>0 ? Math.sin(12*charge)*Math.exp(-8*charge)*16*shake : 0;
      pose(n,x,plane,ratios[n-8],helper ? spring : -spring,
        .73+.27*smooth(wake/.55),lift+rise-landing);
    }
  }
  if (a<Betrayal.cross) {
    const p=Betrayal.escape(a);
    add(p.feet,()=>betrayalRunner(ctx,c,a,p.x,p.feet,p.height));
  }
  return true;
}

function betrayalRunner(g,c,age,x,feet,h) {
  const step=(age-Betrayal.separate)*6.6;
  const frame=step<1 ? betrayalSprite(c.spirit.returned,16) : rescueRun(c,step-1);
  const beat=c.soft ? 0 : Math.sin(step*Math.PI/2);
  g.save();
  g.translate(x+h*.012*beat,feet);
  g.rotate(.03*beat);
  sprite(frame,0,0,h,.95,g,null,h*.017*beat*beat);
  g.restore();
}

function betrayalAudio(c,prev,age) {
  const {rise,leap,land}=c.betrayal;
  const cross=at=>prev<at && age>=at;
  if (cross(1.58)) fx.scuff(c.side);
  if (cross(1.82)) fx.gasp(-c.side);
  if (cross(Betrayal.caught)) fx.drag(-c.side);
  if (cross(2.44)) fx.snap();
  if (cross(3.06)) fx.drop();
  if (age>Betrayal.separate && age<Betrayal.cross && Math.floor(prev*5)!==Math.floor(age*5))
    fx.step(Betrayal.cross-age,c.side,true);
  if (cross(rise)) fx.wetStep(1,-c.side);
  if (cross(rise+.46)) fx.unmask(-c.side);
  if (cross(leap-.23)) fx.leap("coil",c.side);
  if (cross(leap)) fx.leap("jump",-c.side);
  if (cross(land)) fx.leap("land",c.side);
  if (cross(land+.34)) fx.rush();
}

// Frame the actual returning helper and the original attacker in both cuts.
function betrayalPortrait(g,name,w,h,age,soft) {
  const zoom=soft ? 0 : smooth((age-.08)/.27);
  const tremor=soft ? 0 : Math.sin(21*age)*.02;
  g.save();
  g.translate(w/2,h/2);
  for (const helper of [false,true]) {
    const frame=betrayalSprite(name,helper ? 12 : 15);
    const size=h*(helper ? 1.46+zoom*.65 : 1.35+zoom*.46);
    const x=h*(helper ? -.17+.15*zoom : .22+.24*zoom);
    const top=(name==="pitBetrayal" ? .27 : .24)*size;
    g.save();
    g.translate(x,0);
    g.rotate(helper ? tremor : -tremor);
    sprite(frame,0,size-top,size,1.1,g);
    g.restore();
  }
  g.restore();
}

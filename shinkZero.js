// Car 00 is seen through the same moving leaf as the normal train. All four
// scenes share a longitudinal position, with distinct arcs across the aisle.
const zeroProps=[
  [3,35,414,284],[493,43,310,301],[854,16,380,339],
  [120,360,172,448],[454,360,358,448],[855,360,392,448],
  [8,822,397,415],[425,820,401,420],[834,819,420,428]
];
function zeroProp(g,id,x,y,size,angle=0,alpha=1){
  ventFigure(g,[art.shinkObjects,...zeroProps[id]],x,y,size,angle,alpha);
}
function zeroAisle(g,v,w,h){
  const a=Shink.actor(v), scene=a.scene, lane=a.lane;
  const reveal=smooth((v.age-.88)/(v.intro-1.2));
  const roll=reduced?0:Math.sin(v.age*5)*.012;
  const air=v.air, arc=Math.sin(air*Math.PI);
  const cross=v.phase==="cross", slam=cross?smooth(v.elapsed/.16):0;
  const collision=1-smooth((v.age-v.bumpAt)/.21);
  g.save();g.translate(w/2,h/2);
  if(!reduced){
    const scale=1.07+.06*arc+.025*collision;
    g.rotate(roll+(scene===2?.034*arc:0));g.scale(scale,scale);
  }
  g.translate(-w/2,-h/2);
  ventStill(g,scene,art.shinkZero,w,h);
  g.restore();
  // A band of darkness runs down the length of the car before take-off.
  const outage=reduced?0:Math.sin(Math.PI*smooth((v.age-v.intro+.54)/.44));
  g.fillStyle="rgba(3,5,9,"+(.11+.71*outage)+")";g.fillRect(0,0,w,h);
  if(scene===1){
    for(const side of [-1,1]){
      const drop=smooth((v.age-(side===lane?.84:1.26))/.65);
      zeroProp(g,side===1?4:3,w*(.5+side*.36),h*(-.27+drop*.39-air*.36),h*.53,roll*7,.84);
    }
  }
  const p=v.progress+(1-v.progress)*slam;
  const d=.18+.22*p+.67*p*p;
  const arcHeight=[.22,.12,.26,.18][scene];
  const climb=smooth((p-.875)/.125);
  const height=h*d*(.69+.11*arc+.24*climb+.33*slam+.044*collision);
  const inverted=scene===1?1-smooth(air/.86):0;
  const drift=lane*arc*[.035,.14,.245*Math.sin(air*4.6),-.17][scene];
  const x=w*(.5+drift+.045*lane*p+.11*(1-v.open)*(1-slam))+h*roll;
  const floor=.39+.78*d;
  // A landing bends the knees. The figure braces against the seal and
  // raises its head over the prompt while covering the final two steps.
  const brace=smooth((air-.66)/.34);
  const y=h*(floor-arc*arcHeight-.24*inverted-.17*brace-.075*climb-.07*slam)-height*.5;
  const col=slam>.45 || climb>.78?2:v.landed?3:air>.46?2:air>.055?1:0;
  const side=art.shinkVault.width/4;
  const sprite=[art.shinkVault,col*side+4,scene*side+5,side-8,side-10];
  g.save();g.translate(x,y);g.scale(lane,1);
  const twist=reduced?0:arc*[.13,-.1,.32,-.25][scene]+roll*2;
  g.rotate(inverted*Math.PI+twist);
  ventFigure(g,sprite,0,0,height,0,.35+.65*reveal);
  g.restore();

  if(scene===0 || scene===2){
    // Dishes rise against gravity. The cases instead fall out of the racks.
    const dining=scene===0;
    for(let i=0;i<3;i++){
      const side=i%2?lane:-lane, u=smooth((v.age-.92-.26*i)/.69);
      const rush=smooth((v.age-v.intro+.29-i*.09)/.57);
      const id=dining?[1,0,1][i]:[2,5,2][i];
      const y=dining?.78-.38*u+.08*i+.36*rush:.06+.61*u*u+.43*rush;
      zeroProp(g,id,w*(.5+side*(.33-.14*u+.64*rush)),y*h,
        w*(.1+.14*u+.33*rush)*(dining?.64:1),
        reduced?0:side*(u*.75+rush*3.4),u*(1-rush));
    }
  }else if(scene===3){
    for(const side of [-1,1]){
      const part=smooth((v.age-v.intro+.87+(side===lane?.24:0))/.65);
      g.save();g.translate(w/2,0);g.scale(-side,1);
      const x=w*(-.55-.43*part);
      g.globalAlpha=.83;
      g.drawImage(art.shinkObjects,...zeroProps[part>.48?7:6],x,0,w*.56,h);
      g.restore();
    }
  }
}

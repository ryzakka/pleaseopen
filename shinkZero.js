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
// Full silhouettes have unequal bounds (especially the sideways dive).
// Keep the original aspect ratios. The close-ups use a regular 4 x 4 grid.
const zeroFrames=[
  [14,45,271,259],[285,10,362,287],[588,0,370,226],[961,25,293,287],
  [28,316,260,317],[350,313,269,320],[642,314,268,319],[989,314,240,319],
  [29,658,275,290],[337,634,237,323],[624,634,327,327],[963,634,250,356],
  [20,1025,277,191],[303,1018,286,213],[634,1023,271,219],[946,1010,269,237]
];
// Only the path across the frame varies. The simulation still owns depth,
// including lost time on a mistake and the last two steps at the door.
function zeroMotion(v,soft=false){
  const {scene,lane}=v.car.actors[0];
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const t=v.air, arc=Math.sin(t*Math.PI), p=v.progress;
  const reveal=ease((v.age-.88)/(v.intro-1.2));
  const slam=v.phase==="cross"?ease(v.elapsed/.16):0;
  const near=ease((p-.875)/.125);
  const strike=1-ease((v.age-v.bumpAt)/.23);
  const hit=v.age-v.throwAt-.185;
  const recoil=hit>=0 && hit<.25 ? Math.sin(Math.PI*hit/.25) : 0;
  let dx,y,size,col,angle=0;
  switch(scene){
    case 0: { // Brace on the seat, spring across the aisle, catch on one hand.
      dx=.34-.50*ease(t/.79)+.16*ease((t-.75)/.25);
      size=.19+.26*t*t;
      y=.52-.09*reveal-.21*arc+.16*t*t;
      col=t<.13?0:t<.38?1:t<.76?2:3;
      angle=-.14*arc;
      break;
    }
    case 1: { // Hands stay on the roof as the head swings below them.
      const pull=Math.sin(4*Math.PI*t);
      dx=.15*(1-t)+.066*pull;
      size=.19+.47*p+.13*p*p;
      y=.24*(1-t)+size*.5+.018*pull;
      col=[0,1,2,3,1,2,3][Math.min(6,Math.floor(t*7))];
      angle=.12*pull;
      break;
    }
    case 2: { // Duck behind the bags, then shoulder through alternating gaps.
      const stride=Math.sin(3*Math.PI*t);
      dx=.085*(1-t)+.18*stride;
      size=.17+.18*p+.39*p*p;
      y=.48+.072*reveal+.04*t-.06*arc+.019*Math.sin(6*Math.PI*t);
      col=[0,1,2,1,2,3][Math.min(5,Math.floor(t*6))];
      angle=-.17*stride;
      break;
    }
    case 3: { // Pull along the floor from the bunk and rear up at the seal.
      const lift=ease((t-.76)/.24);
      dx=.39*(1-ease(t/.69))+.037*Math.sin(4*Math.PI*t);
      size=.12+.26*p+.09*lift;
      y=.635+.026*t-.135*lift-.014*Math.sin(5*Math.PI*t);
      col=[0,1,0,2,1,2,3][Math.min(6,Math.floor(t*7))];
      break;
    }
  }
  // Keep the cropped edge of the bust outside the portal, even on recoil.
  // The light at first contact hides the cut to the reverse angle.
  if(v.landed){
    const reach=.5+.5*Math.cos((v.budget-v.limit-v.flight)*1.85*2*Math.PI);
    size=(scene===1?.96:1.105)+.145*near+.12*slam+(soft?0:.052*strike);
    dx=(scene===2?.085:.05)*(1-reach)*(v.blows%2?-1:1);
    y=scene===1?size*.5-.075:1.05-size*.5;
    angle=(scene===1?.16:.075)*(reach-.5)+.09*recoil;
    col=slam>.25?2:recoil>.2?3:strike>.23?2:reach<.47?1:0;
  }
  const x=.5+lane*dx+.13*(1-v.open)*(1-slam);
  const targetY=y+size*(scene===1?.07:scene===3 && !v.landed?0:-.21);
  return {x,y,size,col,angle:soft?0:angle,targetY,reveal,slam};
}
if(typeof module!=="undefined")module.exports={zeroMotion};

function zeroFigure(g,v,w,h,outage){
  const {scene,lane}=Shink.actor(v);
  const m=zeroMotion(v,reduced);
  const i=scene*4+m.col;
  const side=art.shinkClash.width/4;
  const sprite=v.landed?[art.shinkClash,Math.ceil(m.col*side)+2,Math.ceil(scene*side)+2,
    Math.floor(side)-4,Math.floor(side)-4]:[art.shinkAttack,...zeroFrames[i]];
  g.save();g.translate(w*m.x,h*m.y);g.scale(lane,1);
  if(!v.landed && scene!==1){
    const contact=scene===0?1-Math.sin(v.air*Math.PI):1;
    g.fillStyle="rgba(0,0,0,"+.54*contact+")";
    g.beginPath();g.ellipse(0,h*m.size*.47,h*m.size*.48,h*.015,0,0,Math.PI*2);g.fill();
  }
  g.rotate(m.angle);
  if(!v.landed && (i===1 || i===2)){
    // The reaching hand sits above the trailing boot in the atlas.
    const [,sx,sy,sw,sh]=sprite;
    const k=h*m.size/sh;
    const edge=x=>(x-sx-sw/2)*k;
    const line=y=>(y-sy-sh/2)*k;
    const far=edge(i===1?sx:sx+sw);
    g.beginPath();g.moveTo(far,line(sy));g.lineTo(edge(581),line(sy));
    g.lineTo(edge(581),line(145));g.lineTo(edge(651),line(214));
    g.lineTo(edge(651),line(sy+sh));g.lineTo(far,line(sy+sh));g.clip();
  }
  ventFigure(g,sprite,0,0,h*m.size,0,(.18+.82*m.reveal)*(1-.87*outage));
  g.restore();
}
function zeroAisle(g,v,w,h){
  const a=Shink.actor(v), scene=a.scene, lane=a.lane;
  const roll=reduced?0:Math.sin(v.age*5)*.012;
  const air=v.air, arc=Math.sin(air*Math.PI);
  const collision=1-smooth((v.age-v.bumpAt)/.21);
  g.save();g.translate(w/2,h/2);
  if(!reduced){
    const scale=1.07+.06*arc+.025*collision;
    g.rotate(roll+(scene===2?.034*arc:0));g.scale(scale,scale);
  }
  g.translate(-w/2,-h/2);
  ventStill(g,scene,art.shinkZero,w,h);
  g.restore();
  // A band of darkness runs down the length of the car before the rush.
  const outage=reduced?0:Math.sin(Math.PI*smooth((v.age-v.intro+.54)/.44));
  g.fillStyle="rgba(3,5,9,"+(.11+.71*outage)+")";g.fillRect(0,0,w,h);
  if(scene===1){
    for(const side of [-1,1]){
      const drop=smooth((v.age-(side===lane?.84:1.26))/.65);
      zeroProp(g,side===1?4:3,w*(.5+side*.36),h*(-.27+drop*.39-air*.36),h*.53,roll*7,.84);
    }
  }
  zeroFigure(g,v,w,h,outage);
  if(scene===0 && air<.12){
    // Let the dining booth hide the crouching conductor until he springs.
    g.save();g.beginPath();
    g.rect(lane===1?w*.6:0,h*.525,w*.4,h*.48);g.clip();
    g.translate(w/2,h/2);
    if(!reduced){g.rotate(roll);g.scale(1.07,1.07);}
    g.translate(-w/2,-h/2);ventStill(g,scene,art.shinkZero,w,h);
    g.restore();g.fillRect(lane===1?w*.6:0,h*.525,w*.4,h*.48);
  }

  if(scene===0 || scene===2){
    // Dishes rise against gravity. The cases instead fall out of the racks.
    const dining=scene===0;
    for(let i=0;i<3;i++){
      const side=i%2?lane:-lane, u=smooth((v.age-.92-.26*i)/.69);
      const rush=dining?smooth((v.age-v.intro+.29-i*.09)/.57):smooth((air-i*.07)/.42);
      const id=dining?[1,0,1][i]:[2,5,2][i];
      const y=dining?.78-.38*u+.08*i+.36*rush:.06+(.49+i*.045)*u*u+.5*rush;
      zeroProp(g,id,w*(.5+side*(.33-(dining?.14:.27)*u+.64*rush)),y*h,
        w*(.1+.14*u+.33*rush)*(dining?.64:1),
        reduced?0:side*(u*.75+rush*3.4),u*(1-rush));
    }
  }else if(scene===3){
    for(const side of [-1,1]){
      const part=smooth((v.age-v.intro+.36+(side===lane?.57:0))/.65);
      g.save();g.translate(w/2,0);g.scale(-side,1);
      const x=w*(-.55-.43*part);
      g.globalAlpha=.83;
      g.drawImage(art.shinkObjects,...zeroProps[part>.48?7:6],x,0,w*.56,h);
      g.restore();
    }
  }
}

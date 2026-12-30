// All positions inside the hatch use a square, 540-unit opening. Preserve
// the same reach and contact points on a phone and a landscape display.
function ventSprite(fear,row,col) {
  const sheet=fear?art.ventFear:art.ventCast;
  const size=sheet.width/(fear?4:5);
  const x=Math.round(size*col), y=Math.round(sheet.height*row/4);
  return [sheet,x+3,y+3,Math.floor(size)-6,Math.floor(sheet.height/4)-6];
}
function ventStill(g,tile,img=art.ventFilm,w=960,h=480) {
  const sw=img.width/2, sh=img.height/2;
  const scale=Math.max(w/(sw-5),h/(sh-5)), cw=w/scale,ch=h/scale;
  g.drawImage(img,sw*(tile%2+.5)-cw/2,sh*((tile>>1)+.5)-ch/2,cw,ch,0,0,w,h);
}
function ventFigure(g,rect,x,y,h,angle=0,alpha=1) {
  const w=h*rect[3]/rect[4];
  g.save();
  g.translate(x,y);
  g.rotate(angle);
  g.globalAlpha*=alpha;
  g.drawImage(...rect,-w/2,-h/2,w,h);
  g.restore();
}
function ventPhoto(g,killer) {
  const {width:w,height:h}=g.canvas;
  ventStill(g,killer?1:0,art.ventRooms,w,h);
  g.fillStyle="#07070877";
  g.fillRect(0,0,w,h);
  ventFigure(g,ventSprite(!!killer,killer?.role??0,killer?3:4),w*.5,h*.55,h*1.13);
}
function ventKey(canvas) {
  const g=canvas.getContext("2d");
  g.clearRect(0,0,192,192);
  g.save();
  g.beginPath();g.roundRect(0,0,192,192,25);g.clip();
  g.drawImage(art.ventFrame,1340,520,230,230,0,0,192,192);
  const grad=g.createLinearGradient(0,0,30,192);
  ["#dec2a1","#6b6056","#211e1a","#483b30","#100c0b"].forEach((c,i)=>grad.addColorStop(i/4,c));
  g.fillStyle=grad;g.globalAlpha=.63;g.fillRect(0,0,192,192);g.globalAlpha=1;
  g.fillStyle="#120f0d";g.fillRect(14,15,164,160);
  g.fillStyle="#ffb463";g.shadowColor="#ff4c00";g.shadowBlur=15;
  g.fill(new Path2D("M52 37H140L96 73ZM52 155H140L96 119Z"));
  for(let i=0;i<3;i++)g.fillRect(42,80+i*13,108,6);
  g.restore();
}

const ductView=(()=>{
  function shadow(g,x,y,w,h,strength) {
    g.save();g.translate(x,y);g.scale(w,h);
    const pool=g.createRadialGradient(0,0,0,0,0,1);
    pool.addColorStop(0,"#010104");pool.addColorStop(1,"#01010400");
    g.fillStyle=pool;g.globalAlpha*=strength;g.fillRect(-1,-1,2,2);g.restore();
  }
  // Reuse the painted track and its actual worn edges for the sliding slats.
  let cover;
  function grille(g,closed) {
    if(closed<=0)return;
    if(!cover) {
      cover=document.createElement("canvas");cover.width=cover.height=540;
      const b=cover.getContext("2d");
      b.fillStyle="#06060886";b.fillRect(0,0,540,540);
      for(let i=0;i<15;i++){
        const y=i*36;
        b.drawImage(art.ventFrame,425+(i*67)%298,21,510,38,0,y,540,24);
        b.fillStyle="#100e0b";b.fillRect(0,y+22,540,4);
        b.fillStyle="#cfb99958";b.fillRect(0,y+2,540,1.4);
      }
      for (const x of [0,524]) b.drawImage(art.ventFrame,404,86,24,740,x,0,16,540);
      b.drawImage(art.ventFrame,398,865,870,49,0,506,540,34);
    }
    g.drawImage(cover,0,(closed-1)*540);
  }
  function light(g,v,age) {
    const r=v.room;
    const pulse=Math.exp(-Math.pow((age-r.flicker)*9,2));
    const fear=v.phase==="assist" || v.phase==="caught";
    const dip=reduced?0:.04*Math.sin(age*3)+pulse*.68+(fear?.15*Math.sin(age*17):0);
    const shade=g.createRadialGradient(274,265,45,270,270,355);
    shade.addColorStop(0,"#060709");
    shade.addColorStop(1,"#000002");
    g.globalAlpha=Vent.unit(.17+dip);
    g.fillStyle=shade;g.fillRect(0,0,540,540);
    g.globalAlpha=1;
    const edge=g.createRadialGradient(270,280,153,270,270,373);
    edge.addColorStop(0,"#08040700");edge.addColorStop(1,"#000006d9");
    g.fillStyle=edge;g.fillRect(0,0,540,540);
    if(!reduced) {
      for(let i=1;i<=28;i++){
        g.fillStyle=i%3?"#e4d3b047":"#b9b9b599";
        g.fillRect((i*113+age*8)%540,(i*271+age*(6+i%9))%540,1.45,1.45);
      }
    }
  }
  function person(g,v,age) {
    const r=v.room;
    if (!r.actor || v.safe) return;
    const walk=Vent.unit((age-.68)/(r.reach-.68)), step=walk*5;
    const at=age-r.reach;
    const reach=smooth((at-.16)/.78);
    const pull=v.phase==="pull"?smooth((age-v.since)/.86):0;
    const effort=v.taps/Math.max(1,r.need);
    const lift=v.failed ? -smooth((age-v.dropAt)/.52) :
      pull+(1-pull)*effort*.18;
    const shiver=v.phase==="assist" && !reduced ? Math.sin(age*19) : 0;
    const h=127+walk*129+reach*66+lift*(v.failed?107:236);
    const x=270+r.side*(Math.sin(walk*Math.PI)*39+lift*169)+shiver*4;
    const y=95+walk*214+reach*15+lift*(v.failed?159:301)-Math.abs(Math.sin(step*Math.PI))*5;
    const col=walk<1 ? Math.floor(step)%2 : at<.35 ? 2 : at<.71 ? 3 : 4;
    const alpha=smooth((age-.45)/.73)*(v.failed ? 1+lift : 1);
    shadow(g,x-12,95+walk*350,h*.49,38,.86*alpha);
    const rot=.032*Math.sin(step*Math.PI)+lift*.23+shiver*.021;
    ventFigure(g,ventSprite(false,r.actor.role,col),x,y,h,rot,alpha);
    if (reach>0) {
      const grip=smooth((at-.4)/.55)*(v.failed?1+lift:1);
      // Hands rise from below the near edge and meet the visitor's wrists.
      for(const right of [0,1]){
        const sign=right?1:-1;
        const handX=x+sign*h*.278;
        const handY=y+h*.071;
        const size=360+pull*96;
        ventFigure(g,ventSprite(true,3,right*2+Number(at>=.95&&!v.failed)),
          handX+sign*18,handY+size*.33+265*(1-grip),size,-sign*.16,grip);
      }
    }
  }
  function spirit(g,v,age) {
    const r=v.room, a=r.spirit;
    if(!a)return;
    const lone=r.kind==="lone";
    const start=lone?.58:r.reach+(r.kind==="grab"?.27:1.12);
    if(age<start)return;
    const chase=smooth((age-start)/(lone?r.reach-start:1.2));
    const lunge=Vent.unit((age-v.attack)/r.margin);
    const rush=lunge*lunge;
    const near=Vent.pursuit(v,age);
    const phase=age*9;
    const sway=reduced?0:Math.sin(phase);
    const mouth=lone && a.move===1 && age<v.attack-.12;
    const jump=a.move===2 ? Math.sin(lunge*Math.PI) : 0;
    const wall=a.move===0 ? Math.sin(chase*Math.PI) : 0;
    const drift=r.side*((lone?0:92)*chase*(1-rush)+wall*153);
    const x=270+drift+sway*(lunge*12+4);
    const y=100+chase*(lone?160:69)+near*61+rush*(lone?50:114)-jump*45;
    const h=125+chase*(lone?147:88)+near*100+rush*405+jump*90;
    shadow(g,x,y+h*.37,h*.51,h*.18,.9);
    const col=lunge>.31||near>.35 ? 2 : chase>.9||lunge>0 ? 1 : 0;
    const rect=mouth?ventSprite(false,a.role,Math.floor(phase*.7)%2):ventSprite(true,a.role,col);
    ventFigure(g,rect,x,y,h,wall*r.side*.84+sway*.045,smooth((age-start)/.36));
    if(v.phase==="closing" && v.shut>v.attack-.65) {
      const u=smooth((age-v.shut-.12)/.56);
      ventFigure(g,ventSprite(true,a.role,3),270,266,488,.03,u);
    }
  }
  function draw(v,practice) {
    const g=busFrame.getContext("2d"), w=busFrame.width, h=busFrame.height;
    const size=Math.min(w*.89,h*.845);
    const top=h*.5-size*.5, left=(w-size)*.5;
    const age=v.age, elapsed=age-v.since;
    const shut=v.phase==="closing";
    const impact=shut&&v.room.spirit&&v.shut>v.attack-.65?Math.exp(-Math.abs(elapsed-.72)*11):0;
    const tremor=reduced?0:impact*10+(v.phase==="assist"?2.4:.45);
    g.save();
    g.fillStyle="#0a0807";g.fillRect(0,0,w,h);
    if(v.phase==="travel"){
      const f=Vent.unit(elapsed/1.52), z=reduced?1:1.04+f*.47;
      g.translate(w/2,h/2);
      g.scale(z,z);
      g.translate(-w/2,reduced?-h/2:-h/2+Math.sin(elapsed*9)*9);
      ventStill(g,1,art.ventFilm,w,h);
      g.fillStyle="#050407";
      g.globalAlpha=1-smooth(f*5)*smooth((1-f)*5);
      g.fillRect(0,0,w,h);
      g.restore();
      return;
    }
    // Extend the wooden joists above and below the hatch on tall screens.
    if(h>size*1.15){
      g.drawImage(art.ventFrame,0,0,375,936,0,0,w,h);
      g.fillStyle="#05040860";g.fillRect(0,0,w,h);
    }
    g.translate(left+Math.sin(age*69)*tremor,top+Math.sin(age*87)*tremor);
    g.scale(size/540,size/540);
    const edge=Math.max(266,left*540/size+6);
    g.drawImage(art.ventFrame,0,0,430,941,-edge,-48,edge,636);
    g.drawImage(art.ventFrame,1241,0,431,941,540,-48,edge,636);
    g.drawImage(art.ventFrame,430,0,811,941,0,-48,540,636);
    g.save();
    g.beginPath();g.rect(0,0,540,540);g.clip();
    ventStill(g,v.room.hall,art.ventRooms,540,540);
    spirit(g,v,age);
    person(g,v,age);
    light(g,v,age);
    const closed=practice??(shut?smooth(elapsed/.47):1-smooth(age/.62));
    grille(g,closed);
    g.restore();
    if(v.phase==="assist" && practice==null){
      g.fillStyle="#090807";g.fillRect(90,502,360,9);
      g.fillStyle="#efab64";g.fillRect(90,503,360*Vent.unit(1-elapsed/v.room.window),6);
    }
    g.restore();
    if(v.phase==="caught"){
      const u=reduced?1:smooth(elapsed/.23);
      g.fillStyle="rgba(8,3,3,"+u+")";g.fillRect(0,0,w,h);
      ventFigure(g,ventSprite(true,v.room.spirit.role,3),w*.5,h*.5,
        Math.min(w*1.2,h*1.4)*(.65+.35*u),reduced?0:Math.sin(age*46)*.05,u);
      g.globalAlpha=smooth((elapsed-.79)/.6);
      g.fillStyle="#030203";g.fillRect(0,0,w,h);g.globalAlpha=1;
    }
  }
  return {draw};
})();
function renderVent(v,practice) {
  ductView.draw(v,practice);
}

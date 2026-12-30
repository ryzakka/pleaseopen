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
function ventKey(canvas,action) {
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
  if(action==="pull"){
    g.fillStyle="#b6decd";g.shadowColor="#61a282";
    g.fill(new Path2D("M68 150 L40 104 Q33 88 48 91 L66 107 V60 Q72 48 79 60 V93 H85 V45 Q92 32 99 45 V91 H105 V52 Q112 39 119 52 V95 H125 V69 Q132 55 139 69 V117 L126 150Z"));
    g.shadowBlur=0;g.fillStyle="#17302a";
    g.fill(new Path2D("M83 123 L102 102 L121 123 H109 V141 H95 V123Z"));
    g.restore();
    return;
  }
  g.fill(new Path2D(action==="open"?"M52 66H140L96 30ZM52 126H140L96 162Z":"M52 37H140L96 73ZM52 155H140L96 119Z"));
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
  const ppm=540/Vent.hatch.width;
  function climbing(ghost,role,col) {
    const sheet=ghost?art.ventBreach:art.ventRise;
    const size=sheet.width/4;
    return [sheet,Math.round(size*col)+1,Math.round(size*role)+1,Math.floor(size)-2,Math.floor(size)-2];
  }
  // The recessed steel throat is in front of everything in the ward.
  // Once a hand crosses the upper plane its sprite can cover these rails.
  function throat(g) {
    const inset=270*Vent.hatch.rim/(Vent.hatch.eye+Vent.hatch.rim);
    g.save();
    for(let n=0;n<4;n++) {
      g.save();
      g.beginPath();
      g.moveTo(0,0);g.lineTo(540,0);g.lineTo(540-inset,inset);g.lineTo(inset,inset);
      g.clip();
      g.drawImage(art.ventFrame,422,22,810,38,0,0,540,inset);
      const shade=g.createLinearGradient(0,0,0,inset);
      shade.addColorStop(0,"#120d0a70");shade.addColorStop(.87,"#040304ed");shade.addColorStop(1,"#000");
      g.fillStyle=shade;g.fillRect(0,0,540,inset);
      g.fillStyle=n>1?"#c0a68198":"#c0a68148";g.fillRect(0,0,540,1.7);
      g.restore();
      g.translate(540,0);g.rotate(Math.PI/2);
    }
    g.restore();
  }
  function hands(g,x,y,size,grip,held) {
    for(const sign of [-1,1]){
      const s=286+size*.24, hand=ventSprite(true,3,(sign>0?2:0)+Number(held));
      const wrist=y+size*.065+(1-grip)*295;
      g.save();
      g.translate(x+sign*size*.29,wrist);
      g.rotate(-sign*.22);
      g.globalAlpha=grip;
      // Continue the cuff off the bottom of the screen in portrait mode.
      g.drawImage(hand[0],hand[1],hand[2]+hand[4]-13,hand[3],13,-s/2,s*.76,s,920);
      g.drawImage(...hand,-s/2,-s*.23,s,s);
      g.restore();
    }
  }
  function ambush(role,col) {
    const s=art.ventAmbush.width/3;
    return [art.ventAmbush,s*col+3,s*role+4,s-6,s-8];
  }
  // The fingers pass in front of the shoulder, the sleeve stays behind
  // the victim. Anchor to the survivor even when the player fights back.
  function claw(g,v,x,y,size,grip) {
    const side=v.room.side;
    const tilt=side*(.22+.12*Math.sin(v.age*5));
    const span=size*.48;
    g.save();
    g.translate(x+side*size*.25,y-size*(.43-.18*grip));
    g.rotate(tilt);
    shadow(g,0,span*.30,span*.27,span*.25,.86);
    g.beginPath();
    g.ellipse(0,span*.33,span*.35,span*.32,0,0,Math.PI*2);
    g.clip();
    ventFigure(g,ambush(v.room.spirit.role,2),0,0,span);
    g.restore();
  }
  // At the last instant the descending rail catches the tips of the
  // fingers. Pull them under the rail again before the latch engages.
  function snagged(g,v,closed,elapsed) {
    const reach=smooth((elapsed-.12)/.13)*(1-smooth((elapsed-.29)/.13));
    if(!reach)return;
    g.save();
    g.translate(270+v.room.side*93,closed*540-28);
    g.rotate(Math.PI+v.room.side*.12);
    g.beginPath();g.rect(-96,0,192,135);g.clip();
    ventFigure(g,ambush(v.room.spirit.role,2),0,103*reach-141,282);
    g.restore();
  }
  function person(g,v,age,edge) {
    const r=v.room;
    if(!r.actor || v.safe)return;
    const {feet,hands:palm,scale,reach,fall,pull,close}=Vent.height(v);
    const walking=r.entry==="walk";
    const walk=walking?Vent.unit((age-.68)/(r.reach-.68)):1, step=walk*5;
    const at=age-r.reach, role=r.actor.role;
    const shiver=v.phase==="assist" && !reduced ? Math.sin(age*19)*(v.room.need?.86:.22) : 0;
    const latch=smooth((age-v.snatch)/.18)*(1-smooth(pull/.39))*(1-fall);
    const recoil=Math.exp(-Math.max(0,age-v.jerk)*6);
    const fight=Vent.unit(1-(age-(v.lastTug??-1))/.19);
    const drag=(latch*(1-v.taps/Math.max(1,r.need))*19+recoil*32-fight*13)*(1-fall);
    const up=smooth(pull/Vent.climb.brace);
    const turn=smooth((pull-.90)/.51);
    const crawl=Vent.unit((pull-1.29)/(Vent.climb.clear-1.29));
    const stride=crawl*crawl*(1.65-.65*crawl);
    const alpha=(walking?smooth((age-.45)/.73):smooth(age/.16))*(1-fall);
    const x=270+r.side*(Math.sin(walk*Math.PI)*39+up*8+turn*71+stride*(edge+530))+shiver*4+r.side*drag*.62;
    const y=95+walk*204+close*120+reach*9+up*86+turn*26+stride*183+Math.sin(crawl*Math.PI*4)*10
      -Math.abs(Math.sin(step*Math.PI))*5-119*fall-drag;
    const size=ppm*scale*(.41+.39*walk+.12*reach-.10*up+.68*close);
    const angle=.032*Math.sin(step*Math.PI)+shiver*.021+r.side*drag*.004+r.side*(.08*turn+.24*stride);
    shadow(g,258,95+walk*350,132+feet*32,38+feet*31,.86*alpha/(1+feet*3));
    const release=v.phase==="closing"?1-smooth((age-v.shut)/.22):1;
    const grip=smooth((at-.38)/.57)*(1-fall)*(1-smooth((pull-.37)/.36))*release;
    const col=age<r.reveal ? Math.floor(walking ? step : 0)%2 : at<.35 ? 2 : at<.68 ? 3 : 4;
    if(palm<Vent.deck) {
      const frame=pull>=.36 ? climbing(false,role,0) : ventSprite(false,role,col);
      ventFigure(g,frame,x,y,size,angle,alpha);
      if(latch>0)claw(g,v,x,y,size,latch);
      if(grip>0)return ()=>hands(g,x,y,size,grip,at>=.94&&!v.failed&&(v.source!=null || pull>0 || Vent.progress(v)>.01));
      return;
    }
    // Pin each palm to the near sill as the torso changes direction.
    // Only leave the opening sideways after the knee has come through.
    return ()=>{
      const brace=smooth((pull-.54)/.18);
      const pose=pull<.61?0:pull<1.08?1:pull<1.44?2:3;
      const out=smooth((pull-1.28)/.30);
      const span=ppm*(.91+.16*turn+.27*out);
      const wide=size+(span-size)*brace;
      const anchor=y+(552-y-wide*.355)*brace*(1-turn);
      shadow(g,x,526+stride*117,wide*.57,99,.85);
      g.save();
      if(pose<2) {
        // Both feet still hang behind the steel. Leave the palms free
        // on either side, and uncover the centre when the knee lands.
        const half=wide*.222;
        g.beginPath();
        g.rect(-540,-540,1620,1620);
        g.rect(x-half,524,half*2,480);
        g.clip("evenodd");
      }
      const dip=14*Math.sin(Math.PI*smooth((pull-.71)/.33));
      g.translate(x,anchor+dip-wide*.074*turn*(1-out));
      g.scale(r.side,1);
      ventFigure(g,climbing(false,role,pose),0,0,wide,angle*r.side);
      g.restore();
      if(grip>0)hands(g,x,y+size*.11,size,grip,true);
    };
  }
  function spirit(g,v,age) {
    const r=v.room, a=r.spirit;
    if(!a)return;
    const lone=r.kind==="lone";
    const waiting=lone && r.entry!=="walk";
    const start=lone ? .58 : r.reach+(r.kind==="grab"?.27:1.12);
    if(!waiting && age<start)return;
    const z=Vent.height(v,true);
    const chase=waiting?1:smooth((age-start)/(lone?r.reach-start:1.2));
    const near=Vent.pursuit(v,age);
    const rush=lone?z.jump*z.jump:z.jump*(1.6-.6*z.jump);
    const bite=smooth((age-v.snatch)/.21);
    const scramble=smooth((age-v.liftAt)/Vent.climb.clear);
    const flank=a.move===0?Math.sin(scramble*Math.PI):0;
    const dash=a.move===2?smooth((scramble-.44)/.17):scramble;
    const phase=age*9, sway=reduced?0:Math.sin(phase);
    const mouth=lone && !waiting && a.move===1 && age<v.attack-.12;
    const spring=a.move===2 ? Math.sin(z.jump*Math.PI) : 0;
    const wall=a.move===0 ? Math.sin(chase*Math.PI) : 0;
    const drift=r.side*((lone?0:97+26*bite+46*flank-71*dash)*chase*(1-rush)+wall*153);
    const x=270+drift+sway*(z.jump*6+4);
    const y=100+chase*(lone?160:69)+z.close*160+(near*66+dash*38)*(1-rush)+rush*(lone?69:160)-spring*32;
    const wide=ppm*z.scale*(.42+chase*(lone?.46:.26)+near*.32+dash*.13+z.close*.60);
    const size=wide+(ppm*.97-wide)*rush;
    shadow(g,x,y+size*.37,size*.51,size*.18,.9/(1+z.feet*3));
    if(v.phase==="caught"){
      return ()=>{
        const plant=smooth(z.caught/.27);
        const push=smooth((z.caught-.22)/.24);
        const launch=smooth((z.caught-.44)/.34);
        const width=size+plant*116+push*54+launch*227;
        const anchor=329+(578-width*.47-329)*plant+launch*130;
        shadow(g,x,539,width*.61,100,.92);
        const col=z.caught<.29?1:z.caught<.50?2:3;
        ventFigure(g,climbing(true,a.role,col),x,anchor,width,sway*.03);
      };
    }
    const bowed=waiting && age<r.reveal;
    const col=bowed?0:z.jump>.31||near>.35 ? 2 : chase>.9||z.jump>0 ? 1 : 0;
    const chasing=!lone && chase>.2 && z.jump<.32;
    const rect=chasing ? ambush(a.role,Number(bite>.68 && scramble<.10)) : mouth?ventSprite(false,a.role,Math.floor(phase*.7)%2)
      :z.jump>.72?climbing(true,a.role,1):z.jump>.31?climbing(true,a.role,0):ventSprite(true,a.role,col);
    g.save();
    g.translate(x,y);
    if(chasing)g.scale(r.side,1);
    ventFigure(g,rect,0,0,size,wall*(chasing?1:r.side)*.84+sway*.037,waiting?smooth(age/.16):smooth((age-start)/.36));
    g.restore();
  }
  function draw(v) {
    const g=busFrame.getContext("2d"), w=busFrame.width, h=busFrame.height;
    const age=v.age, elapsed=age-v.since;
    const breach=v.phase==="caught";
    const lean=reduced?.52:v.phase==="pull" ? smooth(elapsed/.76)*(1-smooth((elapsed-1.48)/.62))
      : breach?smooth(elapsed/.38):0;
    const size=Math.min(w*.89,h*.845)*(1-.19*lean);
    const top=h*.5-size*(.5+.083*lean), left=(w-size)*.5;
    const shut=v.phase==="closing";
    const impact=shut&&v.room.spirit&&v.shut>v.attack-.65?Math.exp(-Math.abs(elapsed-.72)*11):0;
    const jolt=breach?Math.exp(-elapsed*5):v.phase==="pull"?Math.exp(-Math.abs(elapsed-Vent.climb.brace)*13):0;
    const knock=v.room.entry==="close" && age>=v.room.reveal ? Math.exp(-(age-v.room.reveal)*15) : 0;
    const danger=Vent.pressure(v)*(shut?1-smooth(elapsed/.6):1);
    const jerk=Math.exp(-(age-v.jerk)*9);
    const beat=Math.exp(-(age-v.beat)*14)*danger;
    const tremor=reduced?0:impact*10+jolt*7+knock*6+jerk*13+beat*4+(v.phase==="assist"?1.7:.45);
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
    if(top>size*.088 || h-top>size*1.088){
      g.drawImage(art.ventFrame,0,0,375,936,0,0,w,h);
      g.fillStyle="#05040860";g.fillRect(0,0,w,h);
    }
    g.translate(left+Math.sin(age*69)*tremor,top+Math.sin(age*87)*tremor);
    g.scale(size/540,size/540);
    if(!reduced){
      const flinch=.075*jerk+.023*beat;
      g.translate(270,270);
      g.rotate(v.room.side*.033*jerk);
      g.scale(1+flinch,1+flinch);
      g.translate(-270,-270);
    }
    const edge=Math.max(266,left*540/size+6);
    // A transverse joist separates the room from the space we crawl on.
    for(const y of [-84,574]){
      g.drawImage(art.ventFrame,409,15,849,45,-edge,y,540+edge*2,50);
      g.fillStyle="#06040699";g.fillRect(-edge,y,540+edge*2,50);
    }
    g.drawImage(art.ventFrame,0,0,430,941,-edge,-48,edge,636);
    g.drawImage(art.ventFrame,1241,0,431,941,540,-48,edge,636);
    g.drawImage(art.ventFrame,430,0,811,941,0,-48,540,636);
    g.save();
    g.beginPath();g.rect(0,0,540,540);g.clip();
    ventStill(g,v.room.hall,art.ventRooms,540,540);
    // The sealed slats must not reveal the waiting face in advance. As the
    // grille slides away its lower edge uncovers the head, then the eyes.
    const visible=v.phase!=="sealed";
    const above=visible ? spirit(g,v,age) : null;
    const survivor=visible ? person(g,v,age,left*540/size) : null;
    light(g,v,age);
    throat(g);
    const closed=shut?smooth(elapsed/.47):1-smooth(age/Vent.slide);
    grille(g,closed);
    if(Vent.closeCall(v))snagged(g,v,closed,elapsed);
    g.restore();
    if(!closed || shut){
      above?.();
      survivor?.();
    }
    if(!reduced && (danger || jerk)){
      const tunnel=g.createRadialGradient(270,270,126,270,270,435);
      tunnel.addColorStop(0,"#10010000");
      tunnel.addColorStop(1,"#230203");
      g.globalAlpha=Vent.unit(danger*.54+beat*.41+jerk*.43);
      g.fillStyle=tunnel;g.fillRect(-edge,-1200,540+2*edge,2940);
      g.globalAlpha=1;
    }
    if(v.phase==="assist"){
      g.fillStyle="#090807";g.fillRect(90,502,360,9);
      g.fillStyle="#efab64";g.fillRect(90,503,360*Vent.unit(1-elapsed/v.room.window),6);
    }
    g.restore();
    if(breach && elapsed>Vent.climb.breach-.12){
      const face=elapsed-Vent.climb.breach+.12;
      const u=reduced?1:smooth(face/.18);
      g.fillStyle="rgba(8,3,3,"+u+")";g.fillRect(0,0,w,h);
      ventFigure(g,ventSprite(true,v.room.spirit.role,3),w*.5,h*.5,
        Math.min(w*1.2,h*1.4)*(.65+.35*u),reduced?0:Math.sin(age*46)*.05,u);
      g.globalAlpha=smooth((face-.79)/.6);
      g.fillStyle="#030203";g.fillRect(0,0,w,h);g.globalAlpha=1;
    }
  }
  return {draw};
})();
function renderVent(v) {
  ductView.draw(v);
}

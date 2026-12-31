// The hall, sliding screens and both guest rooms share a square negative.
function innTile(g,tile,x,y,w,h){
  const img=art.inn,d=img.width/2;
  g.drawImage(img,(tile%2)*d+2,Math.floor(tile/2)*d+2,d-4,d-4,x,y,w,h);
}
function innPhoto(g,tile,scale=1){
  const {width:w,height:h}=g.canvas,side=Math.max(w,h)*scale;
  innTile(g,tile,(w-side)/2,(h-side)/2,side,side);
}
function innSprite(role,frame,ghost=false){
  return ghost || role>=4?shrineSprite(ghost?role:[2,3,5,7][role-4],ghost,frame):ropeSprite(role,frame);
}
function innKey(open,recall,fill=0){
  shrineSwitch(open||recall,el("key"));
  if(fill||recall){
    const g=el("key").getContext("2d");
    g.save();g.lineWidth=9;g.strokeStyle="#ffdda2";
    g.beginPath();g.arc(96,96,82,-Math.PI/2,(2*(recall?1:fill)-.5)*Math.PI);g.stroke();g.restore();
  }
}
function innFigure(g,a,x,feet,h,phase,shadow=false,tilt=0){
  const ghost=a.kind==="G";
  const frame=shadow?1:Math.floor(phase)%4;
  const [sheet,sx,sy,sw,sh]=innSprite(a.role,frame,ghost);
  const w=h*sw/sh;
  g.save();
  const stride=reduced?0:Math.sin(phase*Math.PI*.5);
  g.translate(x+w*.025*stride,feet-h*.016*Math.abs(stride));
  if(tilt)g.rotate(tilt);
  if(shadow){
    g.globalAlpha*=ghost?.81:.65;
    g.filter="brightness(0) blur(3px)";
  }else{
    g.save();g.scale(h*.23,h*.035);
    const shade=g.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,"#090503e0");shade.addColorStop(1,"#09050300");
    g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
    g.filter="brightness(.88) sepia(.13)";
  }
  g.drawImage(sheet,sx,sy,sw,sh,-w/2,-h,w,h);
  g.restore();
}
function innScene(g,v){
  const {width:w,height:h}=g.canvas,l=v.level,m=v.mode,t=v.time;
  if(m==="caught")return shrineFace(g,v.threat.role,t,v.threat.scare);
  const moving=m==="arrive",u=moving?t/l.approach:1;
  const approach=moving?smooth((u-.58)/.42):m==="depart"?1-smooth(t/l.departure):m==="dawn"?0:1;
  const step=moving&&!reduced?Math.sin(6*Math.PI*u):0;
  g.save();g.fillStyle="#080506";g.fillRect(0,0,w,h);
  g.translate(step*2,Math.abs(step)*3);
  innPhoto(g,0,reduced?1:1.04+(moving?.64*u:0));
  if(m==="dawn"){
    g.fillStyle="rgba(255,215,156,"+.55*smooth(t/3)+")";g.fillRect(0,0,w,h);
  }
  if(!approach){g.restore();return;}
  const tall=w/h<1.07;
  const W=Math.min(h*.88,w*.97),H=tall?Math.min(h*.692,W*1.32):h*.88;
  const top=(h-H)*(tall?.36:.75),left=(w-W)/2;
  g.globalAlpha=approach;
  const shock=reduced?0:Math.exp(-9*(v.age-v.impact))*Math.sin(v.age*67);
  g.translate(w*.5+shock*5,h*.5+shock*3);
  if(!reduced){
    const zoom=1+.12*(approach-1);
    g.scale(zoom,zoom);g.translate((l.number%2?1:-1)*w*.32*(1-approach),0);
  }
  g.translate(-w*.5,-h*.5);
  // Use the outside posts and paper leaves as the sliding wall pockets.
  const d=art.inn.width/2,span=Math.max(left,W*.48);
  g.fillStyle="#110905";g.fillRect(-w,-h,w*3,h*3);
  for(const x of [left-span,left+W])innTile(g,1,x,top,span,H);
  const floor=Math.max(1,h-top-H);
  g.drawImage(art.inn,2,d*.78,d-4,d*.215,0,top+H,w,floor);
  g.fillStyle="#100805c9";g.fillRect(0,0,w,h);
  g.translate(left,top);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  const curse=m==="fight"||m==="omen";
  const opening=v.open;
  const gap=W*.48*opening;
  const inside=Math.max(W,H);
  innTile(g,l.hall,(W-inside)/2,(H-inside)*.55,inside,inside);
  if(l.dark){
    g.fillStyle="rgba(3,4,10,"+(.19+(reduced?0:.12*Math.sin(v.age*8)))+")";
    g.fillRect(0,0,W,H);
  }
  if(!curse && !v.defeated && opening>0){
    for(const a of l.actors.slice().reverse()){
      if(v.entered.includes(a))continue;
      const ghost=a.kind==="G";
      const p=ghost?v.danger:clamp((v.walk-a.start)/(a.at-a.start));
      const depth=1/(1+3.4*(1-p));
      const x=W*(.5+a.lane*(.12-.07*p));
      const size=H*depth*(ghost?.98:.93);
      innFigure(g,a,x,H*(.57+.44*depth),size,p*(ghost?10:2*Rope.gait(a)));
    }
  }
  const seam=W/2;
  const shake=shock*W*.022;
  for(const side of [-1,1]){
    const sx=d+(side<0?1:d/2);
    const x=seam+(side<0?-seam:0)+side*(gap+shake);
    g.drawImage(art.inn,sx,2,d/2-1,d-4,x,0,seam+1,H);
  }
  if(!opening&&!v.defeated && m!=="shut"){
    g.save();g.beginPath();g.rect(0,0,W,H*.802);g.clip();
    for(const [i,a] of l.actors.entries()){
      const lane=(i-(l.actors.length-1)*.5)*.235;
      const sway=reduced?0:Math.sin(v.age*2+i)*.01;
      const ghost=a.kind==="G",high=ghost&&l.odd==="rafters"&&!reduced;
      const size=H*(ghost?.91:.78);
      innFigure(g,a,W*(.5+lane+sway),high?0:H*(1.03+sway),size,v.age*2,true,high?Math.PI:0);
    }
    g.restore();
  }
  if(curse&&opening>0){
    const p=v.danger;
    // Rotate around the body centre as the figure drops from the beam.
    const drop=l.odd==="rafters" ? smooth((p-.53)/.09) : 1;
    const angle=reduced ? 0 : Math.PI*(1-drop);
    const size=H*(.28+.85*p*p);
    const x=W*(.5+(l.odd==="returning"?.25*Math.sin(14*p)*(1-p):0));
    g.save();g.beginPath();g.rect(seam-gap,0,2*gap,H);g.clip();
    const mid=(size*.5+H*.01)*(1-drop)+(H*(.67+.43*p)-size*.5)*drop;
    const reach=size*.5;
    innFigure(g,v.threat,x-reach*Math.sin(angle),mid+reach*Math.cos(angle),size,p*16,false,angle);
    g.restore();
  }
  if(l.odd==="blackout" && m==="omen" && t>.14 && t<1.43){
    g.fillStyle="#030206ed";g.fillRect(0,0,W,H);
  }
  g.restore();
  // Once across the sill, the guest passes in front of the sliding leaves.
  if(v.lastExit){
    const a=v.lastExit.actor,p=clamp((v.age-v.lastExit.at)/.53);
    if(p<1)innFigure(g,a,W*(.5+a.lane*(.05+1.21*smooth(p))),H*(1.01+.75*p),H*(.93+1.21*p),2*Rope.gait(a)+p*3);
  }
  g.fillStyle="#150e09";g.fillRect(-4,-6,W+8,8);
  const tag=Math.min(top*.76,W*.115);
  g.fillStyle="#301e12";g.fillRect(seam-tag*1.56,-tag*1.13,tag*3.12,tag);
  g.strokeStyle="#997048";g.strokeRect(seam-tag*1.56,-tag*1.13,tag*3.12,tag);
  g.textAlign="center";g.textBaseline="middle";g.font="bold "+tag*.8+"px Mono";
  g.fillStyle="#dfc395";g.fillText(String(l.number),seam,-tag*.62);
  g.restore();
}

// Akatsuki shares the responsive full-screen stage and the retro display pass.
function shrineStill(g,img,alpha=1,w=g.canvas.width,h=g.canvas.height){
  const scale=Math.max(w/img.width,h/img.height);
  g.save();g.globalAlpha*=alpha;
  g.drawImage(img,(w-img.width*scale)/2,(h-img.height*scale)/2,img.width*scale,img.height*scale);
  g.restore();
}
function shrineSprite(role,spirit,frame){
  const image=spirit?art.shrineSpirits:role>=4?art.shrineGuests:art.shrinePeople;
  const cx=(spirit?[163,473,786,1097]:[173,456,741,1026])[frame];
  const row=role%4;
  const edges=spirit?[0,317,625,943,1254]:role>=4?[0,326,650,982,1312]:[0,328,655,982,1312];
  return [image,cx-120,edges[row]+2,240,edges[row+1]-edges[row]-4];
}
function shrineLesson(g){
  const w=g.canvas.width,h=g.canvas.height;
  shrineStill(g,art.shrineYard);
  sprite(shrineSprite(0,false,0),w*.31,h*1.69,h*1.59,.85,g);
  sprite(shrineSprite(0,true,0),w*.69,h*1.69,h*1.59,.85,g);
}
function shrineOutcome(g,good){
  const w=g.canvas.width,h=g.canvas.height;
  shrineStill(g,good?art.shrineDawn:art.shrineYard);
  if(good)for(const [i,r] of [2,5,4,6,1,7,3,0].entries()){
    const side=i%2?1:-1,depth=Math.floor(i/2);
    sprite(shrineSprite(r,false,i%4),w*(.5+side*(.07+.105*depth)),h*(.79+.11*depth),h*(.32+.16*depth),.91,g);
  }
}
function shrineFace(g,role,t){
  const w=g.canvas.width,h=g.canvas.height,s=art.shrineFaces.width/2;
  const age=reduced?.32:t;
  const zoom=Math.max(w,h)*(1.02+.22*smooth(age/.13)+.16*smooth((age-.52)/.08));
  g.save();g.fillStyle="#090408";g.fillRect(0,0,w,h);
  g.translate(w/2,h/2);
  if(!reduced)g.rotate((role%2?1:-1)*.13*Math.cos(age*27)*Math.exp(-age*3));
  Fright.portrait(g,age,art.shrineFaces,role%2*s+4,Math.floor(role/2)*s+4,s-8,s-8,
    -zoom/2,-zoom*.43,zoom,zoom);
  g.restore();
}
function shrineKey(){
  const g=el("key").getContext("2d");
  g.save();g.clearRect(0,0,192,192);g.translate(96,96);
  g.beginPath();g.arc(0,0,96,0,2*Math.PI);g.clip();
  g.drawImage(art.shrineClock,-96,-96,192,192);
  const lacquer=g.createRadialGradient(-24,-36,2,0,0,77);
  lacquer.addColorStop(0,"#ad4826");lacquer.addColorStop(.85,"#60190f");lacquer.addColorStop(1,"#240903");
  g.fillStyle=lacquer;g.strokeStyle="#bf945f";g.lineWidth=3;
  g.beginPath();g.arc(0,0,73,0,2*Math.PI);g.fill();g.stroke();
  g.shadowColor="#160300";g.shadowBlur=6;g.shadowOffsetY=3;
  g.fillStyle="#ffe2a0";g.font="bold 89px Mincho, Japanese, serif";
  g.textAlign="center";g.textBaseline="middle";g.fillText("閉",0,5);
  g.restore();
}
// Fixed zodiac dial, gold sweep from rooster (west) via rat (north) to hare (east).
function shrineClock(g,x,y,r,night){
  g.save();g.translate(x,y);g.scale(r/100,r/100);
  g.beginPath();g.arc(0,0,99,0,2*Math.PI);g.fillStyle="#100902";g.shadowColor="black";
  g.shadowBlur=9;g.fill();g.shadowBlur=0;g.clip();
  g.drawImage(art.shrineClock,-100,-100,200,200);
  g.fillStyle="#10090047";g.fillRect(-100,-100,200,200);
  g.font="bold 22px Mincho, Japanese, serif";g.textAlign="center";g.textBaseline="middle";
  for(const [i,c] of [...Shrine.hours+"辰巳午未申"].entries()){
    const a=Math.PI*(1+i/6);
    g.fillStyle=i===6?"#ffe69e":i<=6?"#eed8ad":"#9b8164";
    g.fillText(c,66*Math.cos(a),66*Math.sin(a)+1);
  }
  const angle=Math.PI*(1+night);
  g.strokeStyle="#ef8f47";g.lineWidth=4;
  g.beginPath();g.arc(0,0,82,Math.PI,angle);g.stroke();
  g.rotate(angle);g.fillStyle="#ffcf77";g.shadowColor="#0a0400";g.shadowBlur=4;
  g.fill(new Path2D("M-18 -2 L43 -3 L53 0 L43 3 L-18 2 Z"));
  g.beginPath();g.arc(0,0,6,0,2*Math.PI);g.fill();
  g.restore();
}
function shrineFigure(g,a,age,width,h){
  if(age<a.start)return;
  const p=Shrine.progress(a,age);
  const ghost=a.kind==="G";
  const reveal=ghost && (!a.disguise || age>=a.reveal);
  const role=ghost && !reveal?[0,1,6,3][a.role]:a.role;
  const past=ghost?0:Shrine.unit((age-a.at)/.62);
  if(past>=1)return;
  // Project the remaining steps on the stone path. Feet and height share
  // the same depth, including when a spirit drops its human disguise.
  const depth=1/(1+4.45*(1-p));
  const scale=ghost?1:chapters[shrineId].height[role];
  const size=h*(.95*depth+past*1.08)*scale;
  const step=p*(ghost?10:9)+past*1.7;
  const sway=reduced?0:Math.sin(Math.PI*step);
  const x=width/2+a.lane*width*(.045+.085*p+past*1.08)+size*.012*sway;
  const y=h*(.533+.48*depth+past*.64)+Math.abs(sway)*size*.009;
  const frame=Math.floor(step*2)%4;
  const rect=shrineSprite(role,reveal,frame);
  g.save();g.globalAlpha*=smooth((age-a.start)/.36);
  if(ghost && a.disguise && !reduced && Math.abs(age-a.reveal)<.073)g.globalAlpha*=.2;
  const light=.47+.5*Math.sqrt(depth);
  const w=size*rect[3]/rect[4];
  g.save();g.translate(x,y);
  g.scale(1,-.65);g.globalAlpha*=.15;
  g.drawImage(...rect,-w/2,-size,w,size);g.restore();
  g.fillStyle="#07050299";g.beginPath();g.ellipse(x,y-size*.012,size*.17,size*.035,0,0,Math.PI*2);g.fill();
  g.filter="brightness("+light+")";
  g.drawImage(...rect,x-w/2,y-size,w,size);
  g.restore();
}
function renderShrine(v){
  const g=busFrame.getContext("2d"),w=busFrame.width,h=busFrame.height;
  const age=v.age;
  if(v.caught)return shrineFace(g,v.caught.role,age-v.caught.at);
  const tall=layout.tall;
  const night=v.level.floor ? Math.min(1,(v.level.floor-1+age/v.level.duration)/24) : 1;
  const dawn=smooth((night-.82)/.18);
  const width=Math.round(Math.min(w*(tall?.91:.72),h*.94));
  const left=(w-width)/2,top=Math.round(h*(tall?.154:.139)),bottom=tall?Math.round(h*.805):h;
  const high=bottom-top,wall=art.shrineHall;
  const hit=reduced || !isFinite(v.impact)?0:Math.sin((age-v.impact)*71)*Math.exp(-12*(age-v.impact));
  const aperture=smooth(Shrine.open(v));
  const gap=width*.477*aperture;
  g.save();g.fillStyle="#0d0907";g.fillRect(0,0,w,h);
  g.translate(hit*6,hit*3);
  // Continue the wood on either side of the lintel on wide displays.
  const flank=Math.max(left,h*.286);
  g.drawImage(wall,0,0,302,1024,left-flank,0,flank,bottom);
  g.drawImage(wall,1235,0,301,1024,w-left,0,flank,bottom);
  g.drawImage(wall,302,0,933,142,left,0,width,top+1);
  if(tall){
    g.drawImage(wall,308,700,920,316,0,bottom,w,h-bottom);
    g.fillStyle="#100a06a0";g.fillRect(0,bottom,w,h-bottom);
  }
  g.save();g.translate(left,top);g.beginPath();g.rect(0,0,width,high);g.clip();
  shrineStill(g,art.shrineYard,1,width,high);
  if(dawn)shrineStill(g,art.shrineDawn,dawn,width,high);
  const flash=age-v.level.lightning;
  if(!reduced && flash>0 && flash<.34){
    g.fillStyle=flash<.12?"#ceddf270":"#03050a85";g.fillRect(0,0,width,high);
  }
  if(!reduced && dawn<1){
    g.strokeStyle="rgba(216,228,234,"+(.16*(1-dawn))+")";g.beginPath();
    for(let i=0;i<135;i++){
      const y=(grainAt(i,45)*high+age*(290+grainAt(i,32)*250))%high;
      const x=grainAt(i,30)*(width+60)-y*.08;
      g.moveTo(x,y);g.lineTo(x-1,y+10);
    }
    g.stroke();
  }
  const entering=[];
  for(let i=v.level.actors.length-1;i>=0;i--){
    const a=v.level.actors[i];
    if(a.kind==="H" && v.entered.includes(a))entering.push(a);
    else if(isFinite(v.seal) && age>v.seal+Shrine.slide)continue;
    else shrineFigure(g,a,Math.min(age,v.seal),width,high);
  }
  g.shadowColor="#000";g.shadowBlur=14;
  g.drawImage(wall,302,143,467,881,-gap,0,width/2+.6,high);
  g.drawImage(wall,769,143,466,881,width/2+gap,0,width/2+.6,high);
  g.restore();
  // Having crossed the sill, a guest passes in front of the panels.
  g.save();g.translate(left,top);
  for(const a of entering)shrineFigure(g,a,age,width,high);
  g.restore();g.restore();
  const radius=tall?Math.min(w*.137,h*.083):Math.min(left*.416,h*.126);
  shrineClock(g,tall?w*.5:w-left/2,tall?h*.902:h*.44,radius,night);
}

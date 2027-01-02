// Nao sees the same 12 m corridor from roughly a metre above the floor.
// Render before the same 15-bit display pass as the original campaign.
const NaoStory = (() => {
  const room=el("naoRun"),film=el("naoFilm"),screen=el("naoView");
  const frame=document.createElement("canvas"),g=frame.getContext("2d",{alpha:false});
  const cue=el("cadence"),shut=el("naoShut"),rabbit=el("naoHold");
  const height=540;
  frame.height=height;
  let w,centre,gap,present,v,book,copy,last,raf,grasp,keyboard;
  const motion=reduced?0:1;
  const wobble=(a,b=1)=>Math.sin(a)*motion*b;
  const rect=(color,x=0,y=0,width=w,h=height)=>{
    g.fillStyle=color;g.fillRect(x,y,width,h);
  };
  function fit(){
    if(!room.open)return;
    const ratio=room.clientWidth/room.clientHeight;
    w=frame.width=Math.round(height*Math.min(3,Math.max(.38,ratio)));
    centre=w/2;gap=Math.min(w*.86,458);
    present=makeDisplay(screen,frame,w/600,true);
    render();
  }
  new ResizeObserver(fit).observe(room);
  function plate(img,n=0,cols=2,rows=2,zoom=1,focus=.5,mid=.5,width=w){
    const sw=(img.videoWidth||img.width)/cols,sh=(img.videoHeight||img.height)/rows;
    const k=Math.max(width/(sw-6),height/(sh-6))*zoom;
    const a=width/k,b=height/k;
    g.drawImage(img,n%cols*sw+3+(sw-6-a)*focus,Math.floor(n/cols)*sh+3+(sh-6-b)*mid,a,b,
      centre-width/2,0,width,height);
  }
  function dark(a){if(a>0)rect("rgba(3,2,3,"+clamp(a)+")")}
  function spriteAt([sheet,sx,sy,sw,sh,mirror],x,base,h,tilt=0,shadow=false,sole=.48){
    const width=h*sw/sh;
    g.save();g.translate(x,base);
    if(shadow){
      g.beginPath();g.ellipse(0,-h*.018,width*sole,h*.039,0,0,2*Math.PI);
      g.fillStyle="#030204c7";g.fill();
      g.save();g.scale(1,-.58);g.globalAlpha*=.13;
      g.drawImage(sheet,sx,sy,sw,sh,-width/2,-h,width,h);
      g.restore();
    }
    g.rotate(tilt);
    if(mirror)g.scale(-1,1);
    g.drawImage(sheet,sx,sy,sw,sh,-width/2,-h,width,h);
    g.restore();
  }
  function cut(n){
    return [art.naoRabbit,...[
      [0,60,508,413],[516,1,505,472],[1134,5,360,465],
      [170,490,201,534],[663,490,194,534],[1029,490,502,534]
    ][n]];
  }
  function plush(hug,base=0){
    const squeeze=smooth(hug);
    const size=Math.min(w*.56,226)*(1+.54*squeeze);
    const tremor=wobble(v.age*34,v.fear**3*4);
    const x=centre+wobble(v.age*2,3)+tremor;
    const y=height+size*(.65-.49*squeeze+base)+wobble(v.age*3.1,3)+tremor;
    // Both grips share the same eye line while the fingers tighten.
    if(hug<1){
      g.save();g.globalAlpha=1-squeeze;
      spriteAt(cut(0),x,y,size,-.025);g.restore();
    }
    if(hug>0){
      g.save();g.globalAlpha=squeeze;
      spriteAt(cut(1),x,y+size*.09,size*1.09,.012);
      g.restore();
    }
  }
  function light(x,y,r,a){
    const tint=g.createRadialGradient(x,y,0,x,y,r);
    tint.addColorStop(0,"rgba(254,87,16,"+a+")");
    tint.addColorStop(1,"rgba(201,41,7,0)");
    rect(tint,x-r,y-r,r*2,r*2);
  }
  function embers(t,width,hall){
    const side=hall===1?1:-1;
    const x=centre+side*width*.33;
    light(x,253,width*.51,.16+wobble(t*9,.045)+wobble(t*17,.026));
    for(let i=1;i<39;i++){
      const u=(i*.618+t*(.18+.09*Math.sin(i)))%1;
      const px=x+width*(Math.sin(i*17)*.092+wobble(i+t,.045)-side*u*.2);
      rect("rgba(255,147,62,"+(.8*(1-u))+")",px,394-u*413,1+i%2,1+i%4);
    }
  }
  function intro(t){
    g.save();
    if(t<19){
      if(film.readyState>=2 && !film.seeking && Math.abs(film.currentTime-t)>.38 && film.seekable.length)
        film.currentTime=t;
      if(film.readyState>=2 && Math.abs(film.currentTime-t)<.55)
        plate(film,0,1,1,1,.5);
      else plate(art.returning,t<4?3:t<8?5:4,3,3,1+motion*t*.009);
    }else if(t<30){
      const panic=smooth((t-25)/5);
      g.translate(wobble(t*5,3+panic*6),wobble(t*8,3+panic*3));
      g.rotate(wobble(t*3,.008+panic*.011));
      plate(art.naoFire,0,2,2,1.1+(t-19)*.023,.56,.34);
      dark(panic*(.18+wobble(t*26,.15)));
    }else if(t<33.25){
      const p=smooth((t-30)/.7);
      g.translate(centre,270);g.rotate((p-1)*motion*.34);g.translate(-centre,-270);
      const z=1.18+.82*(1-p);
      plate(art.naoFire,1,2,2,z,.51);
      const panel=Math.max(w,810)*z*.28*smooth((t-31.35)/1.73);
      for(const sign of [-1,1]){
        g.save();g.translate(centre,0);g.scale(sign,1);
        g.drawImage(art.naoFire,1430,5,100,499,Math.max(0,Math.max(w,810)*z*.28-panel),0,panel,540);
        g.restore();
      }
    }else if(t<36.5)plate(art.naoFire,2,2,2,1+motion*(t-33)*.05,.29,.84);
    else{
      const step=t-36.5;
      g.translate(wobble(step*7,4),wobble(step*14,4));
      plate(art.naoHall,step<2.5?1:3,2,2,1.06+motion*.095*(step%2.5),.5,.46);
      embers(t,w,step<2.5?1:0);
      plush(.16,.04);
    }
    g.restore();
    const cutAt=Math.min(...[0,19,30,33.25,36.5,39,43].map(k=>Math.abs(k-t)));
    dark(1-cutAt*2.8);
  }
  function person(role,phase,back=false){
    return role<4?castFrame({cast:0,role},phase,false,back):human(role===7?0:role-3,phase,back);
  }
  // Individual sole / palm baselines from the Kuroda evacuation sheet.
  // The reach extends to the right of the man's planted foot.
  const poses={
    injured:[[75,0,165,353],[388,10,152,335],[702,0,156,348],[1020,5,150,344]],
    critical:[[39,358,238,269],[344,417,257,216],[674,351,236,277],[992,374,222,261]],
    selfish:[[57,628,210,340],[344,634,292,330],[684,630,208,335],[1000,637,202,329]],
    grief:[[96,969,134,285],[384,965,168,289],[680,971,219,283],[991,969,241,285]]
  };
  function evac(kind,n,flip=false){return [art.naoEvac,...poses[kind][n],flip]}
  function resident(a,time,contacts,back=false){
    const mode=a.condition;
    const step=Math.floor(contacts*2)%4;
    if(mode==="injured" || mode==="critical" || mode==="selfish"){
      const down=mode==="critical"&&time>=a.rest&&time<a.rest+1.08;
      const shove=mode==="selfish"&&Math.abs(time-a.contact)<.28;
      const gait=mode==="injured"?[0,1,2,1]:mode==="critical"?[0,2,0,2]:[0,0,2,2];
      const n=back?3:down||shove?1:gait[step];
      const flip=back?step>=2:mode!=="injured"&&!down&&!shove&&step>=2;
      return evac(mode,n,flip);
    }
    if(!back && (mode==="panic" || mode==="shoved" || mode==="pusher")){
      const flinch=mode==="shoved" && Math.abs(time-a.contact)<.55;
      return panicFrame(mode==="panic"?a.role-3:0,
        {frame:flinch?1:[2,3,4,3][step],flip:!flinch&&step>=2});
    }
    return person(mode==="shoved"?7:a.role,contacts*2,back);
  }
  function exitScene(t){
    if(t<6){
      plate(art.daybreak,0,1,2,1.04);
      const people=v.line.flatMap(NaoLift.survivors);
      for(const [i,a] of people.entries()){
        const time=t-.15-i*.235;
        if(time<=0)continue;
        const scale=390/(.64+time*1.56);
        const side=(i%2?1:-1)*(.24+i%3*.07);
        spriteAt(resident(a,time,time*2.5,true),centre+side*(gap*.39+scale),255+scale,scale*(a.condition==="critical"?.96:1.68),wobble(time*7,.024),true);
      }
    }else if(t<13.6){
      plate(art.naoFire,3,2,2,1+.016*motion*(t-6));
      spriteAt(cut(3),centre,515,197,0,true);
      if(v.pushed)spriteAt(person(7,0,true),centre-90,524,308,0,true);
    }else plate(art.returning,1,3,3,1+motion*(t-13.6)*.05,.59);
    dark(1-Math.min(...[0,6,13.6,18].map(k=>Math.abs(k-t)))*1.65);
  }
  function traveller(a,time){
    const p=a.path.sample(time);
    const safe=a.kind==="person",mode=a.condition,grief=a.kind==="grief";
    const phase=p.contacts*2;
    const roll=wobble(Math.PI*p.contacts,1);
    const scale=582/(1.83+p.left*.75);
    const exit=safe?smooth((time-a.at)/.54):0;
    const stagger=mode==="shoved"?smooth((time-a.contact+.1)/.34)*(1-smooth((time-a.contact-.4)/.88)):0;
    const down=mode==="critical"?smooth((time-a.rest+.18)/.32)*(1-smooth((time-a.rest-.86)/.4)):0;
    const shove=mode==="selfish"&&Math.abs(time-a.contact)<.28;
    const limp=mode==="injured"?(1-roll)*.026:0;
    const height=mode==="critical"?1.04-.23*down:mode==="injured"?1.61-limp:
      mode==="selfish"?1.73:a.kind==="twin"?1.09:grief?1.62:a.role===2?1.56:1.77;
    const size=scale*height*(1+exit*.47);
    // Keep the reaching hand in frame as the low figure crosses the sill.
    const lane=mode==="critical"?.32-.22*smooth((p.u-.5)*2):.32+stagger*.36;
    const x=centre+a.lane*(scale*lane+exit*(gap*.66+size*.32))+
      roll*size*.012+(shove?size*.132:0);
    const y=260+scale*(1.04+exit*.8)+wobble(phase*Math.PI,scale*.012);
    const sob=grief && time<a.rush-.82?wobble(time*13,size*.014):0;
    const tilt=roll*(safe?.016:.033)+stagger*.145+limp*.72;
    const role={ash:0,guard:3,smoke:1,father:1}[a.kind];
    const kneel=a.kind==="father"&&!v.freed&&time<a.path.start;
    const pose=safe?resident(a,time,p.contacts):a.kind==="twin"?cut(4):
      grief?evac("grief",time<a.rush-.82?0:time<a.rush?1:2+Math.floor(p.contacts)%2):
      kneel?cut(5):castFrame({cast:0,role},phase,true);
    g.save();
    g.globalAlpha=(.72+.28*p.u)*smooth((time-a.start)/.42);
    spriteAt(pose,x,y+sob,kneel?size*(.69+wobble(time*3,.006)):size,kneel?wobble(time*2,.018):tilt,true);
    if(a.kind==="smoke" || a.kind==="twin"){
      g.globalAlpha*=.2;
      spriteAt(pose,x+size*.09*roll,y,size,tilt*.5);
    }
    g.restore();
    if(safe && exit>0 && exit<1)return ()=>spriteAt(pose,x,y,size,tilt);
  }
  function hall(t){
    const c=v.call;
    const width=Math.max(540,gap);
    if(c.type==="echo"){
      if(v.phase==="memory"){
        plate(art.returning,t<4.9?5:4,3,3,1.02+motion*t*.035,.52,.53,width);
        dark(smooth((t-6.9)/.75));
      }else{
        plate(art.naoHall,0,2,2,1,.5,.5,width);embers(v.age,width,0);
        const near=1-v.limit/v.budget;
        spriteAt(cut(4),centre,433+near*147,206+near**2*375,wobble(t*10,.025),true);
        dark(.24+wobble(t*18,.12));
      }
      return;
    }
    plate(art.naoHall,c.hall,2,2,1,.5,.5,width);
    if(c.hall!==2)embers(v.age,width,c.hall);
    if(v.fight){
      if(v.phase==="repel")caught(t);
      dark(.12+wobble(v.age*27,.085));return;
    }
    let inCabin;
    // The runner starts behind the neighbour and overtakes at contact.
    const ordered=c.actors.slice().sort((a,b)=>b.path.sample(v.elapsed).left-a.path.sample(v.elapsed).left);
    for(const a of ordered){
      if(v.elapsed<a.start || v.elapsed>a.at+.55)continue;
      if(v.phase==="closing" && a.kind==="person" && a.at>v.sealedAt && a.at<=v.elapsed)continue;
      inCabin=traveller(a,v.elapsed)||inCabin;
      if(a.kind==="grief" && v.elapsed>=a.rush-.82 && v.elapsed<a.rush){
        dark(.18+wobble(t*23,.11));
      }
    }
    dark(.085+wobble(t*11,.023));
    return inCabin;
  }
  // Nao's hands stay on the camera side of the gate. Only the body in
  // the doorway goes behind the two sliding leaves.
  const shoveFrames=[
    [5,15,367,394],[410,14,406,396],[822,15,432,394],
    [35,430,350,435],[536,416,174,459],[938,437,207,434],
    [10,934,444,219],[454,894,284,360],[909,899,340,355]
  ];
  function shovePose(n,...args){spriteAt([art.naoForce,...shoveFrames[n]],...args)}
  const caughtSize=()=>Math.min(390,gap*1.5);
  function caught(t){
    if(t<.19)return;
    const size=caughtSize(),slam=smooth((t-.19)/.38);
    if(t<.57){
      shovePose(3,centre+size*.09*(1-slam),520+95*(1-slam),
        size+160*(1-slam),.1*(1-slam),true);
    }else if(t<1.68){
      const effort=smooth((t-.78)*5)*(1-smooth((t-1.59)*14));
      shovePose(4,centre+wobble(t*23,effort*5),515+wobble(t*28,effort*3),
        size,.065*(1-slam)+wobble(t*19,effort*.029),true);
    }else if(t<2.84){
      const slump=smooth((t-1.68)/.68),fall=clamp((t-2.4)/.44)**2;
      shovePose(5,centre+size*(-.052+.38*fall),517+size*(.13*slump+.2*fall),
        size,.025-.1*slump-.93*fall,true);
    }else{
      shovePose(6,centre,523,size*(.31+.05*(1-smooth((t-2.84)*9))),0,true);
    }
    dark(.13+.47*(1-smooth(Math.abs(t-1.68)*6))+.62*(1-smooth(Math.abs(t-2.84)*7)));
  }
  function struggle(t){
    const f=v.fight,turn=v.phase==="turn",win=v.phase==="repel",loss=v.phase==="ejected";
    const recoil=win?smooth(t/.2):loss?-smooth(t/.46):0;
    const windup=v.phase==="resist"&&f.beat<.35&&f.error===0;
    const heave=turn?smooth((t-.49)/.31):.64+wobble(v.age*6,.16)+f.error*.6
      -(windup?.26*smooth(1-f.beat/.35):0);
    const kick=f.kick/.28;
    const reach=turn?smooth(t/.65):1;
    const depth=heave-.53*f.push-.31*kick-recoil;
    const x=centre+wobble(v.age*5,9)+wobble(v.age*31,f.error*12)
      -(1-reach)*Math.min(w*.91,455);
    if((!win||t<.19)&&(!loss||t<.66)){
      const pose=turn&&t<.45?0:(turn&&t<.73||windup)?1:2;
      const h=414+depth*126;
      shovePose(pose,x,548+wobble(v.age*11,5)+Math.max(0,h-480)*.62,h,
        wobble(v.age*4,.025)-.06*(1-reach));
      dark(.13+wobble(v.age*21,.055));
    }
    const guard=turn?smooth((t-.5)/.59):win?1-smooth((t-.17)/.55):loss?1-smooth(t/.52):1;
    if(guard>0){
      const h=Math.min(320,w*.69)*(1+.13*kick);
      for(const side of [-1,1]){
        const thrust=f.down&&side<0?.24:(side===f.side?.24:.04)*kick;
        const offset=Math.min(h*.68,w*.34)+wobble(v.age*7+side,5);
        shovePose(side<0?7:8,centre+side*offset,
          548+h*(1.04-guard*((w<400?1.16:.83)+thrust)+.13*depth)+wobble(v.age*19+side,6),
          h,side*(.08+.12*depth));
      }
    }
    if(win)dark(.49*(1-smooth(Math.abs(t-.19)*8)));
    if(loss){
      dark(smooth((t-.29)/.37));
      if(t>=.66){
        plate(art.naoFire,2,2,2,1+.14*motion*(1-smooth((t-.66)/1.26)),.31,.85);
        dark(1-smooth((t-.66)/.32)+.72*smooth((t-1.65)/.69));
      }
    }
  }
  function lift(t){
    const x=centre-gap/2,move=v.phase==="travel";
    const bump=move?.36:v.shake;
    const fear=v.fear**3;
    g.drawImage(art.naoCab,0,835,1672,106,0,480,w,60);
    g.save();
    g.translate(wobble(v.age*38,bump*5+fear*2.2),wobble(v.age*51,bump*7+fear*2)-v.hug*24);
    // Keep the jambs upright in portrait. Compress only the folding lattice.
    let opening=.961*gap*smooth(v.open);
    // On narrow screens the leaves must stop at his shoulders too.
    if(v.phase==="repel"&&t>=.57&&t<2.84){
      const clearance=.34-.105*smooth((t-1.64)/.19);
      opening=Math.max(opening,caughtSize()*clearance);
    }
    const fold=.5*(gap-opening);
    g.drawImage(art.naoCab,462,922,748,19,x,530,gap,36);
    g.save();g.beginPath();g.rect(x,36,gap,495);g.clip();
    const inside=v.open>0 ? hall(t) : null;
    g.restore();
    const span=Math.min(462,Math.max(92,x*1.87));
    g.drawImage(art.naoCab,462-span,0,span,941,0,0,x+.6,540);
    g.drawImage(art.naoCab,1210,0,span,941,w-x-.6,0,x+.6,540);
    g.drawImage(art.naoCab,462,0,374,941,x-.5,0,fold+1,540);
    g.drawImage(art.naoCab,836,0,374,941,w-x-fold-.5,0,fold+1,540);
    if(move){
      const shaft=(t/v.span*2.5)%1;
      rect("#0605096b",x,36,gap,495);
      rect("#08070899",x,36+shaft*441,gap,54);
    }
    g.drawImage(art.naoCab,462,0,748,63,x,0,gap,36);
    if(inside)inside();
    dark(.065+bump*.095+wobble(v.age*13,.024));
    g.restore();
    if(fear>.01){
      const shade=g.createRadialGradient(centre,260,48,centre,260,Math.max(246,w*.56));
      shade.addColorStop(0,"#21010100");
      shade.addColorStop(1,"rgba(44,2,0,"+fear*(.79+wobble(t*6,.14))+")");
      rect(shade);
    }
    if(v.fight)struggle(t);else plush(v.hug);
    if(v.flash>0)rect("rgba(182,31,6,"+v.flash+")");
  }
  // Passenger lift, twenty years later. Retain Kuroda's paired steel
  // doors, but put the horizon at adult eye height.
  const episodes=[NaoLift,NaoAscent,NaoBelow,NaoMirror,NaoThread,NaoPanes,NaoTether,NaoKnocks,NaoWatch],translations=[NaoText,AscentText,BelowText,MirrorText,ThreadText,PanesText,TetherText,KnocksText,WatchText];
  let episode=0,engine=NaoLift,books,car;
  const panel=document.createElement("canvas");
  function destinations(next){
    if(panel.dataset.next!==String(next)){
      car.paintDestinations(panel,{destinations:[0,0,98,190]},
        {numbers:[50,45,40,35,30,25,20,15,10,1],next});
      panel.dataset.next=String(next);
    }
    return panel;
  }
  function reflection(side){
    if(side<54)return;
    const width=Math.min(side*.76,130),x=side*.5-width/2,y=122;
    rect("#16110d",x-5,y-5,width+10,256);
    g.drawImage(art.lift,460,0,180,940,x-3,y-3,width+6,252);
    g.save();
    g.beginPath();g.rect(x,y,width,246);g.clip();
    g.translate(side,0);g.scale(-1,1);
    const haunt=episode===2?v.phase==="jam"||v.phase==="listen"&&v.beats===4:v.phase==="visit"&&v.beats>0&&v.beats<3;
    g.drawImage(art.naoReturn,haunt?920:305,haunt?495:21,haunt?580:410,haunt?424:444,
      side/2-115,y,230,246);
    g.globalAlpha=.34;
    g.drawImage(art.lift,480,0,264,940,x,y,width,246);
    g.restore();
    rect("#08202267",x,y,width,246);
  }
  function apparition(c){
    const p=c.path.sample(v.elapsed);
    const step=Math.floor(p.contacts*2)%4;
    const phase=p.contacts*Math.PI,roll=wobble(phase);
    // Match the short service landing's raised sill on 40. It has
    // less depth than the corridors and the girl starts by the gate.
    const size=c.type==="child"?538/(1.92+p.left*.29):558/(2.06+p.left*.75);
    const rise=smooth((p.u-.66)*4);
    const base=(episode===2?290:c.hall===1?300:274)+size*(1.15+.016*wobble(phase*2));
    const x=centre+size*(roll*.017+c.lane*.21*(1-rise));
    let pose,h=1.69,tilt=roll*.017;
    if(c.type==="child"){
      h=1.08;
      pose=[art.homecoming,...(p.u>.78?[1151,5,213,495]:
        step%2?[677,6,204,493]:[198,6,194,490]),step===3];
    }else if(c.type==="mother"){
      pose=[art.visit20,step%2?377:97,636,162,310,step===3];
      h=1.58;
    }else if(c.type==="crawl"){
      pose=[art.ghosts,[0,406,834,406][step],810,[406,428,420,428][step],444];
      h=.89;tilt=roll*.05;
    }else if(c.type==="father"&&p.u>.78){
      pose=cut(5);h=1.36;
    }else if(c.type==="grip"){
      pose=evac("grief",p.u<.5?step%2:2+step%2,step>1);
    }else if(c.type==="runner"||c.type==="ashes"){
      pose=resident({condition:"panic",role:3},v.elapsed,p.contacts);
    }else{
      pose=castFrame({cast:0,role:c.type==="guard"?3:c.type==="father"?1:0},p.contacts*2,p.u>.71);
    }
    g.save();
    g.globalAlpha=.76+.24*p.u;
    spriteAt(pose,x,base,size*h,tilt,true,.29);
    g.restore();
  }
  function ascentCabin(t){

    const p=v.phase,c=v.call,side=centre-gap/2;
    const jam=p==="jam",end=p==="ending";
    const force=p==="snag"?6:p==="shift"?2:jam?4:end&&t>6.25?8:p==="travel"?1.2:0;
    g.save();
    g.translate(wobble(v.age*37,force),wobble(v.age*25,force*.85));
    if(episode===4)threadHall(c);
    else if(episode===2)belowHall(c);
    else if(p==="travel"){
      const position=v.from+(v.to-v.from)*smooth(t/v.duration);
      g.save();g.translate(centre,0);g.scale(gap/600,1);g.translate(-480,0);
      car.travel(g,position,v.from,{floor:v.to},floor=>{
        g.drawImage(art.naoHall,0,art.naoHall.height/2,art.naoHall.width/2,art.naoHall.height/2,180,0,600,540);
      },reduced);
      g.restore();
    }else if(end){
      plate(art.naoReturn,3,2,2,1+.14*motion*smooth(t/6),.5,.45,540);
      embers(t,540,1);
    }else{
      const ash=c.type==="ashes",a=v.elapsed;
      plate(art.naoHall,ash&&a>1.62?2:c.hall,2,2,1,.5,.5,540);
      if(c.hall!==2&&(!ash||a<1.62))embers(v.age,540,c.hall);
      if(ash&&a<1.62){
        for(const sign of [-1,1])spriteAt(person(sign>0?1:2,a*7),centre+sign*(41+a*55),340+a*87,163+a*91,sign*.05,true);
      }
      apparition(c);
      if(ash)dark(smooth(1-Math.abs(a-1.62)/.44));
      if(p==="sealed")dark(.4);
    }
    g.save();g.translate(centre,0);g.scale(gap/600,1);g.translate(-480,0);
    car.doors(g,v.open,true,reduced,null,null,null,{aperture:v.open},0,{tall:false});
    if(episode!==2||p==="listen"||jam)car.light(g,v.age,reduced,gap/600,wobble(v.age*4,.04));
    g.restore();
    for(const sign of [-1,1]){
      const right=sign===1;
      g.drawImage(art.lift,right?1337:0,0,335,941,right?w-side:0,0,side,540);
    }
    reflection(side);
    if(side>72){
      const a=Math.min(side*.7,105);
      const left=w-side/2-a/2;
      g.drawImage(art.lift,390,230,186,641,left,93,a,236);
      rect("#090706a3",left+2,96,a-4,230);
      g.drawImage(destinations(end||episode===2?null:50),left,211-a*.97,a,a*1.94);
    }
    if(jam||p==="closing"&&v.aperture<1){
      const u=jam?.22+.19*smooth(t/.19):.48+t*.54;
      const span=gap*.94*v.open;
      g.save();g.translate(centre,0);g.scale(c.lane,1);
      roomGrip(g,{reach:true,sleeve:1},{u},{x:span/2,y:(episode===2&&c.type==="crawl"?400:258)+wobble(t*26,3),
        height:Math.min(1080,gap*3),gap:Math.min(span*.82,54,gap*.17)});
      g.restore();
      dark(.19+wobble(v.age*29,.125));
    }
    g.restore();
    if(p==="travel"&&v.from===40){
      g.save();
      g.globalAlpha=smooth((t-.68)*2)*smooth((4.1-t)*2);
      g.translate(0,wobble((t-2.3)*.8,28));
      plate(art.naoReturn,2,2,2,1.13,.54);
      g.restore();
    }
    if(end)dark(smooth((t-7.55)*1.6));
  }
  function ascentScene(){
    if(!v||v.phase==="done"||v.phase==="lost"){
      plate(art.naoReturn,!v?0:v.phase==="done"?3:1,2,2,1,.61);
      return;
    }
    car??=makeElevator(art.lift,art.interiors,art.cover,0);
    const t=v.time;
    if(v.phase==="intro"){
      if(t>7.6){
        const scale=1.85+motion*(t-7.6)*.035;
        plate(art.lift,0,1,1,1.4,.28);dark(.42);
        g.drawImage(destinations(t<7.86?null:50),centre-49*scale,68,98*scale,190*scale);
        dark(1-Math.min(t-7.6,10-t)*4);
        return;
      }
      plate(art.naoReturn,t<4?0:1,2,2,1+motion*(t<4?t:t-4)*.023,t<4?.6:.52);
      dark(1-Math.min(t,Math.abs(t-4),7.6-t)*2.7);
    }else ascentCabin(t);
  }
  function belowHall(c){
    plate(art.naoBelow,c.hall,2,2,1,.5,.5,540);
    apparition(c);
    const beat=v.elapsed-c.knocks[v.beats-1];
    if(v.phase==="listen"&&beat<.23)light(centre,70,308,.45*(1-beat/.23));
    if(c.flicker&&v.phase==="listen")dark(.78*smooth(1-Math.abs(v.time-.88)/.26)*motion);
    if(v.phase==="sealed")dark(.62);
  }
  function belowScene(){
    if(!v||v.phase==="done"||v.phase==="lost"){
      plate(art.naoBelow,v?.phase==="done"?3:v?.phase==="lost"?2:0,2,2,1,.55,.23);
      return;
    }
    car??=makeElevator(art.lift,art.interiors,art.cover,0);
    const t=v.time;
    if(v.phase==="intro"){
      if(t<1.6){
        g.save();g.translate(0,wobble(t*41,10*(1-t/1.6)));
        plate(art.lift,0,1,1,1.08);dark(.7);g.restore();
      }else plate(art.naoBelow,0,2,2,1+motion*t*.018,.56,.19);
      dark(1-Math.min(Math.abs(t-1.6),9-t)*3);
    }else if(v.phase==="ending"){
      if(t<11.2){
        const dad=t>=3.5;
        plate(art.naoBelow,dad?3:0,2,2,1+motion*(dad?t-3.5:t)*.022,.55,.19);
        dark(1-Math.min(t,Math.abs(t-3.5),11.2-t)*3);
      }else{
        // One last knock from the occupied side of the doors.
        const turn=smooth((t-13.34)/.42);
        plate(art.naoBelow,0,2,2,1.16+.34*turn,.57,.22);
        if(turn>0){
          g.save();g.globalAlpha=turn;
          spriteAt(cut(4),centre+w*.24,556,338+turn*78,-.06);g.restore();
        }
        dark(.37+smooth((t-15.2)/1.3));
      }
    }else ascentCabin(t);
  }
  function belowUI(){
    const p=v.phase,t=v.time,jam=p==="jam",listen=p==="listen",reply=p==="answer";
    const cinematic=p==="intro"||p==="ending",play=!cinematic&&p!=="breach";
    el("naoSkip").hidden=!cinematic;
    el("naoHands").hidden=el("naoCount").hidden=!play;
    const floor=el("naoFloor");
    floor.hidden=!play&&!(p==="intro"&&t<1.6);
    floor.classList.toggle("alarm",jam||listen);
    set(floor,play?"B1 · "+digits(v.index+1):"B1");
    shut.disabled=!listen&&!reply&&!jam;
    shut.classList.toggle("wait",listen);
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    const fuses=el("naoFuses");
    fuses.hidden=!play;
    set(fuses,copy.chances+" "+"●".repeat(v.chances)+"○".repeat(NaoBelow.rescues-v.chances));
    const lamp=el("naoSignal");
    lamp.hidden=!listen&&!reply;
    if(!lamp.hidden){
      lamp.classList.toggle("reply",reply);
      set(lamp.firstElementChild,reply?copy.reply+(v.hit?"  ×"+v.hit:""):copy.listen);
      for(const [i,dot] of [...lamp.querySelectorAll("i")].entries())dot.classList.toggle("lit",i<v.beats);
      lamp.lastElementChild.style.transform="scaleX("+(reply?clamp(1-t/v.call.window):1)+")";
    }
    let line;
    if(p==="intro")line=t<1.6?"fall":t<5?"voice":"warning";
    if(p==="ending")line=t<3.5?"hello":t<7.2?"birthday":t<11.2?"who":t>13.35?"years":null;
    if((listen||reply)&&v.index<2)line="help";
    if(p==="sealed")line=v.mistake?"escaped":v.beats===3?"answered":"falseAlarm";
    el("naoLine").hidden=!line;
    set(el("naoLine"),copy[line]||"");
    if(jam){
      const n=v.call.taps;
      showCue({icon:"close",action:"tap",count:n-v.hit,step:1,total:1,
        fill:v.hit/n,life:1-t/v.budget,segments:n});
    }else cue.hidden=true;
  }
  function mirrorAttack(s,u,jam){
    // Track planted feet in the reflection. At the end of the charge the
    // figure comes right through the glass, never jogging on the spot.
    const depth=1/(1.98-1.33*u);
    const stride=u*4,beat=Math.floor(stride*2)%4;
    const roll=wobble(Math.PI*stride);
    const x=centre+s.side*gap*.22*(1-u)+roll*3;
    const y=213+depth*375;
    const h=depth*493;
    const pose=s.face===0?evac("grief",u<.27?1:2+beat%2,beat>=2):
      s.face===1?[art.ghosts,...(u<.4?[0,0,401,810]:[406,0,428,810]),beat>=2]:
      evac("selfish",u>.66?1:[0,2,0,2][beat],beat>=2);
    spriteAt(pose,x,y,h,wobble(stride*3,.027),true,.29);
    if(jam){
      const hand=shoveFrames[7];
      for(const dir of [-1,1])spriteAt([art.naoForce,...hand,dir===1],
        centre+dir*gap*(.29+.018*wobble(v.age*21)),562,171+54*u+9*wobble(v.age*26),dir*.09);
    }
  }
  function mirrorScene(){
    const img=art.naoMirror;
    if(!v||v.phase==="done"||v.phase==="lost"){
      plate(img,!v?0:v.phase==="lost"?2:3,2,2,1,.55,.21);
      return;
    }
    const t=v.time,p=v.phase,s=v.step;
    if(p==="intro"||p==="ending"){
      const opening=p==="intro";
      if(!opening&&t<3.6){
        plate(art.naoHall,3,2,2,1+t*.024*motion,.5,.56);
        spriteAt(cut(4),centre,475,188+t*7,0,true);
        embers(t,540,1);
      }else{
        const tile=opening?t<2.9?1:0:t<11.4?3:0;
        plate(img,tile,2,2,1+motion*t*.014,.51,tile===3?.33:.22);
      }
      dark(opening?1-3*Math.min(t,Math.abs(t-2.9),9-t):
        1-2.6*Math.min(t,Math.abs(t-3.6),Math.abs(t-11.4),16-t));
      return;
    }
    const jam=p==="jam",active=p==="sign";
    const width=Math.min(w*.94,538),x=centre-width/2;
    const shake=jam?4:p==="travel"?1.3:.4;
    g.save();g.translate(wobble(v.age*31,shake),wobble(v.age*34,shake));
    plate(art.lift,0,1,1,1.02);
    dark(.31);
    for(const sign of [-1,1]){
      const side=centre+sign*(width/2+6);
      g.drawImage(art.naoMirror,sign===1?589:3,5,33,609,side-12,0,24,540);
    }
    g.save();g.beginPath();g.rect(x,6,width,528);g.clip();
    plate(img,1,2,2,1.025,.5,.5,width);
    if(active||jam){
      const u=clamp(t/s.limit);
      if(jam){
        mirrorAttack(s,v.lunge+(1-v.lunge)*smooth(t/.3),true);
        dark(.13+wobble(t*28,.09));
      }else if(s.kind==="hold"){
        const pressed=v.held!==null;
        g.save();g.globalAlpha=.24+.76*smooth(t/.21);
        plate(img,2,2,2,1+motion*(.015*u+wobble(t*12,.008)+.01),.45,.5,width);
        g.restore();
        if(pressed){
          const ready=t-v.held>=s.hold;
          rect(ready?"#66ffbd38":"#db7b2818",x,0,width,540);
        }
      }else if(s.kind==="still"){
        const h=297+smooth(u)*34;
        spriteAt(cut(4),centre+s.side*width*.08,460+wobble(t*5,1.5),h,wobble(t*4,.012),true);
        light(centre,311,170,.11);
      }else mirrorAttack(s,u,false);
    }else if(p==="travel"){
      const u=t/v.duration;
      spriteAt([art.homecoming,1157,514,210,510],centre+wobble(v.age*2,3),501,358,0,true);
      dark(.22+wobble(u*18,.095));
    }else dark(.5);
    // The old silvering stays fixed to the frame while the cabin shakes.
    g.globalAlpha=.12;
    g.drawImage(art.lift,430,20,311,900,x,0,width,540);
    g.restore();
    rect("#0b0707",x,0,width,7);rect("#0b0707",x,533,width,7);
    g.restore();
  }
  function threadScene(){
    const img=art.naoThread;
    if(!v||v.phase==="done"||v.phase==="lost"){
      plate(img,!v?0:v.phase==="lost"?2:3,2,2,1,.63,.23);
      return;
    }
    const p=v.phase,t=v.time;
    car??=makeElevator(art.lift,art.interiors,art.cover,0);
    if(p==="intro"){
      if(t<3.7)plate(img,0,2,2,1+.025*t*motion,.6,.28);
      else if(t<7.4)plate(art.naoMirror,3,2,2,1+.035*(t-3.7)*motion,.51,.4);
      else{
        plate(img,2,2,2,1+.06*(t-7.4)*motion);
        spriteAt(cut(4),centre,408,132,0,true);
        embers(t,540,1);
      }
      dark(1-3*Math.min(t,Math.abs(t-3.7),Math.abs(t-7.4),10-t));
    }else if(p==="ending"){
      if(t<1.3){
        plate(img,2,2,2);
        spriteAt([art.homecoming,1151,5,213,495],centre,507+t*106,267+t*210,-.05,true);
        embers(t,540,1);
      }else if(t<11.2){
        plate(img,3,2,2,1+motion*(t-1.3)*.016,.5,.28);
      }else if(t<14.6){
        plate(art.naoReturn,2,2,2,1.06+motion*(t-11.2)*.09,.53,.41);
      }
      dark(1-3*Math.min(Math.abs(t-1.3),Math.abs(t-11.2),14.6-t));
    }else ascentCabin(t);
  }
  function threadHall(c){
    const t=v.time,p=v.phase,u=v.progress,age=v.age;
    const shifting=p==="shift",danger=p==="snag",attack=p==="sign"&&v.step.kind==="burst";
    const tension=v.held!==null?clamp((t-v.held)/v.step.hold):0;
    const knockedBack=p==="between"&&v.step.kind==="burst";
    const grip=danger?v.caught+(1-v.caught)*smooth(t/.29):p==="retry"?1-smooth(t/.44):
      knockedBack?1-smooth(t/v.step.pause):attack?smooth(t/.3):0;
    // Both figures use the same perspective and floor plane. The grip
    // closes the physical gap, never moving a taller sprite past Nao.
    const distance=7.8-5.55*u;
    const scale=535/distance,base=267+scale;
    const stride=u*14*Math.PI;
    const girlX=centre+scale*(.028*wobble(stride)-.1*grip*c.lane);
    const girlY=base+scale*wobble(stride*2,.013);
    const h=scale*1.08;
    plate(art.naoThread,c.fire?2:1,2,2,1,.5,.5,540);
    if(c.fire)embers(age,540,c.lane>0?1:0);
    else dark(.06+wobble(age*9,.034));
    const rush=v.threat;
    const depth=535/(distance+.32+(1-rush)*5.8);
    const step=Math.floor((rush*7+u*8)*2)%4;
    const crawl=c.type==="crawl";
    const foe=crawl?[art.ghosts,...(step%2?[406,810,428,444]:[0,810,406,444]),step>1]:
      c.type==="grief"?evac("grief",rush<.36?step%2:2+step%2,step>1):
      c.type==="father"&&rush>.73?cut(5):
      c.type==="runner"?evac("selfish",rush>.82?1:step%2?0:2,step>1):
      castFrame({cast:0,role:c.type==="guard"?3:1},rush*15+u*12,rush>.48);
    const dx=depth*c.lane*(crawl?.57:.38);
    g.save();
    g.globalAlpha=shifting?smooth((t-.66)/.52):p==="clear"?1-smooth(t/.48):1;
    spriteAt(foe,centre+dx,267+depth,depth*(crawl?.9:c.type==="father"&&rush>.73?1.24:1.67),
      wobble(rush*23,.036)-c.lane*grip*.07,true,.28);
    g.restore();
    const walk=v.held!==null&&Math.cos(stride*2)<0;
    const child=walk?[art.homecoming,677,6,204,493,Math.sin(stride)<0]:cut(4);
    spriteAt(child,girlX,girlY,h,c.lane*grip*.09+wobble(stride,.022),true,.31);
    if(grip>.01){
      g.save();g.translate(girlX,girlY-h*(crawl?.24:.63));g.scale(-c.lane,1);
      g.globalAlpha=grip;
      const finger=fingerFrames[1][grip<.6?0:grip<.82?1:2];
      g.drawImage(art.latches,...finger,-h*(.49-.23*grip),-h*.085,h*.26,h*.17);
      g.restore();
    }
    const handX=centre-gap*.29+wobble(age*4,3);
    const handY=545-14*tension+wobble(age*3,3);
    const startY=girlY-h*.61,sag=(1-tension)*(1-grip)*46;
    g.save();
    g.beginPath();g.moveTo(girlX,startY);
    g.quadraticCurveTo((girlX+handX)*.5+wobble(age*26,grip*6),(startY+handY)/2+sag,handX,handY-48);
    g.lineWidth=3.5;g.strokeStyle="#380605d9";g.stroke();
    g.lineWidth=1.8;g.strokeStyle=tension===1?"#ffae79":"#e23a25";g.stroke();
    g.restore();
    spriteAt([art.latches,...fingerFrames[0][2]],handX,handY+20,88,-.74);
    if(shifting)dark((c.blackout?.98:.47)*smooth(1-Math.abs(t-.46)/.44));
    if(danger)dark(.13+wobble(t*22,.11));
  }
  function paneReflection(k,x,width){
    const p=v.phase,t=v.time,u=v.pressure[k],age=v.age;
    const side=k?1:-1,close=smooth((u-.55)/.34);
    const focus=p==="sign"&&v.step.kind!=="s"&&v.step.keys[v.hit]===!k;
    const travel=p==="travel",fade=travel?smooth((t-v.duration+.82)/.68):p==="clear"?1-smooth(t/.52):1;
    g.save();
    g.beginPath();g.rect(x-width/2,18,width,368);g.clip();
    g.translate(x-centre,0);
    plate(art.naoPanes,1,2,2,1,.5,.5,540);
    if(travel){
      const a=1-fade;
      rect("#030509",centre-width/2,0,width,540);
      g.globalAlpha=a;
      for(let j=-1;j<=1;j++){
        const y=540*((t*1.8)%1+j);
        g.drawImage(art.naoHall,3,3,art.naoHall.width/2-6,art.naoHall.height/2-6,centre-270,y,540,540);
      }
      g.globalAlpha=fade;
      plate(art.naoPanes,1,2,2,1,.5,.5,540);
      g.globalAlpha=1;
    }
    const depth=1/(1.55-1.02*u),stride=u*12.57;
    const bob=wobble(stride*2,4)+wobble(age*4,1.5);
    const px=centre+side*(1-u)*width*.12+wobble(stride,4);
    const crawl=k&&v.call.crawl;
    const foot=212+depth*200+bob;
    g.globalAlpha=fade*(1-close);
    if(crawl)spriteAt(cut(5),px,foot,depth*209,wobble(stride,.05),true);
    else if(k){
      const pose=u<.42?evac("injured",Math.floor(u*9)%3):evac("selfish",1);
      spriteAt(pose,px,foot,depth*298,wobble(stride,.033),true);
    }else{
      const turn=v.call.side&&u<.14;
      const pose=turn?cut(3):Math.cos(stride)<0?[art.homecoming,677,6,204,493,Math.sin(stride)<0]:cut(4);
      spriteAt(pose,px,foot,depth*225,wobble(stride,.028)-.04*u,true);
    }
    if(close>0){
      g.globalAlpha=fade*close;
      const sz=336+u*69+wobble(age*6,5);
      const left=k?.66:.57;
      const tile=k?art.naoPanes:art.naoMirror;
      const sw=tile.width/2,sh=tile.height/2;
      const face=()=>g.drawImage(tile,k?4:sw+4,sh+4,sw-8,sh-8,centre-sz*left+wobble(age*9,4),10,sz,sz);
      face();
      if(!k){
        g.globalCompositeOperation="screen";
        g.globalAlpha*=.72;
        face();
        g.globalCompositeOperation="source-over";
      }
    }
    g.globalAlpha=1;
    dark(.05+(focus||p==="snag"?0:.18)+wobble(age*8,.035));
    if(v.call.storm==="fire")embers(age,width,v.call.side?1:0);
    if((p==="snag"||p==="retry"||p==="breach")&&v.struck===k){
      // Cracks stay attached to the impacted pane until the counter succeeds.
      const spread=p==="retry"?1-smooth(t/.5):p==="breach"?1:smooth(t/.23);
      g.translate(centre+width*.1*side,184);
      g.scale(spread,spread);g.strokeStyle="#d1f1f492";g.lineWidth=.9;
      for(let i=0;i<12;i++){
        g.rotate(.52);
        const l=29+32*(1+Math.sin(i*8));
        g.beginPath();g.moveTo(0,0);g.lineTo(l*.4,i%3*5);g.lineTo(l*.65,-4);
        g.lineTo(l,i%4*9);g.moveTo(l*.65,-4);g.lineTo(l*.93,-19);g.stroke();
      }
    }
    g.restore();
  }
  function panesScene(){
    const t=v.time,p=v.phase,img=art.naoPanes;
    if(p==="intro"||p==="ending"){
      const intro=p==="intro";
      const cuts=intro?[0,3.5,6.9,10.5]:[0,2.6,7.8,14.3,18];
      const n=cuts.findLastIndex(a=>t>=a),elapsed=t-cuts[n];
      if(intro&&n===0)plate(art.naoThread,3,2,2,1+elapsed*.026*motion,.5,.26);
      else if(!intro&&n===2){
        plate(art.naoFire,2,2,2,1+elapsed*.035*motion,.28,.69);
      }else{
        const tile=intro?(n===1?0:2):[1,3,1,2][n];
        plate(img,tile,2,2,1+motion*(elapsed*.025+(tile===2?.14*smooth(elapsed/.2):0)),.55,tile===0?.2:.34);
      }
      dark(1-3.8*Math.min(elapsed,cuts[n+1]-t));
      return;
    }
    const jam=p==="snag",force=motion*(v.impact*9+(jam?3:p==="travel"?1.7:.37));
    const unit=Math.min(1.16,w/458);
    g.save();g.translate(wobble(v.age*51,force),wobble(v.age*39,force*.7));
    plate(art.lift,0,1,1,1.02);
    dark(.24);
    car??=makeElevator(art.lift,art.interiors,art.cover,0);
    for(let k=0;k<2;k++)paneReflection(k,centre+(k?127:-127)*unit,unit*176);
    g.save();g.translate(centre,0);g.scale(unit,1);g.translate(-480,0);
    car.doors(g,0,true,reduced,null,null,null,{aperture:0},0,{tall:false});
    car.light(g,v.age,reduced,unit,wobble(v.age*7,.07));g.restore();
    if(v.call.storm==="black"&&p==="travel")dark(.98*smooth(1-Math.abs(t-v.duration*.48)/.39));
    if(jam||v.impact>0){
      light(centre+(v.struck?127:-127)*unit,192,304,.13+v.impact*.22);
      dark((jam?.14:0)+v.impact*.27+wobble(v.age*22,.075));
    }
    if(p==="snag"||p==="retry"||v.held!==null){
      const k=p==="sign"?(v.step.keys[0]?0:1):v.struck;
      const reach=p==="retry"?1-smooth(t/.27):smooth((t-(v.held??0))/.22);
      const dir=k?1:-1;
      shovePose(k?8:7,centre+dir*(127*unit+14),568+(1-reach)*214,252+wobble(v.age*23,4),dir*.11);
    }
    if(p==="breach"){
      const charge=smooth((t-.12)/.21);
      g.globalAlpha=smooth(t/.21);
      g.translate((v.struck?1:-1)*(1-charge)*unit*127,0);
      if(v.struck)plate(img,2,2,2,1+charge*.4,.61,.34);
      else{
        const sw=art.scares.width/2,sh=art.scares.height/2;
        const z=Math.max(w/sw,540/sh)*(1+charge*.24);
        Fright.portrait(g,t,art.scares,0,sh,sw,sh,centre-sw*z/2,270-sh*z*.5,sw*z,sh*z);
      }
      g.globalAlpha=1;dark(smooth((t-1.21)/.53));
    }
    g.restore();
  }
  function panesUI(){
    const t=v.time,p=v.phase,hands=el("naoHands");
    const film=p==="intro"||p==="ending",play=!film&&p!=="breach";
    const jam=p==="snag",active=p==="sign"||jam;
    el("naoSkip").hidden=!film;
    hands.hidden=el("naoFloor").hidden=el("naoCount").hidden=el("naoFuses").hidden=!play;
    set(el("naoFloor"),(p==="travel"?"▼ ":"")+digits(v.floor));
    el("naoFloor").classList.toggle("alarm",jam);
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    set(el("naoFuses"),copy.chances+" "+"●".repeat(v.chances)+"○".repeat(engine.rescues-v.chances));
    const line=p==="intro"?(t<3.5?"who":t<6.9?"arms":"grin"):
      p==="ending"?(t<2.6?"lobby":t<7.8?"stitch":t<11.4?"listen":t<14.3?"knock":"years"):
      p==="travel"&&v.duration>3?(v.index===3?"warning":"reply"):null;
    el("naoLine").hidden=!line;
    if(line)set(el("naoLine"),copy[line]);
    rabbit.disabled=shut.disabled=!active||jam&&t<.24;
    if(!active){cue.hidden=true;delete hands.dataset.target;return}
    const s=jam?v.rescue:v.step,stop=s.kind==="s",beat=s.kind==="b",hold=s.kind==="h";
    const key=s.keys[v.hit]?"left":"right",icon=stop?"stop":key;
    const elapsed=v.held===null?0:t-v.held;
    const action=stop?"stop":beat?(t<s.beat?"beat":"now"):hold?
      (v.held===null?"hold":elapsed<s.hold?"keep":"release"):"tap";
    hands.dataset.target=stop?"pause":key;
    showCue({icon,action,label:jam?copy.counter:null,step:v.pos+1,total:v.call.steps.length,life:1-t/s.limit,
      fill:hold?elapsed/(s.hold+s.band):stop||beat?t/s.limit:v.hit/s.keys.length,
      band:hold?s.hold/(s.hold+s.band):beat?s.beat/s.limit:null,segments:1,
      order:s.kind==="t"?{keys:s.keys,taps:v.hit}:null,controlName:stop?"":copy[key]});
  }
  function trialUI(){
    const thread=engine===NaoThread;
    const p=v.phase,t=v.time,s=v.step,jam=p==="jam"||p==="snag",sign=p==="sign";
    const cinematic=p==="intro"||p==="ending",play=!cinematic&&p!=="breach";
    el("naoSkip").hidden=!cinematic;
    const floor=el("naoFloor"),fuses=el("naoFuses");
    el("naoCount").hidden=el("naoHands").hidden=floor.hidden=fuses.hidden=!play;
    set(floor,v.floor<=0?"B1":(p==="travel"||p==="shift"?"▲ ":"")+digits(v.floor));
    floor.classList.toggle("alarm",jam);
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    set(fuses,copy.chances+" "+"●".repeat(v.chances)+"○".repeat(engine.rescues-v.chances));
    shut.disabled=!sign&&!(jam&&t>=(thread?.18:.2));
    shut.classList.toggle("wait",sign&&(s.kind==="still"||s.kind==="rest"));
    const text=thread?(p==="intro"?copy[t<3.7?"ear":t<7.4?"string":"promise"]:
      p==="ending"?copy[t<1.3?"caught":t<7.3?"hug":t<11.2?"missing":t<14.6?"father":"years"]:""):
      p==="intro"?copy[t<2.9?"behind":t<5.7?"child":"warn"]:
      p==="ending"?copy[t<3.6?"forty":t<7.4?"stayed":t<11.4?"pushed":"years"]:"";
    el("naoLine").hidden=!text;set(el("naoLine"),text);
    if(!sign&&!jam){cue.hidden=true;return}
    if(!jam&&s.kind==="beat"){
      showCue({icon:"close",action:t<s.beat?"beat":"now",step:v.pos+1,total:v.call.steps.length,
        life:1-t/s.limit,fill:t/s.limit,segments:1,band:s.beat/s.limit});
      return;
    }
    const stop=!jam&&(s.kind==="still"||s.kind==="rest"),hold=!jam&&(s.kind==="hold"||s.kind==="pull");
    const elapsed=v.held===null?0:t-v.held;
    const n=jam?v.count:s.count;
    const action=stop?"stop":!hold?"tap":v.held===null?"hold":elapsed>=s.hold?"release":"keep";
    showCue({icon:stop?"stop":"close",action,count:stop||hold?null:n-v.hit,
      step:v.pos+1,total:v.call.steps.length,life:1-t/(jam?v.budget:s.limit),
      fill:stop?t/s.limit:hold?elapsed/(s.hold+s.band):v.hit/n,
      segments:hold||stop?1:n,band:hold?s.hold/(s.hold+s.band):null});
  }
  // Bounds, height relative to the standing figure and knot position.
  const fatherFrames=[
    [87,6,171,424,1,.18,.54],[383,9,186,422,1,.16,.48],
    [698,8,178,424,1,.25,.47],[1010,5,181,426,1,.25,.52],
    [39,504,252,313,.73,.16,.65],[346,495,266,329,.78,.28,.37],
    [696,468,188,371,.87,.35,.39],[993,441,198,391,.92,.26,.49],
    [42,970,238,278,.64,.17,.84],[360,940,221,300,.68,.27,.48],
    [656,945,246,308,.69,.16,.88],[1024,840,150,414,.98,.2,.52]
  ];
  function redCord(from,to,slack,tremor){
    g.save();
    g.beginPath();g.moveTo(...from);
    g.quadraticCurveTo((from[0]+to[0])*.5+tremor,(from[1]+to[1])*.5+slack,...to);
    g.lineWidth=3.6;g.strokeStyle="#290000d9";g.stroke();
    g.lineWidth=1.7;g.strokeStyle=slack<9?"#ff7550":"#d92e21";g.stroke();
    g.restore();
  }
  function pulseKnot([x,y],offset){
    const k=clamp(1-((v.time+offset)%.88)/.43);
    g.save();g.beginPath();g.arc(x,y,5+8*k,0,Math.PI*2);
    g.fillStyle=k>.28?"#fff0cb":"#521613";g.fill();
    g.strokeStyle="#ff6943";g.lineWidth=2;g.stroke();g.restore();
  }
  function tetherFilm(){
    const t=v.time,intro=v.phase==="intro";
    const cuts=intro?[0,3.6,7.4,11]:[0,1.35,4.8,9.6,13.7,18.4];
    const i=cuts.findIndex(n=>n>t)-1,elapsed=t-cuts[i];
    if(intro&&i===0)plate(art.naoPanes,1,2,2,1+.03*elapsed*motion);
    else if(!intro&&i===3){
      plate(art.naoTow,1,2,2,1.06);
      tetherDoors(0,Math.min(1.06,w/458));
    }else{
      const tile=intro?(i===1?1:0):[0,3,2,1,3][i];
      plate(art.naoTow,tile,2,2,(i===4?1.62:1.02)+elapsed*.026*motion,
        tile===3?.83:.5,tile===2?.57:.18);
      if(i===4)dark(.28);
    }
    dark(1-3*Math.min(elapsed,cuts[i+1]-t));
  }
  function tetherDoors(open,unit){
    car??=makeElevator(art.lift,art.interiors,art.cover,0);
    g.save();g.translate(centre,0);g.scale(unit,1);g.translate(-480,0);
    car.doors(g,open,true,reduced,null,null,null,{aperture:open},wobble(v.age*49,.019*v.impact),{tall:false});
    car.light(g,v.age,reduced,unit,wobble(v.age*4,.04));g.restore();
  }
  function fatherPose(event){
    const t=v.phase==="scene"?v.time:2;
    const stride=Math.floor((30-v.distance)*2+.5);
    if(!v.call)return 4;
    if(v.distance<=2)return 11;
    if(event==="rise"&&t<1.85)return t<.65?(v.index?8:4):t<1?5:t<1.44?6:7;
    if(event==="fall"||event==="ankle"||event==="surrender")
      return t<.53?7:t<.88?6:v.pos<2?5:v.pos===2?6:7;
    if(event==="reach")return 6;
    if(event==="drag"&&t<.75)return t<.4?6:5;
    if(event==="drag"||v.index>=14&&v.index<17)return [8,9,8,10][stride&3];
    return [0,1,2,3][stride&3];
  }
  function tetherScene(){
    const p=v.phase,t=v.time,c=v.call,event=c?.event,age=v.age;
    if(p==="intro"||p==="ending")return tetherFilm();
    if(p==="breach"||p==="lost"){
      if(v.call.face===1)plate(art.naoPanes,2,2,2,1.1+.52*smooth(t*3)*motion,.7,.22);
      else{
        const n=v.call.face===0?3:0,sw=art.scares.width/2,sh=art.scares.height/2;
        const k=Math.max(w/sw,540/sh)*(1.07+.36*smooth(t*3)*motion);
        Fright.portrait(g,t,art.scares,n%2*sw,(n>>1)*sh,sw,sh,
          centre-sw*k/2+wobble(t*51,8),270-sh*k*.47,sw*k,sh*k);
      }
      dark(smooth((t-1.13)*2));return;
    }
    const checking=p==="sign"&&v.step.kind==="check";
    const threat=p==="sign"&&v.step.kind==="door";
    const span=Math.min(w*.97,582),unit=span/600,lane=c?.lane||1;
    const surge=p==="save"?smooth(t/.56):p==="recover"?1-smooth(t/.61):0;
    const shake=8*v.impact+surge*3+.38,force=Math.max(v.pull,v.strain);
    const across=p==="clear"&&v.distance===0?smooth(t/1.45):0;
    const near=v.distance<=2,scale=515/(2.32+v.distance*.287-1.37*across);
    const stride=(30-v.distance)*Math.PI;
    const x=centre+scale*(wobble(stride,.04)+wobble(age*1.4,.013));
    const floor=266+scale;
    const pose=fatherPose(event);
    const [sx,sy,sw,sh,k,kx,ky]=fatherFrames[pose];
    const h=scale*1.74*k;
    const base=floor-(near?scale*.13*smooth((2-v.distance)*2):0)+wobble(age*3,.7);
    const tilt=wobble(age*2,.011)+wobble(stride,.022)+surge*.08*lane;
    const knot=[x+h*((kx-.5)*sw/sh+(1-ky)*tilt),base-h*(1-ky)];
    // The hands meet to pass the knot, then separate with the next tug.
    // Raise the knot above the timing bar for pulse comparisons on phones.
    const reach=Math.min(142,span*.235),side=v.grip;
    const hand=[centre+side*reach,425+force*31-surge*48-v.lift*54+wobble(age*3,2)];
    const sill=[centre,534],pinch=smooth((.56-v.open)/.56);
    const end=hand.map((a,i)=>a+(sill[i]-a)*pinch);
    const sag=(1-force)*(1-surge)*43;
    g.save();g.translate(wobble(age*47,shake),wobble(age*39,shake*.67));
    plate(art.lift,0,1,1,1.02);dark(.29);
    g.save();g.beginPath();g.rect(centre-span/2,0,span,540);g.clip();
    plate(art.naoTow,1,2,2,1,.5,.5,span);
    dark(.18+wobble(age*13,.024));
    const claws=event==="ankle"||event==="drag"||v.index>=7&&v.index<14;
    const arrival=p==="scene"?smooth(t/.79):p==="clear"?1-smooth(t/.6):1;
    if(claws&&v.open>.1){
      for(const side of [-1,1]){
        const low=event==="ankle"||event==="drag";
        const arm=Math.min(scale*1.13,span*.4);
        const reach=arrival*(.86+wobble(age*4+side,.1));
        // The same door texture narrows as it swings. Clip the sleeve
        // at the jamb so the hand cannot float out in the corridor.
        g.save();g.translate(centre+side*arm,266);g.scale(-side,1);
        g.globalAlpha=arrival*.9;
        const width=arm*.29,top=-1.13*scale;
        rect("#080707",-width,top,width+1,scale-top);
        g.drawImage(art.naoTow,697,137,58,319,-width,top,width*(1-.82*reach),scale-top);
        g.beginPath();g.rect(-width*.19,top,arm*1.3,scale-top);g.clip();
        const lift=low?scale-arm*.26:scale*.09;
        g.drawImage(art.latches,...fingerFrames[1][reach<.5?0:reach<.79?1:2],
          -arm*(1-reach),lift-arm*.27,arm,arm*.54);
        g.restore();
      }
    }
    if(event==="ride"||surge>0){
      const u=surge||arrival;
      spriteAt(evac("grief",2,lane<0),x+lane*h*.19,base-h*.49*u,h*.61,-lane*.26);
    }
    if(event==="fork"&&!v.checked&&p!=="opening"){
      const other=x+lane*Math.min(h*.79,span*.32);
      spriteAt([art.naoFather,sx,sy,sw,sh],other,base,h,tilt,true);
      const wrist=[knot[0]+other-x,knot[1]];
      redCord(wrist,end,sag,0);
      if(checking)pulseKnot(wrist,c.real?.44:0);
    }
    spriteAt([art.naoFather,sx,sy,sw,sh],x,base,h,tilt,!near,.39);
    redCord(knot,end,sag,wobble(age*29,2+surge*11));
    if(checking)pulseKnot(knot,c.real?0:.44);
    if(event==="bite"||threat||p==="closing"&&!v.shelter||p==="guard"){
      const rush=threat?t/v.step.limit:p==="closing"?v.charge+(1-v.charge)*smooth(t/.63):1;
      const crawl=event==="bite"||c.face===1;
      const z=event==="bite"?scale*(.71+.63*arrival):515/(1.28+6*(1-rush)**2);
      const walk=Math.floor(rush*16+age*3)%4;
      const foe=crawl?[art.ghosts,...(walk%2?[406,810,428,444]:[0,810,406,444]),walk>1]:
        evac("grief",rush>.7?2:walk%2,lane>0);
      const ambush=event==="bite",side=ambush?-.21:.54;
      const gx=ambush?knot[0]+z*side:centre+lane*Math.min(span*.26,z*side);
      const gy=ambush?knot[1]+z*.5:Math.min(540+z*.28,266+z);
      g.save();g.globalAlpha=ambush?arrival:1;
      spriteAt(foe,gx,gy,z*(crawl?.85:1.65),-lane*.12,true);
      g.restore();
    }
    if(p==="guard"&&c.impact){
      g.save();g.translate(lane*127*unit,0);
      const size= Math.min(530,span*.97);
      g.globalAlpha=smooth((t-.35)/.25)*(1-smooth((t-c.wait+.45)/.4));
      spriteAt(cut(5),centre,330+size*.42,size,0);
      g.restore();
    }
    if(p==="scene"&&(c.black||event==="fork"||event==="false"))
      dark(.99*smooth(1-Math.abs(t-.45)/.42));
    g.restore();
    tetherDoors(v.open,unit);
    if(pinch)redCord(end,hand,0,0);
    if(p==="guard"||surge)dark(.16+wobble(age*38,.15));
    redCord(hand,[centre,522],15,0);
    const size= Math.max(200,Math.min(226,span*.69));
    for(const dir of [-1,1]){
      const live=side*dir>=0;
      const release=live?0:smooth(Math.abs(side));
      const hx=live?hand[0]:centre+dir*reach*release;
      const hy=hand[1]+(500-hand[1])*release;
      const n=release>.52?0:force>.35||surge>.1?2:1;
      const [left,top,width,dx,dy]=[[32,5,656,.89,.15],[755,40,588,.93,.10],[1481,54,561,.88,.08]][n];
      const h=724-top;
      spriteAt([art.naoGrip,left,top,width,h,dir>0],hx+dir*(dx-.5)*width*size/h,hy+(1-dy)*size,size);
    }
    if(checking)pulseKnot(hand,0);
    spriteAt(cut(2),centre,639+wobble(age*3,3),138,.08);
    if(across)dark(smooth((across-.64)/.36));
    g.restore();
  }
  function tetherUI(){
    const p=v.phase,t=v.time,s=v.step,hands=el("naoHands");
    const film=p==="intro"||p==="ending",play=!film&&p!=="breach";
    const save=p==="save",open=p==="ready"||p==="unseal",guard=p==="guard";
    const sign=p==="sign",kind=sign?s.kind:"",check=kind==="check";
    el("naoSkip").hidden=!film;
    hands.hidden=el("naoFloor").hidden=el("naoCount").hidden=el("naoFuses").hidden=!play;
    set(el("naoFloor"),digits(v.floor));
    el("naoFloor").classList.toggle("alarm",save||kind==="door");
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    set(el("naoFuses"),copy.chances+" "+"●".repeat(v.chances)+"○".repeat(engine.rescues-v.chances));
    const line=p==="intro"?(t<3.6?"back":t<7.4?"grip":"home"):
      p==="ending"?(t<4.8?"safe":t<9.6?"feet":t<13.7?"knock":"years"):
      check?"compare":p==="scene"?v.call.event:null;
    el("naoLine").hidden=!copy[line];
    if(copy[line])set(el("naoLine"),copy[line]);
    rabbit.disabled=!sign&&(!save||t<.2);
    shut.disabled=!open&&!sign&&!guard;
    const doorOpen=open||guard||p==="opening";
    const doorLabel=doorOpen?copy.open:copy.close;
    if(shut.getAttribute("aria-label")!==doorLabel){
      shut.querySelector("use").setAttribute("href",doorOpen?"#cue-open":"#cue-close");
      shut.setAttribute("aria-label",doorLabel);shut.title=doorLabel+"  →";
    }
    if(!open&&!guard&&!sign&&!save){cue.hidden=true;delete hands.dataset.target;return}
    const beat=kind==="beat",hold=kind==="hold",tap=kind==="tap"||save;
    const stop=guard||kind==="stop",door=kind==="door"||open;
    const n=save?v.count:s?.count,elapsed=v.held===null?0:t-v.held;
    const limit=save?v.budget:guard?v.call.wait:open?(p==="ready"?Infinity:3.6):s.limit;
    const action=stop?"stop":beat?(t<s.beat?"beat":"now"):hold?
      (v.held===null?"hold":elapsed<s.hold?"keep":"release"):"tap";
    const icon=stop?"stop":open?"open":door?"close":check?"pulse":"hand";
    const label=door?doorLabel:guard?copy.guard:save?copy.catch:check?copy.check:null;
    hands.dataset.target=stop?"pause":check?"both":door?"right":"left";
    showCue({icon,action,label,count:tap?n-v.hit:null,step:(v.pos||0)+1,total:v.call?.steps.length||1,
      life:1-t/limit,fill:hold?elapsed/(s.hold+s.band):tap?v.hit/n:t/limit,
      band:hold?s.hold/(s.hold+s.band):beat?s.beat/s.limit:null,segments:tap?n:1,
      controlName:check?copy.compare:stop?"":door?doorLabel:copy.left});
  }
  function knocksFilm(){
    const t=v.time,intro=v.phase==="intro";
    const cuts=intro?[0,4.2,8.1,12.5]:[0,2.9,7.2,11.7,17.3];
    const i=cuts.findLastIndex(a=>t>=a),dt=t-cuts[i];
    if(intro&&i===2)plate(art.naoPanes,3,2,2,1+dt*.023*motion,.47,.42);
    else{
      const tile=intro?[0,1][i]:[0,2,3,3][i];
      const zoom=!intro&&i===3?1.37+.027*motion*smooth(1-Math.abs(t-14.46)/.47):1.02;
      plate(art.naoKnocks,tile,2,2,zoom+dt*.022*motion,tile===1?.66:.5,tile===0?.16:tile===3?.56:.44);
    }
    dark(1-3.4*Math.min(dt,cuts[i+1]-t));
  }
  function knocksScene(){
    const p=v.phase,t=v.time,c=v.call;
    if(p==="intro"||p==="ending")return knocksFilm();
    const age=v.age,slide=p==="travel",panic=p==="resist",lost=p==="breach";
    const unit=Math.min(1.12,w/456),force=v.impact*9+(panic?3:slide?2:.34);
    const elapsed=v.flash?age-v.flash.age:2;
    const pulse=smooth((.52-elapsed)/.36);
    const dir=v.flash?.left?-1:1;
    const pull=v.flash?.real?pulse:0;
    const grip=v.grip;
    g.save();g.translate(wobble(age*43,force),wobble(age*61,force*.66));
    plate(art.lift,0,1,1,1.025);dark(.27);
    for(const side of [-1,1]){
      const x=centre+side*127*unit,wide=unit*181;
      const hit=dir===side?pulse:0;
      g.save();g.beginPath();g.rect(x-wide/2,14,wide,380);g.clip();g.translate(x-centre,0);
      plate(art.naoTow,1,2,2,1,side<0?.24:.76,.5,wide);
      if(slide){
        const amount=smooth(t/.41)*(1-smooth((t-2.85)/.47));
        g.globalAlpha=amount;
        for(let i=-1;i<1;i++){
          const h=art.naoHall.height/2;
          const offset=smooth(t/3.32)*3;
          g.drawImage(art.naoHall,4,4,art.naoHall.width/2-8,h-8,centre-270,(i+offset%1)*540,540,540);
        }
        g.globalAlpha=1;
        if(c.shade==="fire")embers(age,wide,side>0?1:0);
      }
      if(!slide&&c.side===(side<0)){
        g.globalAlpha=.35+.28*grip;
        const size=(96+v.index*10)*(1+grip);
        spriteAt([art.naoFather,...fatherFrames[11].slice(0,4)],centre,260+size*.56,size,wobble(age*2,.025),true);
        g.globalAlpha=1;
      }
      dark(.49-hit*.38);
      if(hit>0&&p==="listen"){
        const trueKnock=v.flash.real;
        const sheet=trueKnock?art.naoKnocks:art.naoPanes;
        const sw=sheet.width/2,sh=sheet.height/2;
        const size=404+hit*motion*35;
        g.globalAlpha=hit*.87;
        g.drawImage(sheet,trueKnock?sw+4:4,trueKnock?4:sh+4,sw-8,sh-8,
          centre-size*(trueKnock?.605:.61),-11,size,size);
        g.globalAlpha=1;
      }
      if(hit)light(centre,222,185,hit*(v.flash.real?.49:.17));
      g.restore();
    }
    tetherDoors(0,unit);
    if(slide&&c.shade==="black")dark(.98*smooth(1-Math.abs(t-1.56)/.36));
    // Only a knock transmitted through the thread draws the knot to a pane.
    const knot=[centre+dir*pull*unit*105,372-154*pull+wobble(age*3,3)];
    const hand=[centre-dir*pull*unit*36,451-57*pull+wobble(age*3,3)];
    redCord(knot,hand,51*(1-pull),27*(1-pull)+wobble(age*31,4*pull));
    if(pull){
      light(...knot,84,pull*.64);
      g.save();g.globalAlpha=pull;
      g.translate(...knot);g.scale(dir,1);
      g.fillStyle="#ffe4ac";g.beginPath();g.moveTo(-12,-12);g.lineTo(10,0);g.lineTo(-12,12);g.fill();
      g.restore();
    }
    const size=194+pull*24;
    const frame=pull>.42?[1481,54,561,670]:[755,40,588,684];
    redCord(hand,[centre+20,518],6,0);
    spriteAt([art.naoGrip,...frame],hand[0]-size*.32,hand[1]+size*.9,size);
    spriteAt(cut(2),centre+32,628+wobble(age*3,2),145,.12);
    if(grip>.02){
      g.save();g.globalAlpha=smooth(grip/.18);
      for(const side of [-1,1]){
        // Match the fingertip across poses. The long sleeve continues
        // beyond the edge of the screen, even on an ultrawide monitor.
        const [top,h,tip]=grip<.38?[0,480,1]:grip<.79?[481,414,.96]:[896,358,.87];
        const length=Math.max(318,centre*1.25),height=length*h/1254;
        const reach=centre*(.08+.87*grip)+wobble(age*11+side,3);
        const y=(side>0?288:330)+wobble(age*3.8+side,6);
        g.save();g.translate(centre+side*(centre-reach),y);g.scale(-side,1);
        g.rotate(-.09+wobble(age*5+side,.04));
        g.drawImage(art.naoClutch,0,top,1254,h,-length*tip,-height*.5,length,height);
        g.restore();
      }
      g.restore();
    }
    if(p==="reply"&&pulse){
      shovePose(dir<0?7:8,centre+dir*(127*unit+17),588+(1-pulse)*197,267,dir*.13);
    }
    if(panic)dark(.12+wobble(age*35,.09));
    if(lost){
      const rush=smooth(t/.26);
      g.globalAlpha=rush;
      plate(c.face===2?art.naoKnocks:art.naoPanes,c.face===2?0:2,2,2,
        1+motion*rush*(c.face===2?1.03:.41),c.face===2?.83:.62,c.face===2?.08:.38);
      g.globalAlpha=1;dark(smooth((t-1.14)/.58));
    }
    g.restore();
  }
  function knocksUI(){
    const p=v.phase,t=v.time,c=v.call,hands=el("naoHands"),lamp=el("naoSignal");
    const film=p==="intro"||p==="ending",play=!film&&p!=="breach";
    const listen=p==="listen",reply=p==="reply",resist=p==="resist",defend=p==="defend";
    el("naoSkip").hidden=!film;
    hands.hidden=el("naoFloor").hidden=el("naoCount").hidden=el("naoFuses").hidden=!play;
    set(el("naoFloor"),(p==="travel"?"▼ ":"")+digits(v.floor));
    el("naoFloor").classList.toggle("alarm",resist);
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    set(el("naoFuses"),copy.chances+" "+"●".repeat(v.chances)+"○".repeat(engine.rescues-v.chances));
    lamp.hidden=!listen&&!reply;
    if(!lamp.hidden){
      lamp.classList.toggle("reply",reply);
      set(lamp.firstElementChild,reply?copy.reply:copy.listen);
      for(const [i,dot] of [...lamp.querySelectorAll("i")].entries())dot.classList.toggle("lit",i<(reply?v.hit:v.heard));
      lamp.lastElementChild.style.transform="scaleX("+clamp(1-t/(reply?c.limit:c.duration))+")";
    }
    const line=p==="intro"?(t<4.2?"outside":t<8.1?"father":"code"):
      p==="ending"?(t<2.9?"loosen":t<7.2?"coat":t<11.7?"stairs":"years"):
      p==="travel"?({1:"fake",4:"whisper",8:"arms",11:"final"})[v.index]:
      listen&&v.index<2?"real":reply&&v.index<2?"repeat":null;
    el("naoLine").hidden=!line;
    if(line)set(el("naoLine"),copy[line]);
    rabbit.disabled=shut.disabled=!reply&&!defend&&!(resist&&t>=.25);
    if(!defend&&!resist){
      cue.hidden=true;
      hands.dataset.target=reply?"both":"pause";
      return;
    }
    const s=defend?v.step:null,key=(resist?v.first:s.keys[v.hit])?"left":"right";
    hands.dataset.target=key;
    const beat=s?.kind==="beat",hold=s?.kind==="grip";
    const elapsed=v.held===null?0:t-v.held;
    const n=resist?v.count:s.count,limit=resist?v.limit:s.limit;
    const action=beat?(t<s.beat?"beat":"now"):hold?
      (v.held===null?"hold":elapsed<s.hold?"keep":"release"):"tap";
    showCue({icon:key,action,label:resist?copy.alternate:null,count:hold||beat?null:n-v.hit,
      step:v.pos+1,total:Math.max(1,c.trials.length),life:1-t/limit,
      fill:hold?elapsed/(s.hold+s.band):beat?t/limit:v.hit/n,segments:hold||beat?1:n,
      band:hold?s.hold/(s.hold+s.band):beat?s.beat/limit:null,controlName:copy[key],
      order:s?.kind==="push"?{keys:s.keys,taps:v.hit}:null});
  }
  function watchFilm(){
    const t=v.time,intro=v.phase==="intro";
    if(intro){
      if(t<3.6)plate(art.naoKnocks,3,2,2,1+t*.066*motion,.51,.83);
      else if(t<13.6)plate(art.naoWatch,0,2,2,1+(t-3.6)*.025*motion,.33,.11);
      else plate(art.naoOffice,0,1,1,1.12+.06*(t-13.6)*motion,.5,.34);
      dark(Math.max(1-3*t,1-4*Math.abs(t-3.6),1-6*Math.abs(t-13.6)));
    }else{
      if(t<3.4)plate(art.naoKnocks,1,2,2,1.36-.1*t*motion,.67,.3);
      else if(t<7.7)plate(art.naoWatch,2,2,2,1+.055*(t-3.4)*motion,.62,.17);
      else if(t<13.7){
        const u=smooth((t-7.7)*.63);
        if(u<1){
          const k=Math.max(.8,w/782)*(1-u)+Math.max(w/175,540/141)*u;
          g.save();g.translate(centre,270);g.scale(k,k);g.translate(-399,-491);
          g.drawImage(art.naoOffice,0,0);
          watchTile(art.naoGuests,0,311,421,175,141);
          g.restore();
        }
        if(u>.75){
          g.save();g.globalAlpha=smooth(4*u-3);
          plate(art.naoGuests,0,2,2,1+.038*(t-7.7)*motion,.5,.38);
          g.restore();
        }
        for(let i=0;i<540;i+=4)rect("#00161849",0,i,w,1);
      }
      dark(Math.max(1-3*t,1-5*Math.abs(t-3.4),1-6*Math.abs(t-7.7),t>=13.7?1:0));
    }
  }
  // Geometry in native office pixels, including both independently live screens.
  function watchTile(img,n,x,y,width,h,scale=1){
    const size=img.width/2,span=(size-40)/scale;
    g.drawImage(img,(n%2+.5)*size-span/2,((n>>1)+.5)*size-span/2,span,span,x,y,width,h);
  }
  function watchFeed(type,shock){
    g.save();
    g.beginPath();g.roundRect(311,421,175,141,15);g.clip();
    if(type==="camera"){
      watchTile(art.naoWatch,1,311,421,175,141);
      const u=clamp(.24+v.shadow*.47+shock*.29);
      spriteAt(evac("grief",1),430-24*u,613-u*103,107-42*u,wobble(v.age*2,.04));
      if(shock>.83)rect("#08090b",311,421,175,141);
    }else watchTile(art.naoGuests,3,311,421,175,141,1.13);
    for(let y=421;y<562;y+=5)rect("#02141170",311,y,176,2);
    rect("#cefff32e",311,421+(v.age*35)%141,176,5);
    g.restore();
  }
  function watchPane(type){
    const p=v.phase,t=v.time,a=v.age;
    g.save();g.beginPath();g.rect(775,239,120,131);g.clip();
    watchTile(art.naoGuests,3,775,239,120,131);
    if(type==="child"){
      const u=smooth(t*1.05);
      spriteAt(cut(4),836+wobble(a*3,1),373+u*43,93+u*76,wobble(a*2,.016));
    }else if(type==="glass"){
      const u=p==="knock"?0:p==="peek"?smooth((t/v.call.look-.55)*2):1;
      watchTile(art.naoGuests,2,775,239+132*(1-u),120,131,p==="shock"?1.38:1);
    }else if(type==="father"||p==="arrived"){
      watchTile(p==="arrived"?art.naoKnocks:art.naoWatch,p==="arrived"?1:3,775,239,120,131,1.07+wobble(a*3,.04));
    }else if(type==="mob")watchTile(art.naoGuests,1,775,239,120,131,1.1+wobble(a*11,.07));
    else if(type==="handle"){
      const u=p==="peek"?smooth(t*1.32):p==="knock"?0:1;
      spriteAt(evac("grief",2),914-56*u,423,160,-.22*u);
    }
    rect("rgba(0,4,6,"+(.54-.49*v.zoom)+")",775,239,120,131);
    g.restore();
  }
  function watchDoor(type){
    const a=v.age,p=v.phase,t=v.time,door=art.naoOffice;
    const push=v.gap*178,shake=wobble(a*50,v.impact*6);
    const turn=type==="handle"?smooth(p==="knock"?t:p==="peek"?1:1-t):0;
    // Reveal the dark jamb on the latch side. The hinge never shifts.
    rect("#090708",616,112,441,783);
    if(push>1){
      g.save();g.beginPath();g.rect(616,112,441,783);g.clip();
      rect("#151512",616,112,441,783);
      spriteAt(evac("grief",v.call?.face||0),1055-push*.51,909,693,wobble(a*7,.03));
      g.restore();
    }
    g.save();g.translate(616,503);
    g.transform(1-push/441,shake/660,0,1+push*.00042,0,0);
    g.translate(-616,-503);
    g.drawImage(door,616,112,441,783,616,112,441,783);
    watchPane(type);
    if(turn||push>1){
      g.drawImage(door,946,454,57,24,946,492,57,24);
      g.save();g.translate(1021,504);g.rotate(-.53*Math.max(turn,v.gap));
      g.drawImage(door,948,495,80,20,-73,-9,80,20);g.restore();
    }
    g.restore();
    if(push>8){
      const amount=smooth(push/65);
      g.save();g.translate(1056-push,432+wobble(a*4,13));g.scale(-1,1);
      g.globalAlpha=amount;
      // Anchor the cuff behind the jamb, even on the widest kick.
      const [sx,sy,sw,sh]=fingerFrames[1][amount<.4?0:amount<.8?1:2];
      const cuff=Math.min(53,push);
      if(push>cuff)g.drawImage(art.latches,sx,sy,20,sh,-push,-37,push-cuff+1,85);
      g.drawImage(art.latches,sx,sy,sw,sh,-cuff,-37,129,85);
      g.restore();
    }
  }
  function watchScene(){
    const p=v.phase,t=v.time,a=v.age,type=v.call?.type;
    if(p==="intro"||p==="ending")return watchFilm();
    const shock=p==="shock",fight=p==="defend"||p==="resist"||p==="recoil";
    const crt=shock&&(type==="father"||type==="camera")?
      smooth((t-.27)*2.7)*smooth((2.5-t)*2.7):0;
    const zoom=smooth(v.zoom),jolt=v.impact*(type==="mob"?15:9);
    const base=Math.max(.58,w/1660);
    const k=base+zoom*(Math.min(4,w/137)-base)+crt*(Math.min(2.44,w/218)-base);
    // Pan into the actual CRT on narrow screens too. Constrain the camera to the wall.
    const cx=Math.max(Math.min(836,centre/k),836-437*crt+Math.min(77,w*.21)*v.gap);
    const cy=470-165*zoom+20*crt;
    g.save();g.translate(centre+wobble(a*63,jolt),270+wobble(a*48,jolt*.6)+wobble(a*2,1.6));
    g.scale(k,k);g.translate(-cx,-cy);
    g.drawImage(art.naoOffice,0,0);
    watchFeed(type,shock?smooth((t-.4)/1.6):0);
    watchDoor(type);
    g.restore();
    if(type==="mob"&&(shock||fight)){
      dark(shock&&t<.46?.98:.25+wobble(a*15,.18));
      if(shock&&t>.5&&t<1.2){
        g.save();g.globalAlpha=.72*smooth((1.2-t)*3);
        plate(art.naoGuests,1,2,2,1+.3*t,.51,.36);g.restore();
      }
    }else dark(.09+wobble(a*2,.025)+.13*v.gap);
    if(shock&&type==="glass"&&t<.94){
      g.save();g.globalAlpha=smooth(t*5)*smooth((.94-t)*3);
      plate(art.naoGuests,2,2,2,1.04+.32*smooth(t*3),.52,.22);g.restore();
    }
    if(shock&&type==="inside"){
      const x=centre+Math.min(113,centre*.65),reach=smooth(t*2.6)*smooth((2.45-t)*2.1);
      g.save();g.translate(x,304+wobble(t*14,8));g.scale(-1,1);
      const length=centre+260;
      const extension=reach*(w-x+108)-(w-x+20);
      g.drawImage(art.naoClutch,0,481,1254,414,-length*.96+extension,-length*.15,length,length*.33);
      g.restore();
    }
    if(!fight&&!(type==="child"&&p!=="knock")&&p!=="breach"){
      const x=centre-Math.min(w*.24,172);
      const y=618+wobble(a*2,4)+160*zoom+120*crt;
      spriteAt(cut(2),x,y,166,-.14);
      redCord([x-8,y-112],[centre+20,569],23,3);
    }
    if(v.gap>.01){
      const arm=smooth(v.gap*4);
      for(const side of [-1,1])shovePose(side<0?7:8,
        centre+side*Math.min(centre*.65,125)+wobble(a*15,4),780-arm*173+v.impact*30,306,.16*side);
    }
    if(p==="breach"){
      g.save();g.globalAlpha=smooth(t*5);
      const face=v.call.face;
      if(type==="father")plate(art.naoPanes,2,2,2,1+.42*smooth(t*3),.5,.29);
      else{
        const img=art.scares,sw=img.width/2,sh=img.height/2;
        const scale=Math.max(w/sw,540/sh)*(1.04+motion*(.35*smooth(t*3)+.032*Math.sin(t*49)));
        Fright.portrait(g,t,img,face%2*sw,(face>>1)*sh,sw,sh,
          centre-sw*scale/2+wobble(t*61,9),270-sh*scale*.47,sw*scale,sh*scale);
      }
      g.restore();dark(smooth((t-1.21)*2));
    }
  }
  function watchUI(){
    const p=v.phase,t=v.time,c=v.call,hands=el("naoHands");
    const film=p==="intro"||p==="ending",play=!film&&p!=="breach";
    const check=p==="knock"||p==="peek",panic=p==="resist",fight=p==="defend";
    const ready=p==="arrived",open=ready||p==="quiet"||p==="knock";
    el("naoSkip").hidden=!film;
    hands.hidden=el("naoFloor").hidden=el("naoCount").hidden=el("naoFuses").hidden=!play;
    const seconds=Math.ceil(engine.duration-v.clock);
    set(el("naoFloor"),digits(Math.floor(seconds/60))+":"+digits(seconds%60));
    el("naoFloor").classList.toggle("alarm",panic||seconds<30&&!ready);
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    set(el("naoFuses"),copy.chances+" "+"●".repeat(v.chances)+"○".repeat(engine.rescues-v.chances));
    el("naoSignal").hidden=true;
    const line=p==="intro"?(t<3.6?"thread":t<4.8?null:t<7.3?"phone":t<9.6?"where":t<13.6?"wait":"voice"):
      p==="ending"?(t<3.4?null:t<7.7?"embrace":t<13.7?"question":null):
      ready?"arrived":p==="shock"&&copy[c.type]?c.type:
      p==="quiet"&&!v.peeking&&(v.index<2||v.index===engine.goal)?"guard":null;
    el("naoLine").hidden=!line;
    if(line)set(el("naoLine"),copy[line]);
    const quiet=p==="quiet"&&v.index<engine.goal;
    rabbit.disabled=!check&&!quiet;
    shut.disabled=!(quiet||ready||p==="knock"||fight||panic&&t>.23);
    const icon=open?"#cue-open":"#cue-close",use=shut.querySelector("use");
    if(use.getAttribute("href")!==icon)use.setAttribute("href",icon);
    hands.dataset.target=check?"left":ready||panic||fight&&v.step.kind!=="stop"?"right":"pause";
    if(check||quiet&&v.peeking){
      const peek=p==="peek",limit=peek?c.look+c.margin:quiet?2.5:c.limit;
      const action=peek?(t>=c.look?"release":"keep"):quiet?"release":"hold";
      showCue({icon:"peek",action,label:p==="knock"?copy.check:null,controlName:copy.left,
        step:1,total:1,life:1-(quiet?v.alarm:t)/limit,fill:peek?t/limit:quiet?v.alarm/limit:0,
        band:peek?c.look/limit:null});
    }else if(fight||panic){
      const s=fight?v.step:null,n=panic?v.count:s.count,limit=panic?v.limit:s.limit;
      const beat=s?.kind==="beat",hold=s?.kind==="hold",stop=s?.kind==="stop";
      const elapsed=v.held===null?0:t-v.held;
      const action=stop?"stop":beat?(t<s.mark?"beat":"now"):hold?
        (v.held===null?"hold":elapsed<s.mark?"keep":"release"):"tap";
      showCue({icon:stop?"pause":"close",action,label:panic?copy.brace:null,controlName:copy.right,
        count:hold||beat||stop?null:n-v.hit,step:panic?1:v.pos+1,total:panic?1:c.steps.length,
        life:1-t/limit,fill:hold?elapsed/(s.mark+s.band):beat||stop?t/limit:v.hit/n,
        segments:n,band:hold?s.mark/(s.mark+s.band):beat?s.mark/limit:null});
    }else cue.hidden=true;
  }
  function render(){
    if(!present||!menu.hidden)return;
    rect("#060506");
    if(engine===NaoWatch)watchScene();
    else if(engine===NaoKnocks)knocksScene();
    else if(engine===NaoTether)tetherScene();
    else if(engine===NaoPanes)panesScene();
    else if(episode===4&&v?.phase!=="breach")threadScene();
    else if(episode===3&&v?.phase!=="breach")mirrorScene();
    else if(episode===2&&v?.phase!=="breach")belowScene();
    else if(episode===1&&v?.phase!=="breach")ascentScene();
    else if(!v){
      plate(art.naoHall,1,2,2,1,.78,.61);
      spriteAt(cut(3),w*.755,553,385,0,true);
    }else if(v.phase==="intro")intro(v.time);
    else if(v.phase==="ending")exitScene(v.time);
    else if(v.phase==="breach"){
      const n={child:2,mother:2,tenant:3,grip:1,ashes:3,crawl:0,runner:1,grief:3,smoke:0,twin:2,guard:1,ash:3,father:0,echo:2}[v.call.type];
      const sw=art.scares.width/2,sh=art.scares.height/2;
      const k=Math.max(w/sw,540/sh)*(1.03+motion*(.31*smooth(v.time*3)+.04*Math.sin(v.time*59)));
      Fright.portrait(g,v.time,art.scares,n%2*sw,(n>>1)*sh,sw,sh,
        centre-sw*k/2+wobble(v.time*51,8),270-sh*k*.47,sw*k,sh*k);
      dark(smooth((v.time-1.24)*2.1));
    }else if(v.phase==="lost")plate(art.naoFire,2,2,2,1,.31,.85);
    else if(v.phase==="done")plate(art.returning,1,3,3,1,.64);
    else lift(v.time);
    present();
  }

  function sound(name,a,p){
    if(name==="cut"||name==="black"){fx.stopEffects();film.pause();return}
    if(name==="travel"){
      fx.motor({duration:a,ramp:.3,coast:a-.5,mass:.85});
      if(p===50)fx.recollection("pulse");
      return;
    }
    if(["cough","collapse","shove","weep","wail"].includes(name))return fx.evacuation(name);
    if(name==="turn"){fx.rattle();fx.gasp(-.45);return}
    if(name==="strain"){fx.recollection("pulse");fx.gasp(.18);return}
    if(name==="release")return fx.jamClick(true);
    if(name==="repel")return fx.evacuation("shove");
    if(name==="slam")return fx.door(false,.35);
    if(name==="pane")return fx.paneKnock(a,p);
    if(name==="jam"){fx.rattle();fx.gasp(.06);return}
    if(name==="crush"){fx.snap();fx.recollection("shut");return}
    if(name==="rattle")return fx.rattle();
    if(name==="collapseBody")return fx.evacuation("collapse");
    if(name==="ejected"){fx.rush();fx.evacuation("shove");return}
    if(name==="foot"){
      if(a.kind==="grief"&&v.time<a.rush)return;
      return fx.step(p.left*.75,a.lane,p.speed>1.5,a.condition==="critical"||
        (a.condition==="injured"&&Math.floor(p.contacts)%2===1));
    }
    if(name==="board")return fx.board(a.lane,false,!["injured","critical"].includes(a.condition));
    if(name==="open"||name==="close")return fx.door(name==="open",name==="open"?.92:.83);
    if(name==="lost")return fx.alarm(null,["twin","echo"].includes(a)?0:2);
    if(name==="crowd"){fx.recollection("steps");fx.recollection("pulse");fx.gasp(.3);return}
    if(name==="fall"){fx.rattle();fx.recollection("shut");return}
    if(name==="breath")return fx.recollection("pulse");
    if(name==="cry")return fx.gasp(-.22);
    if(name==="laugh")return fx.toyLaugh(.5);
    if(name==="call"){fx.recollection("pulse");fx.gasp(.6);return}
    if(name==="snap")return fx.snap();
    if(name==="rush")return fx.rush();
    if(name==="tap")return fx.jamClick(true);
    if(name==="wrong")return fx.rattle();
    if(name==="exit")return fx.recollection("steps");
    if(name==="dawn")return fx.recollection("wind");
    fx.recollection(name==="knocks"?"knock":name);
  }
  const introLines=[[.6,"promise"],[5,"knock"],[11,"smile"],[16,""],[19.4,"crowd"],
    [25,"overload"],[30.25,"shove"],[33.5,"alone"],[37,"other"],[42,""]];
  function caption(){
    const t=v.time;
    if(v.phase==="intro")return introLines.findLast(([s])=>s<=t)?.[1];
    if(v.phase==="ending")return t<5.7?(v.saved?"lobby":"nobody"):t<9.7?(v.pushed?"stayed":"left"):t<13.6?"dawn":"years";
    if(v.phase==="memory")return t<3?"echo":t<6.7?"me":null;
    if(v.phase==="turn")return "out";
    if(v.phase==="repel"&&t>=1.84)return "trapped";
    if(v.phase!=="visit")return;
    if(v.call.type==="father")return v.freed?"now":t<2.35?"father":"hold";
    if(v.call.pusher && t>=1 && !v.crossed)return "man";
    if(!v.index)return v.crossed?"shut":"wait";
    const lead=v.call.actors[0];
    if(lead?.condition==="selfish"&&t>=lead.contact-.18&&t<lead.contact+1.53)return "move";
    if(lead?.condition==="critical"&&t>lead.rest-.6&&t<lead.rest+1.6)return "help";
    if(lead?.kind==="grief"&&t>lead.start+.45&&t<lead.rush-.3)return "vengeance";
    if(v.fear>.79&&!v.holding && v.call.type==="quiet")return "breathe";
    if(v.call.type==="quiet" && v.crossed===v.call.people)return "shut";
  }
  function set(node,text){
    if(node.textContent!==text)node.textContent=text;
  }
  function fightControls(f){
    const part=f.rounds[f.index],keys=part.keys,wait=f.rest>0;
    const left=part.hold||keys[f.hit],burst=keys?.every(key=>key===keys[0]);
    const icon=wait?"pause":left?"left":"right";
    const action=wait?"wait":!part.hold?"tap":!f.down?"hold":f.held<part.hold?"keep":"release";
    el("naoHands").dataset.target=icon;
    showCue({icon,action,count:!wait&&burst?keys.length-f.hit:null,
      step:f.index+1,total:f.rounds.length,life:f.left/f.budget,
      segments:!wait&&burst?keys.length:1,
      fill:wait?1-f.rest/part.rest:part.hold?f.held/(part.hold+f.release):f.hit/keys.length,
      band:!wait&&part.hold?part.hold/(part.hold+f.release):null,
      order:!wait&&keys&&!burst?{keys,taps:f.hit}:null,
      controlName:wait?null:copy[icon]});
  }
  function ascentCaption(){
    const t=v.time;
    if(v.phase==="intro")return t<4?"promise":t<7.6?"return":"alone";
    if(v.phase==="ending")return t<3&&v.saved>=NaoAscent.threshold?"message":t<5.7?"found":t>8.6?"years":null;
    if(v.phase==="travel"&&v.from===40&&t>.9&&t<4)return "passing";
    if(v.phase==="sealed"||v.phase==="closing")return v.beats===3?"m"+v.call.clue:null;
    if(v.phase==="visit"||v.phase==="opening")return v.beats===3?"m"+v.call.clue:v.call.type;
  }
  function ascentUI(){
    const p=v.phase,jam=p==="jam",cinematic=p==="intro"||p==="ending";
    const play=!cinematic&&p!=="breach";
    el("naoHands").hidden=el("naoCount").hidden=!play;
    shut.disabled=p!=="visit"&&!jam;
    el("naoSkip").hidden=!cinematic;
    const floor=el("naoFloor");
    floor.hidden=!play&&!(p==="ending"&&v.time<8.2);
    floor.classList.toggle("alarm",jam||p==="ending"&&v.time>6.2);
    set(floor,p==="ending"&&v.time>6.2?"B1":(p==="travel"?"▲ ":"")+digits(v.floor));
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    const text=copy[ascentCaption()];
    el("naoLine").hidden=!text;
    set(el("naoLine"),text||"");
    const echo=el("naoEcho");
    echo.hidden=p!=="visit"||v.call.knock===null||v.time<v.call.knock;
    if(!echo.hidden){
      set(echo.firstElementChild,copy.knocks);
      for(let i=1;i<=3;i++)echo.children[i].classList.toggle("lit",v.beats>=i);
    }
    if(jam){
      const n=v.call.taps;
      showCue({icon:"close",action:"tap",count:n-v.hit,step:1,total:1,
        fill:v.hit/n,life:1-v.time/v.budget,segments:n});
    }else cue.hidden=true;
  }
  function unlocked(i=episode){return NaoBelow.unlocked(books,i,logbook.testing)}
  function dualSwitches(){return engine===NaoPanes||engine===NaoTether||engine===NaoKnocks||engine===NaoWatch}
  function select(next){
    release();v=null;
    episode=next;engine=episodes[next];book=books[next];
    copy=translations[episode][document.documentElement.lang];
    room.classList.toggle("ascent",episode>0);
    const dual=dualSwitches();
    room.classList.toggle("watch",engine===NaoWatch);
    room.classList.toggle("knocks",engine===NaoKnocks);
    room.classList.toggle("tether",engine===NaoTether);
    rabbit.querySelector("use").setAttribute("href",engine===NaoWatch?"#cue-peek":engine===NaoTether?"#cue-hand":"#cue-left");
    room.classList.toggle("panes",dual);
    rabbit.hidden=episode>0&&!dual;
    rabbit.disabled=false;
    rabbit.classList.remove("urgent");
    rabbit.removeAttribute("aria-pressed");
    el("naoHands").classList.toggle("fight",dual);
    delete el("naoHands").dataset.target;
    shut.classList.remove("wait");
    shut.querySelector("use").setAttribute("href",dual&&engine!==NaoTether?"#cue-right":"#cue-close");
    shut.title=dual?copy.right+"  →":words.close+"  ␣";
    rabbit.title=dual?copy.left+"  ←":NaoText[document.documentElement.lang].hug+"  ↑";
    el("naoLine").classList.remove("aftermath");
    shut.setAttribute("aria-label",dual?copy.right:words.close);
    rabbit.setAttribute("aria-label",dual?copy.left:NaoText[document.documentElement.lang].hug);
    set(el("naoCount").querySelector("small"),"/"+engine.goal);
    chapterMenu();
  }
  function ui(){
    const p=v.phase,c=v.call;
    const cinematic=p==="intro"||p==="ending",play=!cinematic&&p!=="breach";
    const father=p==="visit"&&c.type==="father"&&!v.freed;
    const jam=p==="struggle";
    if(p==="done"||p==="lost"){
      if(!logbook.testing)book.finish(v);
      chapterMenu();return;
    }
    if(engine===NaoWatch)return watchUI();
    if(engine===NaoKnocks)return knocksUI();
    if(engine===NaoTether)return tetherUI();
    if(engine===NaoPanes)return panesUI();
    if(episode===3||episode===4)return trialUI();
    if(episode===2)return belowUI();
    if(episode===1)return ascentUI();
    if((p!=="intro"||v.time>=19)&& !film.paused)film.pause();
    const hands=el("naoHands"),fight=p==="resist";
    hands.hidden=!play||!!v.fight&&!fight;
    el("naoCount").hidden=!play;
    if(fight!==hands.classList.contains("fight")){
      hands.classList.toggle("fight",fight);
      if(!fight)delete hands.dataset.target;
      shut.querySelector("use").setAttribute("href",fight?"#cue-right":"#cue-close");
      rabbit.setAttribute("aria-label",fight?copy.left:copy.hug);
      shut.setAttribute("aria-label",fight?copy.right:words.close);
      rabbit.title=fight?copy.left+"  ←":copy.hug+"  ↑";
      shut.title=fight?copy.right+"  →":words.close+"  ␣";
    }
    el("naoSkip").hidden=!cinematic;
    const floor=el("naoFloor");
    floor.hidden=!play && !(p==="intro" && v.time>=19 && v.time<33);
    set(floor,digits(v.floor));
    floor.classList.toggle("alarm",p==="memory"||jam);
    set(el("naoCount").querySelector("span"),digits(v.saved));
    const text=copy[caption()]||"";
    el("naoLine").hidden=!text;
    el("naoLine").classList.toggle("aftermath",p==="repel");
    set(el("naoLine"),text);
    shut.disabled=!(fight||jam||p==="visit"&&v.open===1&&!father);
    rabbit.classList.toggle("urgent",father||!fight&&v.fear>.79);
    rabbit.setAttribute("aria-pressed",String(fight?v.fight.down:v.holding));
    if(fight){
      fightControls(v.fight);
    }else if(jam){
      const n=c.taps[v.stage],wait=v.rest>0;
      showCue({icon:wait?"pause":"close",action:wait?"wait":"tap",count:wait?null:n-v.hit,
        step:v.stage+1,total:c.taps.length,fill:wait?1-v.rest/.46:v.hit/n,
        life:v.limit/v.budget,segments:wait?1:n});
      shut.classList.toggle("wait",wait);
    }else{
      cue.hidden=true;shut.classList.remove("wait");
    }
  }
  // Use the same film frames, 15-bit prints and seals as the Keeper archive.
  const strip=el("naoChapters"),menu=el("naoSlate"),guide=el("naoGuide");
  const stills=[
    ["naoFirst","naoFire",2],["naoSecond","naoReturn",0],
    ["naoThird","naoBelow",0],["naoFourth","naoMirror",2],
    ["naoFifth","naoThread",0],["naoSixth","naoPanes",0],["naoSeventh","naoTow",0],
    ["naoEighth","naoKnocks",0],["naoNinth","naoWatch",0]
  ];
  function chapterStill(ctx,i){
    const [,sheet,tile]=stills[i],image=art[sheet];
    const w=image.width/2,h=image.height/2;
    const width=Math.min(w-8,(h-8)*1.5),height=width/1.5;
    // The telephone and thread portraits place Nao's eyes in the upper fifth.
    const top=(tile>>1)*h+(i===2||i===4||i===5||i===6||i===7||i===8?4:(h-height)/2);
    ctx.drawImage(image,(tile%2+.5)*w-width/2,top,
      width,height,0,0,ctx.canvas.width,ctx.canvas.height);
  }
  function instructions(show){
    el("naoSetup").hidden=show;
    el("naoRule").hidden=el("naoCalm").hidden=!show;
    guide.setAttribute("aria-expanded",String(show));
    set(guide,show?words.backLabel:words.guide);
  }
  guide.onclick=()=>instructions(el("naoRule").hidden);
  strip.onkeydown=e=>{
    if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
    e.preventDefault();
    strip.children[episode+(e.key==="ArrowLeft"?-1:1)]?.click();
  };
  function chapterMenu(){
    liftFinger(true);
    const lost=v?.phase==="lost",done=v?.phase==="done";
    film.pause();fx.stopEffects();
    menu.hidden=false;
    tools.hidden=true;
    for(const id of ["naoSkip","naoLine","naoFloor","naoCount","naoHands","naoEcho","naoSignal","naoFuses","cadence"])el(id).hidden=true;
    const limit=engine.goal,locked=!unlocked();
    menu.classList.toggle("locked",locked);
    strip.replaceChildren(...translations.map((texts,i)=>{
      const button=filmFrame(i,texts[document.documentElement.lang].title,i===episode,
        !unlocked(i),books[i].best!=null,ctx=>chapterStill(ctx,i));
      button.id=stills[i][0];
      button.onclick=()=>{
        select(i);
        strip.children[i].focus({preventScroll:true});
      };
      return button;
    }));
    chapterPrint(el("naoPhoto"),episode,chapterStill,translations[episode].ja.title,reelNumerals[episode]);
    startDrizzle(el("naoDrizzle"),()=>room.open&&!menu.hidden);
    el("naoPlay").disabled=locked;
    slate("naoChapter",words.chapter(digits(episode+1)),locked?words.locked:words.naoTitle);
    set(el("naoTitle"),copy.title);set(el("naoSite"),copy.place);
    el("naoSetup").classList.toggle("note",locked);
    set(el("naoSetup"),locked?copy.lock:lost?(v.ejected?copy.ejected:copy.lost):done?copy.years:copy.setup);
    set(el("naoRule"),locked?"":copy.rule);
    set(el("naoCalm"),locked?"":copy.calm);
    instructions(false);
    set(el("naoRecord"),lost||done?copy.saved+"   "+v.saved+" / "+limit:
      locked||book.best==null?"":"✓  "+copy.best+"   "+book.best+" / "+limit);
    set(el("naoPlay"),lost?words.retry:done?words.replay:words.start);
    el("naoPlay").focus({preventScroll:true});
    menu.scrollTop=0;
    revealChapter(strip);
  }
  function advance(dt){
    if(!room.open||!el("naoSlate").hidden)return;
    while(dt>0){
      const step=Math.min(.033,dt);
      engine.tick(v,step,sound);
      dt-=step;
    }
    render();ui();
  }
  function naoFrame(now){
    if(!room.open||!el("naoSlate").hidden)return;
    if(!document.hidden)advance(Math.min(.16,(now-last)/1000));
    last=now;
    if(el("naoSlate").hidden)raf=requestAnimationFrame(naoFrame);
  }
  function start(){
    if(!room.open || el("naoSlate").hidden || !naoUnlocked() || !unlocked())return;
    const retry=v?.phase==="lost";
    v=engine.begin(Math.random,reduced);
    menu.hidden=true;tools.hidden=false;
    fx.init();fx.building(episode?0:9);
    if(retry)engine.skip(v,sound);
    else if(!episode){
      if(!film.src)film.src=film.dataset.src;
      film.currentTime=0;
      film.play().catch(()=>{}); // The same shots are also available as stills.
    }
    last=performance.now();advance(0);
    raf=requestAnimationFrame(naoFrame);
  }
  function open(){
    if(!ready || !el("stories").open)return;
    if(!naoUnlocked())return explainNaoLock();
    el("stories").close();
    copy=NaoText[document.documentElement.lang];
    let storage;
    try{if(!logbook.testing)storage=localStorage}catch{}
    books=episodes.map((e,i)=>NaoLift.journal(storage,"pleaseopen.nao."+(i+1),e.goal));
    v=null;
    room.append(tools,cue);tools.hidden=true;
    rabbit.setAttribute("aria-label",copy.hug);
    rabbit.title=copy.hug+"  ↑";
    shut.title=words.close+"  ␣";
    rabbit.firstElementChild.getContext("2d").drawImage(...cut(2),4,0,84,112);
    room.showModal();
    const next=books.findIndex(b=>b.best==null);
    select(next<0?books.length-1:next);fit();
  }
  let switchOwner=null;
  function liftFinger(cancel=false){
    switchOwner=null;
    if(v&&engine.release)engine.release(v,sound,cancel);
  }
  function release(){
    liftFinger(true);
    grasp=null;keyboard=false;
    if(v&&!episode)NaoLift.cancelHold(v);
  }
  function back(){
    cancelAnimationFrame(raf);release();
    film.pause();film.removeAttribute("src");film.load();fx.stopEffects();fx.pause();
    tools.hidden=cue.hidden=true;
    el("game").after(tools);el("hint").before(cue);
    room.close();chooseStory();
    el("naoStory").focus();
  }
  el("naoCount").prepend(el("count").firstElementChild.cloneNode(true));
  el("naoStory").onclick=open;
  el("naoPlay").onclick=start;
  el("naoBack").onclick=back;
  room.oncancel=e=>{
    e.preventDefault();
    if(!menu.hidden&&!el("naoRule").hidden){instructions(false);guide.focus()}
    else back();
  };
  el("naoSkip").onclick=()=>{
    engine.skip(v,sound);advance(0);
  };
  document.addEventListener("keydown",e=>{
    if(!room.open||!el("naoSlate").hidden)return;
    if(dualSwitches()&&["ArrowLeft","ArrowRight"].includes(e.code)){
      e.preventDefault();
      if(!e.repeat&&switchOwner===null&&!(e.code==="ArrowLeft"?rabbit:shut).disabled){
        switchOwner=e.code;engine.press(v,sound,e.code==="ArrowLeft");
      }
      return;
    }
    if(e.code==="Space"||engine.release&&e.code==="Enter"&&el("naoSkip").hidden||!episode&&e.code==="ArrowUp"||v.phase==="resist"&&["ArrowLeft","ArrowRight"].includes(e.code)){
      e.preventDefault();
      if(e.repeat)return;
      if(engine.release){
        if(switchOwner===null&&!shut.disabled){switchOwner=e.code;engine.press(v,sound)}
      }else if(e.code==="Space"||e.code==="ArrowRight")engine.press(v,sound);
      else if(!keyboard&&grasp==null){keyboard=e.code;NaoLift.hold(v,true,sound)}
    }else if(e.code==="Enter"&&!el("naoSkip").hidden&&e.target.tagName!=="BUTTON"){
      e.preventDefault();if(!e.repeat)el("naoSkip").click();
    }
  });
  window.addEventListener("keyup",e=>{
    if(e.code===switchOwner)liftFinger();
    if(e.code===keyboard){
      keyboard=false;if(grasp==null)NaoLift.hold(v,false,sound);
    }
  });
  rabbit.onpointerdown=e=>{
    if(e.button!==0 || grasp!=null || keyboard||rabbit.disabled)return;
    if(dualSwitches()){
      e.preventDefault();
      if(switchOwner!==null)return;
      switchOwner=e.pointerId;rabbit.setPointerCapture(e.pointerId);
      engine.press(v,sound,true);return;
    }
    e.preventDefault();grasp=e.pointerId;rabbit.setPointerCapture(grasp);NaoLift.hold(v,true,sound);
  };
  rabbit.onpointerup=rabbit.onpointercancel=rabbit.onlostpointercapture=e=>{
    if(dualSwitches()){
      if(e.pointerId===switchOwner)liftFinger(e.type!=="pointerup");
      return;
    }
    if(e.pointerId!==grasp)return;
    grasp=null;
    if(e.type==="pointerup")NaoLift.hold(v,false,sound);
    else NaoLift.cancelHold(v);
  };
  shut.onpointerdown=e=>{
    if(e.button!==0||shut.disabled)return;
    e.preventDefault();
    if(engine.release){
      if(switchOwner!==null)return;
      switchOwner=e.pointerId;
      shut.setPointerCapture(e.pointerId);
    }
    engine.press(v,sound);
  };
  shut.onpointerup=shut.onpointercancel=shut.onlostpointercapture=e=>{
    if(e.pointerId===switchOwner)liftFinger(e.type!=="pointerup");
  };
  rabbit.onclick=e=>{
    if(dualSwitches()&&!e.detail&&switchOwner===null&&!rabbit.disabled)engine.press(v,sound,true);
  };
  shut.onclick=e=>{
    if(!e.detail&&switchOwner===null&&!shut.disabled)engine.press(v,sound);
  };
  window.addEventListener("blur",release);
  document.addEventListener("visibilitychange",()=>{
    if(!room.open)return;
    last=performance.now();
    if(document.hidden){release();film.pause()}
    else if(!episode&&v?.phase==="intro"&&v.time<19)film.play().catch(()=>{});
  });
  for(const name of ["contextmenu","selectstart","dragstart","gesturestart","gesturechange","dblclick"])
    room.addEventListener(name,e=>e.preventDefault(),{passive:false});
})();

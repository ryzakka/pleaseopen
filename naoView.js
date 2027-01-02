// Nao sees the same 12 m corridor from roughly a metre above the floor.
// Render before the same 15-bit display pass as the original campaign.
const NaoStory = (() => {
  const room=el("naoRun"),film=el("naoFilm"),screen=el("naoView");
  const frame=document.createElement("canvas"),g=frame.getContext("2d",{alpha:false});
  const cue=el("cadence"),shut=el("naoShut"),rabbit=el("naoHold");
  const height=540;
  frame.height=height;
  let w,centre,gap,present,v,book,copy,last,raf;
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
    }else if(t<10){
      plate(art.naoFire,3,2,2,1+.016*motion*(t-6));
      spriteAt(cut(3),centre,515,197,0,true);
      if(v.pushed)spriteAt(person(7,0,true),centre-90,524,308,0,true);
    }else if(t<13.6)plate(art.naoFire,2,2,2,1+.038*(t-10)*motion,.3,.82);
    else plate(art.returning,1,3,3,1+motion*(t-13.6)*.05,.59);
    dark(1-Math.min(...[0,6,10,13.6,18].map(k=>Math.abs(k-t)))*1.65);
  }
  function traveller(a,time){
    const r=a.kind==="person"&&v.call.cord;
    const p=a.path.sample(r?a.start+r.progress*r.duration:time);
    const safe=a.kind==="person",mode=a.condition,grief=a.kind==="grief";
    const phase=p.contacts*2;
    const roll=wobble(Math.PI*p.contacts,1);
    const scale=582/((episode?2.24:1.83)+p.left*.75);
    const exit=safe&&(!r||v.crossed)?smooth((time-a.at)/.54):0;
    const stagger=mode==="shoved"?smooth((time-a.contact+.1)/.34)*(1-smooth((time-a.contact-.4)/.88)):0;
    const down=mode==="critical"?smooth((time-a.rest+.18)/.32)*(1-smooth((time-a.rest-.86)/.4)):0;
    const shove=mode==="selfish"&&Math.abs(time-a.contact)<.28;
    const limp=mode==="injured"?(1-roll)*.026:0;
    const life=(time-a.start)/(a.at-a.start);
    if(a.behavior==="vanish"&&life>.37&&life<.6&&!v.mistake)return;
    const hidden=!safe&&!v.mistake&&(v.call.masked||a.behavior==="limp")&&life<.74;
    const height=hidden?1.63:a.child?1.09:a.kind==="crawl"?.86:mode==="critical"?1.04-.23*down:mode==="injured"?1.61-limp:
      mode==="selfish"?1.73:a.kind==="twin"?1.09:grief?1.62:a.role===2?1.56:1.77;
    const size=scale*height*(1+exit*.47);
    // Keep the reaching hand in frame as the low figure crosses the sill.
    const lane=mode==="critical"?.32-.22*smooth((p.u-.5)*2):.32+stagger*.36;
    const track=a.behavior==="trail"?2*smooth((life-.57)*4)-1:1;
    const x=centre+track*a.lane*(scale*lane+exit*(gap*.66+size*.32))+
      roll*size*.012+(shove?size*.132:0);
    const y=260+scale*((episode?1.35:1.04)+exit*.8)+wobble(phase*Math.PI,scale*.012);
    const sob=grief && time<a.rush-.82?wobble(time*13,size*.014):0;
    const tilt=roll*(safe?.016:.033)+stagger*.145+limp*.72;
    const role={ash:0,guard:3,smoke:1,father:1}[a.kind];
    const kneel=a.kind==="father"&&!v.freed&&time<a.path.start;
    const step=Math.floor(phase)%4;
    const pose=hidden&&a.behavior==="limp"?evac("injured",[0,1,2,1][step]):hidden?person(v.call.role,phase):a.kind==="crawl"?
      [art.ghosts,...(step%2?[406,810,428,444]:[0,810,406,444]),step>1]:
      a.child?[art.homecoming,...(step%2?[677,6,204,493]:[198,6,194,490]),step===3]:
      safe?resident(a,time,p.contacts):a.kind==="twin"?cut(4):
      grief?evac("grief",time<a.rush-.82?0:time<a.rush?1:2+Math.floor(p.contacts)%2):
      kneel?cut(5):castFrame({cast:0,role},phase,true);
    g.save();
    g.globalAlpha=(.72+.28*p.u)*smooth((time-a.start)/.42);
    if(a.dad){
      const frame=r.stuck>.6?4:r.stuck>0?6:[0,1,2,3][step];
      const [sx,sy,sw,sh,k,kx,ky]=fatherFrames[frame];
      const h=size*k;
      r.knot=[x+h*((kx-.5)*sw/sh+(1-ky)*tilt),y-h*(1-ky)];
      spriteAt([art.naoFather,sx,sy,sw,sh],x,y,h,tilt,true);
      g.restore();return;
    }
    if(r)r.knot=[x-size*.09,y-size*.43];
    if(hidden&&v.call.mirror&&life>.43){
      g.save();g.translate(x,y);g.scale(1,-.7);g.globalAlpha=.52;
      spriteAt(evac("grief",2),0,0,scale*1.68);g.restore();
    }
    spriteAt(pose,x,y+sob,kneel?size*(.69+wobble(time*3,.006)):size,kneel?wobble(time*2,.018):tilt,!hidden);
    if(!hidden&&(a.kind==="smoke" || a.kind==="twin")){
      g.globalAlpha*=.2;
      spriteAt(pose,x+size*.09*roll,y,size,tilt*.5);
    }
    g.restore();
    if(safe && exit>0 && exit<1)return ()=>spriteAt(pose,x,y,size,tilt);
  }
  function hall(t){
    const c=v.call;
    const width=Math.max(540,gap);
    if(episode===9)return homeHall(width);
    if(c.type==="echo"&&!v.odd){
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
    if(episode===2)plate(art.naoBelow,1+c.hall%2,2,2,1,.5,.5,width);
    else if(episode===6)plate(art.naoTow,1,2,2,1,.5,.5,width);
    else if(episode&&episode!==4)plate(art.halls,c.hall+episode%2,2,2,1,.5,.5,width);
    else{
      plate(art.naoHall,c.hall,2,2,1,.5,.5,width);
      if(c.hall!==2)embers(v.age,width,c.hall);
    }
    if(v.odd){incursion();return}
    if(v.phase==="visit"&&c.disturbance==="flicker")dark(.58*motion*smooth(1-Math.abs(t-1.55)/.22));
    if(v.fight){
      if(v.phase==="repel")caught(t);
      dark(.12+wobble(v.age*27,.085));return;
    }
    let inCabin;
    // The runner starts behind the neighbour and overtakes at contact.
    const depth=a=>c.cord&&a.kind==="person"?16*(1-c.cord.progress):a.path.sample(v.elapsed).left;
    const ordered=c.actors.slice().sort((a,b)=>depth(b)-depth(a));
    for(const a of ordered){
      if(v.elapsed<a.start || v.elapsed>a.at+.55&&!(c.cord&&a.kind==="person"&&!v.crossed))continue;
      if((v.phase==="closing"||v.phase==="struggle") && a.kind==="person" && a.at>v.sealedAt && a.at<=v.elapsed)continue;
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
  const episodes=[NaoLift,...[1,2,3,4,5,6,7].map(NaoNight.chapter),NaoWatch,NaoHome].map(NaoOdd.wrap),translations=[NaoText,AscentText,BelowText,MirrorText,ThreadText,PanesText,TetherText,KnocksText,WatchText,HomeText];
  let episode=0,engine=episodes[0],books,car;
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
    const haunt=v.phase==="visit"&&v.call.mirror&&v.call.masked&&v.time>v.call.actors[0].at-2.2&&v.time<v.call.actors[0].at-1.55||v.phase==="struggle";
    g.drawImage(art.naoReturn,haunt?920:305,haunt?495:21,haunt?580:410,haunt?424:444,
      side/2-115,y,230,246);
    g.globalAlpha=.34;
    g.drawImage(art.lift,480,0,264,940,x,y,width,246);
    g.restore();
    rect("#08202267",x,y,width,246);
  }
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
  // The photos have different aspect ratios. Keep the important detail
  // inside the portrait crop, including the thread, the shoes and the note.
  const memoryLed=document.createElement("canvas");
  memoryLed.width=320;memoryLed.height=112;
  function nightFilm(){
    const shot=NaoReel.frame(episode,v.phase,v.time,dialogue.branch);
    const {image,cell,x,y,zoom,seconds,line}=shot;
    const t=v.time-shot.start,u=smooth(t/seconds);
    const grid=image==="returning"?3:image==="naoOffice"?1:2;
    const rows=image==="nao"?3:grid;
    const z=zoom===2?1.27:1;
    const scale=z+motion*(zoom<0?1-u:u)*(zoom===2?.21:.12);
    plate(art[image],cell,grid,rows,scale,x,y);
    if(line==="rise"||line==="basement"){
      const up=line==="rise",n=smooth((t-.5)/(seconds-1.5));
      const number=motion?(up?Math.round(1+39*n):Math.round(50-50*n)||-1):up?40:-1;
      drawIndicator(digits(Math.abs(number)),up,memoryLed,number<0);
      const width=Math.min(w*.42,178);
      g.drawImage(memoryLed,centre-width/2,76,width,width*.35);
    }
    if((image==="naoThread"&&cell===2)||(image==="naoReturn"&&cell===3))
      light(centre*.55,278,w*.54,.13+wobble(t*5,.04));
    if(line==="years"&&episode===2)dark(.45*smooth((t-1)/3));
    // A narrow falloff on the inner frame, before the shared 15-bit pass.
    const shade=g.createRadialGradient(centre,238,74,centre,238,Math.max(410,w*.6));
    shade.addColorStop(0,"#0e090500");shade.addColorStop(1,"#050306b0");
    rect(shade);
    dark(1-smooth(Math.min(t,seconds-t)/.42));
  }
  function threadHands(r){
    const side=r.turns[r.index],move=r.grip;
    const grip=[centre+side*Math.min(112,gap*.24),406+move*42+wobble(v.age*3,2)];
    redCord(r.knot,grip,44*(1-move),wobble(v.age*23,3));
    redCord(grip,[centre,548],20,0);
    const size=Math.min(218,gap*.81);
    const [x,y,b,u,a]=move>.32?[1481,54,561,.88,.08]:[755,40,588,.93,.1];
    spriteAt([art.naoGrip,x,y,b,724-y,side>0],grip[0]+side*(u-.5)*b*size/(724-y),grip[1]+(1-a)*size,size);
    if(!v.hand)pulseKnot(grip,0);
  }
  function nightCabin(){
    car??=makeElevator(art.lift,art.interiors,art.cover,0);
    const t=v.time,c=v.call,side=centre-gap/2,travel=v.phase==="travel",jam=v.phase==="struggle";
    const shake=travel?1.3:v.shake*6;
    const next=v.line[v.index+(travel&&episode!==9?0:1)]?.floor;
    g.save();
    g.translate(wobble(v.age*37,shake),wobble(v.age*25,shake*.85));
    let inside;
    if(travel){
      g.save();g.translate(centre,0);g.scale(gap/600,1);g.translate(-480,0);
      const to=next===c.floor?next-1:next;
      car.travel(g,c.floor+(to-c.floor)*smooth(t/v.span),c.floor,{floor:to},()=>{
        g.drawImage(art.naoHall,0,art.naoHall.height/2,art.naoHall.width/2,art.naoHall.height/2,180,0,600,540);
      },reduced);
      g.restore();
    }else{
      g.save();g.beginPath();g.rect(side,0,gap,540);g.clip();
      inside=hall(t);g.restore();
    }
    g.save();g.translate(centre,0);g.scale(gap/600,1);g.translate(-480,0);
    car.doors(g,v.open,true,reduced,null,null,null,{aperture:v.open},0,{tall:false});
    car.light(g,v.age,reduced,gap/600,wobble(v.age*4,.04));
    g.restore();
    g.drawImage(art.lift,0,0,335,941,0,0,side,540);
    g.drawImage(art.lift,1337,0,335,941,w-side,0,side,540);
    reflection(side);
    if(side>72){
      const a=Math.min(side*.7,105),left=w-side/2-a/2;
      g.drawImage(art.lift,390,230,186,641,left,93,a,236);
      rect("#090706a3",left+2,96,a-4,230);
      g.drawImage(destinations(next),left,211-a*.97,a,a*1.94);
    }
    if(inside)inside();
    if(episode===9)homeCompanion();
    if(episode===5&&travel){
      // Two incompatible reflections pass behind the wired glass on the ride down.
      g.save();
      g.globalAlpha=.48*smooth(Math.min(t,v.span-t)*2);
      for(const dir of [-1,1]){
        const x=centre+dir*gap*.245;
        g.save();g.beginPath();g.rect(x-gap*.11,55,gap*.22,303);g.clip();
        const child=dir<0;
        spriteAt(child?cut(4):cut(5),x,421+20*smooth(t/v.span),child?263:282,wobble(v.age*2,.012));
        g.restore();
      }
      g.restore();
    }
    if(jam){
      const span=gap*.94*v.open;
      g.save();g.translate(centre,0);g.scale(c.actors.at(-1).lane,1);
      roomGrip(g,{reach:true,sleeve:1},{u:.22+.19*smooth(t/.19)},
        {x:span/2,y:248+wobble(t*26,3),height:Math.min(1080,gap*3),gap:Math.min(span*.82,54,gap*.17)});
      g.restore();dark(.2+wobble(t*22,.1));
    }
    if(v.phase==="landing"&&v.beats>0){
      const pulse=1-clamp((t-c.pulses[v.beats-1])/.31);
      if(pulse>0){light(centre,180,169,.8*pulse);rect("rgba(255,209,150,"+pulse+")",centre-26,164,52,4)}
    }
    g.restore();
    if(episode!==9&&!v.odd&&NaoNight.pulling(v)&&c.cord.knot)threadHands(c.cord);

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
      else if(t<18){
        const u=motion?smooth((t-7.7)*.63):1;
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
      dark(Math.max(1-3*t,1-5*Math.abs(t-3.4),1-6*Math.abs(t-7.7),(t-17.45)*2));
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
    if(v.phase==="judge"&&v.time>v.call.reveal){
      watchTile(art.naoGuests,3,311,421,175,141);
      const live=v.call.real?smooth((v.time-v.call.reveal)*1.23):0;
      spriteAt(evac("grief",live>.46?3:2),399,568+live*22,72+live*98);
    }else if(type==="camera"&&v.phase!=="shock"&&v.phase!=="judge"){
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
    const crt=p==="judge"?1:shock?smooth((t-.68)*1.2):0;
    const zoom=smooth(v.zoom)*(1-crt),jolt=v.impact*(type==="mob"?15:9);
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
    if(!crt&&!fight&&!(type==="child"&&p!=="knock")&&p!=="breach"){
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
    if(p==="breach")strike(t,false);
    if(v.odd&&type==="mob")dark(.16);
  }
  function watchUI(){
    const p=v.phase,t=v.time,c=v.call;
    const film=p==="intro"||p==="ending",play=!film&&p!=="breach";
    const panic=p==="resist",fight=p==="defend";
    const ready=p==="arrived";
    controls("doors");
    warn(fight||panic?words.jam:p==="knock"&&c.type==="mob"?words.inn.odd:"");
    el("naoSkip").hidden=!film;
    hands.hidden=el("naoFloor").hidden=el("naoCount").hidden=el("naoFuses").hidden=!play;
    const seconds=Math.ceil(engine.duration-v.clock);
    set(floor.lastElementChild,digits(Math.floor(seconds/60))+":"+digits(seconds%60));
    el("naoFloor").classList.toggle("alarm",panic||seconds<30&&!ready);
    set(el("naoCount").querySelector("span"),copy.saved+" "+digits(v.saved));
    set(el("naoFuses"),copy.chances+" "+"●".repeat(v.chances)+"○".repeat(engine.rescues-v.chances));

    const line=p==="intro"?(t<3.6?"thread":t<4.8?null:t<7.3?"phone":t<9.6?"where":t<13.6?"wait":"voice"):
      p==="ending"?(t<3.4?null:t<7.7?"embrace":t<12.7?"question":t<18?"years":null):
      ready?"arrived":p==="shock"&&copy[c.type]?c.type:
      p==="quiet"&&(v.index<2||v.index===engine.goal)?"guard":null;
    el("naoLine").hidden=!line;
    if(line)set(el("naoLine"),copy[line]);
    const quiet=p==="quiet"&&v.index<engine.goal;
    rabbit.disabled=!(ready||quiet||p==="knock"||p==="judge");
    shut.disabled=!(p==="judge"||fight||panic&&t>.23);
    if(p==="judge"){
      const remaining=1-t/(1.32+c.margin);
      showCue({icon:"peek",label:copy.check,action:"ready",fill:remaining,life:remaining,controlName:""});
      return;
    }
    if(fight||panic){
      const s=fight?v.step:null,n=panic?v.count:s.count,limit=panic?v.limit:s.limit;
      const beat=s?.kind==="beat",hold=s?.kind==="hold",stop=s?.kind==="stop";
      hands.dataset.target=stop||beat&&t<s.mark?"pause":"right";
      const elapsed=v.held===null?0:t-v.held;
      const action=stop?"stop":beat?(t<s.mark?"beat":"now"):hold?
        (v.held===null?"hold":elapsed<s.mark?"keep":"release"):"tap";
      showCue({icon:stop?"pause":"close",action,label:panic?copy.brace:null,controlName:copy.right,
        count:hold||beat||stop?null:n-v.hit,step:panic?1:v.pos+1,total:panic?1:c.steps.length,
        life:1-t/limit,fill:hold?elapsed/(s.mark+s.band):beat||stop?t/limit:v.hit/n,
        segments:n,band:hold?s.mark/(s.mark+s.band):beat?s.mark/limit:null});
    }else{cue.hidden=true;delete hands.dataset.target}
  }
  // Keep the image upright and the eyes inside the portrait crop.
  const faces=[
    ["scares",2,2,[2,3]],["huntFaces",4,3,[9,4,2]],["metroFaces",2,2,[1,3]],
    ["omenFaces",3,2,[4,0]],["shrineFaces",2,2,[1,2]],["aoneFaces",2,2,[1,0]],
    ["kasumiFaces",2,2,[1,3]],["huntFaces",4,3,[10,7]],["omenFaces",3,2,[3,5]]
  ];
  function strike(t,brief){
    const [name,cols,rows,tiles]=faces[episode],img=art[name];
    const tile=tiles[((v.call.face??v.index)+(brief?1:0))%tiles.length];
    const sw=img.width/cols,sh=img.height/rows;
    const hit=brief?smooth(t*13):smooth((t-.08)*8)+.41*smooth((t-.52)*15);
    const k=Math.max(Math.min(w,sw/sh*663)/sw,540/sh)*(1.02+.12*motion*hit);
    const x=centre-sw*k/2+wobble(t*57,brief?3:8),y=267-sh*k*.455+wobble(t*44,4);
    g.save();
    if(brief)g.globalAlpha*=smooth(t*18)*smooth((.49-t)*9);
    rect("#030303");
    Fright.portrait(g,t,img,tile%cols*sw+3,Math.floor(tile/cols)*sh+3,sw-6,sh-6,x,y,sw*k,sh*k);
    const edge=g.createRadialGradient(centre,264,112,centre,264,sw*k*.53);
    edge.addColorStop(0,"#00000000");edge.addColorStop(1,"#030303");
    rect(edge);
    if(!brief){
      const cut=1-smooth(Math.abs(t-.485)*12);
      dark(Math.max(1-smooth(t*11),motion*cut,smooth((t-1.18)*2)));
    }
    g.restore();
  }
  // The lens stays inside the east lift, even when Dad takes the other child home.
  function homeFilm(){
    const t=v.time,intro=v.phase==="intro";
    if(intro){
      if(t<3.5)plate(art.naoGuests,0,2,2,1.22-.055*t*motion,.5,.38);
      else if(t<8.5)plate(art.naoWatch,2,2,2,1+.019*(t-3.5)*motion,.54,.22);
      else if(t<15.4)plate(art.naoHome,0,2,2,1+.022*(t-8.5)*motion,.62,.27);
      else plate(art.naoHome,2,2,2,1,.5,.3);
      dark(1-Math.min(...[0,3.5,8.5,15.4,21.4].map(k=>Math.abs(k-t)))*2.8);
      return;
    }
    if(t<5.8)plate(art.naoHome,0,2,2,1.12,.68,.22);
    else if(t<12.1){
      const width=Math.min(w,610);
      plate(art.naoHome,1,2,2,1+.16*motion*(1-smooth((t-5.8)/4)),.5,.5,width);
      const slit=(1-smooth((t-9.4)/1.75))*width/2;
      const wall=centre-slit;
      // Draw two independent sliding leaves, keeping the seam over their hands.
      for(const d of [-1,1]){
        g.save();g.translate(centre+d*slit,0);g.scale(d,1);
        g.drawImage(art.lift,342,0,470,930,0,0,Math.max(centre,310),540);
        rect("#120b04af",0,0,wall,540);rect("#080403",0,0,3,540);
        g.restore();
      }
    }else if(t<18.2){
      plate(art.naoHome,3,2,2,1+.022*motion*(t-12.1),.5,.94);
    }
    dark(1-Math.min(...[0,5.8,12.1,18.2].map(k=>Math.abs(k-t)))*1.9);
  }
  function homeCaption(){
    const t=v.time;
    if(v.phase==="intro")return t<3.5?copy.question:t<8.5?copy.east:t<11.9?copy.mirror:t<15.4?copy.doubt:copy.rule;
    if(v.phase==="ending")return t<2.1?copy.home:t<5.8?copy.truth:t<9.4?copy.away:
      t<13.35?copy.promise:t<13.8?"":t<18.2?copy.here:t<19?"":copy.years;
    if(v.phase==="travel"){
      if(v.call.reply)return copy.reply;
      if(v.index===10)return copy.wet;
      if(v.index===23)return copy.lastThread;
    }
    return "";
  }
  function dadPortrait(n,x,base,size){
    const col=n%3,row=n>=3?1:0;
    spriteAt([art.naoTurn,col*512+1,row*512+1,510,504],x,base,size);
  }
  function homeScare(t,brief){
    const side=brief?1.74:.74;
    if(t<side){
      const u=smooth(t/side),size=Math.min(710,Math.max(488,w*.71));
      dark(.17+.57*u);
      dadPortrait(u<.23?1:u<.66?2:3,centre-(1-u)*Math.min(centre,375),545,size);
      dark(smooth((u-.88)/.12));
    }else{
      const a=t-side;
      rect("#060504");
      const size=Math.max(724,Math.min(1080,w*.97))*(1+motion*.16*smooth(a*9));
      dadPortrait(4,centre+.026*size+wobble(a*55,6),222+size*.77+wobble(a*36,6),size);
      const shade=g.createRadialGradient(centre,233,116,centre,233,size*.51);
      shade.addColorStop(0,"#00000000");shade.addColorStop(1,"#060403");
      rect(shade);
      dark(Math.max(smooth((a-(brief?.4:1.27))*2.7),motion*.81*(1-smooth(Math.abs(a-.32)*13))));
    }
  }
  function homeCompanion(){
    const p=v.odd,s=p?.stages[p.index],t=p?p.time-p.waveAt:v.time;
    if(s?.scene==="twoGirls"){
      // Keep both sleeves visible, even when the grille is almost shut.
      const size=Math.min(461,w*.98);
      dark(.54);
      g.drawImage(art.naoHome,3,630,621,621,centre-size/2,256-size/2,size,size);
      return;
    }
    const ambush=v.phase==="travel"&&v.call.turn;
    if(ambush&&t>.29&&t<2.98){homeScare(t-.29,true);return}
    if(s?.scene==="dadTurns"&&t<2.45){
      dark(.28);dadPortrait(t<.39?1:t<.8?2:3,centre,546,Math.min(555,w*1.46));return;
    }
    if(s?.scene==="otherLift"){
      const span=Math.min(339,w*.86),x=centre-span/2,y=259-span/2;
      const opening=span*.39*smooth(t*1.14);
      rect("#161211",x-5,y-5,span+10,span+10);
      g.drawImage(art.naoCab,358,0,956,939,x,y,span,span);
      g.save();g.beginPath();g.rect(centre-opening,y+span*.09,opening*2,span*.83);g.clip();
      g.drawImage(art.naoHome,3,3,620,620,x+span*.11,y+span*.08,span*.78,span*.83);
      g.restore();
      light(centre,y+9,81,.29);
    }
    const hug=s?.scene==="embrace"&&t>.71;
    const size=hug?Math.min(436,w*1.08):Math.min(444,Math.max(290,w*.48));
    const x=hug?centre-size*.08:Math.max(-size*.121,Math.min(size*.28,centre-.51*size-gap*.14));
    const n=hug?5:v.phase==="travel"&&t>.4?1:0;
    g.save();
    g.globalAlpha=hug?1:.92-.21*v.call.fire+wobble(v.age*2,.04);
    dadPortrait(n,x,550+wobble(v.age*2,4),size);
    g.restore();
  }
  function homeHall(width){
    const c=v.call,t=v.elapsed;
    plate(art.halls,c.hall,2,2,1,.5,.5,width);
    if(c.fire){
      g.save();g.globalAlpha=c.fire;
      plate(art.naoHall,c.hall%2,2,2,1,.5,.5,width);
      embers(v.age,width,c.hall%2);g.restore();
    }
    if(v.odd){incursion();return}
    // The visitor stands where the overhead fixture meets the wet concrete.
    // The impostor copies the same gait but never appears below her shoes.
    const looking=v.phase==="look",a=c.person;
    const pose=a.path.sample(t),u=pose.u;
    const leaving=v.crossed?smooth((t-a.at)/.59):0;
    const size=144+297*u**3+leaving*114;
    const x=centre+a.lane*(gap*.064+u*gap*.13+leaving*gap*.58);
    const y=319+211*u**3+leaving*125+wobble(pose.contacts*6.28,1.85);
    const adult=c.type!=="double",step=pose.contacts*2;
    // The two youngest tenants of the original cast would make the adult clue ambiguous.
    const body=a.role===2||a.role===3?castFrame({cast:1,role:a.role-2},step):person(a.role,step);
    if(c.type==="trail"&&!looking){
      const child=c.girl.path.sample(t);
      const flank=smooth((t-a.at+1.75)/1.65);
      const px=centre+a.lane*(gap*.065-gap*.22*flank);
      const step=Math.floor(child.contacts*2)%4;
      const pursuit=flank>.93&&v.crossed?[art.homecoming,1164,8,248,501]:
        [art.homecoming,...(step%2?[677,6,204,493]:[198,6,194,490]),step===3];
      spriteAt(pursuit,px,310+207*child.u**3,94+244*child.u**3,wobble(child.contacts*3,.024),true);
    }
    if(leaving<1){
      if(c.real&&u<.87){
        g.save();g.translate(x,y);g.scale(1,-.63);
        g.globalAlpha=.69*smooth(v.time*2.7+Number(!looking));
        spriteAt(body,0,0,size);
        g.restore();
        for(let i=3;i<88;i+=5)rect("#08121a55",x-size*.23,y+i,size*.46,1);
      }
      const reveal=c.type==="mask"&&looking&&v.time>c.wait+c.window-.62;
      spriteAt(adult&&!reveal?body:cut(4),x,y,adult&&!reveal?size:size*.73,wobble(v.age*2,.013));
      if(c.type==="double"&&v.time>c.wait)light(x,y-78,62,.13);
    }
    dark(.07+wobble(v.age*4,.025));
  }
  function homeOdd(s,t,shock){
    switch(s.scene){
      case "dadTurns":
        spriteAt(cut(4),centre,427,247,wobble(t*4,.012),true);
        break;
      case "embrace":
        if(t<.75)spriteAt(cut(4),centre-74*shock,397+143*shock,145+272*shock);
        break;
      case "scorched":
        plate(art.naoThread,2,2,2,1,.5,.5,gap);
        for(const side of [-1,1]){
          spriteAt(evac("grief",side<0?2:3),centre+side*gap*.19,419+96*shock,185+157*shock,wobble(t*12,.02),true);
        }
        embers(v.age,gap,0);
        break;
    }
  }
  function homeUI(){
    const p=v.phase,film=p==="intro"||p==="ending",play=!film&&p!=="breach";
    const look=p==="look",inCar=p==="visit",ready=look&&v.time>=v.call.wait;
    controls("doors");
    hands.hidden=floor.hidden=el("naoCount").hidden=!play;
    fear.hidden=el("naoFuses").hidden=true;el("naoSkip").hidden=!film;
    rabbit.disabled=!NaoHome.enabled(v,true);shut.disabled=!NaoHome.enabled(v,false);
    for(const button of [rabbit,shut])button.removeAttribute("aria-pressed");
    if(play)indicator();
    const caption=homeCaption();
    line.hidden=!caption;set(line,caption);
    warn(inCar&&v.crossed?copy.closeNow:"");
    set(el("naoCount").querySelector("span"),digits(v.saved));
    if(look||inCar){
      const f=look?ready?1-(v.time-v.call.wait)/v.call.window:v.time/v.call.wait:1-v.time/v.call.catchAt;
      showCue({icon:look?"peek":v.crossed?"close":"pulse",action:v.crossed?"tap":"ready",
        label:look?ready?copy.decide:copy.warning:v.crossed?words.close:copy.safe,controlName:"",
        fill:f,life:look&&!ready?1:f,step:null,total:null});
    }else cue.hidden=true;
  }
  function incursion(){
    const p=v.odd,s=p.stages[p.index],t=p.time-p.waveAt,dir=s.side?-1:1;
    const shock=smooth((t-.67)*5),reach=clamp(.21+.36*shock+.28*(1-p.left/p.budget)+.09*p.mistakes);
    const x=centre+dir*gap*.12,y=330+reach*170,h=102+reach*316;
    if(episode===9)return homeOdd(s,t,shock);
    const sway=wobble(t*7,.02),jolt=wobble(t*31,3);
    dark(.18);
    g.save();
    switch(s.scene){
      case "fire":
        plate(art.naoThread,2,2,2,1,.5,.5,gap);
        embers(v.age,gap,0);spriteAt(cut(4),centre,y,h*.75,sway,true);break;
      case "load":
      case "mob":{
        const crowd=s.scene==="load"?
          [evac("selfish",2),evac("injured",2),person(1,t),person(2,t),person(3,t)]:
          [evac("grief",3),cut(5),evac("grief",2,true),cut(4),evac("grief",1)];
        for(let n=4;n>=0;n--){
          const lane=(n%2?1:-1)*Math.ceil(n/2);
          spriteAt(crowd[n],
            centre+lane*h*.27,y-Math.abs(lane)*31,h*(1-.12*Math.abs(lane)),sway*lane,true);
        }
        if(s.scene==="load")rect("#8f10052c");break;
      }
      case "push":
        shovePose(shock<.5?3:4,x,y+44,h+83,sway,true);break;
      case "limp":
        spriteAt(shock<.6?evac("injured",0):evac("grief",3),x,y,h,-.12+sway,true);break;
      case "blackout":
        spriteAt(cut(5),x,y,h,sway,true);dark(.93-.77*shock+wobble(t*9,.11));break;
      case "crawl":
        spriteAt([art.ghosts,406,810,428,444],x,y,h*.62,sway,true);break;
      case "pipe":
      case "echo":
        for(let n=0;n<3;n++){
          const u=smooth((t-n*.27)*5);
          g.globalAlpha=u*(n===1?1:.47);
          spriteAt(s.scene==="pipe"?evac("grief",0):cut(4),centre+(n-1)*gap*.25,y,h*(n===1?.9:.66),sway);
        }break;
      case "flood":
        spriteAt(evac("grief",1),x,y,h,sway,true);
        g.translate(0,2*(521-reach*115));g.scale(1,-1);g.globalAlpha=.65;
        plate(art.naoBelow,1,2,2,1,.5,.5,gap);spriteAt(evac("grief",2),x+jolt,y,h,sway);break;
      case "bell":
        light(centre,66,222,.78);spriteAt(cut(5),centre,y,h,sway,true);break;
      case "double":
      case "shadow":
        spriteAt(person(v.call.role,t*3),centre-gap*.14,y,h,sway,true);
        g.globalAlpha=s.scene==="shadow"?.48:.89;
        spriteAt(evac("grief",shock<.5?0:2),centre+gap*.14*shock,y,h+38,-sway);break;
      case "crack":
      case "palm":
        plate(art.naoMirror,2,2,2,1+.13*shock,.46,.5,gap);
        if(s.scene==="crack")for(let n=0;n<12;n++){
          const a=n*2.4,r=(126+n*9)*shock;
          g.strokeStyle="#c6e8f679";g.beginPath();g.moveTo(x,235);
          g.lineTo(x+r*.33*Math.cos(a+.25),235+r*.33*Math.sin(a+.25));
          g.lineTo(x+r*Math.cos(a),235+r*Math.sin(a));g.stroke();
        }break;
      case "toy":
      case "child":
        spriteAt(cut(4),x,y,h*.78,sway,true);
        if(s.scene==="toy")spriteAt(cut(2),centre,y+23,h*.53,.33+sway);break;
      case "knot":
      case "tangle":
      case "fall":
        if(episode===6){
          const frame=fatherFrames[s.scene==="fall"&&shock>.5?4:1];
          spriteAt([art.naoFather,...frame.slice(0,4)],centre,y,h*frame[4],sway,true);
        }
        else spriteAt(cut(4),centre,y,h*.76,sway,true);
        if(s.scene==="fall")spriteAt(evac("grief",2),centre-dir*h*.29,y-68,h*.63,sway);
        for(let n=0;n<(s.scene==="tangle"?6:2);n++){
          const d=n%2?1:-1;
          redCord([centre+gap*d*.49,470-n*53],[centre-d*gap*.21,222+n*26],48*(1-shock),jolt);
        }
        pulseKnot([centre,331],0);break;
      case "father":
        plate(art.naoPanes,2,2,2,1+.09*shock,.5,.28,gap);break;
      case "pin":
      case "latch":
        spriteAt(evac("grief",3),x,y,h,sway,true);break;
      case "phone":
        light(centre,302,218,.56);
        spriteAt(cut(5),x,y,h,sway,true);break;
      case "monitor":
        plate(art.naoGuests,3,2,2,1,.5,.5,gap);
        spriteAt(evac("grief",2),centre,y,h,sway);
        for(let i=0;i<540;i+=4)rect("#00180b77",0,i,w,2);break;
    }
    g.restore();
    dark(.1+wobble(t*12,.04));
  }
  function renderOdd(){
    const p=v.odd,s=p.stages[p.index],t=p.time-p.waveAt;
    const aperture=.33+.46*smooth(t*1.3)-.18*(p.index%4)+wobble(t*9,.021);
    if(episode===8){
      watchScene();
      g.save();g.beginPath();g.rect(centre-gap*.5,36,gap,483);g.clip();
      incursion();g.restore();
    }else{
      const previous=v.open;
      v.open=aperture;
      if(episode)nightCabin();else lift(v.time);
      v.open=previous;
    }
    if(["latch","pin","push","palm"].includes(s.scene)){
      const hand=clamp(t*1.3);
      for(const d of [-1,1])shovePose(d<0?7:8,centre+d*Math.min(gap*aperture*.5,155),
        766-hand*190+wobble(t*21,4),277,.13*d);
    }
    if(s.wave===p.scare&&t>.86&&t<1.35){
      if(episode===9)homeScare(1.74+t-.86,true);
      else strike(t-.86,true);
    }
    dark(.54*(1-smooth(t*4)));
  }
  function render(){
    if(!present||!menu.hidden)return;
    rect("#060506");
    if(v?.odd)renderOdd();
    else if(episode===9&&v.phase==="breach")homeScare(v.time,false);
    else if(episode===9&&(v.phase==="intro"||v.phase==="ending"))homeFilm();
    else if(episode===8)watchScene();
    else if(!v){
      plate(art.naoHall,1,2,2,1,.78,.61);
      spriteAt(cut(3),w*.755,553,385,0,true);
    }else if(episode&&(v.phase==="intro"||v.phase==="ending"))nightFilm();
    else if(v.phase==="intro")intro(v.time);
    else if(v.phase==="ending")exitScene(v.time);
    else if(v.phase==="breach")strike(v.time,false);
    else if(v.phase==="lost")plate(art.naoFire,2,2,2,1,.31,.85);
    else if(v.phase==="done")plate(art.returning,1,3,3,1,.64);
    else if(episode)nightCabin();
    else lift(v.time);
    present();
  }

  let scoredPhase=null;
  function stopFilm(){
    if(scoredPhase){fx.score?.stop();fx.naoFilm(false)}
    scoredPhase=null;
  }
  function syncFilm(){
    const phase=v.phase==="intro"||v.phase==="ending"?v.phase:null;
    if(phase!==scoredPhase){
      stopFilm();
      if(phase){fx.naoFilm(true);fx.score?.startNao(NaoSound.score(episode,phase))}
      scoredPhase=phase;
    }
    if(phase)fx.score?.sync(v.time);
  }
  function sound(name,a,p,scene){
    if(name==="close"||scene||name==="lost")fx.hushNao();
    const accent=NaoSound.accent(episode,v,name,scene);
    if(accent){
      const played=fx.naoAccent(accent,scene?(a?-.57:.57):0);
      // Keep the old breath/cry as fallback when a recording is unavailable.
      if(played&&(name==="cry"||name==="weep"))return;
    }
    if(name==="copyVoice")return fx.recollection("doubleVoice");
    if(name==="behindDad"){fx.gasp(-.94);fx.recollection("shoulder");return}
    if(name==="insideStrike"){fx.alarm(null,2);fx.snap();fx.recollection("fracture");return}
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
    if(episode===9&&v.phase==="ending"){
      if(name==="close")return fx.door(false,1.72);
      if(name==="slam")return fx.jamClick(false);
    }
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
  const introLines=[[.6,"promise"],[5,"knock"],[10,"smile"],[14,"small"],[18.7,""],[19.4,"crowd"],
    [25,"overload"],[30.25,"shove"],[33.5,"alone"],[37,"other"],[42,""]];
  function caption(){
    const t=v.time;
    if(v.phase==="intro")return introLines.findLast(([s])=>s<=t)?.[1];
    if(v.phase==="ending")return t<5.7?(v.saved?"lobby":"nobody"):t<9.7?(v.pushed?"stayed":"leftBehind"):t<13.6?"dawn":"years";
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

  }
  function set(node,text){
    if(node.textContent!==text)node.textContent=text;
  }
  function fightControls(f){
    const part=f.rounds[f.index],keys=part.keys,wait=f.rest>0;
    const left=part.hold||keys[f.hit],burst=keys?.every(key=>key===keys[0]);
    const icon=wait?"pause":left?"hand":"close";
    const action=wait?"wait":!part.hold?"tap":!f.down?"hold":f.held<part.hold?"keep":"release";
    hands.dataset.target=wait?"pause":left?"left":"right";
    showCue({icon,action,count:!wait&&burst?keys.length-f.hit:null,
      step:f.index+1,total:f.rounds.length,life:f.left/f.budget,
      segments:!wait&&burst?keys.length:1,
      fill:wait?1-f.rest/part.rest:part.hold?f.held/(part.hold+f.release):f.hit/keys.length,
      band:!wait&&part.hold?part.hold/(part.hold+f.release):null,
      label:!wait&&left?words.cadence[action]+" · "+copy.hug:null,
      controlName:wait?"":left?copy.hug:words.close});
  }
  function unlocked(i=episode){return NaoNight.unlocked(books,i,logbook.testing)}
  const hands=el("naoHands"),warning=el("naoWarning"),line=el("naoLine");
  const floor=el("naoFloor"),led=el("naoLed"),fear=el("naoFear");
  let dialogue;
  function select(next){
    release();v=null;
    episode=next;engine=episodes[next];book=books[next];
    const lang=document.documentElement.lang;
    const base=NaoText[lang],story=translations[next][lang];
    copy={...base,...story};
    if(next>0&&next<8){
      const ending=next===1&&!logbook.testing?logbook.ending(words)?.index:null;
      dialogue=NaoReel.dialogue(next,base,story,ending);
      const {title,place,setup,years,lock}=story;
      copy={...base,title,place,setup,years,lock};
      copy.rule=dialogue.rule;
      copy.calm=([4,6,7].includes(next)?base.pull:base.panel);
    }
    if(next===9)copy.question=WatchText[lang].question;
    else copy.calm+=" "+copy.quota+" "+engine.minimum+" / "+engine.goal+".";
    set(el("naoCount").querySelector("small"),"/"+engine.goal);
    room.classList.toggle("watch",episode===8);
    chapterMenu();
  }
  // One pair of physical switches. Change their faces only when a hand
  // actually takes the thread, never when a concealed visitor is selected.
  function controls(mode){
    if(hands.dataset.mode===mode)return;
    hands.dataset.mode=mode;
    const left=rabbit.firstElementChild,right=shut.firstElementChild;
    const arrows=mode==="thread",paired=mode==="doors";
    if(paired||arrows)railKeys(left,right,arrows);
    else (car??=makeElevator(art.lift,art.interiors,art.cover,0)).paintClose(right);
    rabbit.hidden=mode==="single";
    const a=arrows?copy.pullLeft:paired?copy.open:copy.hug;
    const b=arrows?copy.pullRight:episode===8?copy.right:words.close;
    rabbit.setAttribute("aria-label",a);shut.setAttribute("aria-label",b);
    rabbit.title=a+(mode==="child"?"  ↑":"  ←");
    shut.title=b+"  → / ␣";
  }
  function warn(message){
    warning.hidden=!message;
    if(message)set(warning,message);
    floor.classList.toggle("alarm",!!message);
  }
  function indicator(){
    const to=v.line[v.index+(v.phase==="travel"&&episode!==9?0:1)]?.floor;
    const up=to==null?episode===6||episode===9:to>v.call.floor;
    const label=digits(Math.abs(v.floor)),key=label+up+(v.floor<0);
    if(led.dataset.key===key)return;
    led.dataset.key=key;
    drawIndicator(label,up,led,v.floor<0);
    set(floor.lastElementChild,(v.floor<0?"B":"")+label);
  }
  function ui(){
    const p=v.phase,c=v.call;
    const cinematic=p==="intro"||p==="ending",play=!cinematic&&p!=="breach";
    if(p==="done"||p==="lost"){
      if(!logbook.testing)book.finish(v);
      chapterMenu();return;
    }
    if(v.odd){
      if(episode===8)watchUI();else{
        indicator();set(el("naoCount").querySelector("span"),digits(v.saved));
      }
      const pattern=v.odd,s=pattern.stages[pattern.index];
      const mode=!episode?"child":[4,6,7].includes(episode)?"thread":[1,3].includes(episode)?"single":"doors";
      controls(mode);
      line.hidden=fear.hidden=el("naoSkip").hidden=true;
      hands.hidden=floor.hidden=el("naoCount").hidden=shut.disabled=false;
      rabbit.disabled=rabbit.hidden;
      rabbit.classList.remove("urgent");
      rabbit.setAttribute("aria-pressed",String(switchOwner!=null&&v.leftKey===true));
      shut.setAttribute("aria-pressed",String(switchOwner!=null&&v.leftKey===false));
      warn(words.odd+" · "+copy[s.scene+"Scene"]);
      const icon=mode==="thread"?(s.open?"left":"right"):s.open?(episode?"open":"hand"):"close";
      const action=paintCue(pattern,null,{icon,life:pattern.left/pattern.budget,
        controlName:(s.open?rabbit:shut).getAttribute("aria-label")});
      hands.dataset.target=action==="wait"?"pause":s.open?"left":"right";
      return;
    }
    delete hands.dataset.target;
    if(episode===9)return homeUI();
    if(episode===8){
      for(const key of [rabbit,shut])key.removeAttribute("aria-pressed");
      return watchUI();
    }
    if((p!=="intro"||v.time>=19)&& !film.paused)film.pause();
    const jam=p==="struggle",fight=p==="resist",pull=episode&&NaoNight.pulling(v);
    const father=p==="visit"&&c.type==="father"&&!v.freed;
    const landing=p==="landing",listen=landing&&v.time<v.listen;
    const pair=NaoNight.manual(episode);
    controls(pull?"thread":!episode?"child":pair?"doors":"single");
    hands.hidden=!play||!!v.fight&&!fight;
    floor.hidden=!play && !(!episode&&p==="intro" && v.time>=19 && v.time<33);
    if(!floor.hidden)indicator();
    el("naoSkip").hidden=!cinematic;
    el("naoCount").hidden=!play;
    set(el("naoCount").querySelector("span"),digits(v.saved));
    fear.hidden=!!episode||hands.hidden||fight||jam;
    if(!fear.hidden){
      const level=fear.querySelector("meter");
      set(fear.firstElementChild,copy.anxiety);
      level.setAttribute("aria-label",copy.anxiety);
      level.value=v.fear;
      fear.classList.toggle("alarm",v.fear>.79);
    }
    const danger=jam||fight||pull&&c.cord.stuck>0||p==="memory"||p==="turn"||p==="visit"&&
      (c.type==="father"||v.mistake||c.disturbance==="flicker"&&v.time>1.4&&v.time<3);
    warn(jam?words.jam:danger?copy.danger:"");
    // The thread rescue has no travel interval. Speak over the two
    // collapses, above the controls, and yield immediately to any odd cue.
    const aside=episode===6&&pull&&c.cord.stuck>0&&c.cord.pauses.some(n=>Math.abs(n-c.cord.progress)<.003);
    const text=aside?dialogue[c.cord.progress<.5?"fall":"surrender"]:jam||fight||pull||landing?"":!episode?copy[caption()]||"":
      cinematic?dialogue[NaoReel.frame(episode,p,v.time).line]:
      p==="travel"?dialogue[NaoReel.travel(v)]||"":
      p==="visit"&&v.mistake?copy.closeNow:
      p==="visit"&&v.crossed&&c.cord?copy.closeNow:
      p==="visit"&&!v.index&&v.time<2.7&&!c.knocks&&!c.cord?copy.safe:"";
    line.hidden=!text;
    line.classList.toggle("aftermath",p==="repel"||!!aside);
    set(line,text);
    shut.disabled=!(fight||jam||pull||landing&&!listen&&c.knocks||
      p==="visit"&&v.open===1&&!father&&(!c.cord||v.crossed));
    rabbit.disabled=episode?!(pull||landing&&!listen):jam;
    rabbit.classList.toggle("urgent",father||!episode&&v.fear>.79);
    rabbit.setAttribute("aria-pressed",String(!!(pull?v.hand===-1:fight?v.fight.down:v.holding)));
    shut.setAttribute("aria-pressed",String(!!pull&&v.hand===1));
    if(pull){
      const r=c.cord,left=r.turns[r.index]<0,icon=left?"left":"right";
      const wait=r.stuck>0;
      hands.dataset.target=wait?"pause":icon;
      showCue({icon:wait?"pause":icon,action:wait?"wait":"hold",
        label:wait?null:words.cadence.hold+" · "+(left?copy.pullLeft:copy.pullRight),
        step:r.index+1,total:r.turns.length,fill:r.progress,segments:r.turns.length,
        life:1-(v.elapsed-c.actors[0].start)/(c.actors.at(-1).at-c.actors[0].start),
        controlName:left?copy.pullLeft:copy.pullRight});
    }else if(landing){
      const choose=!!c.knocks;
      const remaining=1-(v.time-v.listen)/v.window;
      showCue({icon:listen?"pulse":choose?"hand":"open",action:listen?"ready":"tap",
        label:listen?choose?copy.listen:words.cadence.wait:choose?copy.decide:copy.open,
        fill:listen?v.time/v.listen:remaining,life:listen?1:remaining,
        controlName:"",step:null,total:null});
    }else if(fight){
      fightControls(v.fight);
    }else if(jam){
      const n=c.taps[v.stage],wait=v.rest>0;
      hands.dataset.target=wait?"pause":"right";
      showCue({icon:wait?"pause":"close",action:wait?"wait":"tap",count:wait?null:n-v.hit,
        step:v.stage+1,total:c.taps.length,fill:wait?1-v.rest/.46:v.hit/n,
        life:v.limit/v.budget,segments:wait?1:n,controlName:words.close});
    }else cue.hidden=true;
  }
  // Use the same film frames, 15-bit prints and seals as the Keeper archive.
  const strip=el("naoChapters"),menu=el("naoSlate"),guide=el("naoGuide");
  const stills=[
    ["naoFirst","naoFire",2],["naoSecond","naoReturn",0],
    ["naoThird","naoBelow",0],["naoFourth","naoMirror",2],
    ["naoFifth","naoThread",0],["naoSixth","naoPanes",0],["naoSeventh","naoTow",0],
    ["naoEighth","naoKnocks",0],["naoNinth","naoWatch",0],["naoTenth","naoHome",0]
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
    release();
    const lost=v?.phase==="lost",done=v?.phase==="done";
    film.pause();stopFilm();fx.naoRoom(false);fx.stopEffects();
    menu.hidden=false;
    warning.hidden=true;
    delete hands.dataset.target;
    delete hands.dataset.mode;
    line.classList.remove("aftermath");
    for(const key of [rabbit,shut]){
      key.classList.remove("urgent");
      key.removeAttribute("aria-pressed");
    }
    tools.hidden=true;
    for(const id of ["naoSkip","naoLine","naoFloor","naoCount","naoHands","naoFear","naoFuses","cadence"])el(id).hidden=true;
    const limit=engine.goal,locked=!unlocked();
    menu.classList.toggle("locked",locked);
    strip.replaceChildren(...translations.map((texts,i)=>{
      const button=filmFrame(i,texts[document.documentElement.lang].title,i===episode,
        !unlocked(i),books[i].cleared,ctx=>chapterStill(ctx,i));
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
    set(el("naoSetup"),locked?copy.lock:lost?(v.panicked?copy.panicLoss:v.abandoned?copy.abandoned:v.ejected?copy.ejected:copy[v.reason]||copy.lost):done?copy.years:copy.setup);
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
    syncFilm();render();ui();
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
    fx.init();fx.naoRoom(true);fx.building(episode?0:9);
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
    books=NaoNight.journals(storage,episodes,NaoLift);
    v=null;
    room.append(tools,cue);tools.hidden=true;el("melodyTrack").hidden=true;
    el("naoRabbit").getContext("2d").drawImage(...cut(2),4,0,84,112);
    room.showModal();
    const next=books.findIndex(b=>!b.cleared);
    select(next<0?books.length-1:next);fit();
  }
  let switchOwner=null;
  function liftFinger(cancel=false){
    switchOwner=null;
    if(v)engine.release(v,sound,cancel);
  }
  function release(){
    liftFinger(true);
  }
  function back(){
    cancelAnimationFrame(raf);release();
    film.pause();film.removeAttribute("src");film.load();stopFilm();fx.naoRoom(false);fx.stopEffects();fx.pause();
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
  function depress(button,owner){
    if(!v||hands.hidden||button.disabled||button.hidden||switchOwner!==null)return;
    switchOwner=owner;
    engine.press(v,sound,button===rabbit);
  }
  document.addEventListener("keydown",e=>{
    if(!room.open||!menu.hidden||tools.contains(e.target)&&e.code==="Enter")return;
    if(e.code==="Enter"&&!el("naoSkip").hidden){
      e.preventDefault();if(!e.repeat)el("naoSkip").click();return;
    }
    const left=e.code==="ArrowLeft"||!episode&&e.code==="ArrowUp";
    if(!left&&!["Space","Enter","ArrowRight"].includes(e.code))return;
    e.preventDefault();
    if(!e.repeat)depress(left?rabbit:shut,e.code);
  });
  window.addEventListener("keyup",e=>{if(e.code===switchOwner)liftFinger()});
  for(const button of [rabbit,shut]){
    button.onpointerdown=e=>{
      if(e.button!==0||switchOwner!==null)return;
      e.preventDefault();button.setPointerCapture(e.pointerId);
      depress(button,e.pointerId);
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if(e.pointerId===switchOwner)liftFinger(e.type!=="pointerup");
    };
    button.onclick=e=>{
      if(!e.detail&&switchOwner===null){depress(button,"click");liftFinger()}
    };
  }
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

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
  function spriteAt([sheet,sx,sy,sw,sh,mirror],x,base,h,tilt=0,shadow=false){
    const width=h*sw/sh;
    g.save();g.translate(x,base);
    if(shadow){
      g.beginPath();g.ellipse(0,-h*.018,width*.48,h*.039,0,0,2*Math.PI);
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
  function render(){
    if(!present)return;
    rect("#060506");
    if(!v){
      plate(art.naoHall,1,2,2,1,.78,.61);
      spriteAt(cut(3),w*.755,553,385,0,true);
    }else if(v.phase==="intro")intro(v.time);
    else if(v.phase==="ending")exitScene(v.time);
    else if(v.phase==="breach"){
      const n={grief:3,smoke:0,twin:2,guard:1,ash:3,father:0,echo:2}[v.call.type];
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
  function ui(){
    const p=v.phase,c=v.call;
    const cinematic=p==="intro"||p==="ending",play=!cinematic&&p!=="breach";
    const father=p==="visit"&&c.type==="father"&&!v.freed;
    const jam=p==="struggle";
    if(p==="done"||p==="lost"){
      if(!logbook.testing)book.finish(v);
      slate();return;
    }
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
  function slate(){
    const lost=v?.phase==="lost",done=v?.phase==="done";
    film.pause();fx.stopEffects();
    el("naoSlate").hidden=false;
    for(const id of ["naoSkip","naoLine","naoFloor","naoCount","naoHands","cadence"])el(id).hidden=true;
    set(el("naoChapter"),words.naoTitle+"   /   "+words.chapter("01"));
    set(el("naoTitle"),copy.title);set(el("naoSite"),copy.place);
    set(el("naoSetup"),lost?(v.ejected?copy.ejected:copy.lost):done?copy.years:copy.setup);
    for(const id of ["Rule","Calm"]){
      const box=el("nao"+id);
      box.hidden=!!v;
      set(box,copy[id.toLowerCase()]);
    }
    set(el("naoRecord"),v?copy.saved+"   "+v.saved+" / "+NaoLift.goal:
      book.best==null?"":"✓  "+copy.best+"   "+book.best+" / "+NaoLift.goal);
    set(el("naoPlay"),lost?words.retry:done?words.replay:words.start);
    el("naoPlay").focus({preventScroll:true});
    el("naoSlate").scrollTop=0;
  }
  function advance(dt){
    if(!room.open||!el("naoSlate").hidden)return;
    while(dt>0){
      const step=Math.min(.033,dt);
      NaoLift.tick(v,step,sound);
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
    if(!room.open || el("naoSlate").hidden || !naoUnlocked())return;
    const retry=v?.phase==="lost";
    v=NaoLift.begin(Math.random,reduced);
    el("naoSlate").hidden=true;
    fx.init();fx.building(9);
    if(retry)NaoLift.skip(v,sound);
    else{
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
    book=NaoLift.journal(storage);
    v=null;
    room.append(tools,cue);tools.hidden=false;
    rabbit.setAttribute("aria-label",copy.hug);
    rabbit.title=copy.hug+"  ↑";
    shut.title=words.close+"  ␣";
    rabbit.firstElementChild.getContext("2d").drawImage(...cut(2),4,0,84,112);
    room.showModal();slate();fit();
  }
  function release(){
    grasp=null;keyboard=false;
    if(v)NaoLift.cancelHold(v);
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
  room.oncancel=e=>{e.preventDefault();back()};
  el("naoSkip").onclick=()=>{
    NaoLift.skip(v,sound);advance(0);
  };
  document.addEventListener("keydown",e=>{
    if(!room.open||!el("naoSlate").hidden)return;
    if(e.code==="Space"||e.code==="ArrowUp"||v.phase==="resist"&&["ArrowLeft","ArrowRight"].includes(e.code)){
      e.preventDefault();
      if(e.repeat)return;
      if(e.code==="Space"||e.code==="ArrowRight")NaoLift.press(v,sound);
      else if(!keyboard&&grasp==null){keyboard=e.code;NaoLift.hold(v,true,sound)}
    }else if(e.code==="Enter"&&!el("naoSkip").hidden&&e.target.tagName!=="BUTTON"){
      e.preventDefault();if(!e.repeat)el("naoSkip").click();
    }
  });
  window.addEventListener("keyup",e=>{
    if(e.code===keyboard){
      keyboard=false;if(grasp==null)NaoLift.hold(v,false,sound);
    }
  });
  rabbit.onpointerdown=e=>{
    if(e.button!==0 || grasp!=null || keyboard)return;
    e.preventDefault();grasp=e.pointerId;rabbit.setPointerCapture(grasp);NaoLift.hold(v,true,sound);
  };
  rabbit.onpointerup=rabbit.onpointercancel=rabbit.onlostpointercapture=e=>{
    if(e.pointerId!==grasp)return;
    grasp=null;
    if(e.type==="pointerup")NaoLift.hold(v,false,sound);
    else NaoLift.cancelHold(v);
  };
  shut.onpointerdown=e=>{
    if(e.button===0){e.preventDefault();NaoLift.press(v,sound)}
  };
  shut.onclick=e=>{if(!e.detail)NaoLift.press(v,sound)};
  window.addEventListener("blur",release);
  document.addEventListener("visibilitychange",()=>{
    if(!room.open)return;
    last=performance.now();
    if(document.hidden){release();film.pause()}
    else if(v?.phase==="intro"&&v.time<19)film.play().catch(()=>{});
  });
  for(const name of ["contextmenu","selectstart","dragstart","gesturestart","gesturechange","dblclick"])
    room.addEventListener(name,e=>e.preventDefault(),{passive:false});
})();

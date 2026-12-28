// Shirogane: a route entry represents a delivery. Only the load can be
// haunted. H/M is the existing door's clearance flag for the whole group.
const Dolls = (() => {
  const releaseDepth = 2.35;
  const sheets = ["watchers","warehouse","shirogane","carryA","carryB","carryC","after","broken"];
  const extremes = ["pieces","head","inverted","hand","stowaway","spring"];
  const roles = {
    pieces:[0,2], head:[3], inverted:[6,7], hand:[2,3,5],
    stowaway:[1,8], spring:[5,6,7],
  };
  function route(seal,soft,random=Math.random) {
    const pick=list=>list[Math.floor(random()*list.length)];
    function shuffle(list) {
      for(let i=list.length-1;i>0;i--){
        const k=Math.floor(random()*(i+1));
        [list[i],list[k]]=[list[k],list[i]];
      }
      return list;
    }
    function deck(items) {
      let bag=[],last;
      return (avoid=[])=>{
        if(!bag.some(n=>!avoid.includes(n) && n!==last)) bag=shuffle([...items]);
        const index=bag.findIndex(n=>!avoid.includes(n) && n!==last);
        return last=bag.splice(index,1)[0];
      };
    }
    const hall=deck([0,1,2]), outfit=deck([0,1,2,3,4,5,6,7,8]);
    const reaction=deck(["empty","grip","shoulder","glass","stare","drag","struggle"]);
    const count=26+Math.floor(random()*5);
    const floors=[50,...shuffle(Array.from({length:48},(_,i)=>2+i))
      .slice(0,count-1).sort((a,b)=>b-a)];
    // Never draw an extreme twice or within six stops of the last one.
    const special=new Map();
    const pool=shuffle([...extremes]);
    for(let i=5+Math.floor(random()*5);i<count && special.size<3;i+=7+Math.floor(random()*6))
      special.set(i,pool.pop());
    const gallery=pick(floors.map((_,i)=>i).filter(i=>i>2 && !special.has(i)));
    // Eighteen staffed stops, seven with a second eligible employee.
    // Reserve the first delivery as a reference and extremes as solo calls.
    const eligible=[0,...shuffle(floors.map((_,i)=>i).filter(i=>i && !special.has(i))).slice(0,17)];
    const doubles=eligible.slice(1,8);
    const mixed=shuffle(eligible.slice(1)).slice(0,5+Math.floor(random()*3));
    const levels=floors.map((floor,i)=>{
      const side=random()<.5?-1:1, heat=i/(count-1);
      const level={floor,chapter:11,side,rate:1,hall:i===gallery?3:hall(),actors:[]};
      const danger=!eligible.includes(i)||mixed.includes(i);
      const attack=special.get(i);
      const actors=level.actors;
      const staff=eligible.includes(i)?(doubles.includes(i)?2:1):0;
      const pair=staff===2 && random()<.44;
      const duration=5.4-.8*heat+random()*.64+(soft?.65:0);
      let at=duration+1;
      function delivery(role,unsafe) {
        const lane=side*(actors.length%2 ? -.57 : .57);
        const a={stock:true,kind:unsafe?"M":"H",cast:11,role,lane,at,start:at-duration,
          trolley:role===1||role===8,face:[1,6,8].includes(role)?1:0};
        actors.push(a);
        return a;
      }
      if(pair) {
        const a=delivery(7,false);
        actors.push({...a,helper:true}); // one image, two people crossing together
      } else for(let n=0;n<staff;n++){
        if(n) at+=1.66+random()*.54;
        delivery(outfit([7,...actors.map(a=>a.role)]),false);
      }
      if(danger) {
        if(staff) at+=2.23-.36*heat+random()*.36;
        const forbidden=actors.map(a=>a.role);
        if(staff===2) forbidden.push(7);
        const a=delivery(attack ? pick(roles[attack]) : outfit(forbidden),true);
        level.load=a;
        a.attack=attack;
        // The change can be fleeting, progressive, or late. Leave the cue
        // visible after an earlier employee clears the centre of the door.
        a.tell=pick(["turn","flash","late"]);
        a.cue=Math.max(staff?actors.at(-2).at+.32:1.7,at-
          (a.tell==="late"?1.53:a.tell==="flash"?2.35:2.86)-(soft?.4:0));
        if(attack) {
          a.cue=a.start+(a.tell==="late"?1.87:1.24);
          a.drop=a.start+2.34;
          a.run=a.drop+(attack==="spring"?1.33:.89);
          a.at=a.run+(attack==="hand"?6.2:attack==="spring"?1.13:1.47)+(soft?.56:0);
          if(attack==="hand") level.wedge={kind:"plastic",launch:a.drop,release:a.run,
            deadline:a.at,needed:1,strokes:[],end:Infinity,lastTap:-Infinity};
        }
        const scenes=a.trolley ? ["empty","stare","glass","drag"] :
          a.role===0 ? ["grip","stare","shoulder","glass"] :
          a.role===4 ? ["drag","glass","stare","struggle"] :
          ["shoulder","glass","stare","struggle"];
        level.scene=reaction(["empty","grip","shoulder","glass","stare","drag","struggle"]
          .filter(s=>!scenes.includes(s)));
        level.hold=2.34+random()*1.21;
      }
      if(i===gallery || random()<.24) level.flicker=1.34+random()*.33;
      return level;
    });
    levels.push({chapter:11,rate:1,hall:4,actors:[],floor:1,terminal:true});
    return levels;
  }
  function departure(level,time,seal) {
    const a=level.load;
    if(!a || a.at<time+seal-1e-9) return {type:"leave",hold:0};
    // A detached dummy cannot attack the carrier a second time.
    const scene=time>=a.drop ? "glass" : level.scene;
    return {type:"display",scene,hold:level.hold};
  }
  function column(a,time) {
    if(time>=a.drop) return 5;
    if(time>=a.cue){
      const age=time-a.cue;
      if(age<.19) return 3;
      if(age<.64 || a.at-time<.63 || a.attack) return 4;
      if(a.tell!=="flash" && age>.96 && age<1.49) return 3;
    }
    return [0,1,2,1][Math.floor(Math.max(0,time-a.start)*5.1)%4];
  }
  return {sheets,route,departure,column,extremes,releaseDepth};
})();
if(typeof module!=="undefined") module.exports=Dolls;


// Pixel bounds in the transparent atlases. Rows follow the delivery roles.
const carrierRects = [
  [[79,14,128,318],[335,15,128,314],[591,16,127,315],[846,17,128,315],[1102,16,127,315],[1353,18,134,314]],
  [[51,348,158,319],[314,347,152,320],[573,349,149,318],[824,349,155,318],[1080,350,156,317],[1318,350,195,317]],
  [[58,685,146,332],[314,686,146,325],[571,687,145,330],[827,687,146,330],[1083,687,158,329],[1333,689,164,326]],
  [[73,7,146,316],[330,7,144,310],[585,7,145,319],[841,7,162,316],[1098,7,147,316],[1331,6,170,321]],
  [[77,352,109,311],[333,353,107,312],[589,355,109,311],[846,353,110,312],[1099,354,113,318],[1356,363,123,306]],
  [[61,695,136,322],[318,697,135,316],[574,690,135,331],[831,686,135,328],[1089,684,136,331],[1334,684,145,336]],
  [[51,9,147,305],[307,9,147,293],[563,9,148,303],[819,9,149,301],[1075,9,149,294],[1300,24,224,292]],
  [[38,346,175,312],[295,349,175,306],[550,348,176,308],[806,348,176,301],[1060,351,182,303],[1311,355,194,300]],
  [[51,691,154,320],[308,690,154,313],[564,690,155,318],[820,691,155,313],[1076,690,156,322],[1332,689,165,315]],
];
const brokenRects = [
  [[43,54,229,187],[347,29,236,212],[654,29,229,207],[949,23,242,212],[1245,12,266,231]],
  [[39,320,224,184],[362,288,188,216],[697,266,144,239],[952,268,241,181],[1311,263,142,250]],
  [[13,626,287,115],[337,565,257,181],[627,555,276,182],[944,519,257,204],[1229,524,302,230]],
  [[76,782,164,229],[381,782,166,230],[629,809,270,201],[936,834,271,168],[1272,778,227,234]],
];
const afterRects = [
  [[111,4,130,257],[408,10,165,253],[710,7,144,255],[1014,5,129,256],[1325,11,111,256]],
  [[101,272,141,242],[388,271,157,236],[645,281,235,227],[996,276,182,236],[1313,298,145,207]],
  [[65,523,205,241],[361,513,177,250],[657,520,218,242],[933,531,251,232],[1255,542,261,219]],
  [[86,769,141,251],[358,771,171,247],[584,776,263,242],[913,789,272,228],[1244,772,253,246]],
];

// One time base for the goods, footsteps and collision with the sill.
// Hands that catch in the door use the standard cadence and fault clock.
function updateWarehouse(prev) {
  if(t>=opening && prev<opening) closeButton.disabled=false;
  const crossing=mark=>prev<mark && t>=mark;
  if(stop.wedge && t>=stop.wedge.launch && !isFinite(shut)) {
    updateWedge(stop.wedge,prev,t);
    if(isFinite(shut)) {
      departure=Dolls.departure(stop,shut,seal);
      hold=departure.hold;
    }
  }
  if(!isFinite(shut) && crossing(stop.flicker)) {
    fx.dimLamp();
    if(stop.hall===3) fx.drag(stop.side);
  }
  for(const a of stop.actors) {
    if(!a.helper && t<shut+seal && t>=a.start && t<a.at){
      if(crossing(a.drop) && !isFinite(shut)) {
        fx.plastic(a.lane,true);
        fx.gasp(a.lane);
      }
      if(crossing(a.run)) fx.rush();
      if(t<a.drop || !a.attack) {
        const beat=time=>Math.floor((time-a.start)*2.55);
        if(beat(t)!==beat(prev)) {
          if(a.trolley) fx.wheel(a.at-t,a.lane);
          else fx.step(a.at-t,a.lane);
          if(beat(t)===4) fx.plastic(a.lane);
        }
      } else if(t>=a.run) {
        const step=time=>Math.floor(a.track ? a.track.sample(time).contacts : (time-a.run)*6);
        if(step(t)!==step(prev)) fx.overhead((a.at-t)*1.3,a.lane);
      }
    }
    if(crossing(a.at) && !blocked(a)) {
      if(a.kind!=="H") return catchPlayer(a);
      boardPassenger(a);
    }
  }
  if(t>=shut+closing) return leaveLanding();
  if(!isFinite(shut) && !index)
    el("hint").textContent=t<stop.actors[0].at ? words.wait : words.descend;
}

function displayAudio(prev,now) {
  const scene=departure.scene;
  const cue=f=>prev<hold*f && now>=hold*f;
  if(scene==="stare") {
    if(cue(.42)) fx.plastic(stop.side);
    return;
  }
  if(cue(.18)) fx.gasp(stop.side);
  if(cue(.34)) fx.plastic(stop.side,true);
  if(scene==="glass" && cue(.59)) fx.steelSlam(stop.side,.64);
  else if(scene==="empty" && cue(.42)) fx.powerCut(hold*.25);
  else if(scene!=="glass" && scene!=="empty" && cue(.61)) fx.drag(stop.side);
}

function carrierImage(role,column) {
  return [art[["carryA","carryB","carryC"][Math.floor(role/3)]],...carrierRects[role][column]];
}
function carrierFrame(a,phase,back) {
  if(back) return [art.after,...afterRects[Math.floor(a.role/5)][a.role%5],Math.floor(phase/2)%2===1];
  return carrierImage(a.role,[0,1,2,1][Math.floor(phase)%4]);
}

function drawCarrier(g,a,time,left,light) {
  const {height,feet}=standingProjection(left);
  const stride=(time-a.start)*5.1;
  const bob=reduced?0:Math.sin(stride*Math.PI/2);
  const lane=projectLane(a).lane;
  const x=480+height*(lane*(.235+.23*clamp(left))+.014*bob);
  const h=height*chapters[dollId].height[a.role]*(1-.013*bob*bob);
  sprite(carrierImage(a.role,Dolls.column(a,time)),x,feet,h,light,g);
}

function dollScare(a,shake,z) {
  const w=1080+z*328;
  ctx.drawImage(art.shirogane,...tileRect(art.shirogane,"shirogane",2+a.face),
    480-w/2+shake,270-w/3,w,w*2/3);
}

// Attack poses are complete figures. The prone body and the loose
// objects share the same vanishing point and accelerate independently.
function brokenAttack(a,time) {
  const age=time-a.drop, run=time-a.run;
  const row=a.attack==="head"?1:["spring","inverted"].includes(a.attack)?2:0;
  const c=counterPose(stop.wedge);
  const phase=a.track?.sample(time);
  const u=phase?.u ?? clamp(run/(a.at-a.run));
  const depth=Dolls.releaseDepth*(1-u)*(1-counterDepth(c,.48));
  const {height,feet}=standingProjection(depth);
  const side=Math.sign(a.lane);
  const x=480+side*44*(1-u)+height*(c?.dx??0);
  const ground=Math.min(542,feet)+(c?.dy??0)*height;
  const beat=Math.floor(phase?.contacts*1.9 || Math.max(0,run)*8);
  const takeoff=a.attack==="spring" && run>0;
  const arc=takeoff && !reduced ? Math.sin(u*Math.PI) : 0;
  const idle=a.attack==="spring" ? 0 : Number(run>-.28);
  const col=run<0 ? idle : takeoff ? u<.25?1:u<.54?3:4 : [2,3,4,3][beat%4];
  const h=height*(row===1 ? (col===0?.49:col===3?.7:1) :
    row===2 ? [.28,.45,.54,.66,.82][col] : .51);
  if(age<.57 || a.attack==="stowaway") {
    ctx.save();
    ctx.globalAlpha=1-smooth((age-.27)/(a.attack==="stowaway"?1.3:.3));
    sprite(carrierImage(a.role,5),480+side*(45+age*42),feet,height,.89);
    ctx.restore();
  }
  if(age>.23) {
    ctx.save();
    ctx.globalAlpha=smooth((age-.23)/.21)*(c?.alpha??1);
    const y=ground-arc*height*.85;
    const dx=a.attack==="stowaway"?side*60*smooth(age)*(1-u):0;
    const pose=c?.active && c.move==="vault" ? brokenRects[2][c.force>.5?4:3] : brokenRects[row][col];
    sprite([art.broken,...pose],x+dx,y,h,.76+.27*u);
    ctx.restore();
  }
  if(a.attack==="head"||a.attack==="pieces") {
    const roll=clamp(age/1.36);
    const size=22+roll*66;
    ctx.save();
    ctx.translate(x-side*roll*130,feet-size/2+roll*96);
    if(!reduced) ctx.rotate(-side*roll*6.28);
    const frame=brokenRects[3][a.attack==="pieces"?2:roll>.55?1:0];
    ctx.drawImage(art.broken,...frame,-size*frame[2]/frame[3]/2,-size/2,size*frame[2]/frame[3],size);
    ctx.restore();
  }
}

function drawPlasticHand(f) {
  if(f.snap>=1) return;
  const u=smooth(f.flight), side=stop.side;
  const rect=brokenRects[3][u<.89?2:3];
  const height=(36+91*u)*(1-f.snap);
  ctx.save();
  ctx.translate(480+side*283*f.aperture*u,316-117*Math.sin(u*Math.PI)+f.kick*6);
  ctx.scale(-side/Math.max(.65,layout.aspect),1);
  if(!reduced) ctx.rotate((1-u)*3.2);
  const w=height*rect[2]/rect[3];
  ctx.drawImage(art.broken,...rect,-w/2,-height/2,w,height);
  ctx.restore();
}

// Place the struggle behind a pane, not the centre mullion. All effects
// are part of the landing so they recede with it as the lift leaves.
function displayAttack(a,age) {
  const u=clamp(age/hold), scene=departure.scene;
  const side=Math.sign(a.lane);
  const x=480+side*127*layout.aspect;
  const collapse=smooth((u-.32)/.47);
  const offset=reduced?0:Math.sin(age*23)*3*Math.sin(u*Math.PI);
  // Keep the worker moving into view from the distance at which we closed.
  const gap=Math.max(0,(a.drop??a.at)-shut-closing);
  const height=342/(1+.43*gap*(1-smooth(u/.32)));
  const show=(img,h=height,dy=0)=>sprite(img,x+offset,452+dy,h,.95);
  if(scene==="stare") return show(carrierImage(a.role,u<.41?1:u<.58?3:4));
  if(scene==="glass") {
    if(u<.35) {
      if(shut<a.drop || !a.attack) show(carrierImage(a.role,5),326,420*smooth(u/.35));
      else show([art.broken,...brokenRects[0][2]],178,245*smooth(u/.35));
    }
    if(u>.53) {
      const size=reduced?211:92+147*smooth((u-.53)/.076);
      const rect=brokenRects[3][1];
      ctx.drawImage(art.broken,...rect,x-size*.36,197-size/2,size*.72,size);
      sprite([art.broken,...brokenRects[3][4]],x-side*63,374,103,.89);
    }
    return;
  }
  if(scene==="empty") {
    if(u<.59) show(carrierImage(a.role,u<.23?4:5));
    else show([art.after,...afterRects[1][4]],220);
    ctx.fillStyle="rgba(1,2,2,"+smooth((u-.42)/.1)*(1-smooth((u-.64)/.12))+")";
    ctx.fillRect(0,0,960,540);
    return;
  }
  const rescue=scene==="drag";
  if(u<.2) return show(carrierImage(a.role,u<.1?4:5));
  if(scene==="struggle" || scene==="shoulder") {
    const drop=scene==="shoulder"?collapse:.53*collapse;
    return show(carrierImage(a.role,5),height*(1-.12*drop),390*drop);
  }
  const col=Math.min(4,Math.floor((u-.2)*7.4));
  const factor=(rescue?[1,1,.94,.72,.46]:[1,.98,.9,.7,.55])[col];
  show([art.after,...afterRects[rescue?3:2][col]],height*factor,240*smooth((u-.75)/.25));
}

function warehouseLanding(floor) {
  const level=floor===stop.floor ? stop : stops[index+1];
  const leaving=state==="travel", current=level===stop;
  const clock=!current?0:leaving?shut+closing+t:t;
  const [key,tile]=locationTile(dollId,level.hall);
  const hall=art[key];
  const blackout=clock-level.flicker;
  const width=Math.min(1080,600/Math.pow(layout.aspect,.68));
  if(level.hall===3 && blackout>.32 && !reduced)
    ctx.drawImage(art.watchers,480-width/2,0,width,540);
  else ctx.drawImage(hall,...tileRect(hall,key,tile),480-width/2,0,width,540);
  if(!current) return;
  ctx.save();
  actorSpace();
  if(level.terminal) {
    if(state==="exit") lobby();
  } else if(leaving && departure.type==="display") {
    displayAttack(level.load,t);
  } else {
    for(let i=level.actors.length-1;i>=0;i--){
      const a=level.actors[i];
      if(a.helper || clock<a.start || (clock>=a.at && !blocked(a))) continue;
      if(a.attack && clock>=a.drop && a.drop<=shut) brokenAttack(a,clock);
      else {
        const left=Math.max(0,a.at-clock);
        const depth=a.attack ? Dolls.releaseDepth+Math.max(0,a.drop-clock)*1.25 : left;
        drawCarrier(ctx,a,clock,depth,.56+.46*clamp(1.72/depth));
      }
    }
  }
  ctx.restore();
  if(!reduced && blackout>=0 && blackout<.65) {
    const dim=level.hall===3 ? smooth(blackout/.12)*(1-smooth((blackout-.43)/.2)) :
      .52*Math.sin(blackout*9.6)**2;
    ctx.fillStyle="rgba(1,2,3,"+dim+")";
    ctx.fillRect(180,0,600,540);
  }
}

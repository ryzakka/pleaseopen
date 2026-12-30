// Small incidents in the scenery, independent of the identities in the queue.
// Only use the opening of a visit. No timers survive a pause or a departure.
const AfterHours = (() => {
  // Internal building indices are stable even when the chapter order changes.
  const sets=[
    ["bell","pram","ball"], ["pram","ball","paper"], ["cart","can","paper"],
    ["chair","paper"], ["football","paper","bell"], ["hook","can"],
    ["umbrella","leaf","paper"], ["signal","leaf"], ["can","paper"],
    ["bucket","hook","paper"], ["lamp","hook"], ["dress","moth"]
  ];
  // The light source, reflected hue and density of the ground mist.
  const colors=[
    ["#eebe86",.11],["#9ad4ce",.12],["#e8917c",.12],["#93d6dd",.17],
    ["#a3b9e3",.13],["#fc8f57",.16],["#dda275",.14],["#99becc",.22],
    ["#bbdcb0",.09],["#9daedc",.18],["#efaf63",.24],["#cead94",.09]
  ];
  const items={
    bell:[0,88], hook:[1,121], lamp:[2,89], signal:[3,67], cart:[4,99],
    chair:[5,108], pram:[6,97], bucket:[7,122], ball:[8,29], football:[9,34],
    can:[10,22], umbrella:[11,72], dress:[12,140], paper:[13,43],
    leaf:[14,21], moth:[15,14]
  };
  const taps={
    bell:[.16,.72,1.46], hook:[.12,.65,1.34], bucket:[.12,.81,1.61],
    lamp:[.12,.77], signal:[.16,.78], dress:[.22], cart:[.04,.51,1.04],
    chair:[.1,.84,1.28], pram:[.04,.72], umbrella:[.06,.85],
    ball:[.32,.81,1.12,1.31], football:[.32,.81,1.12,1.31],
    can:[.05,.38,.87], paper:[.14], leaf:[.17], moth:[.38]
  };
  const unit=x=>Math.max(0,Math.min(1,x));
  const ease=x=>unit(x)**2*(3-2*unit(x));
  function protectedScene(level) {
    return level.terminal || level.odd || level.phantom || level.forest ||
      level.snare || level.wedge || level.snag || level.incident || level.stageUnlock || level.melody ||
      level.rescue || level.clash || level.alarm || level.pursuer?.signal;
  }
  function route(id,random=Math.random) {
    let skip=0, last, first=true;
    return function enter(level) {
      if (protectedScene(level)) return null;
      const phase=random()*6.28;
      const side=-(level.actors?.find(a=>a.entry)?.entry.side || (random()<.5 ? 1 : -1));
      const room={id,phase,side,at:id===8 ? .24+random()*.26 : .98+random()*.44};
      // Leave a full quiet visit between movements, often two or three.
      // A room with scripted lighting keeps its own sound and timing.
      const quiet=first && random()<.33;
      first=false;
      if (skip>0) { skip--; return room; }
      if (quiet || level.dimAt!=null || level.flicker!=null || level.sign || level.double) return room;
      // Do not pile a second scrap of paper onto the corridor's draft.
      const paperWind=level.ambience==="paper" || (id<6 && level.hall===1);
      const choices=sets[id].filter(name=>name!==last && !(paperWind && name==="paper"));
      if (!choices.length) return room;
      last=room.item=choices[Math.floor(random()*choices.length)];
      skip=1+Math.floor(random()*3);
      return room;
    };
  }

  function pose(item,age) {
    const u=unit(age/1.87);
    const glide=1-(1-u)**2;
    const d=Math.max(0,age);
    if (["bell","hook","lamp","signal","bucket","dress"].includes(item)) {
      const freq=item==="bell" ? 5.2 : item==="dress" ? 2.65 : 4.18;
      const amplitude=item==="dress" ? .088 : item==="hook" ? .29 : .2;
      const angle=amplitude*Math.sin(d*freq)*Math.exp(-d*.67);
      return {hanging:true,angle,x:.61};
    }
    if (item==="ball" || item==="football") {
      // The sound and shadow meet the floor at exactly the same instants.
      const times=taps[item], i=times.findIndex(t=>d<t);
      const start=times[i-1]??0;
      const f=i<0 ? 0 : (d-start)/(times[i]-start);
      const lift=i<0 ? 0 : i===0 ? 70*(1-f*f) : 4*f*(1-f)*[0,41,16,6][i];
      return {x:1.22-1.86*glide,lift};
    }
    if (item==="paper" || item==="leaf") {
      const f=unit(age/2.25);
      return {x:1.23-1.93*ease(f),lift:(1-f)**2*(item==="leaf"?289:84)+
        32*Math.sin(f*3*Math.PI)**2*(1-f),angle:-4.4*f+.45*Math.sin(f*13),fold:.28+.72*Math.abs(Math.cos(10*f))};
    }
    if (item==="moth") {
      return {x:.53+.12*Math.cos(d*5),lift:280+38*Math.sin(d*3),fold:.22+.78*Math.abs(Math.cos(d*24))};
    }
    if (item==="can") return {x:1.16-.83*glide,lift:2*Math.abs(Math.sin(glide*17))*(1-u)};
    if (item==="umbrella") return {x:1.13-.75*glide,angle:.16*Math.sin(glide*9)*(1-u)};
    return {x:1.06-.55*ease(age/1.44)+.048*ease((age-1.53)/.44),lift:0};
  }
  // Keep the shutter's inspection area clear even during a fast admission.
  function position(room,pose) {
    return room.id===8 ? .29*pose.x+.77 : pose.x;
  }
  function cues(room,prev,now,emit) {
    if (!room?.item) return;
    const {item,at,side}=room;
    for (const [i,beat] of taps[item].entries()) {
      if (prev<at+beat && now>=at+beat)
        emit(item,i,side*position(room,pose(item,beat))*.63);
    }
  }
  return {route,pose,position,cues,sets,colors,items,taps};
})();
if(typeof module!=="undefined") module.exports=AfterHours;

// Register the prop atlas by silhouette, leaving the transparent margins
// out of the rolling radius and the suspension pivot.
const nightRects=[
  [123,0,115,320],[424,0,92,322],[717,0,134,307],[999,19,187,280],
  [23,355,288,276],[311,344,315,289],[628,332,307,302],[998,313,198,322],
  [54,682,205,210],[353,664,236,233],[664,688,244,198],[942,640,299,268],
  [57,926,196,328],[307,948,314,302],[643,952,269,288],[927,995,327,186]
];

const nightAir = (() => {
  function glow(g,x,y,w,h,color,strength) {
    g.save();
    g.translate(x,y);
    g.scale(w,h);
    const gradient=g.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color+"00");
    g.globalAlpha*=strength;
    g.fillStyle=gradient;
    g.fillRect(-1,-1,2,2);
    g.restore();
  }

  // One translucent bank of fine, overlapping wisps, reused for every
  // visit. The two depths move at different speeds along the floor.
  let vapor;
  function mist() {
    if (vapor) return vapor;
    vapor=document.createElement("canvas");
    vapor.width=384; vapor.height=86;
    const g=vapor.getContext("2d");
    for (let i=0;i<83;i++) {
      const x=61+i*53%262, y=43+Math.sin(i*1.1)*16+8*Math.sin(x*.07);
      glow(g,x,y,30+i%29,7+i%16,"#bfcdcf",.13);
    }
    return vapor;
  }

  function lighting(g,room,time,span,floor) {
    const [color,density]=AfterHours.colors[room.id];
    const {phase,side}=room;
    const drift=Math.sin(time*.57+phase);
    const age=time-room.at;
    const pulse=room.item ? Math.exp(-((age-.48)**2)/.37) : 0;
    const sway=side*(.45+.21*drift);
    g.save();
    g.globalCompositeOperation="screen";
    glow(g,span*sway,90,span*.72,245,color,.095+.048*drift+.13*pulse);
    glow(g,span*sway*.8,floor+7,span*.24,125,color,.087+.037*drift+.16*pulse);
    const opacity=g.globalAlpha;
    for (const depth of [0,1]) {
      const x=span*Math.sin(time*(.19+depth*.22)+phase+depth*4)*.57;
      g.globalAlpha=opacity*density*(1+.45*pulse);
      g.drawImage(mist(),x-span*1.5,floor-104+depth*42,span*3,119-depth*22);
    }
    g.restore();
  }

  function object(g,room,time,span,floor) {
    const {item,side,at,id}=room;
    const [n,size]=AfterHours.items[item];
    const [sx,sy,sw,sh]=nightRects[n];
    const age=time-at;
    const p=AfterHours.pose(item,age);
    const h=Math.min(size,span*.61*sh/sw);
    const w=h*sw/sh;
    const x=AfterHours.position(room,p)*span;
    const y=floor-(p.lift||0);
    const roll=["football","ball","can"].includes(item);
    const angle=roll ? (x-span)*2/h : p.angle||0;
    const exposure=(id===10 ? .72 : .67)+.105*Math.sin(time*.76+room.phase);
    const shade=(amount)=>{
      if ("filter" in g) g.filter="brightness("+amount.toFixed(2)+")";
      else g.globalAlpha*=amount;
    };
    const image=(dy)=>{
      g.rotate(angle);
      g.scale(p.fold??1,1);
      g.drawImage(art.afterhours,sx,sy,sw,sh,-w/2,dy,w,h);
    };
    g.save();
    g.scale(side,1);
    if (p.hanging) {
      // Pivot from the lintel. The lit glass and puddle answer the swing.
      const length=item==="dress" ? 37 : 28;
      const bulbX=x-Math.sin(angle)*(length+h*.63);
      const lamp=item==="signal" || item==="lamp";
      const light=item==="signal" ? "#de361d" : "#ffa945";
      const glowLevel=.61+.15*Math.sin(age*4)-.32*Math.exp(-((age-.49)**2)/.013);
      if (lamp) {
        glow(g,bulbX,length+h*.63,105,129,light,.38*glowLevel);
        glow(g,bulbX-24*Math.sin(angle),floor,30,113,light,.27*glowLevel);
      }
      g.translate(x,-5);
      g.rotate(angle);
      g.fillStyle="#110f0d";
      g.fillRect(-1.25,0,2.5,length+4);
      shade(lamp ? .86 : exposure+.17*Math.abs(Math.sin(angle*6)));
      g.drawImage(art.afterhours,sx,sy,sw,sh,-w/2,length,w,h);
      if ("filter" in g) g.filter="none";
      if (lamp) glow(g,0,length+h*.64,w*.69,w*.61,light,glowLevel*.63);
    } else {
      if(item!=="moth"){
        const contact=1/(1+(p.lift||0)*.033);
        glow(g,x,floor,w*.79,3+h*.048,"#000006",.9*contact);
        g.save();
        g.translate(x,floor+(.5*h+floor-y)*.7);
        g.scale(1,-.7);
        g.globalAlpha*=.14*contact;
        image(-h/2);
        g.restore();
      }
      g.translate(x,y-h/2);
      shade(exposure);
      image(-h/2);
    }
    g.restore();
  }
  // Rect is the actual exterior opening, before the characters and door.
  function draw(g,room,time,x,y,w,h,aspect=1) {
    if (!room || time<=0) return;
    const shop=room.id===8;
    const floor=shop ? 480 : room.id===6 ? 450 : room.id===7 ? 437 : 411;
    const scale=h/540, span=w*.5*aspect/scale;
    g.save();
    g.beginPath();
    g.rect(x,y,w,h);
    g.clip();
    g.translate(x+w*.5,y);
    g.scale(scale/aspect,scale);
    g.globalAlpha*=smooth(time/(shop ? .18 : .72));
    const clock=reduced ? 0 : time;
    lighting(g,room,clock,span,floor);
    if (room.item && (!reduced || AfterHours.pose(room.item,0).hanging))
      object(g,room,clock,span,floor);
    g.restore();
  }
  return {draw};
})();

// Shirogane's dressed forms ride on the original porters and castors.
// The wardrobe is dealt after the route so it never affects encounters.
const Showroom=(()=>{
  const sheets=["showroom","showroomTurn"];
  function dress(levels,random){
    const bag=[];
    let child=random()<.5?6:7,previous;
    function next(){
      if(!bag.length){
        bag.push(0,1,2,3,4,5);
        for(let i=5;i>0;i--){
          const j=Math.floor(random()*(i+1));
          [bag[i],bag[j]]=[bag[j],bag[i]];
        }
        if(bag.at(-1)===previous)bag.unshift(bag.pop());
      }
      return previous=bag.pop();
    }
    for(const {actors} of levels)for(const [i,a] of actors.entries()){
      if(a.helper)a.outfit=actors[i-1].outfit;
      else if(a.role===1 || a.role===7)a.outfit=next();
      else if(a.role===0){a.outfit=child;child=13-child;}
    }
  }

  // Chest, knees and shoes are fixed. Below the last contact point
  // each fabric responds to the footfalls with its own lag and damping.
  // Evaluate in seconds so the same pose survives frame skips and replay.
  const fabrics=[
    // first free fold, hem, amplitude, lag (s)
    [.55,.95, .034,.21], [.63,.91,.012,.11], [.59,.81,.018,.16],
    [.57,.77,.027,.14], [.57,.79,.021,.18], [.56,.975,.037,.23],
  ];
  function motion(a,time,soft){
    if(soft)return {swing:0,fold:0,trim:0};
    const dt=Math.max(0,time-(a.start??0)),lag=fabrics[a.outfit][3];
    const step=2.55*Math.PI*(dt-lag);
    const weight=a.trolley ? .72 : 1;
    const air=Math.sin(3.7*dt+.6)+.34*Math.sin(6.3*dt);
    return {
      swing:weight*.72*Math.cos(step)+.33*air,
      fold:weight*Math.sin(step*2-.75)*.54+.46*Math.cos(4.6*dt),
      trim:Math.sin(step+.56)*.68+.36*air,
    };
  }

  // Registered crown, sole and centre of each photographed view.
  const fronts=[
    [181,10,474],[417,4,474],[653,9,474],[884,11,474],[1118,7,474],[1355,10,474]
  ];
  const angles=[
    [170,9,516],[409,7,515],[647,10,517],[884,13,520],[1129,8,519],[1371,10,516]
  ];
  const profiles=[
    [178,506,988],[412,502,986],[650,506,987],[879,513,986],[1118,505,986],[1350,506,990]
  ];
  const children=[
    [161,561,1009],[406,557,1010],[651,557,1008],
    [890,558,1010],[1138,557,1011],[1383,555,1012]
  ];
  function pattern(style,view){
    const adult=style<6;
    const [x,y,end]=adult?[fronts,angles,profiles][view][style]:children[(style-6)*3+view];
    return [view===1 || !adult ? art.showroomTurn : art.showroom,x-108,y,216,end-y];
  }
  // Clip the staff independently of their load. The last two masks are
  // the three-quarter and profile views used while crossing the sill.
  const cart=[
    "M0 0H96L72 57L61 151L48 282H170V330H0Z",
    "M0 0H136L109 55L99 155L83 280H200V330H0Z",
    "M0 0H180L151 56L153 145L156 178L151 278H252V330H0Z"
  ];
  const porters=[
    "M0 0H72V45L56 52L50 110L54 149L54 198L59 230L53 320H0Z M112 0H180V320H117L118 202L127 134L127 53L108 45Z",
    "M0 0H90L82 60L72 148L81 218L87 330H0Z M133 0H210V330H128L135 202L151 117L151 55Z",
    "M0 0H105L107 59L106 146L103 241L130 326H0Z M145 0H250V330H148L163 235L154 160L166 148L166 131L154 106L154 77Z"
  ];
  const hands=[
    "M26 108L51 119L65 113L73 113L73 117L63 118L75 121L73 128L68 133L49 131L26 137Z M105 119L114 118L109 112L113 112L124 118L140 118L143 144L127 134L111 133L104 128Z",
    "M26 44H83L80 122L76 151L99 191L97 194L87 187L85 202L81 202L57 185L42 158Z M141 130L164 131L163 148L142 148L138 139Z",
    "M30 41H108L101 135L117 167L131 182L127 186L117 181L112 204L96 203L82 181L49 176Z"
  ];
  function retain(g,rect,path,opacity=1){
    const [img,x,y,w,h]=rect;
    g.save();
    g.globalAlpha=opacity;
    g.clip(new Path2D(path));
    g.drawImage(img,x,y,w,h,0,0,w,h);
    g.restore();
  }
  // Coordinates on the original six front-view photographs. The cuff
  // stays still while the fingers turn out from the fabric behind them.
  const wrists=[[130,228],[372,235],[598,238],[832,240],[1061,239],[1304,237]];
  function flexHand(g,style,sx,sy,amount){
    const [x,y]=wrists[style];
    const edge=new Path2D("M-5 "+(y-225)+"H6L8 19L7 43L4 44L1 37L2 41L8 49L6 54L-6 44L-9 30Z");
    g.save();
    g.translate(28+x-sx,224-sy);
    // Continue the neighbouring fold behind the exposed fingertips.
    // Its outside edge runs down to the hem at a different slope per dress.
    const outside=[-6,-4,0,-2,-4,-3][style];
    const h=280-y;
    g.save();
    g.clearRect(-10,y-224,20,h);
    g.translate(0,y-224);
    g.transform(1,0,outside/h,1,0,0);
    g.drawImage(art.showroom,x+11,y,15,h,0,0,10-outside,h);
    g.restore();
    g.translate(0,y-224);g.rotate(.31*amount);g.translate(0,224-y);
    g.clip(edge);
    g.drawImage(art.showroom,x-10,224,20,56,-10,0,20,56);
    g.restore();
  }
  function neckPose(g,a,amount,tilt){
    if(a.gesture==="nod"){
      g.scale(1,1-.102*amount);
      g.rotate(.035*amount);
    }else if(a.gesture!=="cuff"){
      g.rotate(tilt*amount*(a.gesture==="reverse"?-1:1));
    }
  }
  let pleats;
  function form(g,a,time,view,x,y,height,amount,soft){
    const pic=pattern(a.outfit,view);
    const [img,sx,sy,w,h]=pic;
    const [start,end,amplitude]=fabrics[a.outfit];
    const {swing,fold,trim}=motion(a,time,soft);
    const scale=height/h,top=Math.round(h*start),bottom=Math.round(h*end);
    g.save();
    g.translate(x,y);
    g.scale(scale,scale);
    // Anchor head movements just below the chin, independently of the cloth.
    const neck=Math.round(h*.148);
    if(a.outfit===0){
      // Back the rotating collar with the lace or hair at the nape.
      g.drawImage(img,sx,sy+neck-8,w,10,-w/2,neck-8,w,10);
    }
    g.save();g.translate(0,neck);neckPose(g,a,amount,a.trolley ? .098 : .116);
    g.drawImage(img,sx,sy,w,neck+2,-w/2,-neck,w,neck+2);
    g.restore();

    // Render the pleats with a progressive delay. Fade displacement
    // at exposed stockings and shoes, so their stance never slides.
    if(!pleats){
      const cloth=document.createElement("canvas");
      cloth.width=272;cloth.height=512;
      pleats=cloth.getContext("2d");
    }
    pleats.clearRect(0,0,272,h);
    pleats.drawImage(img,sx,sy+neck,w,top-neck,28,neck,w,top-neck);
    pleats.drawImage(img,sx,sy+bottom,w,h-bottom,28,bottom,w,h-bottom);
    for(let i=top;i<bottom;i+=2){
      const r=(i-top)/(bottom-top), free=r*r*(3-2*r);
      const weight=free*Math.min(1,(bottom-i)/16);
      const dx=h*amplitude*weight*(swing+fold*(.8-r));
      const flare=amplitude*weight*fold;
      const dh=Math.min(2,bottom-i);
      const span=w*(1+flare);
      pleats.drawImage(img,sx,sy+i,w,dh,136+dx-span/2,i,span,dh);
    }
    if(amount && a.gesture==="cuff" && !view)flexHand(pleats,a.outfit,sx,sy,amount);
    g.drawImage(pleats.canvas,0,neck,272,h-neck,-136,neck,272,h-neck);
    // The scarf tail has a separate, lighter swing above the wool coat.
    if(a.outfit===2 && !view){
      g.save();g.translate(29,105);g.rotate(.073*trim);
      g.drawImage(img,670,114,33,125,-12,0,33,125);
      g.restore();
    }
    g.restore();
  }
  function full(g,a,time,rect,pose,amount,soft){
    const view=Math.max(0,pose-2),carted=a.role===1;
    const [,,,,h]=rect;
    retain(g,rect,carted?cart[view]:porters[view]);
    const x=carted?[107,141,191][view]:[92,110,121][view];
    const height=carted?h-[41,36,38][view]:h-12;
    form(g,a,time,view,x,carted?6:3,height,amount,soft);
    if(carted){
      // Keep the old translucent dust cover, but only its specular folds.
      g.save();g.globalCompositeOperation="screen";
      retain(g,rect,"M"+(x-45)+" 0h90v"+(h-37)+"h-90Z",.135);
      g.restore();
    }else{
      if(view===2){
        g.save();g.translate(-14,0);
        retain(g,rect,"M154 140L186 130L186 145L155 155Z");
        g.restore();
      }
      retain(g,rect,hands[view]);
    }
  }
  // Hat displays are busts. Keep the porter’s hands and the brass rim
  // in front of the fabric when he turns into the car.
  function bust(g,a,rect,pose,amount){
    const view=Math.max(0,pose-2);
    const [img,sx,sy,w,h]=pattern(a.outfit,view);
    const x=[112,106,144][view],y=view?33:10;
    const tilt=view===2 ? .12 : .25;
    retain(g,rect,[
      "M0 0H79L77 52L61 98L43 143L101 163V325H0Z",
      "M0 0H80L83 67L60 82L48 142L92 168V320H0Z",
      "M0 0H123L121 67L109 95L107 132L147 168H200V320H0Z"
    ][view]);
    g.save();g.translate(x,y);g.rotate(tilt);
    const scale=(view?128:146)/w;
    g.scale(scale,scale);
    g.drawImage(img,sx,sy+83,w,9,-108,83,w,9);
    g.save();g.translate(0,90);neckPose(g,a,amount,-.11);
    g.drawImage(img,sx,sy,w,93,-108,-90,w,93);
    g.restore();
    g.beginPath();g.roundRect(-46,89,92,132,10);g.clip();
    g.drawImage(img,sx,sy+89,w,132,-108,89,w,132);
    g.restore();
    retain(g,rect,[
      "M25 136L51 144L65 143L89 151L100 161L95 176L25 161Z M76 105L84 100L94 102L92 95L102 100L113 104L126 85L128 121L99 128L99 119L84 118Z",
      "M34 130L51 146L78 153L92 162L86 172L35 166Z M91 109L108 111L104 102L111 106L126 114L126 134L101 129L93 124Z",
      "M45 73L108 122L130 149L145 154L144 178L50 162Z M151 103L161 105L160 130L152 129Z"
    ][view]);
  }
  let surface,baseLayer;
  function walkingBase(){
    if(!baseLayer){
      const c=document.createElement("canvas");
      c.width=180;c.height=336;baseLayer=c.getContext("2d");
    }
    return baseLayer;
  }
  function frame(a,time,rect,pose,amount,soft){
    if(a.outfit==null)return rect;
    const [,,,w,h,flip]=rect;
    // One scratch buffer, consumed synchronously by sprite() including
    // its reflection. Keep subpixel motion through the final retro pass.
    if(!surface){
      const c=document.createElement("canvas");
      c.width=600;c.height=680;
      surface=c.getContext("2d");
    }
    const g=surface;
    g.setTransform(2,0,0,2,0,0);
    g.clearRect(0,0,300,340);
    // The lace gown can billow beyond the old plastic cover, especially
    // on the outside of a turn. Pad both sides to preserve the pivot.
    const pad=a.role===1?20:0;
    if(pad)g.translate(pad,0);
    const walking=pose<3;
    const [,,baseW,baseH]=carrierRects[a.role][0];
    if(walking){
      // Walk with the original alternating legs under a registered top.
      // This also keeps all the wheels and the rim on one contact line.
      const base=carrierImage(a.role,0);
      const seam=a.role===0?181:a.role===1?172:159;
      const left=(baseW-w)/2,dy=baseH-h;
      const layer=walkingBase();
      layer.clearRect(0,0,baseW,baseH);
      layer.drawImage(...base.slice(0,5),0,0,baseW,baseH);
      const [img,x,y]=rect;
      const legs=a.role===1?34:baseW;
      layer.clearRect(0,seam,legs,baseH-seam);
      layer.drawImage(img,x,y+seam-dy,Math.min(legs,w),baseH-seam,
        a.role===1?0:left,seam,Math.min(legs,w),baseH-seam);
      rect=[layer.canvas,0,0,baseW,baseH];
      pose=0;
    }
    if(a.role===0)bust(g,a,rect,pose,amount);
    else full(g,a,time,rect,pose,amount,soft);
    return [g.canvas,0,0,2*((walking?baseW:w)+pad*2),2*(walking?baseH:h),flip];
  }
  // The struggle photographs already contain the hands and bent limbs.
  // Project just the fabric onto the torso, leaving the grip in front.
  // Each entry uses the attack atlas's own coordinates, from neck to hem.
  const recoil={
    0:[
      [136,67,.33,77,128,"M119 78L143 68Q173 71 153 143L143 139L119 146L136 177L130 200L71 178L95 120Q123 128 148 81L119 88Z"],
      [124,59,.39,60,99,"M114 61L136 64L140 86L132 110L116 103L109 122L119 135L109 158L91 153L83 136L98 132L69 125L84 101Q111 114 128 74L103 83Z"],
      [149,63,.27,63,105,"M133 69L156 59L172 90L150 91L145 110L169 121L167 130L138 121L118 120L125 96Q147 100 158 73Z M101 140L133 147L145 164L97 153Z"]
    ],
    1:[
      [222,69,.22,102,274,"M197 80L232 67Q275 80 237 339L124 343L159 194Z"],
      [163,54,.07,89,225,"M141 59L168 51L196 76L186 168L199 271L105 273L121 170Z"],
      [173,67,.13,81,217,"M166 69L192 67L191 123L175 157L198 267L110 268L155 174L167 106L189 77L159 94Z"]
    ],
    7:[
      [137,59,0,91,184,"M83 62L119 59Q138 80 153 59L191 58L174 92L166 147L149 155L156 178L176 178L178 226Q132 234 87 228L88 176L113 173L117 150L106 147L101 93Z"],
      [115,51,0,77,181,"M79 55L104 51L116 63L129 52L151 53L140 118L127 120L131 141L150 143L154 226Q116 233 81 224L79 143L103 142L106 125L92 118Z"],
      [111,42,0,78,172,"M62 45L91 42Q115 72 131 43L160 43Q119 75 129 124L151 138L139 139L133 158L149 164L151 210Q112 216 86 209L91 163L109 159L109 139L90 140L97 122Q108 77 62 45Z"]
    ]
  };
  let attackLayer;
  function struggle(a,rect,pose){
    if(a.outfit==null)return rect;
    if(!attackLayer){
      const c=document.createElement("canvas");
      c.width=300;c.height=410;attackLayer=c.getContext("2d");
    }
    const [img,sx,sy,w,h,flip]=rect;
    const [x,y,tilt,width,height,mask]=recoil[a.role][pose];
    const [cloth,cx,cy,cw,ch]=pattern(a.outfit,0);
    const g=attackLayer;
    g.clearRect(0,0,w,h);
    g.drawImage(img,sx,sy,w,h,0,0,w,h);
    g.save();
    g.clip(new Path2D(mask));g.translate(x,y);g.rotate(tilt);
    g.globalAlpha=a.role===1 ? .65 : .88;
    const start=a.role===0 ? .2 : .16,end=a.role===0 ? .5 : a.role===7 ? .68 : .93;
    g.drawImage(cloth,cx+cw*.27,cy+ch*start,cw*.46,ch*(end-start),-width*.5,-3,width,height+9);
    g.restore();
    return [g.canvas,0,0,w,h,flip];
  }
  return {sheets,dress,motion,frame,struggle};
})();
if(typeof module!=="undefined")module.exports=Showroom;

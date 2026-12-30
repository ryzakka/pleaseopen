// Source rectangles include the soles. Each row contains standing, left,
// right and pleading poses, anchored to the same point on the tiles.
const shopperFrames = [
  [
    [111, 7, 126, 403],
    [414, 6, 134, 406],
    [717, 7, 134, 404],
    [997, 96, 186, 302],
  ],
  [
    [105, 426, 138, 404],
    [404, 425, 144, 408],
    [713, 427, 138, 406],
    [990, 481, 223, 344],
  ],
  [
    [101, 845, 156, 401],
    [400, 842, 170, 410],
    [708, 844, 177, 405],
    [982, 916, 224, 326],
  ],
  [
    [89, 6, 148, 405],
    [390, 6, 170, 405],
    [689, 5, 165, 407],
    [995, 99, 203, 307],
  ],
  [
    [95, 424, 138, 405],
    [382, 423, 175, 408],
    [695, 423, 166, 408],
    [990, 482, 246, 347],
  ],
  [
    [91, 843, 172, 404],
    [387, 839, 185, 410],
    [690, 838, 183, 411],
    [979, 926, 245, 319],
  ],
];
function shopPhoto(g, inside) {
  const w = g.canvas.width,
    h = g.canvas.height;
  const img = inside ? art.shopWall : art.shopMall;
  const height = inside ? 941 : 620;
  const width = Math.min(img.width, (height * w) / h);
  g.drawImage(img, (img.width - width) / 2, inside ? 0 : 630, width, height, 0, 0, w, h);
}
function shopFace(g, role, x, y, size, age) {
  if (role === "leaper") {
    drawLeapFace(g,visitor.leap,x,y-size*.47,size,age);
    return;
  }
  const img = role < 3 ? art.shopFaces : art.shopMasks;
  const n = img.width / 3;
  Fright.portrait(g,age,
    img,
    n * (role % 3) + 4,
    n * 1.09,
    n - 8,
    n * 0.9,
    x - size / 2,
    y - size * 0.9,
    size,
    size * 0.9,
  );
}
function shopProp(g, id, x, y, w) {
  const rect = [
    [39, 135, 520, 367],
    [621, 34, 608, 465],
    [39, 587, 660, 644],
    [870, 545, 200, 698],
  ][id];
  const h = (w * rect[3]) / rect[2];
  g.drawImage(art.shopProps, ...rect, x - w / 2, y - h, w, h);
}

function shopGrip(g, v, W, H, gap) {
  if (!v.required || gap <= 0) return;
  const tense = 1 - v.taps / v.required;
  const grab =
    v.phase === "seal"
      ? 1 - smooth((v.age - v.phaseAt) / 0.18)
      : smooth((v.age - v.phaseAt) / (v.alarm ? 0.15 : 0.34));
  const recoil = reduced ? 0 : 1 - smooth((v.age - v.moveAt) / 0.14);
  const w = H * (0.106 + 0.032 * tense);
  for (const side of v.alarm ? [-1, 1] : [v.side]) {
    // The extra fingers prise the side rail up, clear of the crawling body.
    const x = W / 2 + side * (W * 0.5 - w * 0.83);
    const bottom = H - gap + w * (0.038 + 0.82 * (1 - grab) + recoil * 0.13);
    g.save();
    g.globalAlpha = grab;
    g.shadowColor = "#050405";
    g.shadowBlur = H * 0.012;
    g.shadowOffsetY = -2;
    shopProp(g, side > 0 ? 0 : 1, x, bottom, w);
    g.restore();
  }
}

function shopPerson(g, id, pose, x, y, h) {
  const r = shopperFrames[id][pose],
    w = (h * r[2]) / r[3];
  g.drawImage(id < 3 ? art.shopCast : art.shopStaff, ...r, x - w / 2, y - h, w, h);
}
function shopResultPhoto(g, lost) {
  const w = g.canvas.width,
    h = g.canvas.height;
  if (lost) {
    g.fillStyle = "#090606";
    g.fillRect(0, 0, w, h);
    shopFace(g, shopAttacker(visitor), w / 2, h * 1.18, w);
    return;
  }
  g.save();
  const scale = Math.max(w / 900, h / 600);
  const fw = 900 * scale,
    fh = 600 * scale;
  g.drawImage(art.shopMall, 160, 630, 934, 620, (w - fw) / 2, (h - fh) / 2, fw, fh);
  g.restore();
  if (shift.index !== shift.queue.length) return;
  if (shift.missed) {
    g.fillStyle = "#18203165";
    g.fillRect(0, 0, w, h);
    const id = shift.lastLeft;
    g.save();
    g.globalAlpha = 0.7;
    shopPerson(g, id, 3, w * 0.46, h * 0.86, Math.min(h * 0.5, w * 0.59));
    g.restore();
    return;
  }
  g.fillStyle = "#ffd39a25";
  g.fillRect(0, 0, w, h);
  const group = shift.queue.filter((v) => !v.ghost && v.entered).slice(-6);
  const step = state === "sunrise" ? smooth(t / 3.5) : 1;
  group.forEach((v, i) => {
    const size = Math.min(w * 0.54, h * (0.26 + 0.23 * step));
    shopPerson(
      g,
      v.role,
      1 + ((i + Math.floor(step * 8)) % 2),
      w * (0.5 + (i - (group.length - 1) / 2) * (0.08 + 0.069 * step)),
      h * (0.81 + 0.14 * step - 0.06 * (i % 2)),
      size,
    );
  });
}
function shopKeys(practiceKey) {
  for (const up of practiceKey ? [false] : [false,true]) {
    const g = (practiceKey ?? el(up ? "openKey" : "key")).getContext("2d");
    g.clearRect(0, 0, 192, 192);
    for (const [r, colors] of [
      [95, ["#77746b", "#000", "#a6a297"]],
      [87, ["#151410", "#050403"]],
      [77, up ? ["#cccaac", "#605c46", "#494b3c"] : ["#c36041", "#712819", "#471b12"]],
      [67, up ? ["#646451", "#726e58", "#b5b69e"] : ["#62261b", "#8d3924", "#ac5133"]],
    ]) {
      const grad = g.createLinearGradient(80, 96 - r, 108, 96 + r);
      colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(96, 96, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = up ? "#17150f" : "#fff0ca";
    g.fill(new Path2D(up ? "M96 51L142 124H50Z" : "M96 141L142 68H50Z"));
    for (let i = 0; i < 5000; i++) {
      const x = grainAt(i, 51) * 192,
        y = grainAt(i, 52) * 192;
      if ((x - 96) ** 2 + (y - 96) ** 2 < 8700) {
        g.fillStyle = i % 2 ? "#190b0450" : "#fff0c51c";
        g.fillRect(x, y, (i % 4) + 1, 1);
      }
    }
  }
}
function shopPlate(g, x, y, w, h) {
  g.save();
  g.translate(x - w / 2, y - h / 2);
  const plate = g.createLinearGradient(0, 0, w, h);
  ["#3a3427", "#827967", "#433f34", "#25241e", "#454031"].forEach((c, i) => plate.addColorStop(i / 4, c));
  g.fillStyle = "#090604cc";
  g.fillRect(-2, -2, w + 5, h + 7);
  g.fillStyle = plate;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? "#130a0544" : "#cab99013";
    g.fillRect(grainAt(92, i) * (w - 4), grainAt(i, 94) * h, (i % 5) + 1, 1);
  }
  for (const a of [5, w - 5])
    for (const b of [5, h - 5]) {
      g.fillStyle = "#13110d";
      g.fillRect(a - 2, b - 2, 5, 5);
      g.fillStyle = "#a29881";
      g.fillRect(a - 1, b, 3, 1);
    }
  g.restore();
}
function shopClock(g, x, y, w, time) {
  shopPlate(g, x, y, w, w * 0.43);
  g.fillStyle = "#100c08";
  g.fillRect(x - w * 0.42, y - w * 0.154, w * 0.84, w * 0.308);
  g.save();
  g.translate(x - w * 0.34, y - w * 0.105);
  g.scale(w * 0.01, w * 0.01);
  g.shadowBlur = 7;
  g.shadowColor = "#ff4d00";
  for (const digit of time) {
    if (digit === ":") {
      g.fillStyle = "#ff9e4e";
      g.fillRect(2, 6, 2, 2);
      g.fillRect(2, 14, 2, 2);
      g.translate(7, 0);
      continue;
    }
    const mask = segmentMasks[+digit];
    [
      [1, 0, 9, 2],
      [10, 1, 2, 9],
      [10, 11, 2, 9],
      [1, 19, 9, 2],
      [0, 11, 2, 9],
      [0, 1, 2, 9],
      [1, 9.5, 9, 2],
    ].forEach((r, i) => {
      g.fillStyle = mask & (1 << i) ? "#ff9a46" : "#28160e";
      g.fillRect(...r);
    });
    g.translate(15, 0);
  }
  g.restore();
}

// Nine cutouts per role, ordered by pose. Each rectangle includes the planted fingers.
const crawlFrames = [
  [
    [127, 6, 174, 423],
    [486, 69, 240, 367],
    [889, 105, 317, 330],
    [56, 462, 308, 388],
    [451, 519, 337, 313],
    [818, 547, 432, 257],
    [22, 888, 393, 357],
    [430, 894, 387, 349],
    [831, 865, 423, 381],
  ],
  [
    [122, 8, 190, 419],
    [480, 87, 254, 340],
    [885, 141, 322, 285],
    [41, 477, 336, 356],
    [463, 511, 305, 302],
    [838, 548, 410, 232],
    [13, 885, 400, 317],
    [426, 886, 401, 325],
    [835, 853, 418, 385],
  ],
  [
    [116, 0, 196, 419],
    [500, 72, 231, 347],
    [902, 130, 287, 289],
    [61, 454, 306, 373],
    [448, 498, 352, 315],
    [851, 550, 378, 234],
    [11, 886, 395, 342],
    [419, 884, 404, 360],
    [837, 836, 417, 418],
  ],
  [
    [112, 6, 193, 412],
    [496, 67, 248, 353],
    [897, 139, 283, 281],
    [62, 495, 286, 323],
    [456, 536, 327, 270],
    [842, 586, 397, 199],
    [32, 947, 366, 277],
    [426, 929, 386, 300],
    [850, 886, 388, 360],
  ],
  [
    [134, 4, 168, 409],
    [510, 48, 251, 366],
    [918, 119, 265, 294],
    [65, 451, 310, 379],
    [443, 489, 360, 333],
    [844, 527, 401, 248],
    [11, 875, 389, 345],
    [427, 872, 387, 361],
    [834, 842, 411, 406],
  ],
  [
    [114, 4, 208, 412],
    [519, 70, 213, 350],
    [926, 153, 252, 267],
    [70, 476, 288, 352],
    [474, 499, 309, 313],
    [858, 543, 381, 235],
    [42, 894, 356, 339],
    [442, 890, 371, 351],
    [843, 858, 400, 392],
  ],
];
// The bottom of each cutout is the weight-bearing foot, knee or palm.
// The exposure sequence shares the same ground plane as the walk cycle.
function shopShadow(g, x, y, width, depth, color = "#060306e6") {
  g.save();
  g.translate(x, y);
  g.scale(width, depth);
  const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, color);
  shade.addColorStop(1, "#06030600");
  g.fillStyle = shade;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}

function shopBody(
  g,
  { role, pose, reach = 0, ghost = false, step = 0, scale, x, floor, lift = 0, clue, age },
) {
  const down = smooth((pose - 1) / 4);
  const height = [1, 0.76, 0.55, 0.405, 0.375, 0.297, 0.219];
  const low = Math.floor(pose);
  const fraction = pose - low;

  const size = scale * (height[low] + ((height[low + 1] ?? height[low]) - height[low]) * fraction);
  const sheet = art["crawl" + role];
  const stance = shopperFrames[role][step];
  // Match adjacent poses on the supporting limb. In the last frames the
  // fingertips project towards the camera while the elbows stay planted.
  const palm = scale * reach * 0.054;
  const y = floor + palm - lift;
  const paint = (frame, amount) => {
    const rect = frame ? crawlFrames[role][frame - 1] : stance;
    const image = frame ? sheet : role < 3 ? art.shopCast : art.shopStaff;
    const h = size + (frame > 6 ? scale * (0.058 + 0.017 * reach) : 0);
    const w = (h * rect[2]) / rect[3];
    g.save();
    g.globalAlpha *= amount;
    g.drawImage(image, ...rect, -w / 2, -h, w, h);
    g.restore();
  };
  const draw = () => {
    // A short exposure across contact changes softens the frame boundary.
    // Limit this to a fraction of a stride so limbs cannot linger as doubles.
    let a = low,
      b = low + 1,
      blend = smooth((fraction - 0.37) / 0.26);
    if (pose >= 5.5 && reach > 0.4) {
      a = 6;
      b = ghost ? 8 : 7;
      blend = smooth((reach - 0.47) / 0.067);
      if (ghost && reach > 0.86) {
        a = 8;
        b = 9;
        blend = smooth((reach - 0.91) / 0.022);
      }
    }
    if (blend < 1) paint(a, 1 - blend * blend);
    if (blend > 0) paint(b, blend);
  };
  const shadowWidth = scale * (0.195 + down * 0.115);
  shopShadow(g, x, floor - scale * 0.004, shadowWidth, scale * (0.021 + down * 0.021));
  if (down > 0) {
    for (const side of [-1, 1]) {
      shopShadow(
        g,
        x + side * scale * 0.134,
        floor + palm * (side < 0 ? 1 : 0),
        scale * 0.065,
        scale * 0.011 * down,
      );
    }
  }
  g.save();
  g.translate(x, floor + lift);
  g.scale(1, -0.69);
  g.globalAlpha = 0.34 - down * 0.18;
  if (clue === "mirror" && pose < 1)
    shopPerson(g, role, 1 + (Math.floor(age * 3) % 2), scale * 0.1, 0, scale);
  else draw();
  g.restore();
  g.save();
  g.translate(x, y);
  if (clue === "bend" && pose < 2) {
    const joint = scale * 0.17;
    g.save();
    g.beginPath();
    g.rect(-scale, -joint, 2 * scale, joint + 1);
    g.clip();
    g.translate(0, -joint);
    g.transform(1, 0, -0.79 * (1 - smooth(pose / 2)), 1, 0, 0);
    g.translate(0, joint);
    draw();
    g.restore();
    g.beginPath();
    g.rect(-scale, -scale, 2 * scale, scale - joint + 1);
    g.clip();
  }
  draw();
  g.restore();
}

// Each aisle uses the same floor plane in surveillance and through the gap.
// The original arcade remains visible in the first and last hours.
const stockRects = [
  [95, 20, 481, 575], [680, 79, 519, 523],
  [80, 627, 505, 596], [678, 700, 524, 519],
];
function stockProp(g, id, x, y, width, rocking = 0) {
  const rect = stockRects[id];
  const h = width * rect[3] / rect[2];
  shopShadow(g,x,y,width*.69,h*.07);
  g.save();
  g.translate(x,y);
  // Only the horse moves. Bolt the motor housing to the tiles.
  const draw = () => {
    if (id!==2) {
      g.drawImage(art.stock,...rect,-width/2,-h,width,h);
      return;
    }
    const [sx,sy,sw,sh] = rect;
    const join = 405, joint = h*(1-join/sh);
    g.drawImage(art.stock,sx,sy+join,sw,sh-join,-width/2,-joint,width,joint);
    g.save();
    g.translate(0,-joint);
    g.rotate(rocking);
    g.drawImage(art.stock,sx,sy,sw,join,-width/2,joint*.025+joint-h,width,h-joint);
    g.restore();
  };
  g.save();
  g.scale(1,-.48);
  g.globalAlpha=.19;
  draw();
  g.restore();
  draw();
  g.restore();
}

function shopReceipt(g,x,y,length,width,bloody) {
  // A crumpled thermal strip unspools in little spurts.
  for(let i=0; i<length; i+=2) {
    const dx=x+Math.sin(i*.042)*width*.18+Math.sin(i*.083)*width*.09;
    g.fillStyle=i%32<6?"#908570":"#c7bba3";
    g.fillRect(dx-width/2,y+i,width,2.3);
    if(i%6===0) {
      g.fillStyle=bloody?"#790c0a":"#554636";
      g.fillRect(dx-width*.38,y+i,width*(.36+grainAt(i,7)*.4),1.3);
    }
  }
}

function shopAisle(g,v,W,H,feed) {
  const i=v.aisle;
  const time = feed ? v.feedTime : shift.seconds;
  const t = reduced ? 1.83 : time;
  const scale=Math.max(W,H)/600;
  const film = feed && v.intruder && time>=2.32 && time<2.97;
  g.save();
  g.beginPath();
  g.rect(0,0,W,H);
  g.clip();
  g.translate(W/2,H);
  g.scale(scale,scale);
  g.translate(-300,-600);
  g.drawImage(art.aisles,(i%2)*627+2,(i>>1)*627+2,623,623,0,0,600,600);
  if (film) {
    const near= reduced ? .5 : smooth((time-2.35)/.52);
    const size=138+near*175;
    const x=300+v.side*44;
    g.save();
    g.filter="brightness(.36) saturate(.4)";
    shopPerson(g,(v.role+2)%6,3,x,389+near*82,size);
    g.restore();
  }
  if (i===0) {
    stockProp(g,1,129,feed?490:531,128);
    if (feed) {
      const length = 9+Math.floor(26*smooth((t-.49)/1.1))*7;
      shopReceipt(g,89,282+smooth((t-1.62)/.59)*137,length,18,false);
      shopGlow(g,76,275,57,39,"#bc260c77");
    }
  } else if (i===1) {
    stockProp(g,3,471,feed?461:523,125);
    if (feed && t>1.61) {
      g.save();
      g.translate(93,321);
      g.rotate(-.11);
      g.globalCompositeOperation="screen";
      g.globalAlpha=.54;
      shopFace(g,4,0,57,98);
      g.restore();
    }
    for (let n=0;n<8;n++) {
      const x=(n%2?86:514)+Math.sin(t*.89+n*17)*79;
      shopGlow(g,x,519+22*Math.cos(n*4+t*.72),135,36,"#b5dbed33");
    }
  } else if (i===2) {
    const angle=feed && !reduced ? Math.sin(Math.max(0,t-.49)*5.61)*.134 : 0;
    stockProp(g,2,443,feed?495:537,153,angle);
    shopGlow(g,412,531,79,87,"#bd230e42");
  } else {
    // The vinyl strips share a draft, with each loose end trailing the next.
    for (let j=0; j<5; j++) {
      const x=535+j*15;
      const gust=Math.sin(t*2.6-.41*j)*(feed?22:7);
      const end=437+j*5;
      const strip=g.createLinearGradient(x,210,x+gust,end);
      strip.addColorStop(0,"#b4ccd311");
      strip.addColorStop(.68,"#6a747747");
      strip.addColorStop(1,"#c4ccba26");
      g.beginPath();
      g.moveTo(x,70);
      g.quadraticCurveTo(x-4,372,x+gust,end);
      g.lineTo(x+16+gust,end-4);
      g.quadraticCurveTo(x+11,372,x+16,70);
      g.fillStyle=strip;
      g.fill();
      g.lineWidth=1.2;
      g.strokeStyle="#b4cac75a";
      g.stroke();
    }
    const u=feed ? smooth((t-.48)/1.88) : 1;
    const x=feed ? -89+512*u : 143;
    stockProp(g,0,x,feed?475+37*u:543,feed?127+58*u:145);
  }
  g.fillStyle=feed?"#07151431":"#08091140";
  g.fillRect(0,0,600,600);
  g.restore();
}

function shopFeed(g,v,W,H) {
  const t=v.feedTime;
  g.save();
  g.beginPath();
  g.rect(0,0,W,H);
  g.clip();
  shopAisle(g,v,W,H,true);
  const unit=Math.min(W,H);
  const size=unit*.046;
  const interference=t<.19 || t>2.96 || (v.intruder && t>=2.32 && t<2.44);
  if (!reduced && interference) {
    for (let k=0;k<115;k++) {
      const n=grainAt(k,Math.floor(t*22));
      g.fillStyle=k%3?"#060a0a75":"#b9cabe64";
      g.fillRect(0,H*n,W,1+k%4);
    }
  }
  g.fillStyle="#020b0f37";
  for(let j=0;j<H;j+=4)g.fillRect(0,j,W,1);
  g.fillStyle="#040809c7";
  g.fillRect(0,0,W,size*2.15);
  g.fillRect(0,H-size*2.26,W,size*2.26);
  g.font="bold "+size+"px Mono, "+uiScript+", monospace";
  g.textAlign="left";
  g.fillStyle="#dbded0";
  g.fillText("B1  CAM "+digits([3,7,12,16][v.aisle]),size*.77,size*1.42);
  g.fillText(words.shop.feeds[v.aisle],size*.77,H-size*.76,W*.54);
  g.textAlign="right";
  g.fillText(shopTime(v)+":0"+Math.floor(t),W-size*.77,size*1.42);
  g.fillStyle="#bcb4a2";
  g.fillText(words.shop.skipFeed,W-size*.77,H-size*.76,W*.38);
  if (reduced || t%1<.63) {
    g.fillStyle="#ff4225";
    g.beginPath();
    g.arc(W-size*6.4,size*1.06,size*.26,0,Math.PI*2);
    g.fill();
  }
  g.restore();
}

function shopAnomaly(g,v,x,floor,h,sway) {
  const p=smooth((v.exposure-.23)/.64);
  if (!p) return;
  const side=v.side;
  g.save();
  g.translate(x,floor);
  g.scale(side*h/400,h/400);
  g.globalAlpha*=p;
  if(v.sign==="paper") {
    shopReceipt(g,67,-107,107,21,true);
    g.fillStyle="#992116";
    g.beginPath();
    g.ellipse(65,0,24,4,0,0,Math.PI*2);
    g.fill();
  } else if(v.sign==="frost") {
    shopGlow(g,17,-18,134,61,"#93c4d480");
    // Frost runs against gravity in branches up both trouser legs.
    g.strokeStyle="#c3e9f7bc";
    g.lineWidth=1.45;
    for(let j=0;j<6;j++) {
      const dir=j%2?1:-1;
      let dx=dir*(16+grainAt(j,6)*21);
      let dy=0;
      const height=52+grainAt(j,3)*44;
      g.beginPath();
      g.moveTo(dx,dy);
      for(let k=1;k<=8*p;k++) {
        dx+=(grainAt(k,j)-.5)*11;
        dy=-k*height/8;
        const tip=dx+dir*(k%2?1:-1)*(5+grainAt(j,k)*9);
        g.lineTo(dx,dy);
        g.lineTo(tip,dy-10);
        g.lineTo(tip,dy-14);
        g.moveTo(dx,dy);
      }
      g.stroke();
    }
  } else if(v.sign==="strings") {
    g.strokeStyle="#bf2c1d";
    g.lineWidth=2.3;
    for(const d of [-1,1]) {
      g.beginPath();
      g.moveTo(d*22,-19);
      g.lineTo(d*(82+sway*8),-132);
      g.moveTo(d*39,-18);
      g.lineTo(d*(103+sway*8),-122);
      g.moveTo(d*22+18,-21);
      g.ellipse(d*22,-21,18,4,0,0,Math.PI*2);
      g.stroke();
    }
  } else if(v.sign==="reach") {
    // A second set of fingers slides along the tiles beside the boots.
    shopShadow(g,80+28*p,0,58,7);
    g.globalCompositeOperation="screen";
    g.globalAlpha*=.83;
    g.drawImage(art.shopFaces,838,955,412,215,36+28*p,-42+sway*2,84,45);
  }
  g.restore();
}

function shopSigns(g, v, x, y, h, sway) {
  if (v.sign) shopAnomaly(g,v,x,y,h,sway);
  const side = v.side;
  if (v.clue === "blood" || v.stain) {
    const red = v.clue === "blood";
    for (let j = 0; j < 3; j++) {
      const phase = (v.exposure * 1.48 + j / 3) % 1;
      const dx = x + h * (0.13 + 0.018 * j) * side;
      g.fillStyle = red ? "#bf2417" : "#a3b3a9";
      g.fillRect(dx, y - h * 0.22 * (red ? phase : 1 - phase), h * 0.007, h * 0.016);
      g.fillStyle = red ? "#831715" : "#80959588";
      g.beginPath();
      g.ellipse(dx, y + 1, h * 0.023, h * 0.005, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (v.clue === "hair") {
    for (let i = 0; i < 80; i++) {
      const dx = x + h * (0.08 + 0.115 * grainAt(3, i)) * side;
      g.strokeStyle = i % 6 ? "#0b0607" : "#362726";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(dx, y - h * 0.57);
      g.quadraticCurveTo(dx + sway * 9, y - h * 0.15, dx + sway * 7, y - h * 0.085 * grainAt(i, 2));
      g.stroke();
    }
  }
  if (v.clue === "hand") shopProp(g, 3, x - side * h * 0.17, y - h * (0.01 + sway * 0.008), h * 0.133);
}

// Draw the visitor once, in world space. Only a rescue or breach crosses
// the threshold. At all other times the shutter and sill occlude the body.
// Slide across the tiles first, then turn towards the viewer. Keep moving
// behind the descending slats on a save. Only a late miss crosses the sill.
function shopPlane(H,scale) {
  // Low shutter camera. Register to the tile where a standing customer
  // first plants their shoe. Hands can reach lower without changing depth.
  return Perspective.atHeight(scale,{height:1.15*H,horizon:.49*H,slope:.5});
}
function shopSlider(g, v, W, H) {
  const run = clamp((v.age - v.slideAt) / (v.deadline - v.slideAt));
  const inside = v.phase === "slide" ? clamp((v.age - v.deadline) / .38) : 0;
  const lateral = (1 - run) ** 3;
  const depth = .4 * run + .6 * run * run;
  const x = W * (.5 + v.side * ((v.scramble ? .28 : .61) * lateral - .11 * Math.sin(Math.PI * run)));
  const scale = H * (.48 + .43 * depth + inside * 1.57 + (v.scramble ? .29*(1-depth):0));
  const floor=shopPlane(H,scale).feet+.228*inside*H;
  shopBody(g, {
    role: v.slider, ghost: true, pose: 6, age: v.age,
    reach: (v.scramble ? .68+.2*run : .35+.53*run) + inside*.12, x, floor, scale,
  });
}

function shopThreshold(g, v, W, H) {
  const c = counterPose(v);
  // The shutter is already within arm's reach. Track the crawl under
  // the slats up to the breach, independent of how many taps were paid.
  const advance = v.path?.sample(v.age).u ?? 0;
  if (c && !v.alarm) {
    // Lunge through the slit on alternating elbows. The shutter still
    // occludes the eyes and hands as it descends.
    const lunge = advance;
    shopBody(g, {
      role: shopAttacker(v), pose:6, ghost:true, age:v.age,
      reach: .81 + .18*(c.move === "drag" ? lunge : c.beat),
      scale: H*(1.09+.68*lunge), x: W*(.5+c.dx*.79),
      floor: H*(.961 + .058*lunge + c.dy)
    });
    return;
  }
  if (v.saved) {
    if (v.leap) return drawLeaper(g,v.leap,Math.min(v.age,v.deadline),W,H);
    if (v.slideAt != null) return shopSlider(g, v, W, H);
    if (v.scramble) return shopPursuit(g,v,W,H,3.2+v.age-v.phaseAt);
    if (v.follower == null) return;
    // During automatic closure a second body races into the narrowing gap.
    // This actor belongs to the pursuer, never to the rescued customer.
    const elapsed=v.age-v.phaseAt;
    const rush=v.pursued ? 1 : smooth((elapsed-.08)/.52);
    const progress=v.pursued ? advance : 0;
    if (rush>0) shopBody(g,{
      role:v.follower, pose:6, ghost:true, age:v.age,
      reach:(.76+.24*progress)*rush,
      scale:H*(.43+.7*rush+.55*progress),
      x:W*(.5-v.side*(.47-.41*rush)),
      floor:H*(.66+.295*rush+.061*progress)
    });
    return;
  }
  if (v.scramble && v.phase==="admit" && !v.breach && v.age-v.phaseAt>=.9)
    return shopScramble(g,v,W,H);
  const { pose, ready, walk, rush, press } = shopMotion(v);
  const { role, age, side, exposure } = v;
  const sway = reduced ? 0 : Math.sin(age * 3.5);
  const kneel = smooth(pose / 6);
  const crossing = walk * walk;
  const lunge = v.path ? .45*advance : smooth((rush - 0.35) / 0.65);
  const ambush = v.breach && v.double;
  const struggle = v.required > 0;
  const snatch = v.ghost || struggle;
  const follow = v.tracking ? smooth((v.position - .08) / .15) : 1;
  const reach =
    Math.max(
      follow * smooth((ready - 0.13) / 0.34) * (reduced ? 0.8 : 0.8 + 0.2 * Math.sin(ready * (snatch ? 4.4 : 3.8))),
      struggle ? 0.75 + press * 0.22 + sway * 0.04 : 0,
      lunge,
    ) * smooth(pose - 5);
  const size =
    H *
    (1.08 -
      0.13 * smooth((v.position - 0.25) / 0.65) * (1 - kneel) +
      1.2 * crossing +
      (ambush ? 0 : 1.4 * lunge));
  const stride = walk * 3.1;
  const foot = walk ? [1, 0, 2, 0][Math.floor(stride * 2) % 4] : 0;
  const weight = reduced ? 0 : Math.sin(stride * Math.PI) * 0.018;
  const x =
    W * (0.5 + side * (1.4 * crossing * walk + 0.038 * kneel)) +
    H * (weight + sway * (0.003 + kneel * 0.008));
  const y = H * (0.969 + 0.003 * kneel + crossing * 0.58 + (ambush ? 0 : 0.13 * lunge));
  const lift = v.clue === "float" ? size * (0.055 + sway * 0.008) * (1 - kneel) : 0;
  const layers=Perspective.layers();
  const ground=shopPlane(H,size).feet;
  if (v.alarm) {
    for (const i of [-1, 1]) {
      const ax = W * (0.5 + i * 0.308) + sway * 3;
      const scale=Math.min(size*.94,W*.87)*(1+.5*advance);
      const floor=shopPlane(H,scale).feet;
      layers.add(floor,()=>shopBody(g, {
        role: (role + i + 6) % 6,
        pose: 6,
        reach: c ? .83 + i*c.beat*.16 : 0.84 + i * sway * 0.15,
        ghost: true,
        scale, x:ax, floor, age,
      }));
    }
  }
  if (v.double && exposure < 2.65 && !ambush) {
    const dx = side * W * (0.145 + smooth((exposure - 1.4) / 1.25) * 0.7);
    const floor=shopPlane(H,size*.81).feet;
    layers.add(floor,()=>shopBody(g, {
      role: (role + 1) % 6,
      pose: 0,
      step: exposure > 1.4 ? 1 + (Math.floor(age * 6) % 2) : 0,
      scale: size * 0.81,
      x: x + dx,
      floor, age,
    }));
  }
  if (v.clue === "shadow" && pose < 3) {
    for (const d of [-1, 1]) {
      g.save();
      g.translate(x, y);
      g.transform(1, 0, d * 1.16, 0.33, 0, 0);
      g.globalAlpha = 0.66 * (1 - smooth(pose / 3));
      g.filter = "brightness(0)";
      shopPerson(g, role, 0, 0, 0, size * 0.74);
      g.restore();
    }
  }
  if (v.clue === "twin" || v.clue === "mirror") {
    g.save();
    g.globalAlpha = (v.clue === "mirror" ? 0.7 : 1) * (1 - kneel);
    g.translate(x - side * size * 0.164, y);
    if (v.clue === "mirror") g.scale(1, -1);
    shopPerson(
      g,
      (role + 3) % 6,
      1 + (Math.floor(age * 3) % 2),
      0,
      v.clue === "mirror" ? size * 0.19 : 0,
      size * 0.95,
    );
    g.restore();
  }
  layers.add(ground,()=>shopBody(g, {
    role,
    pose,
    reach,
    ghost: snatch,
    step: foot,
    scale: size,
    x,
    floor: y,
    lift,
    clue: v.clue,
    age,
  }));
  if (ambush) {
    const scale=H*(.87+lunge*1.65);
    const floor=shopPlane(H,scale).feet+.08*H*lunge;
    layers.add(floor,()=>shopBody(g, {
      role: shopAttacker(v),
      pose: 6 * smooth(rush * 2.3),
      reach: lunge,
      ghost: true,
      scale,
      x: W * (0.5 + side * 0.145 * (1 - lunge)),
      floor, age,
    }));
  }
  layers.draw();
  if (pose < 3) {
    g.save();
    g.globalAlpha = 1 - smooth(pose / 3);
    shopSigns(g, v, x, y, size, sway);
    g.restore();
  }
  if (v.trick === "cart" && exposure < 2.35) {
    const roll = smooth((exposure - 1.05) / 1.3 + rush);
    shopProp(g, 2, W * (0.5 + side * roll * 1.2), H * 0.996, H * 0.86);
  }
}
// Local light stays fixed to the shop when the slats roll upwards.
function shopGlow(g, x, y, w, h, color) {
  g.save();
  g.translate(x, y);
  g.scale(w, h);
  const cone = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  cone.addColorStop(0, color);
  cone.addColorStop(1, "#0000");
  g.fillStyle = cone;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}
function shopLight(g, v, x, y, W, H, gap, seconds) {
  const w = g.canvas.width,
    h = g.canvas.height;
  const tall = layout.tall;
  const time = reduced ? 0 : seconds;
  const panic = v.phase === "fight" || v.phase === "slide" || v.breach;
  const pulse = reduced ? 0.4 : (1 + Math.sin(time * (panic ? 6.2 : 1.69))) / 2;
  const floor = y + H;
  const red = tall ? w * 0.137 : x * 0.258;
  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = 0.15 + pulse * (panic ? 0.78 : 0.46);
  shopGlow(g, red, tall ? (y - w * 0.084) * 0.61 : h * 0.17, W * 0.41, h * 0.36, "#f1290a");
  shopGlow(g, x, y + H * 0.49, W * 0.4, H * 0.84, "#862008");
  shopGlow(g, w * 0.14, floor + h * 0.067, W * 0.32, h * 0.23, "#bb1705");
  g.globalAlpha = 0.21 + 0.18 * (1 - pulse);
  shopGlow(g, x + W * 0.81, y, W * 0.38, H * 0.9, "#83bfb6");
  // The strip of reflected corridor light broadens as the gate rises.
  if (gap) {
    g.globalAlpha = 0.24 * smooth(gap / (H * 0.25));
    for (const i of [0.24, 0.71]) shopGlow(g, x + W * i, floor, W * 0.17, h * 0.24, "#afd6c8");
  }
  g.restore();
  if (reduced) return;
  // A leak by the return pipe, and its ripples in the puddle.
  const cycle = (time * 0.52) % 1;
  const dx = tall ? w * 0.89 : w - x * 0.178;
  const dy = floor + ((tall ? h * 0.802 : h) - floor) * 0.42;
  if (cycle < 0.48) {
    const t = cycle / 0.48;
    g.fillStyle = "#cce5d476";
    g.fillRect(dx, dy * t * t, 1.5, t * H * 0.027);
  } else {
    for (const offset of [0.48, 0.58]) {
      const f = (cycle - offset) / (1 - offset);
      if (f <= 0) continue;
      g.strokeStyle = "rgba(200,222,211," + (1 - f) * 0.42 + ")";
      g.beginPath();
      g.ellipse(dx, dy, w * 0.045 * f, h * 0.009 * f, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // Intermittent ballast dip on the right. Keep the gap legible throughout.
  const fade = time % 12.8;
  if (fade > 11.74 && fade < 12.46) {
    g.globalAlpha = fade < 11.81 || (fade > 11.92 && fade < 12.14) ? 0.74 : 0.25;
    shopGlow(g, x + W * 0.83, y * 0.45, W * 0.61, H * 1.24, "#04090e");
    shopGlow(g, x + W * 0.82, floor, W * 0.26, H * 0.27, "#03070a7c");
    g.globalAlpha = 1;
  }
}

function renderShop(v, seconds) {
  const g = busFrame.getContext("2d"),
    w = busFrame.width,
    h = busFrame.height;
  const tall = layout.tall,
    age = v.age,
    sunset = state === "sunrise";
  const brake = age - v.brakedAt;
  const shake = reduced || v.raising ? 0 : v.motion === 0 && isFinite(brake)
    ? Math.sin(brake * 83) * Math.max(0, 1 - brake / .15) * 1.25
    : Math.sin(age * 98) * Math.max(0, 1 - (age - v.moveAt) / 0.24) * 1.8;
  const light =
    !reduced && v.alarm && v.phase === "knock" && v.age > 1.3
      ? v.age > 2.3
        ? 0.14
        : Math.sin(age * 26) > 0
          ? 0.35
          : 1
      : 1;
  g.fillStyle = "#0a0908";
  g.fillRect(0, 0, w, h);
  if (state === "caught") {
    const rush=reduced?1:smooth(t/.19);
    const size = Math.max(h * 1.08, w * 0.76) * (1 + .19*rush);
    g.save();
    if (!reduced) {
      Fright.camera(g,v,t,scareBeat,w,h);
      g.translate(0,(1-rush)*h*(v.phase==="slide"?.42:.18));
    }
    shopFace(g, shopAttacker(v), w / 2 + (reduced ? 0 : Math.sin(t * 110) * 4), h / 2 + size * 0.47, size,t);
    g.restore();
    if (t > .68) {
      g.fillStyle = "rgba(9,3,2," + Fright.fade(t,scareBeat) + ")";
      g.fillRect(0, 0, w, h);
    }
    return;
  }
  if (sunset) {
    shopResultPhoto(g, false);
    g.fillStyle = "rgba(251,196,120," + 0.13 * smooth(t / 2.5) + ")";
    g.fillRect(0, 0, w, h);
    shopClock(g, w * 0.5, h * 0.17, 145, "06:00");
    return;
  }
  g.save();
  if (!reduced && v.scramble && v.phase==="admit" && v.scramble!=="freeze") {
    const dt=v.age-v.phaseAt-1.32;
    if (dt>=0) g.translate(0,Math.sin(dt*41)*Math.exp(-dt*11)*h*.009);
  }
  const hit = v.slam && impactFrame(v.slam,age-v.slam.at,reduced);
  Distress.camera(g,distressFrame,w/2,h/2);
  if (hit) slamCamera(g,hit,w/2,h/2);
  const W = Math.round(w * (tall ? 0.924 : Math.max(0.565, Math.min(0.75, (0.99 * h) / w))));
  const H = Math.round(tall ? Math.min(w * 1.04, h * 0.57) : h * 0.704);
  const x = Math.round((w - W) / 2),
    y = Math.round(tall ? (h - H) * 0.43 : h * 0.172);
  // Stretch the wall separately from the slats. This keeps the jambs
  // vertical and preserves the opening on narrow phones.
  const img = art.shopWall;
  if (tall) {
    const top = y - w * 0.084;
    // Reframe just the lamp and service pipes, without repeating the shop sign.
    g.drawImage(img, 0, 0, 330, 242, 0, 0, w * 0.46, top);
    g.drawImage(img, 1338, 0, 334, 242, w * 0.46, 0, w * 0.54, top);
    g.drawImage(img, 330, 80, 1010, 82, 0, top, w, y - top);
    g.drawImage(img, 330, 162, 1010, 663, 0, y, w, H);
    const counter = Math.round(h * 0.802);
    g.drawImage(img, 260, 824, 1152, 117, 0, y + H, w, counter - y - H);
    g.drawImage(img, 1344, 600, 310, 186, 0, counter, w, h - counter);
    g.drawImage(img, 385, 785, 420, 35, 0, counter - 3, w, h * 0.021);
    g.fillStyle = "#0a08094a";
    g.fillRect(0, y + H, w, h - y - H);
  } else {
    g.drawImage(img, 0, 0, 366, 941, 0, 0, x, h);
    g.drawImage(img, 1306, 0, 366, 941, x + W, 0, w - x - W, h);
    g.drawImage(img, 366, 0, 940, 941, x, 0, W, h);
  }
  const gap = Math.min(H, Math.max(0, Math.round(v.position * H + shake)));
  const slipped = !v.leap && v.phase === "slide" && age >= v.deadline;
  const crossing = slipped || (v.phase === "admit" && (v.breach || gap === H));
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.rect(0, 0, W, H + 0.055 * H);
  g.clip();
  if (gap) {
    // Keep tile seams still at all three inspection stops.
    const pan = reduced ? 0 : 42 * (1 - smooth((v.position - 0.25) / 0.75));
    if (v.aisle != null) shopAisle(g,v,W,H,false);
    else g.drawImage(art.shopMall, 95 + pan, pan, 1064 - 2 * pan, 615 - pan, 0, 0, W, H);
    nightAir.draw(g,v.scenery,v.scenery?.elapsed || 0,0,0,W,H);
    const spill = g.createLinearGradient(0, H * 0.67, 0, H);
    spill.addColorStop(0, "#dbe8d000");
    spill.addColorStop(1, "#dbe8d027");
    g.fillStyle = spill;
    g.fillRect(0, H * 0.67, W, H * 0.33);
    if (v.phase === "practice") {
      const {u,contacts} = v.motion;
      const reach = Math.sin(contacts * Math.PI);
      shopBody(g, {
        role:2, ghost:true, pose:6, age, reach:.73 + .23*reach,
        scale:H*(.45+.98*u), x:W*(.5+.019*reach), floor:H*(.73+.23*u),
      });
    } else if (!crossing) shopThreshold(g, v, W, H);
    const shade = g.createLinearGradient(0, H - gap, 0, H - gap + H * 0.036);
    shade.addColorStop(0, "#060303cd");
    shade.addColorStop(1, "#0000");
    g.fillStyle = shade;
    g.fillRect(0, H - gap, W, H * 0.036);
  }
  g.drawImage(img, 366, 162, 940, 663, 0, -gap, W, H);
  makerPlate(g, W * .82, H * .75 - gap, Math.min(W * .13, 76), "paper");
  if (hit) buckle(g,hit,W/2,0,W/540,H/430);
  shopGrip(g, v, W, H, gap);
  if (v.phase==="camera") shopFeed(g,v,W,H);
  g.restore();
  shopLight(g, v, x, y, W, H, gap, seconds);
  Distress.paint(g,distressFrame,x+W/2,y,W,H);
  g.fillStyle = "rgba(0,1,4," + (1 - light * 0.95) + ")";
  g.fillRect(0, 0, w, h);

  g.restore();
  const px = tall ? w * 0.5 : (x + W + w) / 2;
  if (tall) {
    shopPlate(g, px, h * 0.889, w * 0.55, h * 0.137);
    shopClock(g, w * 0.81, (y - w * 0.084) * 0.56, Math.min(w * 0.305, h * 0.195), shopTime(v));
  } else {
    shopPlate(g, px, h * 0.561, h * 0.172, h * 0.365);
    shopClock(g, px, h * 0.271, Math.min(x * 0.83, h * 0.25), shopTime(v));
  }

  if (crossing) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    // The head clears the bottom rail a little after the fingertips.
    const clearance = slipped ? H * smooth((age - v.deadline) / .21) : 0;
    g.rect(-x, gap === H ? -y : H - gap - clearance, w, h + clearance);
    g.clip();
    shopThreshold(g, v, W, H);
    g.restore();
  }
}

// A slider first appears between the shelves while the customer is down.
// Resolve the normal rescue and shutter input only after they pass the sill.
function shopPursuit(g,v,W,H,elapsed) {
  const u=.76*smooth((elapsed-.94)/1.24)+.24*smooth((elapsed-2.18)/1.23);
  if (!u) return;
  const plane=shopPlane(H,H*(.18+.59*u));
  shopBody(g,{role:v.slider,ghost:true,pose:6,age:v.age,reach:.68+.11*(1-u)*Math.sin(elapsed*14),
    x:W*(.5+v.side*(.11+.17*u)), floor:plane.feet,scale:plane.height});
}
function shopScramble(g,v,W,H) {
  const age=v.age-v.phaseAt;
  shopPursuit(g,v,W,H,age);
  const down=v.scramble==="freeze" ? 0 : smooth((age-1)/.37);
  const crawl=v.scramble==="crawl";
  const getUp=crawl ? 0 : smooth((age-1.65)/.65);
  const run=smooth((age-(crawl?1.41:2.05))/(crawl?1.79:1.15));
  const shift=run*run;
  const weight=v.reduced ? 0 : Math.sin(16*age);
  const pose=6*down*(1-getUp);
  shopBody(g,{role:v.role,age:v.age,pose,reach:.68+.11*weight,step:run?[1,0,2,0][Math.floor(run*7)%4]:0,
    x:W*(.5-v.side*(shift*1.28+.03*run)+weight*.006),floor:H*(.969+shift*.58),
    scale:H*(.95+.13*down+.16*run+.84*shift)});
}

// Masih di Sini. The first two piano phrases answer each other at 0 and
// 8.4 s. Leave the last knock in IX and the last three in X unaccompanied.
const NaoSound=(()=>{
  const theme="assets/masih-di-sini.mp3";
  const bank="assets/nao-foley.mp3";
  const clips={embers:[0,12200],sobbing:[12400,5000],whimper:[17700,8000]};
  // Offset, seconds, gain, entrance on the picture, fade in and release.
  // A short scene may start in silence, or end before the final title.
  const reels=[
    [[[0,16.8,1.08,.24],[44.4,10.9,.55,30.42]],[[8.2,8.35,.95,.12],[34.5,9.35,.75,8.4]]],
    [[[8.24,7.6,1.05,.22]],[[35,6.18,.59,.12,.32,1]]],
    [[[21,5.5,.5,2.38]],[[28.88,4.45,1.02,.2]]],
    [[[34.6,7.62,.53,.22,.48,1.1]],[[0,6.18,1.22,.18]]],
    [[[0,7.65,1.22,.18]],[[49.45,6.32,.54,0,.55]]],
    [[[17,7.68,.53,.17]],[[8.22,6.15,.94,.14]]],
    [[[47.95,7.85,.64,0,.48]],[[21,5.6,.67,.36]]],
    [[[28.82,4.7,1.17,2.38]],[[38.47,5.4,.72,.52,.34]]],
    [[[34.55,9.76,.52,3.57]],[[0,7.41,1.14,.1],[28.94,3.18,.91,7.74]]],
    [[[17,9.77,.57,.18],[28.9,3.28,.95,10.53]],[[34.45,10.02,.7,.24],[0,7.32,1.18,10.34]]]
  ];
  function score(i,phase){
    const ending=phase==="ending";
    if(!ending&&phase!=="intro")return null;
    const cuts=reels[i][+ending].map(([offset,length,gain,at,overlap=.14,release=.75])=>
      ({at,offset,length,gain,overlap,release}));
    const dips=[];
    if(!ending){
      const at=[6,.6,.6,.6,.6,.6,.6,.6,4.3,6.8][i];
      dips.push({at,length:1.99,level:.39});
    }else if(i===9)dips.push({at:13.5,length:4.3,level:.58});
    return {url:theme,start:0,volume:1,dips,clips:cuts,duration:Math.max(...cuts.map(c=>c.at+c.length))};
  }

  // Each layer starts on a cut, never on a timer left behind by a skipped
  // film. Limits keep the short textures inside the red warning interval.
  // [bank cue, level, length, delay, rate]. Pan follows the attacking side.
  const waves={
    fire:["embers",.38,3],load:["ironB",.13,.8],push:["hit",.22,1,.23],
    child:["whimper",.48,1.25,.09],limp:["wood",.29,.45,.27,.76],
    blackout:["buzzB",.13,.66],crawl:["rubble",.22,1.16,0,.72],mob:["shout",.14,1,.25],
    pipe:["ironE",.28,1.1],echo:["drip",.19,.88],flood:["stormC",.17,1.3],bell:["busy",.11,.84,.25],
    double:["whimper",.78,1.4],shadow:["ghost",.21,1.22],crack:["shards",.32,1.13,.16],palm:["ironC",.2,.7],
    knot:["wood",.29,.67,0,.64],toy:["embers",.32,1.28],tangle:["runnerDoor",.18,.78,0,.8],
    father:["coughD",.23,1.28],pin:["ironD",.22,.87],fall:["impact",.19,1.24,.12],
    phone:["busy",.17,.64,.76],monitor:["sobbing",.17,1.36],latch:["keyPair",.33,.8,0,.85],
    twoGirls:["whimper",.7,1.46],dadTurns:["ghost",.18,1.25],otherLift:["slide",.27,1,.13,.86],
    embrace:["whimper",.83,1.34],scorched:["embers",.44,3.8]
  };
  // Textures for the second still (4.4s) and the final image of II–VIII.
  const second=[null,"stormB","drip","shards","wood","ironC","coughD","keyPair"];
  const final=[null,"whimper","busy","child","ghost","dial","whimper","wood"];
  function accent(i,v,name,scene){
    if(scene)return waves[scene];
    if(v.phase==="intro"){
      if(i===0&&name==="fire")return ["embers",v.time<6?.23:.4,10.6];
      if(i===0&&name==="cry")return ["sobbing",.29,3.57];
      if(name==="breath"&&second[i])return [second[i],i===1?.095:.18,2.3,0,.91];
    }
    if(v.phase==="ending"){
      if(i===0&&name==="dawn")return ["whimper",.64,6.3,.35];
      if(name==="call"&&final[i])return [final[i],i===1||i===6?.74:.16,3.85,1.14,.92];
      if(i===8&&name==="weep")return ["sobbing",.26,3.57];
      if(i===9&&name==="cry")return ["whimper",.98,3.15];
    }
    // The mourner stands still for 4.38 s before the existing rush and shriek.
    if(i===0&&v.phase==="visit"&&name==="weep")return ["sobbing",.21,4.12];
    if(i===0&&v.phase==="memory"&&name==="fire")return ["embers",.43,2.04];
    if(i===8&&v.phase==="shock"&&name==="cry")return ["whimper",.62,1.23];
    // Follow the visible flames, independently of the identity of the guest.
    if(i===9&&v.phase==="look"&&name==="bell"&&v.call.fire)
      return ["embers",.28*v.call.fire,3.42,0,.94+(v.index%4)*.04];
    if(name==="jam"&&i===8)return ["keyPair",.17,.4];
    if(name==="collapse"&&i===6)return ["wood",.32,.49,0,.7];
    if(name==="board"&&v.call.cord)return ["wood",.24,.43];
    if(name==="open"&&i===2&&v.index%3===0)return ["drip",.22,1.44,.51];
    if(name==="open"&&i===3&&v.index%4===1)return ["bottle",.14,1.28,.23];
    if(name==="open"&&i===5&&v.index%3===2)return ["ironB",.11,.54,.24];
  }
  return {theme,bank,clips,score,accent,waves};
})();
if(typeof module!=="undefined")module.exports=NaoSound;

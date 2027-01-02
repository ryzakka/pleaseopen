// II–VIII. Picture, subtitle and foley all follow the simulation clock.
// Each exposure: seconds, contact sheet, cell, line, focal point, camera
// direction, and optional sounds [time relative to the cut, cue].
const NaoReel=(()=>{
  const books=[null,
    {
      intro:[
        [5,"returning",1,"memory",.58,.42,-1,[[.4,"wind"]]],
        [6,"naoReturn",0,"setup",.43,.15,1,[[.4,"breath"]]],
        [4,"naoReturn",1,"m3",.4,.35,1,[[1,"tap"]]],
        [5,"naoReturn",1,"message",.32,.12,2,[[.18,"knocks"]]],
        [5,"naoReturn",2,"rule",.5,.45,-1,[[.42,"bell"]]]
      ],
      ending:[
        [3.5,"naoReturn",3,"found",.53,.19,1,[[.22,"exit"]]],
        [4,"returning",4,"stranger",.53,.28,1,[[.4,"call"]]],
        [4.5,"naoReturn",0,"years",.46,.04,2],
        [3.5,"naoReturn",2,"passing",.5,.4,-1,[[.1,"close"],[2.4,"fall"]]],
        [3.5,"naoBelow",1,"basement",.52,.77,1,[[.48,"bell"]]]
      ],
      travel:{2:"m0",5:"m1",8:"m4",10:"ashes"}
    },
    {
      intro:[
        [4,"naoBelow",2,"fall",.5,.65,1,[[.42,"ring"]]],
        [4,"naoBelow",0,"voice",.29,.1,1,[[.4,"breath"]]],
        [4,"naoBelow",1,"falseAlarm",.61,.22,-1,[[.15,"knocks"],[2.41,"echoTap"]]],
        [6,"naoBelow",0,"rule",.39,.33,-1]
      ],
      ending:[
        [4,"naoBelow",0,"hello",.34,.13,1,[[.23,"ring"]]],
        [4.5,"naoBelow",3,"birthday",.62,.12,1,[[.6,"call"]]],
        [5,"returning",3,"who",.54,.46,-1,[[.4,"fire"],[3.2,"knocks"]]],
        [5,"naoMirror",1,"years",.51,.31,1,[[.34,"echoTap"],[1.1,"behindDad"]]]
      ],
      travel:{2:"answered",5:"echoes",8:"cold"}
    },
    {
      intro:[
        [4,"naoMirror",1,"behind",.5,.5,-1,[[.3,"behindDad"]]],
        [4.5,"naoBelow",3,"warn",.58,.14,1,[[.4,"breath"]]],
        [4,"naoMirror",0,"child",.17,.29,1,[[.4,"copyVoice"]]],
        [5,"naoBelow",2,"rule",.48,.95,-1]
      ],
      ending:[
        [4,"naoFire",1,"forty",.46,.29,1,[[.4,"bell"]]],
        [4,"naoMirror",2,"stayed",.47,.5,1,[[.12,"echoTap"]]],
        [5,"naoMirror",3,"pushed",.45,.26,-1,[[.2,"call"]]],
        [4,"naoMirror",0,"years",.24,.19,1],
        [3.8,"naoThread",0,"unravel",.05,.59,2,[[.33,"strain"]]]
      ],
      travel:{2:"cold",5:"blinking",8:"smoke"}
    },
    {
      intro:[
        [5,"naoPanes",3,"ear",.55,.58,1,[[.46,"tape"]]],
        [4,"naoThread",0,"string",.18,.29,-1,[[.4,"breath"]]],
        [4,"naoMirror",3,"promise",.46,.35,1],
        [5,"naoThread",1,"rule",.49,.57,1,[[.4,"rattle"]]]
      ],
      ending:[
        [3.5,"naoThread",2,"caught",.47,.48,1,[[.22,"exit"]]],
        [4.5,"naoThread",3,"hug",.5,.26,-1,[[.28,"breath"]]],
        [4,"naoThread",0,"missing",.12,.44,2,[[.15,"strain"]]],
        [4,"naoMirror",2,"father",.47,.52,1,[[.4,"knocks"]]],
        [4.5,"naoPanes",0,"years",.44,.12,1,[[.3,"call"]]]
      ],
      travel:{2:"warmth",5:"burning",8:"pullBack"}
    },
    {
      intro:[
        [4,"naoThread",3,"who",.55,.23,1],
        [4.5,"naoPanes",0,"arms",.2,.25,-1,[[.4,"breath"]]],
        [4.5,"naoPanes",2,"grin",.58,.29,1,[[.21,"behindDad"]]],
        [6,"naoPanes",1,"rule",.48,.48,1]
      ],
      ending:[
        [3.5,"naoMirror",1,"lobby",.52,.48,-1,[[.22,"bell"]]],
        [5,"naoPanes",3,"stitch",.52,.33,1,[[.6,"call"]]],
        [4,"naoThread",0,"listen",.17,.42,1,[[.28,"strain"]]],
        [4,"naoPanes",3,"knock",.6,.79,2,[[.25,"knocks"]]],
        [5.5,"naoBelow",3,"years",.59,.11,1,[[.15,"tape"]]]
      ],
      travel:{2:"warning",5:"reply",8:"cold"}
    },
    {
      intro:[
        [5,"naoMirror",1,"rise",.5,.57,1,[[.38,"rattle"],[3.8,"bell"]]],
        [4,"naoTow",1,"back",.49,.61,-1,[[.4,"breath"]]],
        [3.5,"naoTow",0,"grip",.21,.42,1,[[.34,"strain"]]],
        [4,"naoReturn",3,"home",.5,.28,1],
        [5,"naoTow",0,"rule",.48,.17,-1]
      ],
      ending:[
        [4,"naoTow",3,"safe",.56,.19,-1,[[.28,"breath"]]],
        [3.5,"naoTow",1,"reach",.5,.93,1],
        [4.5,"naoTow",2,"feet",.5,.82,1,[[.3,"call"]]],
        [4,"naoKnocks",1,"knock",.43,.58,-1,[[.18,"knocks"]]],
        [5,"naoKnocks",0,"years",.23,.2,1,[[.3,"behindDad"]]]
      ]
    },
    {
      intro:[
        [4,"naoKnocks",1,"father",.63,.21,1,[[.32,"knocks"]]],
        [5,"naoThread",0,"code",.25,.37,-1,[[.4,"breath"]]],
        [4,"naoKnocks",0,"imitate",.68,.14,1,[[.2,"knocks"],[2.31,"echoTap"]]],
        [6,"naoTow",1,"rule",.46,.58,-1]
      ],
      ending:[
        [4,"naoKnocks",0,"loosen",.33,.12,-1,[[.1,"bell"]]],
        [4,"naoKnocks",2,"coat",.42,.72,1,[[.3,"call"]]],
        [4,"naoKnocks",2,"stairs",.67,.98,2,[[.24,"exit"]]],
        [6,"naoKnocks",3,"years",.5,.72,1,[[.2,"knocks"],[2.55,"knocks"]]],
        [4,"naoOffice",0,"office",.29,.44,1,[[.2,"ring"]]]
      ],
      travel:{3:"whisper",7:"arms",10:"outside",12:"final"}
    }
  ];
  for(const book of books.slice(1))for(const phase of ["intro","ending"]){
    let length=0;
    const shots=book[phase].map(([seconds,image,cell,line,x,y,zoom,sounds=[]])=>{
      const start=length;
      length+=seconds;
      return {start,seconds,image,cell,line,x,y,zoom,sounds};
    });
    book[phase]={length,shots};
  }
  // Remember the Keeper's outcome without changing which events Nao plays.
  const memories=[
    {image:"returning",cell:0,x:.52,y:.46},
    {image:"returning",cell:7,x:.58,y:.36},
    {image:"nao",cell:1,x:.48,y:.5}
  ];
  function frame(i,phase,time,branch){
    const shot=books[i][phase].shots.findLast(s=>s.start<=time);
    return shot.line==="memory"&&memories[branch]?{...shot,...memories[branch]}:shot;
  }
  function play(i,phase,before,time,emit){
    const film=books[i][phase];
    for(const shot of film.shots){
      if(shot.start>time)break;
      for(const [offset,cue] of shot.sounds){
        const when=shot.start+offset;
        if(before<when&&time>=when)emit(cue);
      }
    }
    return time>=film.length;
  }
  function travel(v){
    return v.phase==="travel"&&books[v.chapter].travel?.[v.index];
  }
  // Keep the former puzzle instructions out of the new observation game.
  // Dialogue has its own namespace (e.g. "safe", "listen" and "hold").
  function dialogue(i,base,story,ending){
    const memory=["searching","reunion","grave"][ending]||"remember";
    return {...base,...story,branch:ending,memory:base[memory],rule:i===7?base.rule3:base["rule"+(i+1)]};
  }
  return {books,frame,play,travel,dialogue};
})();
if(typeof module!=="undefined")module.exports=NaoReel;

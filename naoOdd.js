// An incursion suspends the crossing at the sill. The same physical switches
// and the Keeper's own clock, hit windows and input checks drive every wave.
const NaoOdd=(()=>{
  const timing=typeof module==="undefined"?{doorPattern,patternPress,advancePattern,crossedBeat}:require("./cadence.js");
  const profiles=[8,9,10,11,12,15,16,18,19,19];
  // Each image has its own leading gesture, sound and choreography.
  const scenes=[
    ["fire","load","push","child"],
    ["limp","blackout","crawl","mob"],
    ["pipe","echo","flood","bell"],
    ["double","shadow","crack","palm"],
    ["knot","toy","child","tangle"],
    ["palm","crack","father","pin"],
    ["fall","tangle","mob","father"],
    ["echo","pin","child","knot"],
    ["phone","monitor","mob","latch"],
    ["twoGirls","dadTurns","otherLift","embrace","scorched"]
  ];
  const sounds={twoGirls:"copyVoice",dadTurns:"behindDad",otherLift:"bell",embrace:"shove",scorched:"fire",
    fire:"fire",load:"overload",push:"shove",child:"laugh",limp:"cough",blackout:"snap",
    crawl:"rattle",mob:"crowd",pipe:"pane",echo:"knocks",flood:"rush",bell:"bell",double:"weep",
    shadow:"breath",crack:"crush",palm:"pane",knot:"strain",toy:"laugh",tangle:"snap",father:"call",
    pin:"slam",fall:"collapse",phone:"ring",monitor:"cry",latch:"turn"};
  function pattern(i,soft,random,late){
    const make=()=>timing.doorPattern(profiles[i],"odd",soft,random,late?1:.55);
    const p=make(),ease=soft?1.35:1;
    const pool={tap:[],hold:[],beat:[]};
    const order=scenes[i].slice(),stages=[];
    for(let wave=0;wave<scenes[i].length;wave++){
      const scene=order.splice(Math.floor(random()*order.length),1)[0];
      const brace=["dadTurns","embrace","load","fall","shadow","knot","blackout","pin","tangle","latch"].includes(scene);
      const echo=["twoGirls","otherLift","child","echo","pipe","bell","toy","phone","monitor","father"].includes(scene);
      const types=brace?["hold","beat","tap","beat"]:echo?["beat","tap","beat","hold"]:["tap","beat","hold","beat"];
      // A second attack can reverse its response, but keeps the signature opening.
      if(random()<.5)[types[1],types[2]]=[types[2],types[1]];
      const side=random()<.5;
      const homeKey=i===9?{twoGirls:[side,!side,side,!side],dadTurns:[false,false,true,false],
          otherLift:[true,false,false,true],embrace:[false,true,true,false],scorched:[true,true,false,false]}:null;
      for(const [j,type] of types.entries()){
        if(!pool[type].length)for(const s of make().stages)pool[s.type].push(s);
        const s=pool[type].pop();
        const open=i===9?homeKey[scene][j]:[1,3].includes(i)?false:[4,6,7].includes(i)?side!==(j%2===1):
          i===0?type==="hold":j===(brace?1:2)||side&&j===3;
        // Leave a full red interval for the impact, before the first live cue.
        const pause=(j?.36+random()*.25:1.62)*ease;
        const swap=stages.length&&open!==stages.at(-1).open?.2*ease:0;
        const lead=type==="beat"?.24*ease+swap:0;
        const cost=pause+(type==="beat"?lead+s.tempo*s.n+p.beatOffset:
          .3*ease+swap+(type==="hold"?s.duration+.2*ease:(s.n-1)*p.interval));
        stages.push({...s,open,pause,lead,cost,scene,side,wave});
      }
    }
    p.stages=stages;
    p.total=stages.reduce((n,s)=>n+s.n,0);
    p.budget=p.margin+stages.reduce((n,s)=>n+s.cost,0);
    p.start=stages[0].pause;
    p.beat=p.start+stages[0].tempo+stages[0].lead;
    p.left=p.budget;
    return p;
  }
  function announce(p,emit){
    const s=p.stages[p.index];
    p.waveAt=p.time;
    emit(sounds[s.scene],s.side,true,s.scene);
  }
  function input(v,emit,left,up){
    const p=v.odd,old=p.index;
    const scored=timing.patternPress(p,left,up);
    if(p.done){v.odd=null;emit("slam");return}
    if(scored)emit("tap");
    else if(p.held!=null&&!up)emit("strain");
    if(p.index!==old&&p.index%4===0)announce(p,emit);
  }
  function advance(v,i,dt,emit){
    const p=v.odd,s=p.stages[p.index],before=p.time;
    v.age+=dt;
    if(i===8)v.clock=Math.min(479,v.clock+dt);
    p.left-=timing.advancePattern(p,dt);
    const crossed=t=>before<t&&p.time>=t;
    if(timing.crossedBeat(p,before))emit("echoTap");
    if(p.held!=null&&crossed(p.held+s.duration))emit("release");
    if(crossed(p.waveAt+.78))emit(s.wave===p.scare?"rush":"pane",s.side,true);
    if(crossed(p.waveAt+.96)&&s.wave===p.scare)emit("snap");
    if(p.surge){p.left-=p.surge*.26;p.surge=0}
    if(p.errors!==p.mistakes){p.errors=p.mistakes;emit("wrong")}
    if(p.left<=0||p.mistakes>=p.chargeAt+2){
      if(i===9)v.reason=s.scene;
      v.odd=null;v.phase="breach";v.time=0;v.fight=null;
      if(i===9){emit("cut");emit("behindDad")}else emit("lost",v.call.type);
    }
  }
  function wrap(base,i){
    const minimum=[10,7,6,5,7,6,1,8,26,25][i];
    function check(v,emit){
      if(v.phase==="ending"&&v.saved<minimum){
        v.abandoned=true;v.phase="lost";emit("weep");return;
      }
      const next=v.incursions[0];
      if(!next)return;
      const ready=i===6?v.phase==="visit"&&v.call.cord.progress>=.48:
        i===8?v.phase==="sealed"&&v.index===next.stop:
        v.phase==="closing"&&v.index===next.stop&&v.time>=.24;
      if(!ready)return;
      v.incursions.shift();
      v.odd=next.pattern;
      v.hand=0;v.holding=false;
      announce(v.odd,emit);
    }
    return {...base,minimum,
      begin(random=Math.random,soft=false){
        const v=base.begin(random,soft);
        const pick=items=>items[Math.floor(random()*items.length)];
        const stops=i===9?[6,18]:i===6?[0]:i===8?[6,17]:i===0?[v.line.findIndex(c=>c.type==="twin"),9]:
          [pick([2,3,4]),v.line.length-pick([2,3,4])];
        v.incursions=stops.map((stop,n)=>({stop,pattern:{
          ...pattern(i,soft,random,n>0||i===6),errors:0,scare:Math.floor(random()*scenes[i].length)
        }}));
        // Reserve room for each interruption inside the eight-minute shift.
        if(i===8){
          const reserve=v.incursions.reduce((t,x)=>t+x.pattern.budget,0);
          let offset=0;
          v.line.forEach((c,j)=>{
            const event=v.incursions.find(x=>x.stop===j);
            if(event)offset+=event.pattern.budget;
            c.at=offset+c.at*(1-reserve/base.duration);
          });
        }
        return v;
      },
      tick(v,dt,emit){
        if(v.odd)return advance(v,i,dt,emit);
        if(i!==9&&v.phase==="breach"&&v.time<.54&&v.time+dt>=.54)emit("crush");
        base.tick(v,dt,emit);
        check(v,emit);
      },
      skip(v,emit){if(!v.odd)base.skip(v,emit)},
      press(v,emit,left=false){
        v.leftKey=left;
        if(v.odd)return input(v,emit,left,false);
        if(!i&&left)base.hold(v,true,emit);
        else base.press(v,emit,left);
        check(v,emit);
      },
      release(v,emit,cancel=false){
        if(v.odd){
          if(cancel)v.odd.held=null;
          else if(v.odd.held!=null)input(v,emit,v.leftKey,true);
        }else if(i)base.release(v,emit,cancel);
        else if(cancel)base.cancelHold(v);
        else if(v.leftKey)base.hold(v,false,emit);
        v.leftKey=null;
      }
    };
  }
  return {wrap,scenes};
})();
if(typeof module!=="undefined")module.exports=NaoOdd;

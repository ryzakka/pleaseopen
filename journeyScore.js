// Decode the next movement while the current one is playing. A slow download
// keeps the current track looping until its successor can fade in.
function journeyScore(context,master) {
  const urls=["assets/satu-perjalanan.mp3","assets/yang-tertinggal.mp3",
    "assets/cahaya-di-lobi.mp3","assets/giliran-ayah.mp3","assets/pulang-sendiri.mp3"];
  const loaded=new Map(),active=new Set();
  let lastMovement=false,nowPlaying,closed=false,final=false,waiting=false;
  function load(i) {
    if(!loaded.has(i))loaded.set(i,fetch(urls[i]).then(r=>{
      if(!r.ok)throw Error("Missing journey music");
      return r.arrayBuffer();
    }).then(bytes=>closed?null:context.decodeAudioData(bytes)).catch(()=>{
      loaded.delete(i);return null;
    }));
    return loaded.get(i);
  }
  function retire(track,time){
    if(!track)return;
    const {source,level}=track,now=context.currentTime;
    level.gain.cancelScheduledValues(now);
    level.gain.setValueAtTime(level.gain.value,now);
    level.gain.linearRampToValueAtTime(0,now+time);
    source.stop(now+time+.02);
    source.onended=()=>{level.disconnect();active.delete(track)};
  }
  async function play(i,tries=0,closing=false){
    waiting=true;
    const buffer=await load(i);
    if(closed || (final && !closing) || (lastMovement && i!==4))return;
    if(!buffer){
      if(i!==4 && tries<2)return play(i===3?2:(i+1)%3,tries+1,closing);
      waiting=false;return;
    }
    const now=context.currentTime,source=context.createBufferSource(),level=context.createGain();
    source.buffer=buffer;source.loop=i<3;
    const overlap=nowPlaying ? (final?2.6:5) : .4;
    retire(nowPlaying,overlap);
    level.gain.setValueAtTime(0,now);
    level.gain.linearRampToValueAtTime(.77,now+overlap);
    source.connect(level).connect(master);
    source.start(now);
    nowPlaying={source,level,i,change:now+buffer.duration-6};
    active.add(nowPlaying);
    waiting=false;
    if(!final){
      const next=(i+1)%3;
      for(const k of loaded.keys())if(k!==next && k!==3)loaded.delete(k);
      load(next);
    }
  }
  play(0);
  return {
    tick(index){
      if(closed||final)return;
      if(index===18 && !loaded.has(3))load(3);
      if(!waiting && nowPlaying && context.currentTime>=nowPlaying.change)
        play((nowPlaying.i+1)%3);
    },
    leave(cut=2){
      // Use the same musical theme again when Dad's duty continues.
      if(cut!==2){
        const tracks=typeof module==="undefined"?epilogueTracks:require("./score.js").epilogueTracks;
        urls[4]=tracks[cut];
      }
      final=true;play(3,0,true);load(4);
    },
    tribute(){lastMovement=true;play(4,0,true)},
    stop(){
      if(closed)return;
      closed=true;
      for(const track of active)retire(track,.24);
      loaded.clear();
    }
  };
}
if(typeof module!=="undefined")module.exports=journeyScore;

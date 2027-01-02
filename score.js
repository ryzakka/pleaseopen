// Sampai Pagi. All cue points are in seconds on the two studio masters.
// Remove whole phrases at their rests. The final chord (or the unanswered
// call) always lands on the title card, regardless of the size of the cast.
function endingScore(shots) {
  const title = shots.findIndex(s => s.final);
  if (title < 0) return null; // standalone campaign epilogue
  const film = shots.slice(0, title + 1);
  const duration = film.reduce((n,s) => n+s.duration,0);
  const good = film[title].good;
  const pair = film.some(s => s.pair);
  const clips = [];
  let at = 0;
  function add(offset, length, overlap = 0) {
    clips.push({at:at-overlap, offset:offset-overlap, length:length+overlap, overlap});
    at += length;
  }

  if (good) {
    // Some exteriors last an extra 170 ms. Let the picture lead the pickup.
    const crowd = film.find(s => s.crowd);
    const cut = crowd ? 0 : 8.83;
    const last = pair ? 27.78 : 14.58;
    at = Math.max(0, duration - (pair ? 27.78 : 22.18) + cut);
    if (crowd) add(0,last);
    else {
      // The shop and train cut straight from the piano call to the strings.
      add(0,3.65);
      add(3.65+cut,last-3.65-cut,.18);
    }
    if (!pair) add(20.18,7.6,.18);
  } else {
    const portraits = film.filter(s => s.portrait);
    const extra = portraits.reduce((n,s) => n+s.duration,0) - 7.5;
    if (extra <= 0 && pair) add(0,duration);
    else {
      add(0,16.45);
      // The second recording contains two piano interludes after the
      // original 30.75 seconds. The short one has rests at each 5.6 s cut.
      if (portraits.length <= 5) {
        if (extra > 0) add(31,extra);
      } else {
        // A 1.4 s pickup followed by ten 4.45 s phrases. Only the middle
        // repeats. Never replay the opening or closing over a portrait.
        add(52,Math.min(45.9,extra));
        for (let left=extra-45.9; left>1e-6; left-=44.5)
          add(53.4,Math.min(44.5,left));
      }
      add(pair ? 16.45 : 22.05,duration-at);
    }
  }
  // Leave room for the six knocks underneath the mine's second shot.
  const knocksAt = film[1]?.knocks ? film[0].duration : null;
  const dips = knocksAt === null ? [] : [{at:knocksAt,length:4.05,level:.30}];
  return {good, duration, clips, dips, volume:good ? .69 : .68};
}

// A reel may contain a chapter, a standalone epilogue, or both separated
// by a silent picture (the chapter fragment still has its own effects).
const epilogueTracks = [
  "assets/lantai-yang-sama.mp3",
  "assets/langkah-sendiri.mp3",
  "assets/istirahatlah-ayah.mp3",
];
function epilogueScore(shots) {
  const first = shots.findIndex(s => s.epilogue != null);
  if (first < 0) return null;
  const index = shots[first].epilogue;
  const start = shots.slice(0,first).reduce((t,s)=>t+s.duration,0);
  let duration = 0, insert = 0, span = 0, musicEnd = 0;
  const dips = [];
  for (const shot of shots.slice(first)) {
    if (shot.credit) break;
    if (shot.flashback) {
      if (!span) insert=duration;
      span+=shot.duration;
    }
    // The mix for Tiga Ketukan already includes the three knocks.
    if (shot.cue === "overload" || shot.cue === "knock")
      dips.push({at:duration, length:2.5, level:shot.cue === "knock" ? .21 : .56});
    duration += shot.duration;
    if (!shot.slate && shot.cue !== "knock") musicEnd=duration;
  }
  // The new 23 s mix replaces 15.6 s of the original master. Rejoin it at
  // the rabbit. Let the final knock and title breathe in silence.
  const clips=span ? [
    {at:0,offset:0,length:insert,overlap:.25,release:1.55},
    {at:insert,offset:0,length:span,overlap:.2,url:"assets/tiga-ketukan.mp3"},
    {at:insert+span,offset:insert+15.6,length:musicEnd-insert-span,overlap:2.4}
  ] : [{at:0,offset:0,length:duration,overlap:.25}];
  return {epilogue:true,url:epilogueTracks[index],start,duration,dips,volume:.73,clips};
}

function createScorePlayer(context, master) {
  const urls = ["assets/masih-menunggu.mp3","assets/pagi-yang-dijanjikan.mp3"];
  const decoded = new Map();
  let current;
  function load(url) {
    if (!decoded.has(url)) {
      decoded.set(url,fetch(url).then(response => {
        if (!response.ok) throw Error("Missing ending track");
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(() => {
        decoded.delete(url); // retry at the next screening
        return null;
      }));
    }
    return decoded.get(url);
  }
  function silence() {
    if (!current?.mix) return;
    const now = context.currentTime;
    const {mix,sources} = current;
    mix.gain.cancelScheduledValues(now);
    mix.gain.setTargetAtTime(0,now,.006);
    for (const source of sources) source.stop(now+.035);
    // Returning to the archive suspends the audio clock immediately.
    // Detach the outgoing mix even if its release is still frozen.
    setTimeout(() => mix.disconnect(),50);
    current.mix = null;
  }
  function sync(elapsed) {
    if (!current) return;
    current.elapsed = elapsed;
    const plan = current.tracks.find(track => elapsed >= track.start && elapsed < track.start+track.duration);
    if (plan !== current.playing) {
      silence();
      current.playing = plan;
    }
    if (!plan || (!plan.buffer && !(plan.epilogue && current.insert))) return;
    const position = elapsed - plan.start;
    const now = context.currentTime;
    if (current.mix && Math.abs(now-current.origin-position)<.16) return;
    // A seek, a stalled frame, or a late decode joins the current picture.
    silence();
    const mix = current.mix = context.createGain();
    const {volume} = plan;
    mix.gain.setValueAtTime(volume,now);
    for (const dip of plan.dips) {
      const delay = dip.at-position;
      if (delay+dip.length > 0) {
        mix.gain.setTargetAtTime(volume*dip.level,now+Math.max(0,delay-.12),.12);
        mix.gain.setTargetAtTime(volume,now+delay+dip.length,.32);
      }
    }
    mix.connect(master);
    current.origin = now-position;
    current.sources = [];
    for (const {at,offset,length,overlap,release=.18,url,gain:level=1} of plan.clips) {
      const buffer=url ? current.insert : plan.buffer;
      if (!buffer) continue;
      const skip = Math.max(0,position-at);
      const remaining = length-skip;
      if (remaining < .01) continue;
      const start = now+Math.max(0,at-position);
      const end = start+remaining;
      const source = context.createBufferSource();
      source.buffer = buffer;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(level,start+Math.min(remaining/3,Math.max(.022,overlap-skip)));
      gain.gain.setValueAtTime(level,end-Math.min(release,remaining/3));
      gain.gain.linearRampToValueAtTime(0,end);
      source.connect(gain).connect(mix);
      source.start(start,offset+skip,remaining);
      current.sources.push(source);
    }
  }
  function stop() {
    silence();
    current = null;
  }
  function cue(session,track) {
    load(track.url).then(buffer => {
      if (buffer && current===session) {
        track.buffer = buffer;
        if (session.playing===track) silence();
        sync(session.elapsed);
      }
    });
  }
  return {
    startNao(plan) {
      stop();
      const session=current={tracks:[plan],elapsed:0};
      cue(session,plan);
    },
    preload() { urls.forEach(load); },
    hasInsert() { return !!current?.insert; },
    start(shots) {
      stop();
      const chapter = endingScore(shots);
      const finale = epilogueScore(shots);
      const tracks = [];
      if (chapter) tracks.push({...chapter,start:0,url:urls[Number(chapter.good)]});
      if (finale) tracks.push(finale);
      const session = current = {tracks,elapsed:0};
      const insert=finale?.clips.find(c=>c.url);
      if (insert) load(insert.url).then(buffer=>{
        if (!buffer || current!==session) return;
        session.insert=buffer;
        // Rebuild a running schedule only if we missed the initial decode.
        if (session.playing===finale) {
          silence();
          sync(session.elapsed);
        }
      });
      // Only decode the earned ending. Don't retain other full-length
      // epilogues in the mobile audio cache when replaying the archive.
      for (const url of epilogueTracks) if (url !== finale?.url) decoded.delete(url);
      for (const track of tracks) cue(session,track);
    },
    // During continuous playback the audio device is the clock. Slow
    // displays must not keep cutting a sustained note to correct drift.
    // Explicit skips go directly to sync, as do large discontinuities.
    frameDelta(dt) {
      if (!current?.mix || !current.playing.epilogue || context.state !== "running") return dt;
      const delta = context.currentTime-current.origin-(current.elapsed-current.playing.start);
      return delta >= 0 && Math.abs(delta-dt)<.16 ? delta : dt;
    },
    sync, stop,
  };
}
if (typeof module !== "undefined") module.exports = {endingScore, epilogueScore, epilogueTracks, createScorePlayer};

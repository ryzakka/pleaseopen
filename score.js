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
  return {good, duration, clips, knocksAt};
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
  function sync(position) {
    if (!current) return;
    const {plan, buffer} = current;
    current.position = position;
    if (position >= plan.duration) return stop();
    if (!buffer) return;
    const now = context.currentTime;
    if (current.mix && Math.abs(now-current.origin-position)<.16) return;
    // A seek, a stalled frame, or a late decode joins the current picture.
    silence();
    const mix = current.mix = context.createGain();
    const volume = plan.good ? .69 : .68;
    mix.gain.setValueAtTime(volume,now);
    if (plan.knocksAt !== null) {
      const delay = plan.knocksAt-position;
      if (delay+4.05 > 0) {
        mix.gain.setTargetAtTime(volume*.30,now+Math.max(0,delay-.12),.12);
        mix.gain.setTargetAtTime(volume,now+delay+4.05,.32);
      }
    }
    mix.connect(master);
    current.origin = now-position;
    current.sources = [];
    for (const {at,offset,length,overlap} of plan.clips) {
      const skip = Math.max(0,position-at);
      const remaining = length-skip;
      if (remaining < .01) continue;
      const start = now+Math.max(0,at-position);
      const end = start+remaining;
      const source = context.createBufferSource();
      source.buffer = buffer;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(1,start+Math.min(remaining/3,Math.max(.022,overlap-skip)));
      gain.gain.setValueAtTime(1,end-Math.min(.18,remaining/3));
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
  return {
    preload() { urls.forEach(load); },
    start(shots) {
      stop();
      const plan = endingScore(shots);
      if (!plan) return;
      const session = current = {plan,position:0};
      load(urls[Number(plan.good)]).then(buffer => {
        if (buffer && current===session) {
          session.buffer = buffer;
          sync(session.position);
        }
      });
    },
    sync, stop,
  };
}
if (typeof module !== "undefined") module.exports = {endingScore, createScorePlayer};

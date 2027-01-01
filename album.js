// Scene ids are stable. A film stores compact casting and location data, never
// sprite sheets, an actor's circular references, translated text or game clocks.
const Album = (() => {
  const surnames = "Tanaka Sato Suzuki Takahashi Ito Watanabe Nakamura Kobayashi Yamamoto Kato Yoshida Yamada Sasaki Yamaguchi Matsumoto Inoue Kimura Hayashi Saito Shimizu Mori Abe Ikeda Hashimoto Ishikawa Nakajima Maeda Ogawa Goto Okada Fujita Hasegawa Murakami Kondo Ishii Sakamoto Endo Aoki Fujiwara Ota".split(" ");
  const names = {
    f:"Misaki Akari Yumi Kaori Mariko Hana Keiko Eri Michiko Haruka Miki Yoko Nanami Sachiko Aoi Nao Shiori Asuka Saki Megumi Chie Fumiko Rie Sayuri Rei Kayo Natsuki Yui Yuka Rina".split(" "),
    m:"Yuta Kenichi Hiroshi Daiki Makoto Jun Akira Taro Kenta Masato Haru Shota Isao Takumi Renji Yuki Naoki Kota Ryo Takeshi Kazuo Osamu Toshiro Minoru Ren Yuji Koji Shin Kazuya Daisuke".split(" "),
  };
  // Sex and minimum age match the illustrated roles. The last row covers generic
  // panic/resident poses, which do not have a chapter costume.
  const roles = [
    "f32 m49 m7 m42","m26 m21 m31 f18","f20 f22 f33 m34","m34 f23 m22 m34 m69 f68",
    "f15 m15 f29 m46","m31 m24 m24 m42","f26 m67 m21 f26 m30 f66 m15 m44","f38 m46 m35 f23",
    "f22 m21 f68 m39 f32 m22","m39 m25 m28 m22","m29 m23 m26",
    "m22 f23 m32 m37 f27 m26 m30 m25 m49","f26 m65 m28 f32","m31 f24 m26 f20 m49 m66 f23 m21 f36 f26 m45 f44 m16 f23 m24 f24 f16","m30 f21 m65 f25 m28 f60 m44 f22","f22 m36 f28 m65 m32 f23 m28 f65","f22 m36 f28 m65 m65 f25 f60 f22","f24 m32 f23 m40","m25 f24 m53 f48 m29 m36 m32 f23 m51 f42 m24 f34","f25 m27 f59 m39",
  ].map(row => row.split(" "));
  // Roles, relationship, shared photograph. Only real people in this run
  // can be paired. Pairing must never move a stop or add an NPC.
  const bonds = [
    [0,2,0,0],[0,3,1,1],[0,1,2,8],[0,4,3,19],[0,1,4,5],[0,2,5,10],
    [1,5,6,7],[0,3,1,6],[0,1,2,3],[0,2,2,9],[0,1,5,10],[0,2,2,11],[0,1,3,19],[2,3,1,6],[3,7,1,1],[3,7,6,7],[3,6,6,7],[0,1,2,6],[0,1,2,6],
  ];
  const pick = (list,random) => list[Math.floor(random()*list.length)];
  function memoriesFor(c,age) {
    if (c === 15 || c === 16 || c === 17 || c === 18) return [7,6,18,19,12,14,1,21];
    if (c === 14) return [1,7,8,12,14,17,19,20];
    if (age < 13) return [2,4,14,17,16,0,21];
    if (age < 21) return [5,3,6,17,15,10,14,16,18];
    if (age >= 65) return [7,19,13,12,1,22,6,23];
    const local = [[0,4,2],[1,13],[3,16],[19,7],[5,17],[9,21],[1,6],[6,18],[14,16],[9,21],[9,10,21],[11,23],[19,7,13],[6,18,16]][c];
    return [...local,8,10,12,13,14,15,16,18,19,20,22,23,11,1,6];
  }
  function cast(c, levels, random = Math.random) {
    const roster = [];
    const used = new Set(), namesTaken = new Set(["Misaki Tanaka","Yuta Tanaka"]);
    for (const level of levels) {
      for (const a of level.actors) {
        if (a.kind !== "H") continue;
        const r = a.role ?? 9 + (a.skin ?? 0);
        const type = a.role == null ? roles.at(-1)[a.skin ?? 0] : a.helper ? "f23" : roles[c][r];
        const base = Number(type.slice(1));
        // Draw without replacement within a costume. A returning identity
        // has the same name, age, costume and set of keepsakes on other runs.
        let n = Math.floor(random()*12), key, name, age, seed;
        do {
          key = r*100+n;
          seed = (c*29 + r*13 + n*7);
          const first = names[type[0]][seed%names[type[0]].length];
          const family = surnames[(c*7 + r*9 + n*3)%surnames.length];
          name = first+" "+family;
          age = base + seed%(base<15 ? 5 : base<=18 ? 3 : 12);
          n++;
        } while (used.has(key) || namesTaken.has(name));
        used.add(key);
        namesTaken.add(name);
        const variants = memoriesFor(c,age);
        const photos = [...new Set([0,1,2,3,4].map(i=>variants[(seed+i)%variants.length]))];
        const p = {name,age,photos,cast:c,role:a.role,skin:a.skin,chair:a.chair,crutch:a.crutch,
          helper:a.helper,panic:!!a.panic,lane:Math.sign(a.lane||0),floor:level.floor,
          hall:level.hall,place:level.name,number:level.number};
        a.bio = p;
        roster.push(p);
      }
    }
    const [first, second, relation, picture] = bonds[c];
    const left = roster.filter(v=>v.role===first), right = roster.filter(v=>v.role===second);
    if (left.length && right.length && random()<.43) {
      const a = pick(left,random), b = pick(right,random);
      // A family shares a surname; the Tanakas are always the same two people.
      if (relation===0) {
        a.name="Misaki Tanaka"; a.age=32;
        b.name="Yuta Tanaka"; b.age=8;
        a.photos=[0,2,12,16]; b.photos=[2,4,17,0];
      }
      a.bond = {other:b.name,relation,picture};
    }
    // Give one ordinary adult passenger a recurring costume. Keep every
    // scheduled move, passenger count and existing family pairing intact.
    const rolesForVisit = {1:[3],2:[0,1],6:[0,3],7:[3],17:[0,2]};
    const suitable = rolesForVisit[c];
    if (suitable) {
      const paired = new Set(roster.filter(p=>p.bond).flatMap(p=>[p.name,p.bond.other]));
      const passenger = levels.flatMap(l=>l.actors).find(a=>
        a.kind==="H" && suitable.includes(a.role) && !paired.has(a.bio.name) &&
        !a.paired && !a.leap && !a.rescuing && !a.entry && !a.grab && !a.panic && !a.hunt && !a.omen && !a.clash && !a.mutation);
      if (passenger) Object.assign(passenger.bio,{traveller:true,name:"Nao Mizuno",age:25});
    }
    return roster;
  }
  function collect(c, saved, missed, random = Math.random) {
    const used = new Set();
    let lastPhoto;
    function entry(actor, safe) {
      const {photos, ...p}=actor.bio;
      if (!safe) {
        const fresh = photos.filter(i=>!used.has(i));
        p.photo = pick(fresh.length ? fresh : photos.filter(i=>i!==lastPhoto),random);
        lastPhoto=p.photo;
        used.add(p.photo);
      }
      return {...p,safe};
    }
    const people = [...saved.map(a=>entry(a,true)),...missed.map(a=>entry(a,false))];
    return {c,people,good:missed.length===0};
  }
  function relation(people) {
    const a=people.find(p=>p.bond);
    if (!a) return;
    const b=people.find(p=>p.name===a.bond.other);
    if (!b) return;
    return {a,b, outcome:a.safe ? (b.safe?0:1) : (b.safe?2:3)};
  }
  const key="pleaseopen.films.1";
  function library(storage) {
    let tapes={};
    try {
      const data=JSON.parse(storage.getItem(key));
      if(data && typeof data==="object" && !Array.isArray(data)) tapes=data;
    } catch {}
    const slot = (c,good) => c+"-"+Number(good);
    return {
      get(c,good) {
        const tape=tapes[slot(c,good)];
        if (tape?.c===c && tape.good===good && Array.isArray(tape.people) &&
            tape.people.length && tape.people.every(p=>p && typeof p.name==="string" &&
              (p.role == null ? Number.isInteger(p.skin) : !!roles[c]?.[p.role]))) return tape;
      },
      save(tape) {
        tapes[slot(tape.c,tape.good)]=tape;
        try { storage?.setItem(key,JSON.stringify(tapes)); } catch {}
      },
    };
  }
  return {cast,collect,relation,library};
})();
if (typeof module !== "undefined") module.exports=Album;

const ThreadText=(()=>{
  const lines={
    title:"Benang Merah|Benang Merah|The Red Thread|赤い糸|红线|붉은 실",
    place:"Paviliun Kuroda · Malam kebakaran · 40 → 50|Pavilion Kuroda · Malam kebakaran · 40 → 50|Kuroda Apartments · The night of the fire · 40 → 50|黒田荘・火事の夜・40階 → 50階|黑田公寓 · 火灾当夜 · 40楼 → 50楼|구로다 아파트 · 화재가 난 밤 · 40층 → 50층",
    lock:"Selesaikan empat bab pertama Nao Mizuno dahulu.|Tamatkan empat bab pertama Nao Mizuno dahulu.|Complete Nao Mizuno’s first four chapters.|水野ナオの第4章までクリアしてください。|请先通关水野奈绪的前四章。|미즈노 나오의 1장부터 4장까지 완료하세요.",
    setup:"Benang dari telinga kelinciku menjulur ke tangan Nao kecil. Lift terus naik, tapi lorong di depan kami tak pernah berganti.|Benang dari telinga arnabku bersambung ke tangan Nao kecil. Lif terus naik, tetapi koridornya tetap sama.|A thread from my rabbit’s ear leads to little Nao’s hand. The lift keeps climbing. The hallway stays the same.|ウサギの耳からほつれた糸が幼い私の手に続いている。上がっても上がっても、同じ廊下だ。|兔子耳朵上脱落的线连着小奈绪的手。电梯不停上升，眼前却始终是同一条走廊。|토끼 귀에서 풀린 실이 어린 나오의 손까지 이어진다. 승강기는 계속 올라가는데 복도는 그대로다.",
    rule:"Tahan untuk menarik, lepas di zona hijau. Saat irama muncul, ketuk sekali di zona hijau. Ketuk sesuai angka untuk melawan. Diam saat tanda larangan muncul.|Tekan lama untuk menarik, lepaskan di zon hijau. Untuk rentak, ketik sekali di zon hijau. Ketik mengikut angka untuk melawan. Jangan ketik ketika dilarang.|Hold to pull. Release in green. For a beat, tap once in green. Tap the number shown to fight back. Don’t touch the button at a stop sign.|長押しで引き寄せ、緑の範囲で離す。リズムは緑で1回、数字はその回数だけ押す。禁止マークが出たら触らない。|长按拉线，进入绿色区域时松开。节拍提示出现时在绿区按一次。按数字连击反抗。禁止标志亮起时别按。|길게 눌러 당기고 초록 구간에서 떼세요. 박자 신호는 초록 구간에서 한 번, 숫자는 그만큼 연타하세요. 금지 표시가 뜨면 누르지 마세요.",
    calm:"Jika salah, ketuk cepat lalu ulangi perintah. Hanya dua kesempatan.|Jika tersilap, ketik pantas dan ulang arahan. Hanya dua peluang.|After a mistake, tap fast and retry the cue. You get two chances.|失敗したら連打して同じ合図をやり直す。チャンスは2回。|失误时快速连按，再重试刚才的指令。只有两次机会。|실수하면 연타한 뒤 같은 신호에 다시 도전하세요. 기회는 두 번입니다.",
    ear:"Ayah menjahit telinga kelinci ini ketika aku berumur lima tahun.|Ayah jahit telinga arnab ini semasa aku berumur lima tahun.|Dad mended this ear when I was five.|五つのとき、お父さんがこの耳を縫ってくれた。|我五岁时，爸爸缝好了兔子的耳朵。|다섯 살 때 아빠가 이 귀를 꿰매 줬다.",
    string:"“Kak, kok ujung benangnya ada di tanganku?”|“Kak, kenapa hujung benang ini ada di tangan saya?”|“How come I’m holding the other end?”|「お姉ちゃん、どうして糸の先が私の手にあるの？」|“姐姐，为什么线的另一头在我手里？”|“언니, 왜 실 끝이 내 손에 있지?”",
    promise:"Pegang erat. Kali ini kita keluar bersama.|Pegang kuat-kuat. Kali ini kita keluar bersama.|Hang on. This time we’re getting out together.|しっかり握って。今度は一緒に出よう。|抓紧了。这一次我们一起出去。|꽉 잡아. 이번엔 같이 나가자.",
    caught:"Dapat! Jangan lepas tanganku.|Dah dapat! Jangan lepaskan tangan aku.|Got you! Hold on to me.|つかまえた！ 手を離さないで。|抓住了！别松手。|잡았다! 내 손 놓지 마.",
    hug:"Dua puluh tahun aku menunggu pelukan ini.|Dua puluh tahun aku menanti pelukan ini.|I’d waited twenty years for this hug.|このぬくもりを二十年待っていた。|这个拥抱，我等了二十年。|이렇게 안아 주기까지 20년이 걸렸다.",
    missing:"“Kak… benangnya masih tertarik.”|“Kak… ada yang masih menarik benang ini.”|“Someone’s still pulling the thread.”|「お姉ちゃん…まだ誰かが糸を引いてる」|“姐姐……还有人在拉这根线。”|“언니… 아직도 누가 실을 당기고 있어.”",
    father:"Dari balik pintu, tiga ketukan. Lalu suara Ayah.|Tiga ketukan dari sebalik pintu. Kemudian suara Ayah.|Three knocks outside the doors. Then Dad’s voice.|扉の向こうで三度のノック。続いてお父さんの声。|门外响起三声敲门声。接着是爸爸的声音。|문 너머에서 노크가 세 번 울렸다. 그리고 아빠 목소리.",
    years:"“Nao… siapa yang kamu bawa masuk?”|“Nao… siapa yang kamu bawa masuk?”|“Nao… who did you let in?”|「ナオ…誰を中に入れたんだ？」|“奈绪……你让谁进来了？”|“나오야… 누구를 들여보낸 거니?”",
    lost:"Benangnya putus. Yang tertinggal di tanganku hanya telinga kelinci.|Benangnya putus. Hanya telinga arnab yang tinggal di tanganku.|The thread snapped. All I had left was a rabbit’s ear.|糸が切れた。手に残ったのはウサギの耳だけ。|线断了。手里只剩下一只兔子耳朵。|실이 끊어졌다. 손에는 토끼 귀만 남았다."
  };
  const common=typeof module==="undefined"?MirrorText:require("./mirrorText.js");
  return Object.fromEntries(["id","ms-MY","en","ja","zh-Hans","ko"].map((code,i)=>{
    const {saved,best,chances}=common[code];
    return [code,{saved,best,chances,...Object.fromEntries(
      Object.entries(lines).map(([key,value])=>[key,value.split("|")[i]]))}];
  }));
})();
if(typeof module!=="undefined")module.exports=ThreadText;

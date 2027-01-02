const TetherText=(()=>{
  const lines={
    title:"Jangan Lepaskan Aku|Jangan Lepaskan Aku|Don’t Let Go of Me|私を離さないで|别松开我的手|날 놓지 마",
    best:"Langkah sempurna terbanyak|Langkah sempurna terbanyak|Most perfect steps|無傷で進んだ最多歩数|最多完美步数|최다 무실수 걸음",
    place:"Paviliun Kuroda · Lantai 40|Pavilion Kuroda · Tingkat 40|Kuroda Apartments · Floor 40|黒田荘・40階|黑田公寓 · 40楼|구로다 아파트 · 40층",
    lock:"Selesaikan enam bab pertama Nao Mizuno dahulu.|Tamatkan enam bab pertama Nao Mizuno dahulu.|Complete Nao Mizuno’s first six chapters.|水野ナオの第6章までクリアしてください。|请先通关水野奈绪的前六章。|미즈노 나오의 1장부터 6장까지 완료하세요.",
    setup:"Lift berhenti di lantai 40. Benang merah dari kelinciku terikat di pergelangan Ayah. Tiga puluh langkah lagi. Aku harus menariknya masuk.|Lif terhenti di tingkat 40. Benang merah arnabku terikat pada pergelangan tangan Ayah. Tinggal tiga puluh langkah. Aku mesti menariknya masuk.|The lift is stuck on 40. The red thread from my rabbit is tied around Dad’s wrist. Thirty steps away. I have to pull him in.|40階で止まったままのエレベーター。うさぎの赤い糸はお父さんの手首に結ばれている。あと三十歩。私が引き寄せる。|电梯停在了40楼。小兔子的红线系在爸爸手腕上。还差三十步，我得把他拉进来。|40층에 멈춘 승강기. 내 토끼 인형의 붉은 실이 아빠 손목에 묶여 있다. 서른 걸음만 더. 내가 끌어당겨야 한다.",
    rule:"Kiri untuk menarik. Ketuk sesuai jumlah, lepaskan jari atau ketuk irama di zona hijau. Kanan untuk pintu. Saat diserbu, tutup lalu tunggu isyarat buka.|Kiri untuk menarik. Ketik mengikut bilangan, lepaskan atau ketik rentak dalam zon hijau. Kanan untuk pintu. Jika diserbu, tutup dan tunggu arahan buka.|Pull on the left. Tap the count, release a hold or hit a beat in green. Use the right button for the doors. When attacked, close and wait for the signal to reopen.|左で糸を引く。指定回数押す。長押しは緑で離し、拍子は緑で一度押す。扉は右。襲われたら閉め、開ける合図を待つ。|左键拉线。按指定次数点击，长按时在绿色区松手，节拍时在绿色区点一次。右键控制门。遇袭时关门，等信号再开。|왼쪽으로 실을 당기세요. 횟수만큼 누르거나 초록 구간에서 손을 떼거나 박자를 맞추세요. 오른쪽으로 문을 닫고 신호를 기다렸다가 다시 여세요.",
    calm:"Bandingkan denyut di tanganmu dan tangan Ayah di tengah. Serempak, tarik. Berbeda, tutup. Saat benang lepas, ketuk cepat untuk merebutnya kembali.|Bandingkan denyutan di tanganmu dan tangan Ayah di tengah. Serentak, tarik. Berlainan, tutup. Jika benang terlepas, ketik pantas untuk menyambarnya semula.|Compare your pulse with the man in the middle. Pull if they match. Close if they differ. If the thread slips, tap fast to catch it again.|自分の手と中央の父の手の光を比べる。同時なら引く。ずれたら閉める。糸が滑ったら連打でつかみ直す。|比较你手上和中间那人手上的闪光。同步就拉，不同步就关门。线滑脱时快速连点抓回。|내 손과 가운데 아빠의 손을 비교하세요. 동시에 빛나면 당기고 다르면 닫으세요. 실이 미끄러지면 연타해 다시 잡으세요.",
    left:"Tarik benang|Tarik benang|Pull thread|糸を引く|拉线|실 당기기",
    right:"Pintu|Pintu|Doors|扉|门|문",
    open:"Buka|Buka|Open|開ける|开门|열기",
    close:"Tutup|Tutup|Close|閉める|关门|닫기",
    guard:"Tunggu|Tunggu|Wait|待て|等待|기다리기",
    check:"Seirama?|Serentak?|In sync?|同時？|同步吗？|같은 박자?",
    compare:"Bandingkan dengan Ayah di tengah. Sama → tarik. Beda → tutup.|Bandingkan dengan Ayah di tengah. Sama → tarik. Berbeza → tutup.|Compare your pulse to Dad’s in the center. Same → pull. Different → close.|中央の手と自分の手。同時なら引く。ずれたら閉める。|中间的手和你的手。同步就拉，不同步就关门。|가운데 손과 내 손. 같으면 당기기, 다르면 닫기.",
    catch:"Raih lagi|Sambar semula|Grab it|つかめ|抓紧|다시 잡기",
    back:"Aku kembali ke lantai 40. Kali ini, pintunya menungguku.|Aku kembali ke tingkat 40. Kali ini, pintu itu menungguku.|Back on 40. This time the doors waited for me.|また40階だ。今度は扉が私を待っていた。|我又回到了40楼。这一次，门在等我。|다시 40층이다. 이번엔 문이 나를 기다렸다.",
    grip:"“Ayah… pegang benangnya.”|“Ayah… pegang benang itu.”|“Dad… hold on to the thread.”|「お父さん…糸をつかんで」|“爸爸……抓住线。”|“아빠… 실을 잡아.”",
    home:"“Kali ini aku yang akan membawamu pulang.”|“Kali ini biar aku bawa Ayah pulang.”|“This time I’ll be the one to take you home.”|「今度は私がお父さんを連れて帰るから」|“这次换我带你回家。”|“이번엔 내가 아빠를 집에 데려갈게.”",
    fall:"“Ayah, lihat aku!”|“Ayah, pandang aku!”|“Dad, look at me!”|「お父さん、こっちを見て！」|“爸爸，看着我！”|“아빠, 나를 봐!”",
    surrender:"“Nao… tutup saja.”|“Nao… tutup sajalah.”|“Nao… just close it.”|「ナオ…もう閉めていいよ」|“奈绪……关门吧。”|“나오야… 그냥 닫으렴.”",
    ride:"“Siapa yang Ayah gendong?”|“Siapa yang Ayah dukung?”|“Dad, who’s on your back?”|「お父さん、誰をおぶってるの？」|“爸爸，你背着谁？”|“아빠, 누굴 업고 있어?”",
    drag:"“Jangan lepaskan aku!”|“Jangan lepaskan aku!”|“Don’t let go of me!”|「手を離さないで！」|“别松手！”|“놓지 마!”",
    reach:"Langkahnya tak bersuara lagi.|Langkahnya tidak lagi berbunyi.|His footsteps had gone silent.|足音が消えた。|脚步声消失了。|발소리가 사라졌다.",
    last:"“Tahan pintunya, Nao!”|“Tahan pintu itu, Nao!”|“Hold the doors, Nao!”|「ナオ、扉を押さえて！」|“奈绪，撑住门！”|“나오야, 문을 잡아!”",
    safe:"Aku merasakan lengannya memelukku.|Aku terasa lengannya memelukku.|I felt his arms around me.|お父さんの腕に包まれた。|我感觉到他抱住了我。|아빠의 팔이 나를 감쌌다.",
    feet:"“Ayah… kenapa sepatumu tidak basah?”|“Ayah… kenapa kasut Ayah tak basah?”|“Dad… why are your shoes dry?”|「お父さん…どうして靴が濡れてないの？」|“爸爸……你的鞋怎么没湿？”|“아빠… 왜 구두가 안 젖었어?”",
    knock:"Tiga ketukan. Dari luar.|Tiga ketukan. Dari luar.|Three knocks. From outside.|外から、三度のノック。|外面响起三声敲门声。|밖에서 세 번, 문을 두드렸다.",
    years:"Dari balik pintu, suara Ayah berbisik. “Nao… jangan lepaskan aku.”|Dari sebalik pintu, kedengaran bisikan Ayah. “Nao… jangan lepaskan aku.”|Dad’s voice whispered through the doors. “Nao… don’t let go of me.”|扉の向こうでお父さんがささやいた。「ナオ…手を離さないで」|门外传来爸爸的低语。“奈绪……别松开我的手。”|문밖에서 아빠가 속삭였다. “나오야… 날 놓지 마.”",
    lost:"Benangnya putus. Sesuatu menarikku keluar.|Benang itu putus. Sesuatu menarikku keluar.|The thread snapped. Something pulled me out.|糸が切れた。何かが私を引きずり出した。|线断了。有什么把我拖了出去。|실이 끊어졌다. 무언가 나를 밖으로 끌어냈다."
  };
  const mirror=typeof module==="undefined"?MirrorText:require("./mirrorText.js");
  return Object.fromEntries(["id","ms-MY","en","ja","zh-Hans","ko"].map((code,i)=>{
    const {saved,chances}=mirror[code];
    return [code,{saved,chances,...Object.fromEntries(
      Object.entries(lines).map(([k,value])=>[k,value.split("|")[i]]))}];
  }));
})();
if(typeof module!=="undefined")module.exports=TetherText;

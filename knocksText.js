const KnocksText=(()=>{
  const lines={
    title:"Tiga Ketukan|Tiga Ketukan|Three Knocks|三度のノック|三声敲门声|세 번의 노크",
    place:"Paviliun Kuroda · Lift penumpang · 40 → 01|Pavilion Kuroda · Lif penumpang · 40 → 01|Kuroda Apartments · Passenger lift · 40 → 01|黒田荘・乗用エレベーター・40階 → 1階|黑田公寓 · 客梯 · 40楼 → 1楼|구로다 아파트 · 승객용 승강기 · 40층 → 1층",
    lock:"Selesaikan tujuh bab pertama Nao Mizuno dahulu.|Tamatkan tujuh bab pertama Nao Mizuno dahulu.|Complete Nao Mizuno’s first seven chapters.|水野ナオの第7章までクリアしてください。|请先通关水野奈绪的前七章。|미즈노 나오의 1장부터 7장까지 완료하세요.",
    setup:"Ayah memelukku dari belakang. Di luar, seseorang mengetuk tiga kali. Benang di tanganku ikut tertarik. Lalu orang yang memelukku mulai menirunya.|Ayah memelukku dari belakang. Di luar, seseorang mengetuk tiga kali. Benang di tanganku tersentak. Kemudian orang yang memelukku mula menirunya.|Dad held me from behind. Someone outside knocked three times. The thread tugged at my hand. Then the man holding me began to imitate him.|背中からお父さんに抱きしめられた。外から三度のノック。手元の糸が引かれた。私を抱いている人が、その音をまねし始めた。|爸爸从背后抱着我。门外有人敲了三下，手里的线也跟着绷紧了。抱着我的人开始模仿那声音。|아빠가 뒤에서 나를 안았다. 밖에서 노크가 세 번 울리자 손에 감긴 실이 당겨졌다. 나를 안은 사람이 그 소리를 흉내 내기 시작했다.",
    rule:"Ingat sisi kaca saat benang merah menegang. Abaikan ketukan saat benang kendur. Saat muncul BALAS, ulangi tiga ketukan dengan tombol kiri dan kanan.|Ingat sisi tingkap ketika benang merah menegang. Abaikan ketukan jika benang kendur. Apabila tertera BALAS, ulang tiga ketukan dengan butang kiri dan kanan.|Remember which pane lights up when the thread pulls tight. Ignore knocks on a slack thread. At REPLY, repeat the three knocks using the left and right buttons.|赤い糸が張った時に光る窓の左右を覚える。糸が緩んだままの音は無視。「返せ」で左右のボタンを同じ順に三回押す。|记住红线绷紧时亮起的是哪边的窗。线松时的敲击不用管。出现“回应”后，用左右键按顺序敲三下。|실이 팽팽해질 때 빛나는 창의 방향을 기억하세요. 실이 느슨하면 무시하세요. ‘답하기’가 뜨면 좌우 버튼으로 세 번 똑같이 두드리세요.",
    calm:"Saat dicengkeram, ikuti panah. Lepaskan jari atau ketuk irama di zona hijau. Jika salah, ketuk bergantian untuk lolos dan dengarkan ulang.|Jika dicengkam, ikut anak panah. Lepaskan jari atau ketik rentak di zon hijau. Jika tersilap, ketik berselang-seli untuk melepaskan diri dan dengar semula.|When grabbed, follow the arrows. Release a hold or tap the beat in green. After a mistake, alternate sides to break free and listen again.|つかまれたら矢印に従う。長押しは緑で離し、拍子は緑で一度押す。失敗したら交互に押して振りほどき、もう一度聞く。|被抓住时跟随箭头。长按时在绿色区松手，节拍时在绿色区点一下。出错后交替点击挣脱，再听一次。|붙잡히면 화살표를 따라가세요. 초록 구간에 손을 떼거나 박자를 맞추세요. 실수하면 번갈아 눌러 빠져나온 뒤 다시 들으세요.",
    left:"Kiri|Kiri|Left|左|左|왼쪽",
    right:"Kanan|Kanan|Right|右|右|오른쪽",
    best:"Balasan sempurna terbanyak|Balasan sempurna terbanyak|Most perfect replies|正しく返せた最多回数|最多完美回应|최다 무실수 응답",
    listen:"Ingat arah tarikan|Ingat arah tarikan|Remember each tug|糸の向きを覚えて|记住拉线方向|당기는 방향 기억",
    reply:"Balas|Balas|Reply|返せ|回应|답하기",
    alternate:"Lepaskan diri|Lepaskan diri|Break free|振りほどけ|挣脱|뿌리치기",
    real:"Kaca menyala, benang menegang. Ingat arahnya.|Tingkap menyala, benang menegang. Ingat arahnya.|The glass lights up. The thread tightens. Remember the side.|窓が光り、糸が張る。左右を覚えて。|窗户亮起，红线绷紧。记住方向。|창이 빛나고 실이 팽팽해진다. 방향을 기억하자.",
    fake:"Suara tanpa tarikan… itu dia yang di dalam.|Bunyi tanpa tarikan… itu yang di dalam.|A knock without a tug… that’s the one inside.|糸を引かない音は…中の人だ。|只响不拉线的……是里面那个人。|실이 움직이지 않으면… 안에 있는 사람이야.",
    repeat:"Ulangi tiga arah tadi.|Ulang tiga arah tadi.|Repeat the three directions.|同じ順に三回。|按刚才的顺序敲三下。|기억한 순서대로 세 번.",
    outside:"Tiga ketukan lagi. Kali ini tepat di telingaku.|Tiga ketukan lagi. Kali ini betul-betul di telingaku.|Three more knocks. This time right by my ear.|また三度。今度は耳元で。|又是三下。这次就在耳边。|또 세 번. 이번엔 바로 귓가에서.",
    father:"“Nao, ingat waktu Ayah pulang larut malam?”|“Nao, masih ingat waktu Ayah balik lewat malam?”|“Nao, remember when I used to come home late?”|「ナオ、父さんの帰りが遅かった夜、覚えてるか？」|“奈绪，还记得爸爸以前深夜回家的时候吗？”|“나오야, 아빠가 늦게 들어오던 밤 기억나니?”",
    code:"Dulu aku membalas tiga ketukan Ayah sebelum membukakan pintu.|Dulu aku membalas tiga ketukan Ayah sebelum membuka pintu.|I used to knock back three times before I let Dad in.|私は同じように三度たたき返してから、鍵を開けた。|以前，我总会先回敲三下，再给爸爸开门。|아빠에게 문을 열어 주기 전, 나도 똑같이 세 번 두드리곤 했다.",
    whisper:"“Kenapa kamu membalasnya, Nao?”|“Kenapa kamu membalasnya, Nao?”|“Why are you answering him, Nao?”|「ナオ、どうしてそいつに返すんだ？」|“奈绪，你为什么要回应他？”|“나오야, 왜 저 사람한테 대답하니?”",
    arms:"Pelukannya makin erat. Aku hampir tak bisa bernapas.|Pelukannya semakin erat. Aku hampir tak dapat bernafas.|His arms tightened. I could barely breathe.|腕に力がこもる。息ができない。|他越抱越紧，我几乎喘不过气。|팔에 힘이 들어갔다. 숨이 막혔다.",
    final:"“Sekali lagi, Nao. Ayah tunggu di bawah.”|“Sekali lagi, Nao. Ayah tunggu di bawah.”|“One more time, Nao. I’ll wait downstairs.”|「あと一度だ、ナオ。下で待ってる」|“再来一次，奈绪。爸爸在楼下等你。”|“한 번만 더, 나오야. 아래에서 기다릴게.”",
    loosen:"Di lobi, pelukan itu mengendur.|Di lobi, pelukan itu terlerai.|At the lobby, his arms loosened.|一階で、腕の力が抜けた。|到了一楼，那双手臂松开了。|1층에 닿자 팔에 힘이 풀렸다.",
    coat:"Yang tersisa hanya jaket Ayah. Masih hangat.|Hanya jaket Ayah yang tinggal. Masih hangat.|Only Dad’s jacket remained. Still warm.|残ったのはお父さんの上着だけ。まだ温かい。|只剩下爸爸的外套。还带着体温。|아빠의 재킷만 남았다. 아직 따뜻했다.",
    stairs:"Benang merah itu menuju tangga darurat.|Benang merah itu menghala ke tangga kecemasan.|The red thread led to the fire stairs.|赤い糸は非常階段へ続いていた。|红线一直延伸到消防楼梯。|붉은 실이 비상계단으로 이어졌다.",
    years:"Dari balik pintu merah, tiga ketukan. Kelinci di tangga membalasnya lebih dulu.|Dari sebalik pintu merah, tiga ketukan. Arnab di tangga membalasnya dahulu.|Three knocks behind the red door. The rabbit on the stairs answered before I could.|赤い扉の向こうから三度。私より先に、階段のうさぎが返した。|红门后响了三声。我还没动，楼梯上的兔子就先回应了。|빨간 문 너머에서 세 번. 계단에 앉은 토끼가 나보다 먼저 대답했다.",
    lost:"Aku membalas ketukan yang salah. Dia berbisik, “Akhirnya kamu mengenali Ayah.”|Aku tersalah balas ketukan. Dia berbisik, “Akhirnya kamu kenal Ayah.”|I answered the wrong knock. He whispered, “You finally recognized me.”|返す音を間違えた。耳元で「やっと父さんだと分かったか」と聞こえた。|我回应错了。他低声说：“你终于认出爸爸了。”|엉뚱한 노크에 답했다. 그가 속삭였다. “이제야 아빠를 알아보는구나.”"
  };
  const mirror=typeof module==="undefined"?MirrorText:require("./mirrorText.js");
  return Object.fromEntries(["id","ms-MY","en","ja","zh-Hans","ko"].map((code,i)=>{
    const {saved,chances}=mirror[code];
    return [code,{saved,chances,...Object.fromEntries(Object.entries(lines).map(([k,row])=>[k,row.split("|")[i]]))}];
  }));
})();
if(typeof module!=="undefined")module.exports=KnocksText;

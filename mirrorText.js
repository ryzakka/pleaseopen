const MirrorText=(()=>{
  const codes=["id","ms-MY","en","ja","zh-Hans","ko"];
  const lines={
    title:"Jangan Menoleh|Jangan Menoleh|Don’t Look Back|振り向かないで|别回头|뒤돌아보지 마",
    place:"Paviliun Kuroda · Lift penumpang · B1 → 40|Pavilion Kuroda · Lif penumpang · B1 → 40|Kuroda Apartments · Passenger lift · B1 → 40|黒田荘・乗用エレベーター・地下1階 → 40階|黑田公寓 · 客梯 · B1 → 40楼|구로다 아파트 · 승객용 승강기 · 지하 1층 → 40층",
    lock:"Selesaikan tiga bab pertama Nao Mizuno dahulu.|Tamatkan tiga bab pertama Nao Mizuno dahulu.|Complete Nao Mizuno’s first three chapters.|水野ナオの第3章までクリアしてください。|请先通关水野奈绪的前三章。|미즈노 나오의 1장부터 3장까지 완료하세요.",
    setup:"Ada yang berdiri di belakangku. Ayah memintaku mengawasi cermin sampai lantai 40.|Ada yang berdiri di belakangku. Ayah suruh aku perhatikan cermin hingga tingkat 40.|Something’s standing behind me. Dad told me to watch the mirror all the way to floor 40.|背後に誰かいる。40階まで鏡から目を離すなと、お父さんが言った。|我身后站着什么。爸爸让我一直盯着镜子，直到40楼。|누군가 내 뒤에 서 있다. 아빠는 40층까지 거울에서 눈을 떼지 말라고 했다.",
    rule:"Anak memeluk kelinci, jangan sentuh tombol. Sosok menerjang, ketuk sesuai angka. Telapak tangan, tahan lalu lepas saat penanda masuk zona hijau.|Jika anak memeluk arnab, jangan sentuh butang. Jika lembaga menerkam, ketik mengikut angka. Jika nampak tapak tangan, tekan lama dan lepaskan di zon hijau.|Child hugging a rabbit? Don’t touch the button. A lunge? Tap the number shown. A palm? Hold and release in the green zone.|ウサギを抱いた子なら触らない。襲ってきたら表示回数だけ連打。手のひらなら長押しして緑の範囲で離す。|孩子抱着兔子时别按。有人扑来时按指定次数。看见手掌就长按，指示条进入绿色区域时松开。|토끼를 안은 아이가 보이면 누르지 마세요. 달려들면 표시된 횟수만큼 연타하세요. 손바닥이 보이면 길게 누르고 초록색 구간에서 떼세요.",
    calm:"Satu lantai bisa punya tiga tanda beruntun. Jika salah, ketuk cepat untuk lolos. Hanya dua kesempatan.|Satu tingkat boleh ada tiga isyarat berturut-turut. Jika tersilap, ketik pantas untuk terlepas. Hanya dua peluang.|Up to three signs can follow each other on one floor. You can escape two mistakes by tapping fast.|一つの階で合図は最大3回。間違えても2回までなら連打で逃げられる。|每层最多连续出现三个信号。失误后快速连按可以脱身，只有两次机会。|한 층에 신호가 최대 세 번 이어집니다. 실수해도 두 번까지는 연타로 벗어날 수 있습니다.",
    saved:"Sempurna|Sempurna|Perfect|無傷|完美|무실수",
    best:"Lantai sempurna terbanyak|Tingkat sempurna terbanyak|Most perfect floors|無傷で抜けた階の最高記録|完美楼层纪录|무실수 층 최고 기록",
    chances:"Kesempatan|Peluang|Chances|残り|剩余机会|남은 기회",
    behind:"Tadi aku sendirian. Sekarang ada dua napas.|Tadi aku seorang diri. Kini ada dua bunyi nafas.|I was alone. Now I can hear two people breathing.|一人だったはずなのに、二人分の息が聞こえる。|刚才只有我一个人。现在却有两个人的呼吸声。|혼자였는데 두 사람의 숨소리가 들린다.",
    child:"“Kak… kenapa kelinci kita sama?”|“Kak… kenapa arnab kita sama?”|“Miss… why do we have the same bunny?”|「お姉ちゃん…どうして同じウサギを持ってるの？」|“姐姐……为什么我们的兔子一模一样？”|“언니… 왜 우리 토끼가 똑같아?”",
    warn:"“Nao, jangan menoleh. Lihat cerminnya.”|“Nao, jangan menoleh. Tengok cermin.”|“Nao, don’t look back. Watch the mirror.”|「ナオ、振り向くな。鏡を見てろ」|“奈绪，别回头。看着镜子。”|“나오야, 뒤돌아보지 마. 거울을 봐.”",
    forty:"Lantai 40. Di sinilah aku didorong keluar.|Tingkat 40. Di sinilah aku ditolak keluar.|Floor 40. This is where they pushed me out.|40階。私が突き出された場所だ。|40楼。我就是在这里被推出去的。|40층. 내가 떠밀려 나간 곳이다.",
    stayed:"“Kakak ingat saat orang itu mendorongmu?”|“Kakak ingat waktu lelaki itu tolak kakak?”|“Remember when that man pushed you?”|「あの人に押されたときのこと、覚えてる？」|“姐姐，还记得那个男人推你时的事吗？”|“언니, 그 남자가 밀었을 때 기억나?”",
    pushed:"“Kakak yang keluar. Aku tetap di sini bersama Ayah.”|“Kakak yang keluar. Saya masih di sini dengan Ayah.”|“You got out. I stayed here with Dad.”|「外に出たのはお姉ちゃん。私はここに、お父さんと残ったの」|“出去的是姐姐。我和爸爸一直留在这里。”|“나간 건 언니야. 난 아빠랑 여기 남았어.”",
    years:"Di balik kaca, ia masih berumur lima tahun.|Di sebalik kaca, dia masih berusia lima tahun.|On the other side of the glass, she’s still five.|ガラスの向こうのあの子は、今も5歳のままだ。|玻璃另一边的她，依然只有五岁。|유리 너머의 그 아이는 아직도 다섯 살이다.",
    lost:"Aku sudah berhenti bergerak. Pantulanku belum.|Aku sudah berhenti bergerak. Bayanganku masih bergerak.|I stopped moving. My reflection didn’t.|私は動きを止めた。鏡の私はまだ動いている。|我停下了。镜子里的我还在动。|나는 멈췄다. 거울 속 나는 아직도 움직인다."
  };
  return Object.fromEntries(codes.map((code,i)=>[code,Object.fromEntries(
    Object.entries(lines).map(([k,v])=>[k,v.split("|")[i]]))]));
})();
if(typeof module!=="undefined")module.exports=MirrorText;

const BelowText=(()=>{
  const codes=["id","ms-MY","en","ja","zh-Hans","ko"];
  const lines={
    title:"Ketukan Keempat|Ketukan Keempat|The Fourth Knock|四度目のノック|第四声敲门|네 번째 노크",
    place:"Paviliun Kuroda · Ruang mesin · B1|Pavilion Kuroda · Bilik mesin · B1|Kuroda Apartments · Machine room · B1|黒田荘・機械室・地下1階|黑田公寓 · 机房 · 地下一层|구로다 아파트 · 기계실 · 지하 1층",
    lock:"Selesaikan Bab 1 dan 2 Nao Mizuno dahulu.|Tamatkan Bab 1 dan 2 Nao Mizuno dahulu.|Finish Nao Mizuno’s first two chapters.|水野ナオの第1章と第2章をクリアしてください。|请先通关水野奈绪的第一章和第二章。|미즈노 나오의 1장과 2장을 먼저 완료하세요.",
    setup:"Lift jatuh ke B1. Setiap pintu terbuka, lorongnya berbeda. Di telepon darurat, seseorang memanggil namaku.|Lif terhempas ke B1. Setiap kali pintu terbuka, koridornya berubah. Ada yang memanggil namaku di telefon kecemasan.|The lift plunged to B1. Each time the doors open, the hallway changes. Someone on the emergency phone knows my name.|地下1階まで落ちた。扉が開くたび、廊下が違う。非常電話の向こうで誰かが私の名を呼ぶ。|电梯坠到了地下一层。每次开门，走廊都不一样。有人在紧急电话那头喊我的名字。|지하 1층까지 추락했다. 문이 열릴 때마다 복도가 달라진다. 비상 전화 너머 누군가 내 이름을 부른다.",
    rule:"Hitung ketukannya. Tunggu lampu merah padam. Jika terdengar tepat tiga ketukan, ketuk tombol tutup tiga kali. Selain itu, ketuk sekali saja.|Kira bunyi ketukan. Tunggu lampu merah padam. Jika tepat tiga ketukan, ketik butang tutup tiga kali. Jika tidak, ketik sekali sahaja.|Count the knocks. Wait for the red light to go out. If you heard exactly three, tap Close three times. Otherwise, tap once.|赤い灯りが消えるまでノックを数えよう。ちょうど3回なら閉ボタンを3回、それ以外は1回だけ押す。|数敲门声，等红灯熄灭。正好三声就按三次关门键，其他情况只按一次。|빨간불이 꺼질 때까지 노크를 세세요. 정확히 세 번이면 닫기 버튼을 세 번, 그 외에는 한 번만 누르세요.",
    calm:"Bertahan delapan putaran. Jika salah, ketuk cepat untuk melepaskan pintu. Kesalahan keempat berakibat fatal.|Bertahan lapan pusingan. Jika tersilap, ketik pantas untuk melepaskan pintu. Kesilapan keempat membawa maut.|Survive eight rounds. Tap fast to break a grip after a mistake. The fourth mistake is fatal.|8回しのごう。間違えたら連打で手を振りほどこう。4度目の失敗で命を落とす。|撑过八轮。答错时快速连按挣脱。第四次出错就会丧命。|여덟 번을 버티세요. 틀리면 연타해서 손을 떼어 내세요. 네 번째 실수는 죽음으로 이어집니다.",
    chances:"Kesempatan|Peluang|Chances|残り|剩余机会|남은 기회",
    saved:"Tepat|Tepat|Correct|正解|正确|정답",
    best:"Balasan tepat terbanyak|Balasan tepat terbanyak|Best replies|最高正解数|最佳成绩|최고 기록",
    fall:"B1… Lift ini seharusnya berhenti di lobi.|B1… Sepatutnya lif ini berhenti di lobi.|B1… This lift only goes down to the lobby.|地下1階？ このエレベーターはロビーまでのはず。|地下一层？这部电梯最低只到大厅啊。|지하 1층? 이 승강기는 로비까지만 가는데.",
    voice:"“Nao… masih ingat ketukan Ayah?”|“Nao… masih ingat ketukan Ayah?”|“Nao… remember how I used to knock?”|「ナオ…父さんのノック、覚えてるか？」|“奈绪……还记得爸爸怎么敲门吗？”|“나오야… 아빠가 어떻게 문을 두드렸는지 기억나니?”",
    warning:"“Tunggu sampai lampu padam. Ia bisa menirukan Ayah.”|“Tunggu lampu padam. Dia boleh tiru Ayah.”|“Wait until the light goes out. It can copy me.”|「灯りが消えるまで待つんだ。あいつは父さんのまねをする」|“等灯灭了再答。它会模仿爸爸。”|“불이 꺼질 때까지 기다려. 그게 아빠 흉내를 낼 수 있어.”",
    listen:"Dengarkan|Dengar|Listen|聞いて|听|잘 들으세요",
    reply:"Balas sekarang|Balas sekarang|Reply now|今だ|现在回应|지금 답하세요",
    help:"3 ketukan → 3 kali · lainnya → 1 kali|3 ketukan → 3 kali · selainnya → 1 kali|3 knocks → 3 taps · otherwise → 1 tap|3回なら3回、それ以外は1回|三声按三次，其他按一次|세 번이면 3회 · 그 외 1회",
    escaped:"Hampir saja…|Nyaris…|That was close…|危なかった…|好险……|아슬아슬했어…",
    falseAlarm:"Ada yang meniru Ayah.|Ada yang meniru Ayah.|Something’s copying Dad.|何かが父さんのまねをしてる。|有东西在学爸爸。|뭔가 아빠 흉내를 내고 있어.",
    answered:"Ayah, aku di sini.|Ayah, aku di sini.|Dad, I’m here.|お父さん、ここだよ。|爸爸，我在这里。|아빠, 나 여기 있어.",
    lost:"Aku mendengar ketukan terakhir dari dalam lift.|Ketukan terakhir datang dari dalam lif.|The last knock came from inside the lift.|最後のノックは、中から聞こえた。|最后一声敲门，来自电梯里面。|마지막 노크는 승강기 안에서 들렸다.",
    hello:"Ayah? Ini aku, Nao. Aku sudah 25 tahun.|Ayah? Ini Nao. Umurku dah 25 tahun.|Dad? It’s Nao. I’m twenty-five now.|お父さん？ ナオだよ。もう25歳になったよ。|爸爸？我是奈绪。我已经25岁了。|아빠? 나 나오야. 나 이제 스물다섯이야.",
    birthday:"“Tapi… hari ini ulang tahunmu yang kelima.”|“Tapi… hari ini hari jadi kamu yang kelima.”|“But… it’s your fifth birthday today.”|「でも…今日はお前の5歳の誕生日だぞ」|“可是……今天是你五岁生日啊。”|“그런데… 오늘이 네 다섯 번째 생일이잖아.”",
    who:"“Kalau kamu di sana… siapa yang sedang Ayah gendong?”|“Kalau kamu di sana… siapa yang Ayah dukung ini?”|“If you’re there… who am I carrying?”|「そこにいるなら…父さんが今抱いてるのは誰だ？」|“如果你在那里……那爸爸现在抱着的是谁？”|“네가 거기 있으면… 지금 아빠가 안고 있는 건 누구지?”",
    years:"Ketukan keempat itu… datang dari balik punggungku.|Ketukan keempat itu… datang dari belakangku.|The fourth knock… came from right behind me.|四度目のノックは…私のすぐ後ろから。|第四声敲门……就在我背后。|네 번째 노크는… 바로 내 뒤에서 들렸다."
  };
  return Object.fromEntries(codes.map((code,i)=>[code,Object.fromEntries(
    Object.entries(lines).map(([k,v])=>[k,v.split("|")[i]]))]));
})();
if(typeof module!=="undefined")module.exports=BelowText;

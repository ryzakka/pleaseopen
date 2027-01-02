const WatchText=(()=>{
  const lines={
    title:"Jangan Lihat ke Belakang|Jangan Pandang ke Belakang|Don’t Look Behind You|後ろを見ないで|别往身后看|뒤를 보지 마",
    place:"Paviliun Kuroda · Pos keamanan lobi|Pavilion Kuroda · Bilik pengawal di lobi|Kuroda Apartments · Lobby security office|黒田荘・ロビーの警備室|黑田公寓 · 大堂值班室|구로다 아파트 · 로비 경비실",
    lock:"Selesaikan delapan bab pertama Nao Mizuno dahulu.|Tamatkan lapan bab pertama Nao Mizuno dahulu.|Complete Nao Mizuno’s first eight chapters.|水野ナオの第8章までクリアしてください。|请先通关水野奈绪的前八章。|미즈노 나오의 1장부터 8장까지 완료하세요.",
    setup:"Ayah masih di telepon ketika kudengar suaranya di balik pintu. Katanya, dia baru akan tiba delapan menit lagi.|Ayah masih di talian ketika aku terdengar suaranya di sebalik pintu. Katanya, lapan minit lagi baru dia sampai.|Dad was still on the phone when I heard his voice outside the door. He said he was eight minutes away.|電話はまだつながっているのに、扉の外からお父さんの声がした。着くまであと八分かかるって。|爸爸还在跟我通电话，门外却传来了他的声音。他说还要八分钟才能到。|아빠와 통화 중인데 문밖에서 아빠 목소리가 들렸다. 오려면 아직 8분은 걸린다고 했는데.",
    rule:"Awasi CCTV. Tekan Tutup jika sosok mendekat. Jika diam atau kosong, tunggu.|Awasi CCTV. Tekan Tutup jika bayang menghampiri. Jika pegun atau kosong, tunggu.|Watch the monitor. Close if the figure approaches. Wait if still or empty.|監視画面の影が近づいたら閉める。静止画や無人なら待つ。|监控里的人影靠近就关门。静止或无人就等。|화면 속 그림자가 다가오면 닫으세요. 멈춰 있거나 비어 있으면 기다리세요.",
    quota:"Amankan minimal|Lindungi sekurangnya|Keep safe at least|最低防衛回数|至少守住|최소 방어 횟수",
    abandoned:"Terlalu banyak kunci yang patah. Aku tak bisa menjaga pintu ini lagi.|Terlalu banyak kunci patah.|Too many locks broke. I can’t guard the door anymore.|鍵が壊れた。もう守れない。|坏掉的锁太多了。我守不住了。|잠금장치가 너무 많이 부서졌어.",
    calm:"Saat janggal, ikuti ikon kedua tombol. Di luar itu, buka hanya saat Ayah menelepon di 00.00.|Ketika ganjil, ikut ikon kedua-dua butang. Selain itu, buka hanya apabila ayah menelefon pada 00.00.|Follow both button cues during disturbances. Otherwise open only when Dad calls at 00:00.|異変中は両ボタンの指示に従う。それ以外は残り00:00で父から電話が来た時だけ開ける。|异常时按提示使用两个按钮。其他时候只在00:00爸爸来电时开门。|이상 현상 중에는 두 버튼의 지시를 따르세요. 그 외에는 00:00에 아빠가 전화할 때만 여세요.",
    best:"Terbaik|Terbaik|Best|最高記録|最佳|최고 기록",
    saved:"Aman|Selamat|Safe|無傷|安全|무사",
    chances:"Kunci|Kunci|Locks|鍵|门锁|자물쇠",
    left:"Buka pintu|Buka pintu|Open door|扉を開ける|开门|문 열기",
    right:"Tutup pintu|Tutup pintu|Close door|扉を閉める|关门|문 닫기",
    check:"Awasi CCTV|Perhatikan CCTV|Watch CCTV|モニターを見て|看监控|CCTV 확인",
    brace:"Dorong kembali|Tolak semula|Push back|押し返せ|推回去|밀어내기",
    thread:"Kugendong kelinciku. Benangnya masuk ke bawah pintu merah.|Aku mendukung arnabku. Benangnya menyusup ke bawah pintu merah.|I picked up my rabbit. Its thread ran under the red door.|うさぎを抱き上げた。糸は赤い扉の下へ続いていた。|我抱起兔子。红线一直伸到门缝底下。|토끼를 안아 들었다. 실이 빨간 문 밑으로 이어져 있었다.",
    phone:"“Nao? Sudah sampai di bawah?”|“Nao? Dah sampai di bawah?”|“Nao? Are you downstairs?”|「ナオ？ もう下に着いたか？」|“奈绪？你到楼下了吗？”|“나오야, 아래층에 도착했니?”",
    where:"“Ayah… Ayah di mana?”|“Ayah… Ayah di mana?”|“Dad… where are you?”|「お父さん……今どこ？」|“爸爸……你在哪儿？”|“아빠… 어디야?”",
    wait:"“Delapan menit lagi. Kunci pintunya. Jangan biarkan siapa pun masuk.”|“Lapan minit lagi. Kunci pintu. Jangan benarkan sesiapa masuk.”|“Eight minutes. Lock the door. Don’t let anyone in.”|「あと八分だ。鍵をかけろ。誰も入れるなよ」|“还有八分钟。锁好门，谁也别放进来。”|“8분이면 돼. 문 잠그고 아무도 들이지 마.”",
    voice:"“Nao… bukakan pintunya.”|“Nao… bukakan pintu.”|“Nao… let me in.”|「ナオ……開けてくれ」|“奈绪……开门啊。”|“나오야… 문 좀 열어 줘.”",
    guard:"Tunggu telepon Ayah. Jangan buka pintu.|Tunggu panggilan Ayah. Jangan buka pintu.|Wait for Dad’s call. Keep the door locked.|お父さんの電話を待とう。まだ開けちゃだめ。|等爸爸的电话。别开门。|아빠 전화를 기다리자. 문을 열면 안 돼.",
    father:"Di monitor, lorong itu kosong.|Di skrin, koridor itu kosong.|On the monitor, the hall is empty.|モニターの廊下には誰もいない。|监控里的走廊空无一人。|화면 속 복도는 텅 비었다.",
    child:"Kelinciku… tadi masih di pelukanku.|Arnabku… tadi masih dalam pelukan aku.|My rabbit… I was just holding it.|うさぎ……今まで抱いてたのに。|我的兔子……刚才还在我怀里。|내 토끼… 방금까지 안고 있었는데.",
    inside:"Ketukannya dari dalam.|Ketukan itu dari dalam.|The knocking is coming from inside.|叩いているのは、こっち側だ。|敲门声来自屋里。|두드리는 소리가 안에서 난다.",
    camera:"Itu… punggungku.|Itu… belakang aku.|That’s me… from behind.|あれ……私の背中だ。|那是……我的背影。|저건… 내 뒷모습이야.",
    handle:"Kuncinya bergerak sendiri.|Kuncinya bergerak sendiri.|The lock is turning by itself.|鍵が勝手に回ってる。|锁自己转了起来。|자물쇠가 저절로 돌아간다.",
    arrived:"“Nao, Ayah sudah di depan.” Buka pintu.|“Nao, Ayah dah sampai.” Buka pintu.|“Nao, I’m here.” Open the door.|「ナオ、着いたぞ」扉を開けよう。|“奈绪，我到了。”打开门。|“나오야, 아빠 왔다.” 문을 여세요.",
    embrace:"Untuk pertama kalinya malam itu, aku bisa bernapas.|Buat pertama kali malam itu, aku dapat menarik nafas lega.|For the first time that night, I could breathe.|今夜初めて、息ができた。|这一晚，我终于能喘口气了。|오늘 밤 처음으로 숨이 쉬어졌다.",
    question:"“Nao… sejak kapan kamu berdiri di luar?”|“Nao… sejak bila kamu berdiri di luar?”|“Nao… how long have you been standing outside?”|「ナオ……いつから外にいたんだ？」|“奈绪……你什么时候站到外面去了？”|“나오야… 언제부터 밖에 서 있었니?”",
    years:"Di monitor, aku menangis minta dibukakan. Lalu siapa yang Ayah peluk?|Di skrin, aku menangis meminta pintu dibuka. Jadi siapa yang Ayah peluk?|On the monitor, I was crying to be let in. Who was Dad holding?|画面の中で私は泣きながら扉を叩いていた。じゃあ、お父さんが抱いているのは誰？|监控里的我正哭着求他开门。那爸爸抱着的是谁？|화면 속 나는 울면서 문을 열어 달라고 했다. 그럼 아빠가 안고 있는 건 누구지?",
    lost:"Pintu menganga. Telepon berdering lagi, tapi tanganku sudah tak bisa meraihnya.|Pintu ternganga. Telefon berdering lagi, tapi tanganku tak mampu mencapainya.|The door swung wide. The phone rang again, just out of reach.|扉が開いた。電話がまた鳴った。もう手が届かない。|门被撞开了。电话又响了，我却再也够不到了。|문이 활짝 열렸다. 다시 전화가 울렸지만 이젠 손이 닿지 않았다."
  };
  return Object.fromEntries(["id","ms-MY","en","ja","zh-Hans","ko"].map((code,i)=>
    [code,Object.fromEntries(Object.entries(lines).map(([k,row])=>[k,row.split("|")[i]]))]));
})();
if(typeof module!=="undefined")module.exports=WatchText;

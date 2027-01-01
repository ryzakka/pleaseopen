const AscentText=(()=>{
  const codes=["id","ms-MY","en","ja","zh-Hans","ko"];
  const lines={
    title:"Aku Datang, Ayah|Aku Datang, Ayah|I’m Coming, Dad|迎えに来たよ、お父さん|爸爸，我来接你了|아빠, 데리러 왔어",
    place:"Paviliun Kuroda · Lift penumpang · 23.46|Pavilion Kuroda · Lif penumpang · 23.46|Kuroda Apartments · Passenger lift · 23:46|黒田荘・乗用エレベーター・23時46分|黑田公寓 · 客梯 · 23:46|구로다 아파트 · 승객용 승강기 · 23시 46분",
    lock:"Selesaikan Bab 1 Nao Mizuno untuk membuka bab ini.|Tamatkan Bab 1 Nao Mizuno untuk membuka bab ini.|Finish Nao Mizuno’s first chapter to unlock this one.|水野ナオの第1章をクリアすると解放されます。|通关水野奈绪第一章后解锁。|미즈노 나오의 첫 번째 장을 완료하면 열립니다.",
    setup:"Dua puluh tahun sejak kebakaran itu. Usiaku 25 tahun dan aku kembali untuk menjemput Ayah.|Sudah dua puluh tahun sejak kebakaran itu. Kini aku berusia 25 tahun. Aku kembali untuk menjemput Ayah.|Twenty years since the fire. I’m 25 now. I’ve come back to bring Dad home.|火事から二十年。25歳になった私は、お父さんを迎えに戻ってきた。|大火过去二十年了。如今我已25岁，回来接爸爸回家。|화재가 난 지 20년. 스물다섯이 된 나는 아빠를 데리러 돌아왔다.",
    rule:"Capai lantai 50 sendirian. Tutup pintu sebelum siapa pun masuk. Jika tertahan, ketuk berulang kali.|Naik ke tingkat 50 seorang diri. Tutup pintu sebelum sesiapa masuk. Jika tersekat, ketik berkali-kali.|Reach floor 50 alone. Close the doors before anyone enters. If they jam, tap repeatedly.|誰も乗せずに50階へ。乗り込まれる前に扉を閉めて。阻まれたら連打。|独自抵达50楼。在任何人进来前关门。门被卡住时连续点击。|아무도 태우지 말고 50층까지 올라가세요. 누가 들어오기 전에 문을 닫고, 문이 걸리면 연타하세요.",
    calm:"Dengar ketukan ketiga sebelum menutup pintu untuk mengingat sesuatu. Tiga ingatan membuka pesan Ayah.|Tunggu ketukan ketiga sebelum menutup pintu untuk mengimbau kenangan. Tiga kenangan membuka pesanan Ayah.|Wait for the third knock before closing to recover a memory. Three memories reveal Dad’s message.|三度目のノックまで待つと思い出が戻る。三つ集めると父の言葉が聞こえる。|等第三声敲门响起再关门，便能找回一段记忆。集齐三段即可读到爸爸的留言。|세 번째 노크까지 기다렸다 문을 닫으면 기억이 돌아옵니다. 세 조각을 모으면 아빠의 메시지가 열립니다.",
    saved:"Ingatan|Kenangan|Memories|記憶|记忆|기억",
    best:"Ingatan terbanyak|Kenangan terbanyak|Most memories|記憶の最高記録|最多记忆|최다 기억",
    promise:"Dulu Ayah menyuruhku menunggu di bawah.|Dulu Ayah suruh aku tunggu di bawah.|Dad told me to wait downstairs.|下で待っててって、あの日お父さんは言った。|那天，爸爸让我在楼下等他。|그날 아빠는 아래에서 기다리라고 했어.",
    return:"Sekarang biar aku yang menjemput Ayah.|Kali ini biar aku pula yang jemput Ayah.|This time I’m coming to get you, Dad.|今度は私が迎えに行くよ。|这次，换我来接你了，爸爸。|이번엔 내가 데리러 갈게, 아빠.",
    alone:"Lantai 50. Aku harus sampai sendirian.|Tingkat 50. Aku mesti sampai seorang diri.|Floor 50. I have to get there alone.|50階へ。一人で行かなきゃ。|50楼。我得一个人上去。|50층. 혼자 가야 해.",
    knocks:"Ketukan dari belakangku…|Ada yang mengetuk di belakangku…|Knocking… behind me.|背中の方から、ノックが…|身后有敲门声……|등 뒤에서 노크 소리가…",
    mother:"“Tolong… anakku tak bisa bernapas.”|“Tolong… anak saya tak boleh bernafas.”|“Please… my baby can’t breathe.”|「お願い…この子、息をしてないの」|“求你了……孩子喘不过气了。”|“제발… 아기가 숨을 못 쉬어요.”",
    father:"“Nao, ini Ayah. Tunggu!”|“Nao, ini Ayah. Tunggu!”|“Nao, it’s Dad. Wait!”|「ナオ、父さんだ。待ってくれ！」|“奈绪，是爸爸！等一下！”|“나오야, 아빠야. 기다려!”",
    child:"“Kak… boleh aku ikut?”|“Kak… boleh saya ikut?”|“Miss… can I come too?”|「お姉ちゃん…私も乗っていい？」|“姐姐……我能一起走吗？”|“언니… 나도 같이 가면 안 돼?”",
    tenant:"“Tahan pintunya!”|“Tolong tahan pintu!”|“Hold the door!”|「閉めないで！」|“别关门！”|“문 좀 잡아 주세요!”",
    ashes:"Lorong ini… malam itu…|Koridor ini… malam itu…|This hallway… that night…|この廊下…あの夜の…|这条走廊……那一晚……|이 복도… 그날 밤…",
    passing:"Ayah? Kenapa lift itu turun?|Ayah? Kenapa lif itu turun?|Dad? Why is that lift going down?|お父さん？ どうして下に…|爸爸？那部电梯怎么在往下走？|아빠? 저 승강기는 왜 내려가지?",
    m0:"Ayah selalu mengetuk tiga kali.|Ayah selalu mengetuk tiga kali.|Dad always knocked three times.|お父さんのノックはいつも三回。|爸爸总是敲三下。|아빠는 늘 세 번 두드렸어.",
    m1:"Bau asap di telapak tangan Ayah.|Bau asap di tapak tangan Ayah.|The smell of smoke on Dad’s hands.|お父さんの手のひら。煙のにおい。|爸爸掌心的烟味。|아빠 손바닥에서 나던 연기 냄새.",
    m2:"Telinga kelinciku dijahit Ayah.|Ayah yang jahit telinga arnabku.|Dad stitched my rabbit’s ear back on.|ウサギの耳を縫ってくれたのも、お父さん。|兔子的耳朵是爸爸缝好的。|토끼 귀를 꿰매 준 건 아빠였어.",
    m3:"Di balik foto ada tulisan Ayah.|Ada tulisan Ayah di belakang gambar.|Dad wrote something on the back.|写真の裏に、お父さんの字。|照片背面有爸爸的字迹。|사진 뒷면에 아빠의 글씨가 있어.",
    m4:"Di sinilah aku terpisah dari mereka.|Di sinilah aku terpisah daripada mereka.|This is where I got separated from them.|みんなとはぐれたのは、ここだ。|我就是在这里和大家走散的。|여기서 사람들과 떨어졌어.",
    found:"Ayah… ini aku. Nao.|Ayah… ini Nao.|Dad… it’s me. Nao.|お父さん…私だよ。ナオだよ。|爸爸……是我，奈绪。|아빠… 나야. 나오야.",
    message:"“Nao, kalau Ayah tak membalas tiga ketukanmu, tutup pintunya.”|“Nao, kalau Ayah tak balas tiga ketukanmu, tutup pintu.”|“Nao, if I don’t answer your three knocks, close the doors.”|「ナオ、三回ノックして返事がなかったら、扉を閉めるんだよ」|“奈绪，敲三下，爸爸要是没回应，就关门。”|“나오야, 세 번 두드려도 아빠가 대답하지 않으면 문을 닫아.”",
    years:"Ayah… kenapa Ayah tidak mengenaliku?|Ayah… kenapa Ayah tak kenal aku?|Dad… why didn’t you recognize me?|お父さん…どうして私だって分からなかったの？|爸爸……为什么你认不出我了？|아빠… 왜 날 못 알아봤어?",
    lost:"Aku tak lagi sendirian di lift ini.|Aku bukan lagi seorang diri di dalam lif ini.|I’m no longer alone in this lift.|もう、この中には私以外にも誰かいる。|电梯里不再只有我一个人了。|이제 이 안에 나 혼자가 아니야."
  };
  return Object.fromEntries(codes.map((code,i)=>[code,Object.fromEntries(
    Object.entries(lines).map(([k,v])=>[k,v.split("|")[i]]))]));
})();
if(typeof module!=="undefined")module.exports=AscentText;

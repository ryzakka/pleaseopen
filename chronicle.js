// A separate, monotonic marker. Replay never writes a score, tape or ending.
// Old versions saved no evidence of the unscored ride itself.
const Chronicle=(()=>{
  const key="pleaseopen.farewell.1";
  function journal(storage){
    let local=0;
    function read(){
      try{
        const s=storage?.getItem(key);
        if(s==="seen")local=3;
        else if(s==="complete")local=Math.max(2,local);
        else if(s==="visited")local=Math.max(1,local);
      }catch{}
      return local;
    }
    function mark(n){
      if(read()>=n)return false;
      local=n;
      try{storage?.setItem(key,["","visited","complete","seen"][n])}catch{}
      return true;
    }
    return {
      available:()=>read()>0,
      complete:(index=2)=>mark(index===2?2:1),
      pending:()=>read()===2,
      heard:()=>read()===2 && mark(3)
    };
  }
  const locales=["id","ms-MY","en","ja","zh-Hans","ko"];
  const rows=`
Lini waktu|Garis masa|Timeline|年表|时间线|연표
Aku sudah sampai rumah, Ayah.|Saya dah sampai rumah, Ayah.|I’m home, Dad.|ただいま、お父さん。|爸爸，我到家了。|아빠, 나 집에 왔어.
Ayah tahu?|Ayah tahu?|You know what, Dad?|ねえ、お父さん。|爸爸，你知道吗？|아빠, 그거 알아요?
Sekarang aku sudah bisa pulang sendiri.|Sekarang saya dah boleh balik sendiri.|I can find my way home on my own now.|もう、一人で帰れるよ。|现在我能自己回家了。|이젠 혼자서도 집에 갈 수 있어요.
Selamat beristirahat, Ayah.|Berehatlah, Ayah.|Rest now, Dad.|ゆっくり休んでね、お父さん。|爸爸，安心休息吧。|이제 편히 쉬세요, 아빠.
Terima kasih sudah mengantarku pulang.|Terima kasih kerana menghantar saya pulang.|Thank you for walking me home.|家まで送ってくれて、ありがとう。|谢谢你送我回家。|집에 데려다줘서 고마워요.
Untuk mereka yang pernah mengantar kita pulang, tetapi tak lagi bisa kita tunggu kepulangannya.|Buat mereka yang pernah menghantar kita pulang, namun kepulangan mereka tak dapat kita nantikan lagi.|For those who once walked us home, and whose footsteps we’ll never hear at the door again.|家まで送ってくれた、もう帰りを待つことのできない人たちへ。|献给曾送我们回家、如今却再也等不到他们归来的人。|우리를 집까지 바래다주었지만 이제는 돌아오길 기다릴 수 없는 이들에게.
Sebelum 1998|Sebelum 1998|Before 1998|1998年以前|1998 年以前|1998년 이전
Pagi berikutnya|Keesokan pagi|The next morning|翌朝|次日清晨|이튿날 아침
Setelahnya|Selepas itu|Afterwards|その後|后来|그 후
Foto di depan Kuroda|Foto di hadapan Kuroda|The Kuroda photograph|黒田荘の前で|黑田公寓前的合影|구로다 앞에서
Dalam foto itu, Nao kecil memeluk leher Ayah. Di rumah, Ayah pernah menjahit telinga kelinci merah kesayangannya.|Dalam foto itu, Nao kecil memeluk leher Ayah. Di rumah, Ayah pernah menjahit telinga arnab merah kesayangannya.|In the photograph, little Nao has her arms around Dad’s neck. At home he once stitched the ear of her beloved red rabbit.|写真の中で、幼いナオは父の首に抱きついている。赤いうさぎの耳を縫ってくれたのも父だった。|照片里，小奈绪搂着爸爸的脖子。她心爱的红兔子的耳朵也是爸爸缝好的。|사진 속 어린 나오는 아빠 목을 꼭 끌어안고 있다. 빨간 토끼의 귀를 꿰매 준 것도 아빠였다.
Kebakaran di Kuroda|Kebakaran di Kuroda|The fire at Kuroda|黒田荘の火災|黑田公寓大火|구로다 화재
Api menjalar di Paviliun Kuroda. Ayah menggendong Nao yang baru berusia lima tahun menuju lift terakhir.|Api merebak di Pavilion Kuroda. Ayah mendukung Nao yang baru berusia lima tahun ke lif terakhir.|Fire spread through Kuroda. Dad carried five-year-old Nao to the last elevator.|黒田荘に火が回った。父は五歳のナオを抱いて最後のエレベーターへ走った。|大火在黑田公寓蔓延。爸爸抱着五岁的奈绪奔向最后一部电梯。|구로다에 불이 번졌다. 아빠는 다섯 살 나오를 안고 마지막 엘리베이터로 달렸다.
Janji di ambang pintu|Janji di ambang pintu|A promise at the doors|扉の前の約束|门前的约定|문 앞의 약속
Lift kelebihan muatan. Ayah melangkah keluar agar Nao bisa turun. “Tunggu Ayah di bawah, ya.” Ayah meninggal di depan pintu itu.|Lif terlebih muatan. Ayah keluar supaya Nao boleh turun. “Tunggu Ayah di bawah, ya.” Ayah meninggal di depan pintu itu.|The lift was overloaded. Dad stepped out so Nao could go down. “Wait for me downstairs.” He died at those doors.|重量超過のベル。父はナオを下ろすため外に出た。「下で待っててね」。父はその扉の前で亡くなった。|电梯超载。爸爸走出去，好让奈绪下楼。“在楼下等爸爸。”他就死在那扇门前。|정원을 초과하자 아빠가 내렸다. “아래에서 기다려.” 나오는 내려갔고 아빠는 그 문 앞에서 숨을 거두었다.
Menunggu di lobi|Menunggu di lobi|Waiting in the lobby|ロビーの朝|在大厅等候|로비에서
Tiga ketukan itu datang dari dalam lift. Nao selamat. Ia menunggu sampai pagi, tetapi pintu tak pernah terbuka untuk Ayah.|Tiga ketukan itu datang dari dalam lif. Nao selamat. Dia menunggu hingga pagi, namun Ayah tidak pernah turun.|The three knocks came from inside the car. Nao survived. She waited until dawn, but the doors never opened for Dad.|三度のノックは中からだった。助かったナオは朝まで待った。父を乗せて扉が開くことはなかった。|三声敲门声来自电梯里。奈绪活了下来。她等到天亮，爸爸也没有下来。|세 번의 노크는 안에서 들렸다. 살아남은 나오는 아침까지 기다렸지만 아빠는 내려오지 않았다.
Mantel krem|Kot krim|The cream coat|クリーム色のコート|米色大衣|크림색 코트
Nao Mizuno tumbuh dewasa. Pada usia 25 tahun, ia membawa foto lama itu untuk mencari Ayah. Perempuan bermantel krem itu adalah putrinya.|Nao Mizuno membesar. Pada usia 25 tahun, dia membawa foto lama itu untuk mencari Ayah. Wanita berkot krim itu anaknya.|Nao Mizuno grew up. At 25 she carried the old photograph in search of Dad. The woman in the cream coat was his daughter.|水野ナオは大人になった。二十五歳の彼女は古い写真を手に父を捜した。クリーム色のコートの女性は彼の娘だった。|水野奈绪长大了。二十五岁的她带着旧照片寻找爸爸。那个穿米色大衣的女人就是他的女儿。|미즈노 나오는 자라서 스물다섯이 되었다. 옛 사진을 들고 아빠를 찾던 크림색 코트의 여인은 그의 딸이었다.
Dua puluh tahun berjaga|Dua puluh tahun bertugas|Twenty years on duty|二十年の勤務|二十年的守候|20년의 근무
Ayah lupa bahwa ia telah meninggal. Selama dua puluh tahun ia menjaga pintu, mengantar orang lain pulang, sementara putrinya menunggu.|Ayah lupa bahawa dia telah meninggal. Selama dua puluh tahun dia menjaga pintu dan menghantar orang lain pulang, sementara anaknya menunggu.|Dad forgot he had died. For twenty years he kept the doors, taking others home while his daughter waited.|父は自分の死を忘れていた。娘が待つ間、二十年も扉を守り、人々を家へ送っていた。|爸爸忘记了自己已经死去。二十年来，他守着门，送别人回家，女儿却一直在等他。|아빠는 자신이 죽었다는 사실을 잊었다. 딸이 기다리는 동안 20년간 문을 지키며 다른 이들을 집에 데려다주었다.
Jejak yang tertinggal|Jejak yang tertinggal|The trail of clues|記憶の足跡|记忆的线索|남겨진 흔적
Jahitan kecil, tiket kereta, daftar korban. Pilih lokasi untuk menelusuri kembali ingatan Ayah.|Jahitan kecil, tiket kereta, senarai mangsa. Pilih lokasi untuk melihat kembali ingatan Ayah.|A stitch, a train ticket, a list of victims. Choose a place to revisit Dad’s memories.|縫い目、切符、犠牲者名簿。場所を選ぶと父の記憶がよみがえる。|针脚、车票、遇难者名单。选择地点，重温爸爸的记忆。|바느질 자국, 기차표, 희생자 명단. 장소를 선택해 아빠의 기억을 따라가세요.
Pertemuan di kamar 000|Pertemuan di bilik 000|Room 000|000号室の再会|000号房的重逢|000호실의 재회
Di balik pintu penginapan, Nao memperlihatkan foto mereka. Ayah akhirnya ingat siapa yang mengetuk dan mengapa ia tak pernah turun.|Di sebalik pintu penginapan, Nao menunjukkan foto mereka. Ayah akhirnya ingat siapa yang mengetuk dan mengapa dia tidak turun.|Beyond the inn door, Nao showed him their photo. Dad finally remembered who knocked and why he never came down.|宿の扉の向こうでナオは写真を見せた。誰が扉を叩いたのか、なぜ下りられなかったのか。父はやっと思い出した。|旅馆门后，奈绪拿出合影。爸爸终于想起了是谁在敲门，自己为什么没能下楼。|여관 문 너머에서 나오는 사진을 보여 주었다. 아빠는 누가 문을 두드렸고 왜 내려가지 못했는지 마침내 기억했다.
Perjalanan Terakhir|Perjalanan Terakhir|One Last Ride|最後の旅|最后一程|마지막 여정
Di dalam kenangan, lift turun dari lantai 19 ke lobi. Untuk pertama kalinya, Nao menahan pintu agar Ayah bisa keluar.|Dalam kenangan, lif turun dari tingkat 19 ke lobi. Buat kali pertama, Nao menahan pintu agar Ayah dapat keluar.|In a memory, the elevator descended from 19 to the lobby. For the first time, Nao held the doors so Dad could step out.|記憶の中で、十九階からロビーへ。今度は父が降りられるようにナオが扉を押さえた。|在记忆里，电梯从十九楼降到大厅。这一次，奈绪为爸爸扶住了门。|기억 속 엘리베이터가 19층에서 로비로 내려갔다. 이번에는 아빠가 내릴 수 있도록 나오가 문을 잡아 주었다.
Jalan pulang Nao|Jalan pulang Nao|Nao’s way home|ナオの帰り道|奈绪的归途|나오의 귀갓길
Di makam Ayah, Nao meninggalkan kelinci merahnya. Ia tersenyum di sela air mata, melambaikan tangan, lalu pulang tanpa menoleh lagi.|Di pusara Ayah, Nao meninggalkan arnab merahnya. Dia tersenyum dalam tangisan, melambai lalu pulang tanpa menoleh lagi.|Nao left her red rabbit at Dad’s grave. Smiling through tears, she waved goodbye and walked home without looking back.|父の墓に赤いうさぎを置いた。ナオは涙の中でほほえみ、手を振った。振り返らずに家路についた。|奈绪把红兔子留在爸爸墓前。她含泪微笑，挥了挥手，头也不回地踏上了归途。|아빠의 무덤에 빨간 토끼를 두었다. 나오는 눈물 속에 미소 지으며 손을 흔들었다. 뒤돌아보지 않고 집으로 향했다.
`.trim().split("\n");
  function copy(lang){
    const i=locales.indexOf(lang);
    const [timeline,home,ask,alone,rest,thanks,dedication,before,morning,after,...notes]=rows.map(row=>row.split("|")[i<0?2:i]);
    return {timeline,home,ask,alone,rest,thanks,dedication,before,morning,after,notes};
  }
  // The lobby, the walk and the two final pages all follow one cut.
  // The first 19 visitors still come from the player's chapter recordings.
  const alternatives=[
    `
Ayah masih ingat aku?|Ayah masih ingat saya?|Do you remember me, Dad?|お父さん、私を覚えてる？|爸爸，还记得我吗？|아빠, 나 기억해?
Aku Nao. Anak Ayah.|Saya Nao. Anak Ayah.|It’s Nao. Your little girl.|奈緒だよ。お父さんの娘だよ。|我是奈绪，你的女儿。|나오야. 아빠 딸이잖아.
Siapa namamu tadi?|Siapa nama kamu tadi?|What was your name again?|君の名前、何だったかな。|你刚才说你叫什么？|이름이 뭐라고 했지?
Ingat kembali|Ingat semula|Remember|思い出す|回想|기억하기
Aku ingat nama mereka semua.|Aku ingat nama mereka semua.|I remember every one of their names.|みんなの名前を覚えている。|他们的名字我都记得。|모두의 이름을 기억한다.
Kenapa cuma namamu yang tak bisa kuingat?|Kenapa hanya namamu yang tak kuingat?|Why is yours the only one I can’t remember?|どうして君の名前だけ思い出せないんだ。|为什么偏偏想不起你的名字？|왜 네 이름만 생각나지 않을까?
Di lobi, ada yang masih menunggu.|Di lobi, masih ada yang menunggu.|Someone is still waiting in the lobby.|ロビーでまだ誰かが待っている。|大厅里还有人在等。|로비에 아직 누군가 기다리고 있다.
“Dulu Ayah mengenaliku dari ketukanku.”|“Dulu Ayah kenal saya daripada ketukan saya.”|“You used to know it was me just by my knock.”|「昔はノックだけで私だって分かったのに」|“以前我一敲门，爸爸就知道是我。”|“예전엔 노크 소리만 들어도 나인 줄 알았잖아.”
Setiap malam, Nao kembali ke Kuroda.|Setiap malam, Nao kembali ke Kuroda.|Every night, Nao returns to Kuroda.|夜ごと、奈緒は黒田荘に戻る。|每晚，奈绪都会回到黑田庄。|밤마다 나오는 구로다로 돌아온다.
“Ini foto kita, Ayah.”|“Ini gambar kita, Ayah.”|“That’s us, Dad.”|「私たちの写真だよ」|“爸爸，这是我们的照片。”|“아빠, 우리 사진이야.”
“Yang menjahit telinga kelinciku…”|“Yang jahit telinga arnab saya…”|“You’re the one who sewed…”|「うさぎの耳を縫ってくれたのは…」|“给小兔子缝耳朵的……”|“내 토끼 귀를 꿰매 준 사람은…”
“…itu Ayah.”|“…Ayahlah orangnya.”|“…my rabbit’s ear back on.”|「…お父さんだよ」|“……就是爸爸啊。”|“…아빠였잖아.”
Aku ingin menghapus air matanya.|Aku ingin menyeka air matanya.|I wanted to wipe away her tears.|涙を拭いてやりたかった。|我想擦掉她的眼泪。|눈물을 닦아 주고 싶었다.
Tanganku menutup pintu lagi.|Tanganku menutup pintu lagi.|My hand closed the doors again.|なのにこの手は、また扉を閉めた。|我的手却又关上了门。|그런데 내 손은 다시 문을 닫았다.
“Maaf, Nak. Aku harus menjemput anakku.”|“Maaf, nak. Aku perlu menjemput anakku.”|“Sorry, miss. I have to pick up my daughter.”|「ごめんね。娘を迎えに行かないと」|“对不起，孩子。我要去接我女儿了。”|“미안하구나. 딸을 데리러 가야 해서.”
“Ayah… aku di sini.”|“Ayah… saya di sini.”|“Dad… I’m right here.”|「お父さん…ここにいるよ」|“爸爸……我就在这里。”|“아빠… 나 여기 있어.”
Nama yang hilang|Nama yang hilang|The missing name|消えた名前|忘记的名字|잊힌 이름
Di lobi, Ayah mengingat semua orang yang pernah ia antar. Hanya nama putrinya yang hilang.|Di lobi, Ayah ingat semua yang pernah dihantarnya kecuali nama anaknya sendiri.|In the lobby Dad remembers everyone he ever took home. Only his daughter’s name escapes him.|ロビーで父は送り届けた人々の名を思い出す。娘の名前だけが出てこない。|在大厅里，爸爸记得每一个送过的人，唯独想不起女儿的名字。|로비에서 아빠는 데려다준 모든 이의 이름을 기억한다. 딸의 이름만 빼고.
Kembali ke lantai 50|Kembali ke tingkat 50|Back to floor 50|再び五十階へ|重回五十楼|다시 50층으로
Malam kebakaran berulang bagi Ayah. Nao dewasa terus mencarinya. Setiap kali ia mengetuk, Ayah lupa lagi siapa yang menunggu di luar.|Malam kebakaran berulang buat Ayah. Nao dewasa terus mencarinya. Setiap kali dia mengetuk, Ayah lupa lagi siapa di luar.|Dad relives the fire night after night. Grown-up Nao keeps looking for him. Each time she knocks, he forgets who is outside.|父は火事の夜を繰り返す。大人になった奈緒は父を捜し続ける。ノックするたび、父は扉の向こうの娘を忘れる。|爸爸被困在失火的那一夜。长大的奈绪一直在找他。每次她敲门，爸爸都会再次忘记门外的人。|아빠는 화재가 난 밤을 되풀이한다. 어른이 된 나오는 계속 아빠를 찾지만, 문을 두드릴 때마다 아빠는 밖에 누가 있는지 잊는다.
`,`
Sampai pintu depan saja, ya?|Sampai pintu depan saja, ya?|Just as far as the front door?|玄関まででいいよ。|送我到门口，好吗？|현관까지만 같이 가자.
Seperti dulu, sebelum aku sekolah.|Macam dulu, sebelum saya ke sekolah.|Like you used to, before school.|昔、学校に行く前みたいに。|就像以前送我上学那样。|옛날에 학교 갈 때처럼.
Sebentar saja, Ayah.|Sekejap saja, Ayah.|Just for a minute, Dad.|少しだけ、お父さん。|就一小会儿，爸爸。|잠깐만, 아빠.
Antar Nao|Hantar Nao|Walk with Nao|奈緒を送る|送奈绪|나오 배웅하기
Dulu ia perlu tiga langkah kecil…|Dulu dia perlu tiga langkah kecil…|She used to take three little steps…|昔は小さな三歩で…|小时候，她要走三小步……|어릴 땐 작은 발로 세 걸음을 걸어야…
…untuk mengimbangi satu langkahku.|…untuk menyamai satu langkahku.|…for every step of mine.|…私の一歩に追いついた。|……才能跟上我的一步。|…내 한 걸음을 따라잡았다.
Sekarang ia yang memperlambat langkahnya.|Kini dia pula yang memperlahankan langkah.|Now she’s the one slowing down for me.|今はあの子が歩みを緩めてくれる。|如今，换她放慢脚步等我了。|이젠 그 아이가 나를 위해 걸음을 늦춘다.
“Sudah sampai, Nao.”|“Dah sampai, Nao.”|“Here we are, Nao.”|「着いたよ、奈緒」|“到了，奈绪。”|“다 왔다, 나오야.”
Di ambang pintu, ia melepas tanganku.|Di muka pintu, dia melepaskan tanganku.|At the door she let go of my hand.|玄関で娘は私の手を離した。|到了门口，她松开了我的手。|문 앞에서 아이가 내 손을 놓았다.
“Ayah masih ingat namaku?”|“Ayah masih ingat nama saya?”|“Do you still remember my name?”|「私の名前、まだ覚えてる？」|“爸爸，还记得我的名字吗？”|“아빠, 내 이름 아직 기억해?”
“Nao.”|“Nao.”|“Nao.”|「奈緒」|“奈绪。”|“나오.”
“Sekali lagi, Yah.”|“Sekali lagi, Ayah.”|“Say it again, Dad.”|「もう一度、呼んで」|“爸爸，再叫我一次。”|“한 번만 더 불러 줘.”
“Nao. Anakku.”|“Nao. Anakku.”|“Nao. My little girl.”|「奈緒。父さんの大事な娘だ」|“奈绪。我的女儿。”|“나오야. 우리 딸.”
Kali ini ia pulang tanpa menunggu.|Kali ini dia pulang tanpa menunggu.|This time she went home without waiting.|今度は待たずに帰っていった。|这一次，她没有再等，独自回了家。|이번에는 기다리지 않고 집으로 돌아갔다.
Dari lorong, kudengar langkah yang tertinggal.|Dari lorong, kudengar langkah yang tertinggal.|From the hall I heard the footsteps of those left behind.|廊下から、置き去りにした人の足音がした。|走廊里传来当初没赶上的人的脚步声。|복도에서 미처 타지 못한 이들의 발소리가 들렸다.
“Pelan-pelan saja. Pintunya kutahan.”|“Perlahan-lahan. Saya tahan pintunya.”|“Take your time. I’ll hold the doors.”|「ゆっくりでいいよ。開けておくから」|“慢慢来。我会为你留着门。”|“천천히 오세요. 문은 제가 잡고 있을게요.”
Sampai pintu depan|Sampai pintu depan|As far as the door|玄関まで|送到门口|현관까지
Di dalam kenangan, Ayah menemani Nao sampai pintu depan. Nao memintanya menyebut namanya sekali lagi.|Dalam kenangan, Ayah menemani Nao ke pintu depan. Nao memintanya menyebut namanya sekali lagi.|In a memory, Dad walks Nao to the front door. She asks him to say her name one more time.|記憶の中で父は奈緒を玄関まで送る。奈緒はもう一度だけ名前を呼んでほしいと頼む。|在回忆里，爸爸陪奈绪走到门口。她请爸爸再叫一次她的名字。|기억 속에서 아빠는 나오를 현관까지 배웅한다. 나오는 자기 이름을 한 번만 더 불러 달라고 한다.
Pintu yang tetap terbuka|Pintu yang tetap terbuka|A door left open|開けておく扉|留着的门|열어 둔 문
Nao melanjutkan hidup. Ayah tetap menjaga lift bagi mereka yang tertinggal. Ia tak lagi lupa siapa putrinya.|Nao meneruskan hidup. Ayah tetap menjaga lif untuk mereka yang tertinggal. Dia tidak lagi lupa siapa anaknya.|Nao goes on living. Dad stays at the lift for those left behind. He never forgets his daughter again.|奈緒は自分の人生を歩む。父は取り残された人々のために扉を守る。もう娘を忘れない。|奈绪继续生活。爸爸留下来为没能赶上的人守着电梯，再也没忘记自己的女儿。|나오는 삶을 이어 간다. 아빠는 놓친 사람들을 위해 승강기를 지키며, 다시는 딸을 잊지 않는다.
`];
  function coda(lang,index){
    const column=locales.indexOf(lang);
    const rows=alternatives[index].trim().split("\n").map(row=>row.split("|")[column<0?2:column]);
    const [dad,door,home,exit,steps,own,thanks,parting]=rows;
    return {dad,door,home,exit,steps,own,thanks,parting,lines:rows.slice(8,16),notes:rows.slice(16)};
  }

  function branch(endings,requested){
    if(endings[requested])return requested;
    // Inherited rides with no verifiable ending retain their original coda.
    return endings[2]?.index ?? endings[1]?.index ?? endings[0]?.index ?? 2;
  }
  // Numeric panels are from LastCall. Lettered panels are new coda stills.
  function pages(lang,pack,endings,script,requested){
    const l=copy(lang),chapter=pack.chapter;
    const dates=[l.before,"1998 · 23:46","1998",l.morning,"1998 — 2018","1998 — 2018",chapter("01 — 18"),chapter("19"),chapter("20"),l.after];
    const pages=[20,21,22,23,19,11,0,18,"lobby","smile"].map((panel,n)=>({
      date:dates[n],panel,title:l.notes[n*2],line:l.notes[n*2+1],n
    }));
    const index=branch(endings,requested);
    if(index!==2){
      const [title,line,after,detail]=coda(lang,index).notes;
      Object.assign(pages[8],{title,line,panel:index===0?19:"lobby"});
      Object.assign(pages[9],{title:after,line:detail,panel:index===0?34:35});
    }
    const branches=endings.map((ending,i)=>{
      const date=String.fromCharCode(65+i);
      if(!ending)return {locked:true,date,title:pack.locked};
      const shots=script.endingNotes(lang,i);
      return {date,branch:true,title:shots[0].tag,line:shots.map(s=>s.line).join(" "),panel:shots.at(-1).panel};
    });
    pages.splice(8,0,...branches);
    return pages;
  }
  return {journal,copy,pages,coda,branch};
})();
if(typeof module!=="undefined")module.exports=Chronicle;

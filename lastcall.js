// Film panels are physical rows on the four negatives. The numbered keys
// below are scene IDs, independent of menu position or saved score slot.
const LastCall = (() => {
  const sheets=["traces","farewell","returning","evidence","traveller"];
  const locales=["id","ms-MY","en","ja","zh-Hans","ko"];
  const labels={
    archive:"Akhir utama|Pengakhiran utama|Main endings|物語の結末|主线结局|메인 엔딩",
    bad:"Tunggu Ayah di Bawah|Tunggu Ayah di Bawah|Wait for Me Downstairs|下で待ってて|在楼下等爸爸|아래에서 기다려",
    normal:"Dua Puluh Tahun|Dua Puluh Tahun|Twenty Years|二十年|二十年|스무 해",
    true:"Janji Seorang Ayah|Janji Seorang Ayah|A Father’s Promise|父の約束|父亲的承诺|아버지의 약속",
    reel:"Potongan ingatan|Serpihan ingatan|Memory fragment|記憶の断片|记忆碎片|기억의 조각",
    room:"Kamar 000|Bilik 000|Room 000|零号室|000号房|000호실",
    tape:"Kuroda · 1998|Kuroda · 1998|Kuroda · 1998|黒田荘・1998年|黑田庄 · 1998|구로다장 · 1998",
  };
  const line=(code,text)=>text.split("|")[locales.indexOf(code)];
  const label=(code,key)=>line(code,labels[key]);
  // These fragments can be watched in any order, even on inherited tapes.
  // The identities and the source of the three knocks belong to the finale.
  const fragments={
    0:[0,"keys","Telinga kelinci itu pernah kujahit. Kenapa aku tahu letak simpulnya?|Telinga arnab itu pernah kujahit. Bagaimana aku tahu letak simpulnya?|I once stitched that rabbit’s ear. How did I know where the knot was?|この耳を縫ったことがある。なぜ結び目の場所までわかるんだ。|我缝过这只兔耳朵。为什么我连线结在哪儿都知道？|이 토끼 귀를 꿰맨 적이 있다. 매듭 위치까지 어떻게 알았을까."],
    1:[1,"drip","Di balik foto tertulis satu alamat. Pasaraya Mikado.|Di belakang gambar tertulis satu alamat. Pasar Raya Mikado.|One address on the back. Mikado Department Store.|写真の裏に、みかど百貨店の住所があった。|照片背面只有一个地址。御门百货。|사진 뒤에 주소가 하나 적혀 있었다. 미카도 백화점."],
    2:[27,"pa","Anak hilang, lima tahun. Pengumuman itu sudah menguning.|Kanak-kanak hilang, lima tahun. Notis itu sudah kekuningan.|Missing. Five years old. The notice had yellowed with age.|迷子、五歳。貼り紙はすっかり黄ばんでいた。|走失儿童，五岁。寻人启事已经泛黄。|다섯 살 미아를 찾는 전단이 누렇게 바랬다."],
    8:[3,"tape","Kuputar ulang rekaman toko. Di tempatku berdiri hanya ada bayangan.|Kuulang rakaman kedai. Di tempatku berdiri cuma ada bayang.|I rewound the security tape. Only a shadow stood where I’d been.|防犯カメラを巻き戻す。私がいた場所には影しかない。|我倒回监控录像。我站过的地方只有一道影子。|감시 영상을 되감았다. 내가 있던 자리에는 그림자만 있었다."],
    6:[11,"road","Nenek itu menatapku. “Kau masih mengenakan baju yang sama.”|Nenek itu memandangku. “Kamu masih memakai baju yang sama.”|The old woman stared at me. “You’re still wearing the same clothes.”|老婦人は涙ぐんだ。「まだ同じ服を着てるのね」|老妇人含泪望着我。“你还穿着那件衣服。”|할머니가 나를 보며 울먹였다. “아직도 그 옷을 입고 있구나.”"],
    4:[2,"child","Di balik gambar lift itu, seorang anak menulis, “Aku menunggu di bawah.”|Di belakang lukisan lif itu tertulis, “Saya tunggu di bawah.”|On the back, in a child’s hand, “I’m waiting downstairs.”|絵の裏に子どもの字で「したでまってる」。|画背后是孩子的笔迹。“我在楼下等。”|그림 뒤에 아이 글씨로 적혀 있다. “아래에서 기다릴게.”"],
    7:[4,"rail","Dia tadi naik di Aone. Kenapa dia sudah menunggu di peron berikutnya?|Dia naik di Aone. Mengapa dia sudah menunggu di peron seterusnya?|She got on at Aone. How was she waiting on the next platform?|青根で乗ったはずの女性が、次のホームで待っていた。|她明明在青根上了车，怎么又站在下一站的月台上？|아오네에서 탄 여자가 다음 승강장에서 기다리고 있었다."],
    3:[28,"pulse","Luka bakar. Pria, 37 tahun. Kolom nama di berkas kematian itu kosong.|Melecur. Lelaki, 37 tahun. Ruang nama pada sijil kematian kosong.|Burns. Male, 37. The death certificate had no name.|火傷、男性、三十七歳。死亡診断書の名前だけが空欄だ。|烧伤。男，三十七岁。死亡证明上的姓名栏是空的。|화상. 남자, 서른일곱. 사망진단서의 이름은 공란이었다."],
    12:[6,"child","Suara anak kecil di kaset itu memanggil seseorang. Pitanya putus di tengah kata.|Suara kecil memanggil seseorang. Pita terputus di tengah kata.|A child called out to someone. The tape snapped halfway through the word.|子どもが誰かを呼んだ。声の途中でテープが切れた。|孩子在呼唤着谁。才喊了一半，磁带就断了。|아이가 누군가를 불렀다. 말이 채 끝나기 전에 테이프가 끊겼다."],
    13:[29,"phone","Sambungan dari gerbong kosong. Isak tangis yang sama, lalu tiga ketukan.|Panggilan dari gerabak kosong. Esakan yang sama, kemudian tiga ketukan.|A call from an empty car. The same sob, then three knocks.|無人の車両から電話。あの泣き声の後、三度のノック。|电话来自空车厢。熟悉的抽泣声，接着是三声敲击。|빈 객차에서 온 전화. 같은 울음소리 뒤로 노크가 세 번 들렸다."],
    5:[30,"keys","Di loker pekerja nomor 50 tergantung kelinci merah. Jahitannya sama.|Arnab merah di loker pekerja nombor 50. Jahitannya sama.|A red rabbit hung on locker 50. Same stitches.|五十番のロッカーに赤いうさぎ。縫い目が同じだ。|五十号储物柜上挂着红兔子。针脚一模一样。|50번 사물함에 빨간 토끼가 매달려 있다. 바느질 자국이 똑같다."],
    9:[9,"paper","Di bawah denah Kasumi ada denah lain. Lift nomor 03, Paviliun Kuroda.|Di bawah pelan Kasumi ada pelan lain. Lif 03, Kuroda.|Under the Kasumi plans lay another drawing. Lift 03, Kuroda House.|霞の図面の下にもう一枚。黒田荘、三号機。|霞之塔的图纸下还有一张。黑田庄，三号电梯。|가스미 도면 밑에 또 한 장이 있었다. 구로다장 3호기."],
    10:[10,"radio","Dari radio di B50, suara kecil itu bertanya, “Masih lama?”|Dari radio di B50, suara kecil itu bertanya, “Lama lagi?”|A small voice on the B50 radio asked, “How much longer?”|地下五十階の無線から小さな声。「まだ？」|地下五十层的对讲机里传来小小的声音。“还要多久？”|지하 50층 무전기에서 작은 목소리가 들렸다. “아직 멀었어?”"],
    11:[7,"wood","Jari kecil itu menggenggam tangan yang hangus. Di antaranya terselip tiket ke Sentral.|Jari kecil menggenggam tangan yang hangus. Terselit tiket ke Sentral.|Small fingers held a scorched hand. Between them, a ticket to Central.|焼けた手を小さな指が握っている。間には中央駅行きの切符。|小手紧握着烧焦的手。掌心夹着去中央车站的车票。|작은 손이 그을린 손을 쥐고 있었다. 그 사이에 중앙역행 표가 끼어 있었다."],
    17:[5,"rail","Perempuan di Aone itu mengejar keretaku. Kelinci merah berayun di tasnya.|Wanita di Aone mengejar trenku. Arnab merah terayun di begnya.|The woman from Aone ran after my train. A red rabbit swung from her bag.|青根の女性が電車を追ってくる。鞄に赤いうさぎが揺れた。|青根的女子追着列车跑。她包上的红兔子晃来晃去。|아오네에서 본 여자가 열차를 쫓아왔다. 가방에서 빨간 토끼가 흔들렸다."],
    18:[31,"tape","Kuroda, 1998. Di daftar korban, satu nama digunting rapi. Salinannya disimpan di Kuil Akatsuki.|Kuroda, 1998. Satu nama digunting daripada senarai mangsa. Salinannya di Kuil Akatsuki.|Kuroda, 1998. One name cut out of the casualty list. A copy lies at Akatsuki Shrine.|黒田荘、一九九八年。犠牲者名簿から一人分が切り抜かれている。写しは暁神社にある。|黑田庄，1998年。遇难名单被剪去一个名字。副本在晓神社。|구로다장, 1998년. 희생자 명단에서 이름 하나를 오려 냈다. 사본은 아카쓰키 신사에 있다."],
    14:[32,"bell","Penjaga itu membungkuk lama sekali. “Dia masih menunggumu di Kurotake.”|Penjaga itu tunduk lama. “Dia masih menunggumu di Kurotake.”|The keeper bowed for a long time. “She’s still waiting at Kurotake.”|神主は深々と頭を下げた。「あの人はまだ黒岳で待っています」|神主久久低头行礼。“她还在黑岳等你。”|신관이 한참 고개를 숙였다. “그분이 아직 구로타케에서 기다립니다.”"],
    15:[8,"knock","Gondola 00 datang tanpa penumpang. Di bangku, kelinci merah dan kunci penginapan.|Gondola 00 tiba tanpa penumpang. Di tempat duduk ada arnab merah dan kunci penginapan.|Car 00 arrived empty. On the seat, a red rabbit and an inn key.|無人の00号が着いた。座席に赤いうさぎと宿の鍵。|00号缆车空无一人。座位上有只红兔子和一把旅馆钥匙。|빈 00번 곤돌라가 도착했다. 좌석에 빨간 토끼와 여관 열쇠가 있었다."],
    16:[33,"steps","Pukul 06.30. Di ujung lorong ada satu kamar lagi. Nomornya tak tercantum di denah.|Pukul 06.30. Di hujung lorong ada sebuah bilik yang tiada dalam pelan.|06:30. One more room at the end of the hall. It wasn’t on the plan.|午前六時半。廊下の奥に、見取り図にない部屋がある。|清晨六点半。走廊尽头多了一间平面图上没有的客房。|오전 여섯 시 반. 복도 끝에 도면에 없는 방이 하나 더 있다."],
  };
  const reunion=[
    [18,"bell","Di balik pintu kamar itu ada lift Kuroda. Di dalamnya, perempuan bermantel krem.|Di sebalik pintu itu ada lif Kuroda. Wanita berkot krim berdiri di dalamnya.|Behind the door was the Kuroda lift. Inside stood the woman in the cream coat.|部屋の奥に黒田荘のエレベーター。中にはあの薄茶のコートの女性。|房门后是黑田庄的电梯。里面站着那个穿米色大衣的女子。|방 안에 구로다장 승강기가 있었다. 안에는 크림색 코트를 입은 그 여자가 서 있었다."],
    [19,"keys","“Akhirnya aku menemukanmu.”|“Akhirnya saya jumpa juga.”|“I finally found you.”|「やっと会えた」|“终于找到你了。”|“드디어 찾았어.”"],
    [20,"paper","“Ayah… masih ingat foto ini?”|“Ayah… masih ingat gambar ini?”|“Dad… do you remember this picture?”|「お父さん……この写真、覚えてる？」|“爸爸……还记得这张照片吗？”|“아빠… 이 사진 기억나?”"],
    [20,"fire","Malam Kuroda terbakar, kugendong Nao ke lift terakhir. Usianya baru lima tahun.|Malam Kuroda terbakar, kudukung Nao ke lif terakhir. Usianya baru lima tahun.|The night Kuroda burned, I carried Nao to the last lift. She was only five.|黒田荘が燃えた夜、五歳のナオを抱いて最後のエレベーターへ走った。|黑田庄起火那晚，我抱着奈绪跑向最后一部电梯。她才五岁。|구로다장에 불이 난 밤, 나오를 안고 마지막 승강기로 뛰었다. 겨우 다섯 살이었다."],
    [21,"overload","Lift kelebihan muatan. Aku keluar.|Lif terlebih muatan. Aku keluar.|Overloaded. I stepped out.|重量超過。私が降りた。|超载了。我走了出去。|정원 초과. 내가 내렸다."],
    [22,"silence","Ayah! Masuk!|Ayah! Masuk!|Daddy! Get in!|お父さん！ 乗って！|爸爸！快进来！|아빠! 타!"],
    [23,"silence","Ayah… tolong buka…|Ayah… tolong buka…|Daddy… please open the door…|お父さん…開けて…|爸爸……求你开门……|아빠… 문 열어 줘…"],
    [0,"silence","Tiga ketukan itu datang dari dalam lift.|Tiga ketukan itu datang dari dalam lif.|Those three knocks came from inside the lift.|三度のノックは、中からだった。|那三声敲击，是从电梯里传来的。|세 번의 노크는 승강기 안에서 들려온 거였다."],
    [19,"air","“Aku menunggu di bawah sampai pagi. Tapi Ayah tidak pernah turun.”|“Saya tunggu di bawah sampai pagi. Tapi Ayah tak pernah turun.”|“I waited downstairs until morning. But you never came down.”|「朝まで下で待ってた。でも、お父さんは降りてこなかった」|“我在楼下等到天亮。可是爸爸一直没有下来。”|“아침까지 아래에서 기다렸어. 그런데 아빠는 내려오지 않았어.”"],
    [24,"pulse","Dua puluh tahun. Tanganku masih hangus seperti malam itu.|Dua puluh tahun. Tanganku masih hangus seperti malam itu.|Twenty years. My hands were still burnt, just as they were that night.|二十年。私の手はあの夜と同じように焼けていた。|二十年了。我的双手仍和那一夜一样焦黑。|이십 년. 내 손은 그날 밤처럼 여전히 검게 그을려 있었다."],
    [25,"glass","Kini aku ingat. Aku meninggal di depan pintu itu. Sejak malam itu, aku terus mengantar orang pulang.|Kini aku ingat. Aku mati di depan pintu itu. Sejak malam itu, aku terus menghantar orang pulang.|I remember now. I died outside those doors. Ever since, I’ve been taking people home.|思い出した。私はあの扉の前で死んだ。あれからずっと、人を送り届けてきた。|我想起来了。我死在那扇门外。从那一夜起，我一直在送人回家。|기억났다. 나는 그 문 앞에서 죽었다. 그날부터 줄곧 사람들을 집으로 돌려보냈다."],
  ];
  const cuts=[
    [
      [12,"shut","Ketakutan itu datang lagi. Wajahnya memudar dari ingatanku. Kututup pintunya.|Rasa takut itu kembali. Wajahnya pudar daripada ingatanku. Kututup pintu.|Fear took hold again. Her face slipped from my memory. I shut the doors.|また恐怖が込み上げる。娘の顔を忘れていく。扉を閉めた。|恐惧再次袭来。她的脸从记忆里淡去。我关上了门。|두려움이 다시 밀려왔다. 얼굴이 기억에서 지워졌다. 나는 문을 닫았다."],
      [34,"knock","Tiga ketukan. Lantai 50. Siapa yang menangis di luar?|Tiga ketukan. Tingkat 50. Siapa yang menangis di luar?|Three knocks. Floor 50. Who’s crying outside?|三度のノック。五十階。外で泣いているのは誰だ？|三声敲击。五十楼。谁在外面哭？|노크 세 번. 50층. 밖에서 우는 건 누구지?"],
    ],
    [
      [26,"keys","“Kamu sudah besar sekali.”|“Kamu dah besar.”|“Look how much you’ve grown.”|「こんなに大きくなったんだな」|“都长这么大了。”|“이렇게나 컸구나.”"],
      [35,"steps","Masih ada yang menunggu. “Pulanglah dulu. Kali ini jangan tunggu Ayah.”|Masih ada yang menunggu. “Baliklah dulu. Kali ini jangan tunggu Ayah.”|People were still waiting. “Go home now. Don’t wait for me this time.”|まだ待つ人がいる。「先にお帰り。今度は待たなくていい」|还有人在等。“先回家吧。这次别等爸爸了。”|아직 기다리는 사람들이 있다. “먼저 가렴. 이번에는 아빠 기다리지 마.”"],
      [13,"shut","Kuantar anakku kembali ke dunia orang hidup.|Kuhantar anakku kembali ke dunia orang hidup.|I sent my daughter back to the living.|娘を生きている人たちのもとへ送った。|我把女儿送回了人间。|딸을 산 사람들의 세상으로 돌려보냈다."],
      [14,"bell","Pintu menutup. Tinggal aku dan suara langkah di lorong.|Pintu tertutup. Tinggal aku dan bunyi tapak kaki di lorong.|The doors shut. Just me now, and the footsteps in the hall.|扉が閉まる。残ったのは私と、廊下の足音だけ。|门关上了。只剩下我和走廊里的脚步声。|문이 닫혔다. 나와 복도의 발소리만 남았다."],
    ],
    [
      [26,"air","“Ayah sudah cukup bekerja. Sekarang istirahatlah.”|“Cukuplah Ayah bekerja. Berehatlah sekarang.”|“You’ve done enough, Dad. You can rest now.”|「お父さん、もういいんだよ。ゆっくり休んで」|“爸爸，已经够了。现在好好休息吧。”|“아빠, 이제 충분히 했어. 편히 쉬어.”"],
      [15,"steps","Kugenggam tangannya. Satu per satu, mereka membungkuk saat kami lewat.|Kugenggam tangannya. Seorang demi seorang tunduk ketika kami lalu.|I took her hand. One by one, they bowed as we passed.|娘の手を握った。通り過ぎると、一人ずつ頭を下げてくれた。|我握住她的手。我们走过时，他们一个接一个地鞠躬。|딸의 손을 잡았다. 우리가 지나가자 한 사람씩 고개 숙여 인사했다."],
      [16,"wind","Pagi itu, ia meletakkan kelinci merah di makamku.|Pagi itu, dia meletakkan arnab merah di pusaraku.|That morning she left the red rabbit on my grave.|その朝、娘は私の墓に赤いうさぎを置いた。|那天清晨，她把红兔子放在了我的墓前。|그날 아침 딸은 내 무덤에 빨간 토끼를 놓았다."],
      [17,"keys","“Aku sudah tidak menunggu lagi, Ayah.”|“Saya dah tak menunggu lagi, Ayah.”|“I’m not waiting anymore, Dad.”|「もう待ってないよ、お父さん」|“爸爸，我不用再等了。”|“아빠, 이제 더는 기다리지 않아.”"],
    ],
  ];
  function shot(code,[panel,cue,words],tag){
    const text=line(code,words);
    const rate=code==="ko"?10:["ja","zh-Hans"].includes(code)?7:16;
    return {panel,cue,tag,line:text,duration:Math.max(4.2,1.2+[...text].length/rate)};
  }
  function fragment(code,id){
    return shot(code,fragments[id],label(code,"reel"));
  }
  // Picture edits in seconds, allowing for the longest subtitle in each
  // translation. Keep the three knocks and the farewell on the music cues.
  const commonHolds=[6.2,4.2,4.2,6.2,5.75,10.5,6.75,4.2,5.4,5.6,7.5];
  // The camera turn, the closing seam and the knocks share one continuous take.
  // Keep the three chapter marks seekable without crossfading at their joins.
  function flashback(code,shots) {
    const promise=line(code,"Tunggu Ayah di bawah, ya.|Tunggu Ayah di bawah, ya.|Wait for me downstairs, okay?|下で待っててな。|在楼下等爸爸，好吗？|아래에서 아빠 기다려.");
    const call=line(code,"Ayah!|Ayah!|Daddy!|お父さん！|爸爸！|아빠!");
    const captions=[
      [0.12,2.99,shots[4].line],[3.48,5.72,promise],
      [5.95,8.11,shots[5].line],[12.26,13.99,call],[18.42,22.12,shots[6].line]
    ];
    let offset=0;
    for (const shot of shots.slice(4,7)) {
      shot.flashback={offset,captions};
      offset+=shot.duration;
    }
    shots[2].photo=true;
    shots[3].burnIn=true;
    shots[6].flashback.knocks=true;
    shots[7].afterKnocks=true;
  }
  const closingHolds=[[6.1,4.6],[4.2,5.7,4.2,4.9],[4.4,5.6,4.3,4.2]];
  function endingNotes(code,index){
    return cuts[index].map(row=>shot(code,row,label(code,["bad","normal","true"][index])));
  }
  function finale(code,ending,total) {
    const title=label(code,["bad","normal","true"][ending.index]);
    const tag=ending.title+"   /   "+ending.total+" / "+total;
    const time=ending.time.replace(".",":");
    const before=reunion.map((row,i)=>{
      const tape=i>=3 && i<=6;
      return {...shot(code,row,label(code,tape?"tape":"room")),duration:commonHolds[i],scene:16,time:tape?"23:46":"06:30",tape};
    });
    before[0].epilogue=ending.index;
    flashback(code,before);
    const branch=cuts[ending.index].map((row,i)=>({
      ...shot(code,row,title),duration:closingHolds[ending.index][i],scene:row[0]===34?0:16,time
    }));
    // A separate end slate keeps the original chapter score on its own title.
    const last={panel:branch.at(-1).panel,scene:branch.at(-1).scene,time,tag,heading:"PLEASE OPEN",
      detail:"お父さん、開けて。",line:title,duration:5.4,slate:true,cue:"silence"};
    return [...before,...branch,last];
  }
  function project(g,art,shot,u,reduced) {
    const cell=shot.panel%9, sheet=art[sheets[Math.floor(shot.panel/9)]];
    const w=sheet.width/3,h=sheet.height/3;
    g.save();
    g.drawImage(sheet,(cell%3)*w+4,Math.floor(cell/3)*h+3,w-8,h-6,0,0,960,480);
    if(shot.tape){
      g.fillStyle="#17102e35";
      for(let y=0;y<480;y+=4)g.fillRect(0,y,960,1);
      if(!reduced){
        g.fillStyle="#fff2ce11";
        g.fillRect(0,Math.floor(495*u)-15,960,12);
      }
      g.font="20px Mono, monospace";g.fillStyle="#ecddbc";
      g.fillText("▶  PLAY    1998",36,54);
    }
    if(shot.slate){g.fillStyle="#080505cd";g.fillRect(0,0,960,480)}
    g.restore();
  }
  function memento(g,art,id,x) {
    if (![0,1,2,4].includes(id)) return;
    g.save();
    g.translate(x,236);
    g.shadowColor="#090505ce";
    g.shadowOffsetY=2;g.shadowBlur=3;
    if (id===0) {
      // A tiny stitched charm tied to the grille above the notice.
      g.translate(23,-85);
      g.rotate(.13);
      g.strokeStyle="#a79369";g.lineWidth=1.2;
      g.beginPath();g.moveTo(0,-6);g.lineTo(-4,13);g.lineTo(0,18);g.lineTo(4,13);g.closePath();g.stroke();
      const stitch=(x,y,w,h,color)=>{
        g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
      };
      stitch(-4,17,2.2,7,"#83342b");stitch(3,17,2.4,7,"#9c3927");
      stitch(0,32,6,8,"#70251e");stitch(0,23,8,6,"#9d3e32");
      g.shadowBlur=g.shadowOffsetY=0;
      for(const side of [-1,1]){
        stitch(3*side,22,1.35,1.45,"#211819");
        stitch(4*side,39,3,2.6,"#8d3327");
      }
      stitch(0,25,1,.7,"#e3b18a");
    } else {
      const [sheet,sx,sy,w,h,W,H]=id===1?[art.traces,681,65,375,200,74,41]
        :id===2?[art.evidence,111,22,168,243,67,98]
        :[art.traces,1235,57,427,195,78,42];
      g.rotate(id===1?-.15:id===2?.04:.11);
      g.filter="brightness(.77) saturate(.74)";
      g.fillStyle="#c8bda1";g.fillRect(-W/2-1,-H/2-1,W+2,H+2);
      g.drawImage(sheet,sx,sy,w,h,-W/2,-H/2,W,H);
      g.fillStyle="#847760";g.fillRect(-10,-H/2-3,20,6);
    }
    g.restore();
  }
  return {sheets,label,fragment,finale,endingNotes,project,memento};
})();
if(typeof module!=="undefined")module.exports=LastCall;

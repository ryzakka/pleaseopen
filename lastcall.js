// Film panels are physical rows on the four negatives. The numbered keys
// below are scene IDs, independent of menu position or saved score slot.
const LastCall = (() => {
  const sheets=["traces","farewell","returning","evidence","traveller"];
  const locales=["id","ms-MY","en","ja","zh-Hans","ko"];
  const labels={
    ending:"Ending|Pengakhiran|Ending|エンディング|结局|엔딩",
    continued:"Bersambung...|Bersambung...|To be continued...|つづく…|未完待续…|계속…",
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
  function endingTitle(code,index){
    return label(code,"ending")+" "+(index+1)+" - "+label(code,["bad","normal","true"][index]);
  }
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
    [24,"pulse","Sudah dua puluh tahun kutekan tombol ini. Luka bakar di tanganku belum hilang.|Tangan yang menekan butang lif ini… tanganku. Dua puluh tahun, lukanya masih sama.|These hands on the lift controls are mine. Twenty years, and the burns are still here.|このボタンを押し続けた私の手。二十年たったのに、やけどはあの夜のままだ。|一直按着电梯按钮的这双手，是我的。二十年了，烧伤还在。|승강기 버튼을 누르던 이 손은 내 손이다. 이십 년이 지나도 화상은 그대로다."],
    [25,"glass","Akulah ayah Nao. Aku meninggal di depan pintu itu. Sejak malam itu, aku mengantar orang lain pulang.|Akulah ayah Nao. Aku mati di depan pintu itu. Sejak malam itu, aku menghantar orang lain pulang.|I’m Nao’s father. I died outside those doors. Ever since that night I’ve been taking other people home.|私が奈緒の父親だ。あの扉の前で死んだ。あの夜からずっと、人を家へ送り届けてきた。|我就是奈绪的爸爸。我死在了那扇门外。从那晚起，我一直在送别人回家。|내가 나오의 아빠다. 그 문 앞에서 죽었다. 그날 밤부터 줄곧 다른 사람들을 집으로 데려다주고 있었다."],
  ];
  const cuts=[
    [
      [12,"closing","“Ayah, ini Nao. Lihat aku.” Ia menangis. Tanganku malah meraih tombol tutup.|“Ayah, ini Nao. Pandang saya.” Dia menangis. Tanganku mencapai butang tutup.|“Dad, it’s Nao. Look at me.” She was crying. I reached for the close button.|「お父さん、奈緒だよ。こっちを見て」泣いているのに、私は閉じるボタンに手を伸ばした。|“爸爸，是我，奈绪。看看我。”她哭了，我却伸手去按关门键。|“아빠, 나 나오야. 나 좀 봐.” 아이가 우는데도 내 손은 닫힘 버튼으로 향했다."],
      [13,"silence","Pintu menutup. Aku lupa namanya. Lalu wajahnya.|Pintu tertutup. Aku lupa namanya. Kemudian wajahnya.|The doors closed. I forgot her name. Then her face.|扉が閉まる。名前を忘れた。顔も、もう思い出せない。|门关上了。我忘了她的名字，又忘了她的脸。|문이 닫혔다. 이름을 잊었다. 얼굴도 잊었다."],
      [14,"bell","Aku harus segera pulang. Anakku menungguku di bawah.|Aku mesti segera pulang. Anakku menunggu di bawah.|I have to hurry home. My little girl is waiting downstairs.|早く帰らないと。娘が下で待っている。|我得赶紧回去。女儿还在楼下等我。|어서 집에 가야 해. 딸아이가 아래에서 기다려."],
      [34,"knock","Lantai 50. Malam yang sama. Siapa yang menangis di luar?|Tingkat 50. Malam yang sama. Siapa yang menangis di luar?|Floor 50. The same night. Who’s crying outside?|またあの夜の五十階だ。外で泣いているのは誰だろう。|又是那一夜，五十楼。谁在门外哭？|다시 그날 밤, 50층. 밖에서 우는 건 누구지?"],
    ],
    [
      [26,"air","“Ayah tidak ikut pulang?”|“Ayah tak balik sekali?”|“Aren’t you coming home with me, Dad?”|「お父さんは一緒に帰らないの？」|“爸爸，你不一起回家吗？”|“아빠는 같이 안 가?”"],
      [35,"steps","“Masih ada yang menunggu, Nao. Dulu Ayah menutup pintu sebelum mereka sampai.”|“Masih ada yang menunggu, Nao. Dulu Ayah tutup pintu sebelum mereka sampai.”|“Some are still waiting, Nao. I closed the doors before they reached me.”|「まだ待ってる人がいる。父さんがあの人たちを置いて扉を閉めたんだ」|“还有人在等，奈绪。他们还没赶到，爸爸就把门关上了。”|“아직 기다리는 사람들이 있어. 그들이 닿기도 전에 아빠가 문을 닫았거든.”"],
      [19,"paper","“Lalu… berapa lama lagi aku harus menunggu?”|“Jadi… berapa lama lagi saya perlu tunggu?”|“Then… how much longer do I have to wait?”|「じゃあ…あとどれだけ待てばいいの？」|“那……我还要等多久？”|“그럼… 난 얼마나 더 기다려야 해?”"],
      [13,"shut","“Pulanglah, Nao. Kali ini, jangan tunggu Ayah.”|“Baliklah, Nao. Kali ini, jangan tunggu Ayah.”|“Go home, Nao. This time, don’t wait for me.”|「お帰り、奈緒。今度は父さんを待たなくていい」|“回家吧，奈绪。这一次，别等爸爸了。”|“돌아가렴, 나오야. 이번엔 아빠를 기다리지 마.”"],
      [14,"bell","Anakku kembali ke dunia orang hidup. Aku tetap di sini, menjaga pintu.|Anakku kembali ke dunia orang hidup. Aku terus menjaga pintu di sini.|My daughter returned to the living. I stayed behind to tend the doors.|娘は生きている人の世界へ帰った。私はここに残り、扉を守る。|女儿回到了人间。我留下来，继续守着这扇门。|딸은 산 사람들의 세상으로 돌아갔다. 나는 여기 남아 문을 지킨다."],
    ],
    [
      [20,"paper","“Maaf, Nao. Ayah terlambat menjemputmu.”|“Maaf, Nao. Ayah lambat datang menjemputmu.”|“I’m sorry I’m so late picking you up, Nao.”|「奈緒、迎えに来るのが遅くなってごめんな」|“对不起，奈绪。爸爸来接你，来晚了。”|“나오야, 데리러 오는 게 너무 늦어서 미안하다.”"],
      [26,"air","“Tidak apa-apa, Ayah. Sekarang giliranku mengantar Ayah pulang.”|“Tak mengapa, Ayah. Sekarang giliran saya bawa Ayah pulang.”|“It’s all right, Dad. It’s my turn to walk you home.”|「いいんだよ。今度は私がお父さんを送っていくね」|“没关系，爸爸。这次换我送你回家。”|“괜찮아, 아빠. 이젠 내가 아빠를 집에 데려다줄게.”"],
      [15,"steps","Semua sudah pulang. Kugenggam tangan putriku.|Semua sudah pulang. Kugenggam tangan anakku.|Everyone was home. I took my daughter’s hand.|みんな帰れた。私は娘の手を握った。|大家都回家了。我握住女儿的手。|모두 집으로 돌아갔다. 딸의 손을 잡았다."],
      [16,"wind","Pagi itu, Nao membawa kelinci merah ke makamku.|Pagi itu, Nao membawa arnab merah ke pusaraku.|That morning, Nao brought the red rabbit to my grave.|その朝、奈緒は赤いうさぎを私の墓に持ってきた。|那天清晨，奈绪把红兔子带到我的墓前。|그날 아침, 나오는 빨간 토끼를 내 무덤에 가져왔다."],
      [17,"silence","“Aku sudah tidak menunggu lagi, Ayah. Selamat beristirahat.”|“Saya tak menunggu lagi, Ayah. Berehatlah.”|“I’m not waiting anymore, Dad. Rest now.”|「もう待ってないよ、お父さん。ゆっくり休んでね」|“爸爸，我不再等了。安心休息吧。”|“아빠, 이젠 기다리지 않아. 편히 쉬어.”"],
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
  const closingHolds=[[6.1,4.6,5.4,4.8],[4.2,5.7,4.2,4.9,5.4],[4.4,5.6,4.3,4.2,5.4]];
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
      ...shot(code,row,title),duration:closingHolds[ending.index][i],scene:row[0]===34?0:16,time,
      closingDoor:ending.index===0 && i===0,returningLight:ending.index===2 && i===2
    }));
    // A separate end slate keeps the original chapter score on its own title.
    const last={panel:branch.at(-1).panel,scene:branch.at(-1).scene,time,tag,heading:endingTitle(code,ending.index),
      detail:"お父さん、開けて。",line:title,duration:5.4,slate:true,cue:"silence"};
    return [...before,...branch,last];
  }
  function project(g,art,shot,u,reduced) {
    const cell=shot.panel%9, sheet=art[sheets[Math.floor(shot.panel/9)]];
    const w=sheet.width/3,h=sheet.height/3;
    g.save();
    g.drawImage(sheet,(cell%3)*w+4,Math.floor(cell/3)*h+3,w-8,h-6,0,0,960,480);
    if(shot.closingDoor && !reduced){
      // From inside the car her face disappears behind the doors of floor 50.
      const gap=Math.round(480*(1-Math.min(1,Math.max(0,(u-.51)*2.05))));
      const doors=art.evidence;
      const dw=doors.width/3,dh=doors.height/3;
      for(const side of [-1,1]){
        g.save();
        g.beginPath();g.rect(side<0?0:480+gap,0,480-gap,480);g.clip();
        g.drawImage(doors,dw+4,2*dh+3,dw-8,dh-6,side*gap,0,960,480);
        g.restore();
      }
    }
    if(shot.returningLight && !reduced){
      const glow=g.createRadialGradient(465,172,18,465,172,530);
      glow.addColorStop(0,"#ffefc9");glow.addColorStop(1,"#ffdaa300");
      g.globalAlpha=u*u*.82;g.fillStyle=glow;g.fillRect(0,0,960,480);
    }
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
  return {sheets,label,endingTitle,fragment,finale,endingNotes,project,memento};
})();
if(typeof module!=="undefined")module.exports=LastCall;

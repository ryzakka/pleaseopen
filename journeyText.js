// The memories follow the public route, from Kuroda down to the inn.
const JourneyText=(()=>{
  const codes=["id","ms-MY","en","ja","zh-Hans","ko"];
  const lines=`
Perjalanan Terakhir|Perjalanan Terakhir|One Last Ride|最後の旅|最后一程|마지막 여정
Kenangan|Kenangan|In remembrance|追憶|回忆|추억
Masih ada satu perjalanan lagi.|Masih ada satu perjalanan lagi.|There’s one last ride.|もう一度だけ、行こう。|还有最后一程。|마지막으로 한 번만 더.
Mereka ingin mengucapkan sesuatu kepadamu.|Mereka ingin mengatakan sesuatu kepadamu.|They have something to tell you.|みんな、君に伝えたいことがある。|他们有话想对你说。|다들 당신에게 할 말이 있대요.
Buka pintu. Dengarkan mereka, lalu tutup pintu saat kau siap.|Buka pintu. Dengarkan mereka, kemudian tutup apabila sudah bersedia.|Open the doors. Listen, then close them when you’re ready.|扉を開け、みんなの話を聞いてから、自分の手で閉めてください。|打开门，听他们说完，准备好了再关门。|문을 열고 이야기를 들어 주세요. 마음이 준비되면 문을 닫으세요.
Masuk lift|Masuk lif|Step inside|乗る|进入电梯|탑승
Buka|Buka|Open|開く|开门|열기
Tutup|Tutup|Close|閉じる|关门|닫기
Keluar|Keluar|Step out|降りる|走出去|내리기
Sebentar…|Sekejap…|Wait…|待って…|等一下…|잠깐만요…
Terima kasih sudah menunggu.|Terima kasih kerana menunggu.|Thank you for waiting.|待ってくれて、ありがとう。|谢谢你等我。|기다려 줘서 고마워요.
Waktu itu, aku tahu kau sudah berusaha.|Malam itu, aku tahu kau sudah mencuba.|That night, I knew how hard you tried.|あの夜、必死だったね。知ってるよ。|那晚你尽力了，我知道。|그날 밤 얼마나 애썼는지 알아요.
Tidak apa-apa. Terima kasih sudah kembali menjemputku.|Tak mengapa. Terima kasih kerana kembali menjemputku.|It’s all right. Thank you for coming back for me.|もういいんだ。迎えに来てくれて、ありがとう。|没关系。谢谢你回来接我。|괜찮아요. 다시 데리러 와 줘서 고마워요.
Ayah…|Ayah…|Dad…|お父さん…|爸爸…|아빠…
Kali ini aku yang menahan pintunya.|Kali ini biar aku yang menahan pintu.|This time, I’ll hold the doors for you.|今度は、私が扉を押さえてるよ。|这次，换我来替你挡住门。|이번엔 내가 문을 잡고 있을게.
Ayo pulang, Ayah.|Mari pulang, Ayah.|Let’s go home, Dad.|帰ろう、お父さん。|我们回家吧，爸爸。|집에 가자, 아빠.
Terima kasih sudah menemani perjalanan ini.|Terima kasih kerana menemani perjalanan ini.|Thank you for making this journey with me.|最後まで一緒にいてくれて、ありがとう。|谢谢你一路相伴。|끝까지 함께해 주셔서 고맙습니다.
Dulu aku selalu menghitung langkah mereka.|Dulu aku selalu mengira langkah mereka.|I used to count their footsteps.|いつも、みんなの足音を数えていた。|以前我总数着他们的脚步。|늘 사람들의 발소리를 세곤 했다.
Baru pagi ini kudengar langkahku sendiri.|Pagi ini barulah kudengar langkahku sendiri.|This morning, at last, I heard my own.|今朝、やっと自分の足音が聞こえた。|直到今早，我才听见自己的脚步。|오늘 아침, 드디어 내 발소리가 들렸다.
`.trim().split("\n");
  const memories=`
Lampu di tangga itu masih sering mati.|Lampu tangga itu masih selalu padam.|The stairwell light still goes out.|階段の明かり、今もよく消えるんだ。|楼梯间的灯还是常常熄灭。|계단 불은 아직도 자주 꺼져요.
Sejak malam itu, kami pulang bersama.|Sejak malam itu, kami pulang bersama.|Ever since that night, we walk home together.|あの夜から、一緒に帰ってるよ。|那晚以后，我们都一起回家。|그날부터 우린 같이 집에 가요.
Saat aku pulang, semua sudah tidur.|Ketika aku pulang, semua sudah tidur.|Everyone was asleep when I got back.|帰った時、みんなもう寝ていた。|我回去时，大家都睡了。|집에 돌아오니 모두 잠들어 있었어요.
Di rumah, nasi di penanak masih hangat.|Nasi di rumah masih panas ketika aku tiba.|The rice was still warm when I got home.|家に着いたら、ご飯がまだ温かかった。|到家时，锅里的饭还是热的。|집에 오니 밥이 아직 따뜻했어요.
Toko bunga di dekat pintu sudah buka.|Kedai bunga dekat pintu sudah dibuka.|The florist by the door is open again.|入口の花屋、また開いたよ。|门口的花店又开了。|입구 꽃집이 다시 문을 열었어요.
Kusisihkan satu untukmu. Ambillah.|Kusimpan sekuntum untukmu. Ambillah.|I saved one for you. Here.|一本、君に取っておいたよ。|我给你留了一朵，收下吧。|한 송이 남겨 뒀어요. 받아요.
Tiap subuh, lonceng toko itu berbunyi lagi.|Setiap subuh loceng kedai itu berbunyi lagi.|Every dawn, that shop bell rings again.|夜明けには、また店のベルが鳴る。|每天清晨，店门的铃声又响了。|새벽마다 가게 종이 다시 울려요.
Sekarang aku selalu menyapa orang yang masuk.|Kini aku selalu menyapa orang yang masuk.|Now I greet everyone who walks in.|今は誰が来ても、いらっしゃいって言うよ。|现在每个进门的人，我都会招呼。|이젠 들어오는 분마다 인사를 해요.
Di halte terakhir, ada payung yang menungguku.|Di hentian terakhir, ada payung menantiku.|Someone waited with an umbrella at the last stop.|終点で、傘を持って待っててくれた。|终点站有人撑着伞等我。|종점에서 누가 우산을 들고 기다렸어요.
Padahal hujannya sudah lama reda.|Padahal hujan sudah lama berhenti.|The rain had stopped hours ago.|雨なんて、とっくにやんでたのに。|其实雨早就停了。|비는 한참 전에 그쳤는데요.
Kursi dekat jendela itu terisi lagi.|Kerusi di tepi tingkap itu terisi semula.|Someone’s sitting by the window again.|窓際の席、また埋まったよ。|窗边的座位又有人了。|창가 자리에 다시 누군가 앉았어요.
Kalau ada yang terlambat, kami tunggu.|Kalau ada yang lambat, kami tunggu.|If someone’s late, we wait.|遅れた子がいたら、みんなで待つんだ。|谁要是迟到了，我们就等他。|늦는 친구가 있으면 다 같이 기다려요.
Dari jendela kereta itu, kulihat rumahku.|Dari tingkap kereta api itu, kulihat rumahku.|I saw my house from the train.|電車の窓から、うちが見えた。|从电车的窗户，我看见了家。|전철 창밖으로 우리 집이 보였어요.
Ada satu lampu yang sengaja tak dimatikan.|Ada satu lampu yang sengaja dibiarkan menyala.|They’d left one light on for me.|明かりを一つ、残してくれてたんだ。|他们特意为我留了一盏灯。|나를 위해 불 하나를 켜 뒀더라고요.
Pagi itu, seseorang memanggil namaku.|Pagi itu, seseorang memanggil namaku.|That morning someone called my name.|あの朝、名前を呼ばれた。|那天早晨，有人叫了我的名字。|그날 아침 누가 내 이름을 불렀어요.
Aku masih ingat betapa leganya bisa menjawab.|Masih kuingat betapa leganya dapat menjawab.|What a relief it was to answer.|返事ができて、ほっとしたよ。|还能应一声，真好。|대답할 수 있어서 얼마나 다행이었는지.
Suara di plafon itu akhirnya berhenti.|Bunyi di siling itu akhirnya berhenti.|The noise above the ceiling finally stopped.|天井の音、やっとやんだね。|天花板上的声音终于停了。|천장 소리가 드디어 멎었어요.
Sekarang, kalau sunyi, aku bisa tidur.|Sekarang aku boleh tidur dalam sunyi.|Now I can sleep in the quiet.|今は静かだと、眠れるんだ。|现在安静下来，我就能睡着了。|이제는 조용하면 잠이 와요.
Tiket itu masih kusimpan di saku.|Tiket itu masih kusimpan dalam poket.|I still keep that ticket in my pocket.|あの切符、まだポケットにあるよ。|那张票我还放在口袋里。|그 표는 아직 주머니에 있어요.
Kali ini, tempat duduk di sebelahku tak kosong.|Kali ini tempat duduk di sisiku ada orangnya.|This time, the seat beside me isn’t empty.|今度は、隣の席も空いてない。|这次，我身旁的座位有人了。|이번엔 옆자리가 비어 있지 않아요.
Sirene pagi masih berbunyi pukul enam.|Siren pagi masih berbunyi pukul enam.|The morning whistle still sounds at six.|朝のサイレンは、今も六時に鳴る。|清晨的汽笛依然六点响。|아침 사이렌은 여전히 여섯 시에 울려요.
Dulu kubenci suara itu. Sekarang kurindukan.|Dulu aku benci bunyinya. Kini aku rindu.|I used to hate that sound. I miss it now.|嫌いだった音が、今は懐かしい。|曾经最讨厌的声音，如今却很想念。|싫어했던 그 소리가 이제 그리워요.
Gedung itu tak pernah selesai dibangun.|Bangunan itu tak pernah siap.|They never finished that building.|あのビル、とうとう完成しなかった。|那栋楼一直没建完。|그 건물은 끝내 완성되지 않았어요.
Tapi aku sempat memperbaiki atap rumah.|Tapi aku sempat membaiki bumbung rumah.|But I got to fix the roof back home.|でも、家の屋根は直せたよ。|可我赶上了回家修屋顶。|그래도 집 지붕은 고칠 수 있었죠.
Aku mengira tak akan melihat langit lagi.|Kusangka aku takkan melihat langit lagi.|I thought I’d never see the sky again.|もう空は見えないと思った。|我以为再也看不到天空了。|다시는 하늘을 못 볼 줄 알았어요.
Lihat. Warnanya persis seperti pagi itu.|Lihat. Warnanya sama seperti pagi itu.|Look. Just the color it was that morning.|見て。あの朝と同じ色だ。|看，和那天早晨一样的颜色。|봐요. 그날 아침과 똑같은 빛이에요.
Tak ada lagi yang bergerak di balik kaca.|Tiada lagi yang bergerak di sebalik kaca.|Nothing moves behind the glass anymore.|もう、ガラスの向こうは動かない。|玻璃后面再也没有东西动了。|유리 너머로 더는 아무것도 움직이지 않아요.
Kotak musik itu hanya memainkan lagu.|Kotak muzik itu cuma memainkan lagu.|The music box just plays its song.|オルゴールは、ただ歌うだけ。|八音盒只是静静地奏着曲子。|오르골은 그저 노래를 들려줘요.
Di Sentral kami berpencar tanpa berpamitan.|Di Sentral kami berpisah tanpa sempat mengucap selamat tinggal.|At Central we parted without saying goodbye.|中央駅で、さよならも言わずに別れたね。|在中央站，我们没道别就分开了。|중앙역에서 인사도 못 하고 헤어졌죠.
Makanya aku kembali ke peron ini.|Sebab itu aku kembali ke platform ini.|That’s why I came back to this platform.|だから、このホームに戻ってきたよ。|所以我回到了这个站台。|그래서 이 승강장으로 돌아왔어요.
Malam ini, tak ada yang lembur.|Malam ini, tiada siapa bekerja lewat.|No one’s working late tonight.|今夜は、誰も残業しないよ。|今晚，谁都不用加班。|오늘 밤은 아무도 야근하지 않아요.
Semua lampu sudah kupadamkan. Ayo pulang.|Semua lampu sudah kupadamkan. Mari pulang.|I turned out the lights. Let’s go home.|電気は消したよ。帰ろう。|灯都关了。回家吧。|불은 다 껐어요. 집에 가요.
Kali ini aku tak meminta apa pun di kuil.|Kali ini aku tak meminta apa-apa di kuil.|I made no wish at the shrine this time.|今日は何もお願いしなかった。|这次在神社，我没有许愿。|이번엔 신사에서 아무것도 빌지 않았어요.
Aku cuma ingin mengucapkan terima kasih.|Aku cuma mahu mengucapkan terima kasih.|I just wanted to say thank you.|お礼だけ、言いたかった。|我只想说声谢谢。|고맙다고 말하고 싶었어요.
Salju menutupi jejak kita dalam semalam.|Salji menutup jejak kita dalam semalam.|Snow covered our tracks overnight.|一晩で、雪が足跡を消したね。|一夜的雪盖住了我们的脚印。|밤새 눈이 발자국을 덮었어요.
Tapi aku masih ingat jalan pulang.|Tapi aku masih ingat jalan pulang.|But I still remember the way home.|でも、帰り道は覚えてる。|可我还记得回家的路。|그래도 집에 가는 길을 기억해요.
Kamarmu sudah kusiapkan.|Bilikmu sudah kusediakan.|Your room is ready.|お部屋の支度ができました。|你的房间已经准备好了。|방을 준비해 뒀어요.
Kali ini, biarkan orang lain menjaga pintu.|Kali ini, biar orang lain menjaga pintu.|This time, let someone else watch the door.|今度は、誰かに扉を任せて。|这一次，让别人守门吧。|이번엔 다른 사람에게 문을 맡겨요.
`.trim().split("\n");
  return lang=>{
    const i=codes.indexOf(lang);
    const column=row=>row.split("|")[i<0?2:i];
    const [title,arc,once,invite,guide,enter,open,close,exit,hold,thanks,tried,forgive,dad,door,home,last,steps,own]=lines.map(column);
    return {title,arc,once,invite,guide,enter,open,close,exit,hold,thanks,tried,forgive,dad,door,home,last,steps,own,lines:memories.map(column)};
  };
})();
if(typeof module!=="undefined")module.exports=JourneyText;

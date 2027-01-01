// One column per locale, in campaign order. Every line is a single subtitle.
const FilmText = (() => {
  const locales = ["id","ms-MY","en","ja","zh-Hans","ko"];
  const column = (set,i) => set.trim().split("\n").map(line=>line.split("|")[i]);
  const labels = `
Arsip|Arkib|Archive|記録庫|档案|기록실
Akhir baik|Pengakhiran baik|Good ending|救いの結末|好结局|좋은 결말
Akhir buruk|Pengakhiran buruk|Bad ending|悲しい結末|坏结局|나쁜 결말
Dalam kenangan|Dalam kenangan|In memoriam|追悼|悼念|추모
# tahun|# tahun|Age #|#歳|#岁|#세
Terakhir terlihat|Kali terakhir dilihat|Last seen|最後の目撃場所|最后出现|마지막 목격
Pekerja gudang|Pekerja gudang|Warehouse worker|倉庫作業員|仓库工人|창고 직원
Warga|Penduduk|Resident|住民|居民|주민
Tak ada yang ikut pulang bersamaku.|Tiada siapa yang pulang bersamaku.|I came home alone.|帰れたのは、私一人だった。|只有我一个人回来了。|집에 돌아온 건 나 혼자였다.
Maaf. Seandainya aku menunggu sedikit lagi.|Maafkan aku. Kalaulah aku tunggu sekejap lagi.|I’m sorry. If only I’d waited a little longer.|ごめんなさい。あと少し待っていたら。|对不起。要是我再等一会儿就好了。|미안해요. 조금만 더 기다렸더라면.
Kalian masih di sana. Aku masih di depan tombol itu.|Kamu masih di sana. Jariku masih di atas butang itu.|You’re still there. My finger is still on that button.|みんなはまだそこにいる。私の指はまだボタンの上だ。|你们还在那里。我的手指还停在按钮上。|다들 아직 그곳에 있다. 내 손가락은 아직 버튼 위에 있다.
Aku mencoba mengingat setiap wajah. Kumohon, jangan sampai ada yang terlupa.|Aku cuba mengingati setiap wajah. Janganlah ada yang aku lupa.|I go over every face. Please, don’t let me forget a single one.|一人ずつ顔を思い出す。誰のことも忘れたくない。|我一张张地回想那些面孔。求求你，别让我忘了任何人。|한 사람씩 얼굴을 떠올린다. 아무도 잊지 않게 해 주세요.
Putaran pertama|Pusingan pertama|First circuit|最初の一周|首圈|첫 운행
Kenangan berikutnya|Kenangan seterusnya|Next memory|次の記憶|下一段回忆|다음 기억
`;
  // Common opening, then a title and a closing thought for each outcome.
  const chapters = `
Aku sudah berusaha membawa mereka semua turun.|Aku cuba sedaya upaya membawa mereka semua turun.|I did everything I could to get them downstairs.|みんなを下まで連れて行こうと、必死だった。|我拼了命想把所有人都带下楼。|어떻게든 모두를 아래로 데려가려 했다.
Pagi yang Dijanjikan|Janji Pagi Itu|The Promised Morning|約束の朝|约定的清晨|약속한 아침
Anak itu berlari memeluk ibunya. Akhirnya aku bisa bernapas.|Budak itu berlari memeluk ibunya. Barulah aku mampu menarik nafas lega.|A child ran into his mother’s arms. I could breathe again.|子どもが母親の胸に飛び込んだ。やっと息ができた。|孩子扑进了妈妈怀里。我终于松了口气。|아이가 엄마 품에 안겼다. 그제야 숨을 쉴 수 있었다.
Masih Menunggu|Masih Menanti|Still Waiting|まだ待っている|还在等|아직도 기다린다
Tapi tiap kali mataku terpejam, masih kudengar suara itu. “Tolong buka.”|Tapi setiap kali aku pejam mata, suara itu masih merayu. “Tolong buka.”|But every time I close my eyes, I hear it again. “Please open.”|でも目を閉じるたび、あの声がする。「開けてください」|可每次闭上眼，我都听见那句“请开门”。|그런데 눈을 감을 때마다 그 목소리가 들린다. “열어 주세요.”
Di halaman, aku menoleh ke jendela-jendela itu.|Di halaman, aku mendongak ke arah tingkap-tingkap itu.|In the courtyard I looked back up at the windows.|中庭から、もう一度窓を見上げた。|站在院子里，我又抬头望向那些窗户。|마당에서 창문들을 다시 올려다봤다.
Lampu Kembali Menyala|Lampu Menyala Semula|Lights Come Back On|再び灯る明かり|灯又亮了|다시 켜진 불빛
Hujan menembus selimut kami. Tak seorang pun mau kembali mengambil payung.|Selimut kami lencun. Tiada siapa sanggup naik semula mengambil payung.|Rain soaked through our blankets. Nobody went back for an umbrella.|毛布まで雨がしみた。誰も傘を取りに戻らなかった。|雨水浸透了毯子。谁也没回去拿伞。|담요까지 흠뻑 젖었다. 우산을 가지러 돌아간 사람은 없었다.
Jendela Terakhir|Tingkap Terakhir|The Last Window|最後の窓|最后一扇窗|마지막 창문
Satu tangan melambai di balik kaca. Aku lupa membalasnya.|Ada tangan melambai di sebalik kaca. Aku terlupa membalasnya.|A hand waved from behind the glass. I forgot to wave back.|ガラスの向こうで手が揺れた。手を振り返すのを忘れた。|玻璃后面有人挥手。我忘了回应。|유리 너머로 손이 보였다. 답례로 손 흔드는 걸 잊었다.
Semalaman aku mengawasi celah di bawah pintu besi.|Sepanjang malam aku mengintai dari bawah pintu besi.|All night I watched that gap under the shutter.|一晩中、シャッターの隙間を見ていた。|我整夜盯着卷帘门下的缝隙。|밤새 셔터 밑 틈새를 지켜봤다.
Setelah Toko Tutup|Selepas Kedai Ditutup|After Closing|閉店のあとで|打烊以后|폐점 후
Kali ini yang masuk lebih dulu cahaya pagi. Seseorang tertawa kecil.|Kali ini cahaya pagi yang masuk dahulu. Ada yang tergelak kecil.|This time the morning light came in first. Someone laughed softly.|今度は朝日が先に入ってきた。誰かが小さく笑った。|这次先进来的是晨光。有人轻轻笑了。|이번에는 아침 햇살이 먼저 들어왔다. 누군가 작게 웃었다.
Pelanggan Terakhir|Pelanggan Terakhir|The Last Customer|最後のお客様|最后的顾客|마지막 손님
Pengeras suara menyala lagi. Nama yang kupikir tak akan kudengar lagi dipanggil.|Pembesar suara berbunyi lagi. Nama yang aku sangka takkan kudengar lagi dipanggil.|The speaker crackled. It called a name I thought I’d never hear again.|店内放送が鳴った。もう聞けないはずの名前を呼んだ。|广播又响了。它叫出了我以为再也听不到的名字。|안내 방송이 나왔다. 다시는 못 들을 줄 알았던 이름을 불렀다.
Di depan pintu utama, kuhitung mereka sekali lagi.|Di pintu utama, aku mengira mereka sekali lagi.|At the main doors I counted them one more time.|正面玄関で、もう一度人数を数えた。|到了正门，我又数了一遍人数。|정문에서 다시 한번 인원을 세었다.
Pintu Keluar|Pintu Keluar|Way Out|出口|出口|출구
Langkah kaki memenuhi atrium. Untuk sekali ini, aku senang mendengarnya.|Derapan kaki memenuhi ruang legar. Kali ini aku lega mendengarnya.|Footsteps filled the atrium. For once I was glad to hear them.|吹き抜けに足音が響いた。今だけは嬉しかった。|中庭里满是脚步声。这一次我听了很高兴。|중앙 홀이 발소리로 가득 찼다. 이번만은 그 소리가 반가웠다.
Pengumuman Terakhir|Pengumuman Terakhir|Last Announcement|最後の放送|最后的广播|마지막 안내 방송
Kuhitung lagi. Tetap kurang. Eskalator kosong itu masih saja turun.|Aku kira lagi. Masih tak cukup. Eskalator kosong itu terus turun.|I counted again. Still short. The empty escalator kept coming down.|何度数えても足りない。無人のエスカレーターだけが下り続けた。|数了又数，还是少了人。空荡荡的扶梯一直往下走。|몇 번을 세어도 모자랐다. 빈 에스컬레이터만 계속 내려왔다.
Sepanjang perjalanan, aku hanya mendengar derit wiper.|Sepanjang perjalanan, yang kudengar cuma decitan pengelap cermin.|All I heard on the route was the squeak of the wipers.|道中、ワイパーのきしむ音しか聞こえなかった。|一路上我只听见雨刷的吱呀声。|오는 내내 와이퍼가 삐걱거리는 소리만 들렸다.
Sampai Tujuan|Tiba di Destinasi|Safe Arrival|目的地まで|平安抵达|무사히 도착
Penumpang terakhir menoleh. “Terima kasih.” Masih kuingat suaranya.|Penumpang terakhir menoleh. “Terima kasih.” Aku masih ingat suaranya.|The last passenger turned. “Thank you.” I still remember that voice.|最後の乗客が振り向いた。「ありがとう」今もその声を覚えている。|最后一位乘客回过头说了声“谢谢”。我还记得那声音。|마지막 승객이 돌아봤다. “고마워요.” 아직 그 목소리가 기억난다.
Halte yang Terlewat|Hentian yang Terlepas|The Stop We Left Behind|通り過ぎた停留所|错过的车站|지나친 정류장
Beberapa detik lagi. Seandainya kubiarkan pintunya terbuka beberapa detik lagi.|Beberapa saat lagi. Kalaulah aku biarkan pintu terbuka beberapa saat lagi.|A few more seconds. If only I’d left the door open a few more seconds.|あと数秒。あと数秒だけ、ドアを開けていたら。|再等几秒。要是我再晚几秒关门就好了。|몇 초만 더. 문을 몇 초만 더 열어 뒀더라면.
Bel pulang berbunyi. Aku menunggu suara anak-anak.|Loceng tamat sekolah berbunyi. Aku menanti suara murid-murid.|The school bell rang. I waited for the sound of children.|下校のチャイムが鳴った。子どもたちの声を待った。|放学铃响了。我等着孩子们的声音。|하교 종이 울렸다. 아이들 목소리를 기다렸다.
Waktunya Pulang|Masa untuk Pulang|Home Time|帰る時間|放学了|집에 갈 시간
Mereka berlari ke gerbang. Semoga besok mereka cuma mencemaskan PR.|Mereka berlari ke pagar. Moga esok mereka cuma risau tentang kerja sekolah.|They ran to the gate. I hope tomorrow all they worry about is homework.|校門まで駆けていった。明日の心配は宿題だけであってほしい。|他们跑向校门。希望明天他们只需要担心作业。|아이들이 교문으로 달려갔다. 내일은 숙제 걱정만 하면 좋겠다.
Bangku Kosong|Meja Kosong|Empty Desks|空いた席|空座位|빈자리
Besok pagi, saat nama itu dipanggil… siapa yang akan menjawab?|Esok pagi, apabila nama itu dipanggil… siapa akan menyahut?|Tomorrow at roll call… who will answer to that name?|明日の朝、出席を取るとき…あの名前に誰が返事をするのだろう。|明早点到那个名字时……谁来答到呢？|내일 아침 출석을 부르면… 그 이름에 누가 대답할까?
Kuhitung terowongan agar mataku tetap terbuka.|Aku mengira terowong supaya tidak terlelap.|I counted tunnels to keep my eyes open.|眠らないようにトンネルを数えた。|我数着隧道，不让自己睡着。|잠들지 않으려고 터널을 세었다.
Kereta Menuju Fajar|Tren Menuju Fajar|Daybreak Express|夜明けの列車|开往黎明|새벽 열차
Di samping jendela, seseorang tertidur. Kubiarkan ia menikmati hangatnya pagi.|Seseorang tertidur di tepi tingkap. Aku biarkan dia menikmati hangat mentari.|Someone fell asleep by the window. I let the morning sun keep them warm.|窓辺で誰かが眠っていた。朝日の中、もう少し寝かせておいた。|有人靠窗睡着了。我让晨光再暖他一会儿。|누군가 창가에서 잠들었다. 아침 햇살 아래 조금 더 자게 뒀다.
Peron Terakhir|Platform Terakhir|The Last Platform|最後のホーム|最后的站台|마지막 승강장
Wajah di peron itu mengecil di balik kaca. Aku terus menatap sampai gelap.|Wajah di platform makin jauh di sebalik kaca. Aku menatapnya hingga gelap.|The face on the platform grew smaller. I watched until the glass went dark.|ホームの顔が小さくなった。窓が暗くなるまで見つめていた。|站台上的脸越来越小。我一直看着，直到窗外一片漆黑。|승강장의 얼굴이 점점 작아졌다. 창밖이 어두워질 때까지 바라봤다.
Di pelataran rumah sakit, aku menahan napas.|Di perkarangan hospital, aku menahan nafas.|I held my breath in the hospital courtyard.|病院の中庭で息を止めた。|在医院的院子里，我屏住了呼吸。|병원 마당에서 숨을 죽였다.
Detak Kehidupan|Denyut Kehidupan|Every Heartbeat|命の鼓動|生命的脉搏|생명의 고동
Terdengar tawa dari kursi roda. Pagi ini semua jantung masih berdetak.|Kedengaran tawa dari kerusi roda. Pagi ini setiap jantung masih berdegup.|Laughter rose from a wheelchair. Every heart was still beating.|車椅子から笑い声がした。今朝はみんなの心臓が動いている。|轮椅上传来笑声。今早，每颗心脏都还在跳动。|휠체어에서 웃음이 났다. 오늘 아침엔 모든 심장이 뛰고 있었다.
Nama Tanpa Jawaban|Nama Tanpa Sahutan|No Reply|返事のない名前|无人应答|대답 없는 이름
Perawat itu memanggil lagi. Aku tak sanggup mengatakan siapa yang kutinggalkan.|Jururawat itu memanggil lagi. Aku tak sanggup memberitahu siapa yang kutinggalkan.|The nurse called again. I couldn’t tell her who I’d left behind.|看護師がまた名前を呼んだ。誰を残したのか、言えなかった。|护士又叫了一遍。我说不出口，我把谁留在了里面。|간호사가 다시 불렀다. 누구를 두고 왔는지 말할 수 없었다.
Sirene pagi berbunyi. Tanganku masih di tombol itu.|Siren pagi berbunyi. Jariku masih di atas butang itu.|The morning siren sounded. My hand was still on the button.|朝のサイレンが鳴った。まだボタンに手を置いていた。|早班汽笛响了。我的手还放在按钮上。|아침 사이렌이 울렸다. 손은 여전히 버튼 위에 있었다.
Akhir Giliran Malam|Tamat Syif Malam|End of the Night Shift|夜勤明け|夜班结束|야간 근무 끝
Kudengar suara berat di telepon umum. “Bu, aku pulang.”|Aku terdengar suara garau di telefon awam. “Mak, saya nak balik.”|A rough voice at the payphone said, “Mum, I’m coming home.”|公衆電話から低い声がした。「母さん、帰るよ」|公用电话旁传来低沉的声音。“妈，我回家了。”|공중전화에서 굵은 목소리가 들렸다. “엄마, 나 집에 가.”
Belum Pulang|Belum Balik|Still on the Clock|まだ帰らない|还没回家|아직 퇴근하지 않았다
Masih ada kartu yang belum dibalik. Masih ada yang menunggu di rumah.|Masih ada kad yang belum diketip. Masih ada yang menanti di rumah.|A time card still faced out. Someone was still waiting at home.|裏返されていない札がある。家ではまだ誰かが待っている。|还有工牌没翻过来。家里还有人在等。|뒤집히지 않은 근무표가 있다. 집에서는 아직 누군가 기다리고 있다.
Lift barang berhenti. Tanganku terus bergetar.|Lif barang berhenti. Tanganku masih menggigil.|The hoist stopped. My hands kept shaking.|荷揚げ機が止まっても、手の震えは止まらなかった。|货梯停了。我的手还在发抖。|리프트가 멈췄다. 손은 계속 떨렸다.
Kembali Menginjak Tanah|Kembali ke Tanah|Solid Ground|地上へ|脚踏实地|다시 땅 위로
Seorang pekerja berlutut menyentuh tanah. Aku ingin melakukan hal yang sama.|Seorang pekerja melutut menyentuh tanah. Aku pun teringin berbuat begitu.|A worker knelt to touch the ground. I wanted to do the same.|作業員が膝をついて地面に触れた。私もそうしたかった。|一个工人跪下来摸了摸地面。我也想这么做。|한 사람이 무릎을 꿇고 땅을 짚었다. 나도 그러고 싶었다.
Di Atas Sana|Di Atas Sana|Up There|あの上に|高处|저 위에
Jari-jari itu terulur di antara jeruji. Aku malah menekan lebih keras.|Jari itu terjulur di celah besi. Aku pula menekan lebih kuat.|Fingers reached between the bars. I pressed harder.|格子の間から指が伸びた。私はもっと強く押した。|手指从铁栏间伸了进来。我却按得更用力了。|창살 사이로 손가락이 뻗어 왔다. 나는 더 세게 눌렀다.
Aku hampir lupa seperti apa warna langit.|Aku hampir lupa warna langit.|I’d almost forgotten the colour of the sky.|空の色を忘れかけていた。|我差点忘了天空的颜色。|하늘이 무슨 색인지 잊을 뻔했다.
Langit|Langit|Sky|空|天空|하늘
Seorang penambang menangis melihatnya. Aku pun demikian.|Seorang pelombong menangis melihatnya. Aku juga.|One miner cried at the sight of it. So did I.|空を見て、一人の坑夫が泣いた。私も泣いた。|一个矿工望着天空哭了。我也是。|광부 한 명이 하늘을 보고 울었다. 나도 울었다.
Ketukan dari Bawah|Ketukan dari Bawah|Knocks from Below|地下からの音|地下的敲击声|땅속의 소리
Dari bawah sana, tiga ketukan. Hening. Lalu tiga lagi.|Dari bawah sana, tiga ketukan. Senyap. Kemudian tiga lagi.|Three knocks from below. Silence. Then three more.|下から三度。静寂。また三度。|地下传来三声敲击。寂静。又是三声。|아래에서 세 번. 정적. 다시 세 번.
Semalaman aku mencoba mengenali mana yang hidup.|Sepanjang malam aku cuba mengecam yang bernyawa.|All night I tried to tell which of them were alive.|一晩中、生きているものを見分けようとした。|整整一夜，我都在分辨谁还活着。|밤새 무엇이 살아 있는지 구별하려 애썼다.
Yang Bernyawa|Yang Bernyawa|The Living|命あるもの|有生命的人|살아 있는 것들
Kudengar mereka bercakap di luar. Aku mencoba ikut bicara, sekadar memastikan.|Aku dengar mereka berbual di luar. Aku cuba bersuara, sekadar hendak memastikan.|I heard them talking outside. I tried to speak too, just to make sure.|外で話す声がした。念のため、私も声を出してみた。|外面有人在说话。我也试着出了声，只是想确认一下。|밖에서 말소리가 들렸다. 나도 확인하고 싶어 입을 열어 봤다.
Koleksi Baru|Koleksi Baharu|New Arrivals|新しいコレクション|新藏品|새로운 수집품
Aku begitu takut membiarkan sesuatu masuk… sampai lupa ada yang minta tolong.|Aku terlalu takut membenarkan sesuatu masuk… hingga terlupa ada yang meminta tolong.|I was so afraid of letting something in… I forgot someone needed my help.|何かを入れるのが怖くて…助けを求める人のことを忘れた。|我太怕放进来什么东西……竟忘了还有人在求救。|무언가 들어올까 봐 겁이 나서… 살려 달라는 사람을 잊었다.
Aku berjanji tak akan melepas tangan mereka.|Aku berjanji takkan melepaskan tangan mereka.|I promised I wouldn’t let go.|その手を離さないと約束した。|我答应过不会松手。|그 손을 놓지 않겠다고 약속했다.
Tangan Terakhir|Tangan Terakhir|The Last Hand|最後の手|最后一只手|마지막 손
Tangan terakhir yang kutarik justru membantuku berdiri.|Orang terakhir yang kutarik membantu aku bangun.|The last person I pulled up helped me to my feet.|最後に引き上げた人が、今度は私を起こしてくれた。|最后被我拉上来的人，伸手扶我站了起来。|마지막으로 끌어 올린 사람이 나를 일으켜 줬다.
Ketukan di Balik Plafon|Ketukan di Sebalik Siling|Knocks Below|足もとの音|脚下的敲击声|발밑의 노크
Sudah di luar pun, aku masih mendengar ketukan itu.|Walaupun sudah di luar, aku masih terdengar ketukan itu.|Even outside, I could still hear the knocking.|外に出ても、まだあの音が聞こえた。|到了外面，我还听得见那阵敲击声。|밖으로 나와서도 그 소리가 들렸다.
Dari delapan gerbong, hanya ada satu jalan ke depan.|Dari lapan koc, hanya ada satu jalan ke hadapan.|Eight cars. Only one way forward.|八両を抜ける道は一つしかなかった。|八节车厢，只有一条出路。|여덟 칸, 앞으로 가는 길은 하나였다.
Semua Tiket Lengkap|Semua Tiket Ada|Every Ticket Accounted For|全員分の切符|一张不少|빠짐없는 승차권
Kuhitung lagi tiket mereka. Tak ada satu pun yang tertinggal.|Aku mengira tiket sekali lagi. Semua ada.|I counted the tickets one more time. Everyone was here.|切符を数え直した。みんないる。|我又数了一遍车票。大家都在。|표를 다시 세어 봤다. 모두 여기 있다.
Di Balik Kaca|Di Sebalik Kaca|Behind the Glass|窓の向こう|玻璃之后|유리창 너머
Saat menutup pintu itu, aku tak sanggup menoleh lagi.|Selepas menutup pintu itu, aku tak sanggup menoleh lagi.|Once I shut that door, I couldn't look back.|あの扉を閉めたあと、振り返れなかった。|关上那扇门后，我再也不敢回头。|그 문을 닫고 나서 차마 뒤돌아볼 수 없었다.
Aku berjanji menjaga pintu sampai fajar.|Aku berjanji menjaga pintu hingga subuh.|I promised to guard the door until dawn.|夜明けまで戸を守ると誓った。|我答应守到天亮。|동이 틀 때까지 문을 지키겠다고 약속했다.
Delapan belas pasang sandal|Lapan belas pasang selipar|Eighteen pairs of sandals|十八足の草履|十八双草鞋|열여덟 켤레의 신발
Aku membuka pintu. Kali ini kami melangkah keluar bersama.|Aku membuka pintu. Kali ini kami keluar bersama-sama.|I slid the doors open. This time we stepped outside together.|戸を開けた。今度は皆で外へ出た。|我拉开门。这次我们一起走了出去。|문을 열었다. 이번에는 모두 함께 밖으로 나갔다.
Di balik pintu kertas|Di sebalik pintu kertas|Beyond the paper doors|障子の向こう|纸门之外|종이문 너머
Lonceng terakhir sudah lama reda. Aku masih mendengar ketukan.|Loceng terakhir sudah lama senyap. Aku masih terdengar ketukan.|The last bell faded long ago. I can still hear the knocking.|最後の鐘はとうに消えた。まだ戸を叩く音がする。|钟声早已消散。我还听得见敲门声。|마지막 종소리가 사라진 지 오래다. 아직도 문 두드리는 소리가 들린다.
Kutempelkan telingaku ke kaca. Mesin sudah berhenti.|Kutekapkan telinga pada kaca. Enjin sudah berhenti.|I put my ear to the glass. The motor had gone quiet.|窓に耳を当てた。もうモーターの音はしない。|我把耳朵贴在玻璃上。马达已经停了。|유리에 귀를 댔다. 모터 소리가 멎었다.
Teh untuk Semua|Teh untuk Semua|Enough Tea for Everyone|みんなのお茶|每个人的热茶|모두의 찻잔
Kuhitung cangkir yang mengepul. Tak ada yang kurang.|Kukira cawan yang berwap. Cukup untuk semua.|I counted the steaming cups. One for each of us.|湯気の立つ紙コップを数えた。全員分ある。|我数了数冒着热气的杯子。一个也不少。|김이 나는 종이컵을 세었다. 한 사람에 하나씩.
Ketukan Terakhir|Ketukan Terakhir|The Last Knock|最後のノック|最后的敲击|마지막 노크
Baru saat itulah aku mendengar ketukan dari kabin yang kulepas.|Barulah kudengar ketukan dari kabin yang kulepaskan.|Only then did I hear the knock from the car I had sent away.|送り出したゴンドラの窓を叩く音が、今になって聞こえた。|这时我才听见，那节被我送走的车厢里有人敲窗。|그제야 내가 떠나보낸 곤돌라에서 창문 두드리는 소리가 들렸다.
Aku menyusuri lorong itu sekali lagi.|Aku menyusuri koridor itu sekali lagi.|I walked the hall one last time.|最後にもう一度、廊下を歩いた。|我最后一次走过这条长廊。|마지막으로 복도를 한 번 더 걸었다.
Dua Puluh Pasang Sandal|Dua Puluh Pasang Selipar|Twenty Pairs of Slippers|二十足の履物|二十双拖鞋|슬리퍼 스무 켤레
Semua kunci sudah kembali. Untuk pertama kalinya, aku lega mendengar sepi.|Semua kunci sudah dipulangkan. Buat pertama kali, aku lega mendengar kesunyian.|Every key was back on its hook. For once the silence was a relief.|鍵はすべて返ってきた。静けさに初めてほっとした。|钥匙全挂回去了。第一次，寂静让我安心。|열쇠가 모두 제자리에 있었다. 처음으로 정적이 반가웠다.
Kunci yang Tertinggal|Kunci yang Tertinggal|The Missing Key|戻らない鍵|未归还的钥匙|돌아오지 않은 열쇠
Saat aku menutup gerbang, terdengar lagi tiga ketukan.|Sewaktu aku menutup pagar, kedengaran lagi tiga ketukan.|As I shut the gate, I heard those three knocks again.|門を閉めると、またあの三度の音がした。|关上大门时，那三声敲门声又响了。|대문을 닫자 다시 세 번 두드리는 소리가 났다.
Kuperiksa gerbong sekali lagi. Di luar, hujan reda.|Aku memeriksa gerabak sekali lagi. Hujan sudah reda.|I checked the carriage once more. Outside, the rain had stopped.|もう一度車内を見回した。雨はやんでいた。|我又检查了一遍车厢。雨停了。|객실을 한 번 더 살폈다. 비가 그쳤다.
Jam Sentral|Jam Sentral|The Station Clock|中央駅の時計|中央站的钟|중앙역의 시계
Jam besar di atas pintu Sentral akhirnya berdetak lagi.|Jam besar di pintu Sentral mula berdetik semula.|The great clock above the gates at Central started ticking again.|中央駅の大時計が再び時を刻み始めた。|中央站的大钟终于又走了。|중앙역의 큰 시계가 다시 움직이기 시작했다.
Panggilan Terakhir|Panggilan Terakhir|Last Call|無人のホーム|空站台|마지막 방송
Dari pengeras suara, terdengar nama mereka yang tertinggal.|Pembesar suara menyebut nama mereka yang tertinggal.|The loudspeakers called the names of those left behind.|構内放送が、置き去りにした人の名を読み上げた。|广播里念出了被落下的人的名字。|안내 방송에서 두고 온 사람들의 이름이 들렸다.
Jam dinding berhenti di 02.46.|Jam dinding terhenti pada 02.46.|The clock stopped at 02:46.|時計は二時四十六分で止まった。|挂钟停在两点四十六分。|시계가 2시 46분에 멈췄다.
Pulang Bersama|Pulang Bersama|Clocking Out|退勤|下班|퇴근
Untuk pertama kalinya, tak ada yang lembur di Shinjō.|Malam ini tiada siapa bekerja lebih masa di Shinjō.|For once, nobody worked late at Shinjō.|新城ビルで初めて、誰も残業しなかった。|新城大厦第一次无人加班。|신조 타워에서 처음으로 아무도 야근하지 않았다.
Kartu Tanpa Nama|Kad Tanpa Nama|The Blank Time Card|名前のないカード|无名卡|이름 없는 카드
Di lobi, mesin absensi terus mencetak kartu baru.|Di lobi mesin masih mencetak kad baharu.|The clock in the lobby kept punching new cards.|ロビーで打刻の音が鳴り続けた。|大堂的打卡机不断打出新卡。|로비에서 계속 출근 카드가 찍혔다.
`;
  const photos = `
Telur dadar hari Minggu selalu dibuat berdua.|Setiap Ahad, telur dadar dimasak berdua.|Sunday omelettes were always a job for two.|日曜の卵焼きはいつも二人で作った。|周日的煎蛋总是两个人一起做。|일요일 달걀말이는 늘 둘이 만들었다.
Kalau hujan, mereka sengaja pulang lewat jalan memutar.|Jika hujan, mereka sengaja ikut jalan jauh untuk pulang.|On rainy days they took the long way home.|雨の日はわざと遠回りして帰った。|下雨时，他们总是绕远路回家。|비 오는 날엔 일부러 먼 길로 돌아갔다.
Di gambar terakhir, semuanya bergandengan tangan.|Dalam lukisan terakhir itu, semua berpegangan tangan.|In the last drawing, everyone held hands.|最後の絵では全員が手をつないでいた。|最后一张画里，全家人手牵着手。|마지막 그림 속에선 모두 손을 잡고 있었다.
Sepulang sekolah, uang saku mereka cukup untuk tiga kroket.|Selepas sekolah, duit belanja mereka cukup untuk tiga keping kroket.|After school their coins bought three croquettes.|放課後、小銭を合わせてコロッケを三つ買った。|放学后凑的零钱正好买三个可乐饼。|하굣길에 동전을 모아 고로케 세 개를 샀다.
Ayah selalu tertidur sebelum dongengnya selesai.|Ayah selalu terlelap sebelum habis bercerita.|Dad always fell asleep halfway through the bedtime story.|いつもお話の途中でお父さんが先に眠った。|睡前故事才讲到一半，爸爸就先睡着了。|이야기가 끝나기도 전에 아빠가 먼저 잠들었다.
Mereka berjanji akan bersepeda sampai laut saat liburan.|Mereka berjanji untuk berbasikal ke pantai waktu cuti.|They were going to cycle to the sea over the holidays.|休みになったら自転車で海まで行く約束だった。|说好了放假一起骑车去看海。|방학에는 자전거로 바다까지 가기로 했다.
Setiap berpisah, tangan itu melambai sampai kereta berbelok.|Setiap kali berpisah, tangan itu melambai hingga tren membelok.|Every goodbye lasted until the train rounded the bend.|列車がカーブを曲がるまで手を振っていた。|每次都挥着手，直到列车驶过弯道。|열차가 굽이를 돌 때까지 손을 흔들었다.
Tiga puluh tahun, dua cangkir yang sama setiap pagi.|Tiga puluh tahun, dua cawan yang sama setiap pagi.|Thirty years of mornings with the same two cups.|三十年、毎朝同じ二つの湯飲み。|三十年来，每天早上都是这两只茶杯。|삼십 년 동안 아침마다 같은 찻잔 두 개.
Saat makan siang, lauk paling enak selalu dibagi.|Waktu makan tengah hari, lauk paling sedap selalu dikongsi.|The best part of lunch was always shared.|お弁当で一番好きなおかずは、いつも半分こ。|便当里最好吃的那一口，总要分给别人。|도시락에서 제일 맛있는 반찬은 늘 나눠 먹었다.
Semalam sarung tangan itu dijahit lagi. Masih bisa dipakai besok.|Malam tadi sarung tangan itu dijahit lagi untuk dipakai esok.|The gloves were mended last night. Good for one more day.|昨夜手袋を繕った。明日も使えるように。|昨晚刚补好手套，还能再用一天。|어젯밤 장갑을 기웠다. 내일도 쓸 수 있게.
Foto masa kecil itu sudah bertahun-tahun tersimpan di dompet.|Gambar zaman kecil itu bertahun-tahun disimpan di dalam dompet.|That childhood photograph spent years in a wallet.|子どもの頃の写真は何年も財布に入っていた。|那张童年照片在钱包里放了好多年。|어릴 적 사진은 몇 년째 지갑에 들어 있었다.
Kancing merah itu sengaja dipilih agar mudah ditemukan.|Butang merah itu dipilih supaya mudah dicari.|A red button, chosen so it would be easy to find.|すぐ見つかるように赤いボタンを選んだ。|特意选了颗红纽扣，一眼就能找到。|쉽게 찾으라고 빨간 단추를 골랐다.
Di rumah, semangkuk sup masih disisihkan.|Di rumah, semangkuk sup masih menunggu.|At home, a bowl of soup had been set aside.|家には一人分の味噌汁が残してあった。|家里还留着一碗汤。|집에는 국 한 그릇이 따로 남아 있었다.
Tomat pertama di balkon itu baru saja berbuah.|Pokok tomato di balkoni baru mula berbuah.|The balcony plant had just grown its first tomato.|ベランダのトマトに初めて実がついた。|阳台上的番茄刚结了第一颗果。|베란다 화분에 첫 토마토가 열렸다.
Kucing di depan toko itu akhirnya mau dielus.|Kucing di hadapan kedai itu akhirnya mahu dibelai.|The stray outside the shop finally let someone pet it.|店先の野良猫がやっと撫でさせてくれた。|店门口的流浪猫终于肯让人摸了。|가게 앞 길고양이가 드디어 손길을 허락했다.
Di sisi B kaset itu ada rekaman suara ibu.|Di sebelah B kaset itu ada rakaman suara emak.|Side B held a recording of Mum’s voice.|テープの裏には母の声が録ってあった。|磁带的B面录着妈妈的声音。|테이프 뒷면에는 엄마의 목소리가 담겨 있었다.
Satu potong kue ulang tahun. Dua garpu.|Sepotong kek hari jadi. Dua batang garpu.|One slice of birthday cake. Two forks.|誕生日のケーキが一切れ。フォークが二本。|一块生日蛋糕。两把叉子。|생일 케이크 한 조각. 포크 두 개.
Burung kertas pertama yang berhasil dilipat tanpa bantuan.|Burung kertas pertama yang berjaya dilipat sendiri.|The first paper crane folded without help.|初めて一人で折れた鶴。|第一次独自折好的纸鹤。|처음으로 혼자 접은 종이학.
Dua tiket untuk hari Minggu. Kursi dekat jendela.|Dua tiket untuk hari Ahad. Tempat duduk di tepi tingkap.|Two tickets for Sunday. Window seats.|日曜日の切符が二枚。窓側の席。|两张星期天的车票。靠窗的座位。|일요일 차표 두 장. 창가 자리.
Air di vas selalu diganti sebelum berangkat.|Air di dalam pasu sentiasa ditukar sebelum keluar.|The water in the vase was always changed before leaving.|出かける前に必ず花の水を替えた。|每天出门前都给花换水。|외출 전에는 꼭 꽃병의 물을 갈았다.
Bekal untuk besok sudah dibungkus rapi.|Bekal untuk esok sudah dibungkus kemas.|Tomorrow’s lunch was already wrapped.|明日のお弁当はもう包んであった。|明天的便当已经包好了。|내일 먹을 도시락은 벌써 싸 두었다.
Sepatu bot kecil itu selalu ditaruh di samping milik ayah.|But kecil itu selalu disusun di sebelah but ayah.|The little boots always stood beside Dad’s.|小さな長靴はいつもお父さんの隣。|小雨靴总是挨着爸爸的靴子。|작은 장화는 늘 아빠 장화 옆에 있었다.
Pesan terakhirnya singkat. “Jangan tunggu, tidur duluan.”|Pesanan terakhirnya ringkas. “Tak payah tunggu, tidurlah dulu.”|The last message was short. “Don’t wait up.”|最後の伝言は「先に寝てて」の一言。|最后的留言很短。“别等我，先睡吧。”|마지막 말은 짧았다. “기다리지 말고 먼저 자.”
Kaleng biskuit nenek menyimpan kancing dari tiap seragam lama.|Tin biskut nenek menyimpan butang setiap pakaian seragam lama.|Gran kept a button from every old uniform in her biscuit tin.|祖母のお菓子の缶には歴代の制服のボタンが入っていた。|奶奶的饼干盒里存着每套旧制服的一颗纽扣。|할머니의 과자 통에는 예전 교복 단추가 하나씩 모여 있었다.
`;
  const ties = `
Ibu dan anak|Ibu dan anak|Mother and son|母と息子|母子|엄마와 아들
Kakak beradik|Adik-beradik|Siblings|きょうだい|手足|형제자매
Rekan kerja|Rakan sekerja|Workmates|同僚|同事|직장 동료
Dokter dan pasien|Doktor dan pesakit|Doctor and patient|医師と患者|医生与病人|의사와 환자
Teman sekelas|Rakan sekelas|Classmates|同級生|同学|같은 반 친구
Sahabat sejak kecil|Sahabat sejak kecil|Childhood friends|幼なじみ|发小|소꿉친구
Suami istri|Suami isteri|Husband and wife|夫婦|夫妻|부부
A menemukan B di antara kerumunan. Mereka tak mau berpisah lagi.|A menemui B dalam orang ramai. Mereka enggan berpisah lagi.|A found B in the crowd. They wouldn’t let go.|Aは人混みの中でBを見つけた。もう手を離さなかった。|A在人群中找到了B。两人再也没有松开手。|A, 그리고 B. 인파 속에서 만난 두 사람은 손을 놓지 않았다.
A masih memanggil B saat aku pergi.|A masih memanggil B sewaktu aku beredar.|A was still calling for B when I left.|私が去る時も、AはまだBを呼んでいた。|我离开时，A还在呼唤B。|내가 떠날 때까지 A의 입에서 B의 이름이 떠나지 않았다.
B terus menoleh. Tapi A tak pernah menyusul.|B asyik menoleh. Namun A tak kunjung tiba.|B kept looking back. A never caught up.|Bは何度も振り返った。Aは来なかった。|B不停地回头。可是A一直没有跟上来。|B의 시선은 줄곧 뒤를 향했다. A의 모습은 보이지 않았다.
A dan B. Inilah kenangan yang mereka tinggalkan berdua.|A dan B. Inilah kenangan yang mereka tinggalkan bersama.|A and B. This is how I’ll remember them together.|AとB。二人のことは、このまま覚えていたい。|A和B。我会记住他们在一起的样子。|A, 그리고 B. 두 사람이 함께했던 모습을 기억하고 싶다.
Misaki memeluk Yuta begitu erat sampai topinya jatuh.|Misaki memeluk Yuta begitu erat hingga topinya terjatuh.|Misaki hugged Yuta so tightly his cap fell off.|美咲がぎゅっと抱きしめると、優太の帽子が落ちた。|美咲紧紧抱着优太，连帽子都掉了。|미사키가 유타를 꼭 안아 주자 모자가 떨어졌다.
Misaki mencari topi kuning Yuta di antara orang-orang yang keluar.|Misaki mencari topi kuning Yuta dalam kalangan orang yang keluar.|Misaki searched every face for Yuta’s yellow cap.|美咲は降りてくる人の中に優太の黄色い帽子を探した。|美咲在人群里找着优太的黄帽子。|미사키는 사람들 틈에서 유타의 노란 모자를 찾았다.
Yuta menunggu di depan lift. “Ibu naik yang berikutnya, kan?”|Yuta menunggu di depan lif. “Mak naik lif selepas ini, kan?”|Yuta waited by the lift. “Mum’s on the next one, right?”|優太は扉の前で待った。「お母さん、次ので来るよね？」|优太站在电梯前等着。“妈妈坐下一趟，对吧？”|유타는 문 앞에서 기다렸다. “엄마는 다음 거 타고 오지?”
Pagi ini, Misaki dan Yuta seharusnya membuat sarapan bersama lagi.|Misaki dan Yuta sepatutnya menyediakan sarapan bersama pagi ini.|Misaki and Yuta were going to make breakfast together again today.|今朝も美咲と優太は一緒に朝ご飯を作るはずだった。|美咲和优太本来约好今天早上再一起做早饭。|오늘도 미사키와 유타는 함께 아침을 만들기로 했다.
`;
  const separated = `
A melipat payung. Selama ini B yang memeganginya.|A melipat payung. Selalunya B yang memegangnya.|A folded the umbrella. That was always B’s job.|Aは傘を畳んだ。いつもはBの役目だった。|A收起了伞。平时都是B来收的。|A는 우산을 접었다. 늘 B의 몫이던 일이었다.
B berkali-kali menelepon A. Dari saku sebelah, ponsel itu berdering.|B menelefon A berulang kali. Telefon itu berdering dalam poket sebelah.|B kept calling A. The phone rang in the other pocket.|Bは何度もAに電話した。もう一方のポケットで鳴った。|B不停地拨打A的电话。铃声却从另一边的口袋里响起。|B는 계속 A에게 전화를 걸었다. 반대쪽 주머니에서 벨이 울렸다.
A masih menyisakan separuh bekal untuk B.|A masih menyimpan separuh bekal untuk B.|A still saved half of lunch for B.|Aはまだ弁当を半分、Bに残していた。|A还是给B留了半份便当。|A는 여전히 도시락 절반을 B에게 남겨 두었다.
B membawa dua tas kerja. Yang satu milik A.|B membawa dua beg kerja. Satu milik A.|B came out carrying two bags. One belonged to A.|Bは鞄を二つ持って出てきた。一つはAのものだ。|B拎着两个包出来。一个是A的。|B가 가방 두 개를 들고 나왔다. 하나는 A의 가방이었다.
Dokter A masih menggenggam gelang pasien bertuliskan nama B.|Doktor A masih menggenggam gelang pesakit dengan nama B.|Dr A was still clutching B’s hospital bracelet.|医師のAはBの入院用リストバンドを握りしめていた。|医生A还攥着写有B名字的住院腕带。|의사 A의 손에는 B의 환자 팔찌가 들려 있었다.
B terus bertanya kapan dokter A akan menyusul.|B asyik bertanya bila doktor A akan tiba.|B kept asking when Dr A would be along.|BはA先生がいつ来るのか何度も聞いた。|B反复问，A医生什么时候能来。|B는 A 선생님이 언제 오시냐고 자꾸 물었다.
A tak mau beranjak dari gerbang. B sudah berjanji akan pulang bersama.|A enggan berganjak dari pagar. B sudah berjanji untuk pulang bersama.|A wouldn’t leave the gate. B had promised to walk home together.|Aは校門を離れなかった。Bと一緒に帰る約束だった。|A不肯离开校门。B说好要一起回家的。|A는 교문을 떠나지 않았다. B와 같이 가기로 했다.
B masih menjaga tempat di sebelahnya untuk A.|B masih menyimpan tempat di sebelahnya untuk A.|B kept the seat beside him free for A.|Bは隣の席をAのために空けていた。|B一直给A留着旁边的座位。|B는 A를 위해 옆자리를 비워 두었다.
A menunjukkan foto lama. “Sejak kecil, B selalu duluan sampai.”|A menunjukkan gambar lama. “Sejak kecil, B selalu sampai dulu.”|A held out a photo. “Even as kids, B always got there first.”|Aは写真を見せた。「子どもの頃から、先に着くのはいつもBだった」|A拿出老照片。“从小都是B先到的。”|A가 사진을 내밀었다. “어릴 때부터 B가 늘 먼저 도착했어요.”
B tetap menunggu di tempat biasa. Dulu A tak pernah terlambat.|B terus menanti di tempat biasa. Dulu A tak pernah lewat.|B waited at their usual spot. A had never been late before.|Bはいつもの場所で待った。Aは一度も遅れたことがなかった。|B还在老地方等。A从前从不迟到。|B는 늘 만나던 곳에서 기다렸다. A가 늦은 적은 한 번도 없었다.
A menyimpan karcis istrinya. Tangan yang biasa digenggamnya tak ada.|A menyimpan tiket isterinya. Tangan yang selalu digenggamnya tiada lagi.|A kept his wife’s ticket. His other hand was empty.|Aは妻の切符を握った。もう片方の手は空っぽだった。|A攥着妻子的票。另一只手却空了。|A는 아내의 표를 쥐었다. 다른 손은 비어 있었다.
B memesan dua cangkir teh. Lalu pelan-pelan mengembalikan satu.|B memesan dua cawan teh. Kemudian perlahan-lahan memulangkan satu.|B ordered two cups of tea. Then quietly handed one back.|Bはお茶を二つ頼んだ。それから静かに一つ返した。|B要了两杯茶。又默默退回了一杯。|B는 차 두 잔을 주문했다. 그러고는 조용히 한 잔을 돌려주었다.
`;
  const nurse = `
Perawat dan pasien|Jururawat dan pesakit|Nurse and patient|看護師と患者|护士与病人|간호사와 환자
Perawat A masih menggenggam gelang pasien bertuliskan nama B.|Jururawat A masih menggenggam gelang pesakit yang tertera nama B.|Nurse A was still clutching B’s hospital bracelet.|看護師のAはBの入院用リストバンドを握りしめていた。|护士A还攥着写有B名字的住院腕带。|간호사 A의 손에는 B의 환자 팔찌가 들려 있었다.
B terus bertanya kapan perawat A akan menyusul.|B asyik bertanya bila jururawat A akan tiba.|B kept asking when Nurse A would be along.|Bは看護師のAがいつ来るのか何度も聞いた。|B反复问，护士A什么时候能来。|B는 간호사 A가 언제 오냐고 자꾸 물었다.
`;
  return Object.fromEntries(locales.map((key,i)=>[key,{
    saved:["Tersimpan","Disimpan","Recorded","記録済み","已保存","저장됨"][i],
    labels:column(labels,i),chapters:column(chapters,i),photos:column(photos,i),ties:column(ties,i),separated:column(separated,i),nurse:column(nurse,i)
  }]));
})();
if (typeof module!=="undefined") module.exports=FilmText;

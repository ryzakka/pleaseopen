// A separate, monotonic marker. Replay never writes a score, tape or ending.
// Old versions saved no evidence of the unscored ride itself.
const Chronicle=(()=>{
  const key="pleaseopen.farewell.1";
  function journal(storage){
    let local=0;
    function read(){
      try{
        const s=storage?.getItem(key);
        if(s==="seen")local=2;
        else if(s==="complete")local=Math.max(1,local);
      }catch{}
      return local;
    }
    function mark(n){
      if(read()>=n)return false;
      local=n;
      try{storage?.setItem(key,n===1?"complete":"seen")}catch{}
      return true;
    }
    return {
      available:()=>read()>0,
      complete:()=>mark(1),
      pending:()=>read()===1,
      heard:()=>read()===1 && mark(2)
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
  // Numeric panels are from LastCall. Lettered panels are new coda stills.
  function pages(lang,pack,endings,script){
    const l=copy(lang),chapter=pack.chapter;
    const dates=[l.before,"1998 · 23:46","1998",l.morning,"1998 — 2018","1998 — 2018",chapter("01 — 18"),chapter("19"),chapter("20"),l.after];
    const pages=[20,21,22,23,19,11,0,18,"lobby","smile"].map((panel,n)=>({
      date:dates[n],panel,title:l.notes[n*2],line:l.notes[n*2+1],n
    }));
    const branches=endings.map((ending,i)=>{
      const date=String.fromCharCode(65+i);
      if(!ending)return {locked:true,date,title:pack.locked};
      const shots=script.endingNotes(lang,i);
      return {date,branch:true,title:shots[0].tag,line:shots.map(s=>s.line).join(" "),panel:shots.at(-1).panel};
    });
    pages.splice(8,0,...branches);
    return pages;
  }
  return {journal,copy,pages};
})();
if(typeof module!=="undefined")module.exports=Chronicle;

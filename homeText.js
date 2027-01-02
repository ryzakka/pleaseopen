const HomeText=(()=>{
  const lines={
    title:"Yang Pulang Bersama Ayah|Yang Pulang Bersama Ayah|Who Went Home with Dad|父と帰った子|和爸爸回家的孩子|아빠와 돌아간 아이",
    place:"Paviliun Kuroda · Lift timur|Pavilion Kuroda · Lif timur|Kuroda Apartments · East lift|黒田荘・東エレベーター|黑田公寓 · 东侧电梯|구로다 아파트 · 동쪽 승강기",
    lock:"Tamatkan Bab IX Nao dahulu.|Tamatkan Bab IX Nao dahulu.|Finish Nao IX first.|ナオの第九章をクリアしよう。|请先完成奈绪第九章。|나오 9장을 먼저 완료하세요.",
    setup:"Ayah menggenggam tanganku. Di setiap lantai, ada yang memanggilnya dengan suaraku.|Ayah menggenggam tanganku. Di setiap tingkat ada yang memanggilnya dengan suaraku.|Dad took my hand. At every stop someone called to him in my voice.|父が手を握った。どの階からも私の声で父を呼ぶ声がする。|爸爸握住我的手。每层楼都有人用我的声音叫他。|아빠가 내 손을 잡았다. 층마다 누군가 내 목소리로 아빠를 부른다.",
    rule:"Lihat lantai basah. Buka hanya jika ada pantulan orang dewasa. Jika tak ada, tekan Tutup.|Lihat lantai basah. Buka jika ada pantulan orang dewasa. Jika tiada, tekan Tutup.|Check the wet floor. Open only for an adult reflection. Otherwise press Close.|濡れた床に大人が映れば開ける。映らなければ閉める。|湿地面映出大人就开门，否则按关门。|젖은 바닥에 어른이 비칠 때만 여세요. 아니면 닫으세요.",
    calm:"Begitu penghuni masuk, segera tutup. Ikuti ikon saat janggal. Lewati 25 perhentian.|Tutup sebaik penghuni masuk. Ikut ikon semasa gangguan. Lepasi 25 hentian.|Close as soon as the resident boards. Follow the icons during disturbances. Clear 25 stops.|住人が乗ったらすぐ閉める。異変中はボタンの指示に従い、25か所を通過しよう。|住户进来后立即关门。异常时按图标操作，守住25站。|주민이 타면 바로 닫으세요. 이상 현상 중에는 표시를 따르세요. 총 25번 정차합니다.",
    mirror:"Di kaca, hanya ada aku.|Di cermin, hanya ada aku.|Only I was in the mirror.|鏡には私しか映らない。|镜子里只有我。|거울에는 나만 보였다.",
    doubt:"“Nao… yang mana tanganmu?”|“Nao… yang mana tanganmu?”|“Nao… which hand is yours?”|「ナオ……どっちがお前の手だ？」|“奈绪……哪只是你的手？”|“나오야… 어느 쪽이 네 손이니?”",
    warning:"Periksa pantulan|Periksa pantulan|Check the reflection|床の反射を見る|看地面倒影|바닥을 보세요",
    reply:"“Dik, kamu naik sendirian?”|“Adik naik seorang?”|“Are you riding alone?”|「一人で乗ってるの？」|“小妹妹，你一个人吗？”|“얘야, 혼자 탔니?”",
    home:"“Kita sudah sampai, Nao.”|“Kita dah sampai, Nao.”|“We’re home, Nao.”|「着いたよ、ナオ」|“奈绪，我们到家了。”|“나오야, 다 왔다.”",
    truth:"Ayah meninggal dalam kebakaran itu. Yang menggenggam tanganku adalah arwahnya.|Ayah meninggal dalam kebakaran itu. Yang memegang tanganku ialah rohnya.|Dad died in that fire. It was his spirit holding my hand.|父はあの火事で亡くなった。私の手を握ったのは父の魂だった。|爸爸死于那场火灾。握着我的手的是他的灵魂。|아빠는 그 화재로 돌아가셨다. 내 손을 잡아 준 건 아빠의 영혼이었다.",
    away:"Lalu, tangan siapa yang Ayah gandeng?|Jadi, tangan siapa yang ayah pimpin?|Whose hand did he take, then?|じゃあ、父と手をつないでいるのは誰？|那么，爸爸牵走的是谁？|그럼 아빠가 잡고 나간 건 누구 손이지?",
    here:"“Ayah… aku masih di sini.”|“Ayah… saya masih di sini.”|“Dad… I’m still here.”|「お父さん……私、まだここだよ」|“爸爸……我还在这里。”|“아빠… 난 아직 여기 있어.”",
    years:"Anak yang Tertinggal|Anak yang Tertinggal|The Child Left Behind|取り残された子|被留下的孩子|남겨진 아이",
    saved:"Perhentian|Hentian|Stops|通過|停靠|정차",
    lost:"Ayah menoleh. Dari dalam lift, suaraku memanggilnya lagi.|Ayah menoleh. Suaraku memanggilnya lagi dari dalam lif.|Dad turned. My voice called him again from inside the lift.|父が振り返る。中からまた私の声がした。|爸爸转过头。电梯里又传来我的声音。|아빠가 돌아봤다. 승강기 안에서 다시 내 목소리가 들렸다.",
    impostor:"Wajahnya seperti penghuni. Tapi tak ada pantulan di lantai.|Wajahnya seperti penghuni. Tapi tiada pantulan di lantai.|It looked like a resident, but the floor was empty.|住人の顔なのに床には映らなかった。|看似住户，地上却没有倒影。|주민처럼 보였지만 바닥에 비치지 않았다.",
    abandonedResident:"Penghuni itu masih di luar saat pintu menutup.|Penghuni masih di luar ketika pintu tertutup.|The doors shut with the resident still outside.|住人が乗る前に閉めてしまった。|门关时住户还在外面。|주민이 타기 전에 문이 닫혔다.",
    late:"Aku terlambat. Ada tangan lain di sela jariku.|Aku terlambat. Ada tangan lain di celah jariku.|Too late. Another hand slipped between my fingers.|遅かった。指の間に別の手が入った。|晚了。另一只手挤进我的指间。|늦었다. 손가락 사이로 다른 손이 들어왔다.",
    twoGirlsScene:"Dua Anak|Dua Anak|Two Children|二人の子|两个孩子|두 아이",
    dadTurnsScene:"Ayah Berbalik|Ayah Berpaling|Dad Turns|振り返る父|爸爸回头|돌아보는 아빠",
    otherLiftScene:"Lift Kembar|Lif Kembar|The Other Lift|もう一つの箱|双生电梯|쌍둥이 승강기",
    embraceScene:"Pelukan|Pelukan|The Embrace|抱擁|拥抱|포옹",
    scorchedScene:"Lantai Terbakar|Tingkat Terbakar|Burning Floor|燃える階|燃烧的楼层|불타는 층"
  };
  return Object.fromEntries(["id","ms-MY","en","ja","zh-Hans","ko"].map((code,i)=>
    [code,Object.fromEntries(Object.entries(lines).map(([k,row])=>[k,row.split("|")[i]]))]));
})();
if(typeof module!=="undefined")module.exports=HomeText;

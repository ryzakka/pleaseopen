const PanesText=(()=>{
  const lines={
    title:"Yang Ikut Masuk|Yang Turut Masuk|What Came In With Me|ついてきたもの|跟进来的东西|따라 들어온 것",
    place:"Paviliun Kuroda · Lift penumpang · 50 → 01|Pavilion Kuroda · Lif penumpang · 50 → 01|Kuroda Apartments · Passenger lift · 50 → 01|黒田荘・乗用エレベーター・50階 → 1階|黑田公寓 · 客梯 · 50楼 → 1楼|구로다 아파트 · 승객용 승강기 · 50층 → 1층",
    lock:"Selesaikan lima bab pertama Nao Mizuno dahulu.|Tamatkan lima bab pertama Nao Mizuno dahulu.|Complete Nao Mizuno’s first five chapters.|水野ナオの第5章までクリアしてください。|请先通关水野奈绪的前五章。|미즈노 나오의 1장부터 5장까지 완료하세요.",
    setup:"Di kaca kiri, aku yang berumur lima tahun. Di kanan, Ayah. Lift turun menuju lobi. Kedua bayangan itu mulai mendorong dari dalam kaca.|Di kaca kiri, diriku semasa berusia lima tahun. Di kanan, Ayah. Lif turun ke lobi. Kedua-dua bayang mula menolak dari dalam kaca.|My five-year-old self in the left pane. Dad in the right. As we descend to the lobby, both reflections start pushing against the glass.|左の窓に五歳の私。右にはお父さん。ロビーへ下り始めると、二人がガラスの向こうから押してきた。|左边玻璃里是五岁的我，右边是爸爸。电梯朝大堂降去，两道倒影开始从里面推挤玻璃。|왼쪽 유리엔 다섯 살의 나. 오른쪽엔 아빠. 로비로 내려가자 두 그림자가 안에서 유리를 밀기 시작했다.",
    rule:"Ketuk panah sesuai urutan. Saat diminta menahan, lepas di zona hijau. Untuk irama, ketuk sekali di zona hijau. Jangan sentuh apa pun saat tanda larangan muncul.|Ketik anak panah mengikut turutan. Jika diminta menahan, lepaskan di zon hijau. Untuk rentak, ketik sekali di zon hijau. Jangan sentuh ketika tanda larangan muncul.|Tap the arrows in order. For a hold, release in green. For a beat, tap once in green. Don’t touch either button on a stop sign.|矢印の順に押す。長押しは緑で離し、リズムは緑で一度押す。禁止の合図では何も押さない。|按顺序点击箭头。长按时在绿色区松手，节拍时在绿色区点一次。出现禁止标志时别碰按钮。|화살표 순서대로 누르세요. 길게 누를 땐 초록색 구간에서 떼고, 박자는 그 구간에서 한 번 누르세요. 금지 표시가 뜨면 누르지 마세요.",
    calm:"Jika kaca retak, balas dengan urutan baru tanpa salah lalu ulangi perintah tadi. Hanya dua kesempatan.|Jika kaca retak, balas dengan turutan baharu tanpa silap dan ulang arahan tadi. Hanya dua peluang.|If the glass cracks, match the new sequence perfectly, then retry the missed cue. You get two chances.|ひびが入ったら新しい矢印を間違えずに押し、元の合図に再挑戦。チャンスは二回だけ。|玻璃开裂后，必须按对整组新箭头，再重试刚才的指令。只有两次机会。|유리가 깨지면 새 순서를 틀리지 않고 입력한 뒤 실패한 신호를 다시 시도하세요. 기회는 두 번뿐입니다.",
    counter:"Tangkis|Tangkis|Repel|押し返せ|推回去|밀어내기",
    who:"“Nao… siapa yang kamu bawa masuk?”|“Nao… siapa yang kamu bawa masuk?”|“Nao… who did you let in?”|「ナオ…誰を中に入れたんだ？」|“奈绪……你让谁进来了？”|“나오야… 누구를 들여보낸 거니?”",
    arms:"Pelukanku kosong. Di kaca, dia masih memelukku.|Tiada sesiapa dalam pelukanku. Di kaca, dia masih memelukku.|My arms were empty. In the glass, she was still holding me.|腕の中は空っぽ。ガラスの中では、まだあの子がしがみついていた。|我怀里空空的。玻璃里，她还抱着我。|품 안은 비어 있었다. 유리 속 아이는 여전히 나를 안고 있었다.",
    grin:"Lalu Ayah tersenyum. Aku belum pernah melihatnya tersenyum begitu.|Kemudian Ayah tersenyum. Aku tak pernah lihat senyuman begitu.|Then Dad smiled. I’d never seen him smile like that.|お父さんが笑った。あんな笑い方、見たことがない。|爸爸笑了。我从没见他那样笑过。|아빠가 웃었다. 저런 웃음은 처음 봤다.",
    warning:"“Kak, jangan biarkan dia keluar.”|“Kak, jangan biarkan dia keluar.”|“Please don’t let him out.”|「お姉ちゃん、あの人を出さないで」|“姐姐，别让他出来。”|“언니, 저 사람 못 나오게 해 줘.”",
    reply:"“Nao, dia bilang apa tentang Ayah?”|“Nao, dia cakap apa tentang Ayah?”|“Nao, what did she tell you about me?”|「ナオ、あの子は父さんのこと、何て言った？」|“奈绪，她跟你说爸爸什么了？”|“나오야, 쟤가 아빠 얘기를 뭐라고 했니?”",
    lobby:"Lobi. Kedua kaca itu kosong.|Lobi. Kedua-dua kaca itu kosong.|The lobby. Both panes were empty.|一階。どちらの窓にも誰もいない。|大堂到了。两扇玻璃里空无一人。|로비다. 두 유리창 모두 비어 있었다.",
    stitch:"Aku ingat Ayah menyelipkan sesuatu sebelum menjahit telinga kelinciku.|Aku teringat Ayah menyelitkan sesuatu sebelum menjahit telinga arnabku.|I remembered Dad slipping something inside before sewing up my rabbit’s ear.|思い出した。耳を縫う前に、お父さんは何かを入れた。|我想起来了。缝好兔耳朵前，爸爸往里面塞了什么。|기억났다. 아빠는 토끼 귀를 꿰매기 전에 뭔가를 넣었다.",
    listen:"Kutarik benang merahnya. Lalu kudekatkan telingaku.|Aku tarik benang merah itu dan dekatkan telinga.|I pulled the red thread loose and leaned in.|赤い糸をほどいて、耳を寄せた。|我扯开红线，贴耳去听。|빨간 실을 풀고 귀를 기울였다.",
    knock:"Tiga ketukan. Dari dalam kelinci.|Tiga ketukan. Dari dalam arnab.|Three knocks. Inside the rabbit.|三回。ウサギの中からだ。|三声轻敲。从兔子里面传来。|세 번. 토끼 안에서 난 소리였다.",
    years:"“Nao, kalau kamu dengar ini… Ayah masih di lantai empat puluh.”|“Nao, kalau kamu dengar ini… Ayah masih di tingkat empat puluh.”|“Nao, if you can hear this… I’m still on the fortieth floor.”|「ナオ、聞こえるか…父さんはまだ四十階だ」|“奈绪，如果你能听见……爸爸还在四十楼。”|“나오야, 이게 들린다면… 아빠는 아직 40층이야.”",
    lost:"Kaca pecah. Kini aku yang mengetuk dari sisi lain.|Kaca pecah. Kini aku pula mengetuk dari sebelah sana.|The glass broke. Now I’m the one knocking from the other side.|ガラスが割れた。今度は私が向こう側から叩いている。|玻璃碎了。现在，换我在另一边敲了。|유리가 깨졌다. 이제 반대편에서 두드리는 건 나다."
  };
  const mirror=typeof module==="undefined"?MirrorText:require("./mirrorText.js");
  const lift=typeof module==="undefined"?NaoText:require("./naoText.js");
  return Object.fromEntries(["id","ms-MY","en","ja","zh-Hans","ko"].map((code,i)=>{
    const {saved,best,chances}=mirror[code],{left,right}=lift[code];
    return [code,{saved,best,chances,left,right,...Object.fromEntries(
      Object.entries(lines).map(([k,value])=>[k,value.split("|")[i]]))}];
  }));
})();
if(typeof module!=="undefined")module.exports=PanesText;

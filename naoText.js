// Keep the voices short enough for the same cuts in all six editions.
const NaoText = (() => {
  const codes=["id","ms-MY","en","ja","zh-Hans","ko"];
  const lines={
    title:"Tunggu Ayah di Bawah|Tunggu Ayah di Bawah|Wait for Me Downstairs|下で待ってて|在楼下等爸爸|아래에서 기다려",
    place:"Paviliun Kuroda · Lift barang|Pavilion Kuroda · Lif barang|Kuroda Apartments · Freight lift|黒田荘・荷物用昇降機|黑田公寓 · 货梯|구로다 아파트 · 화물용 승강기",
    setup:"Ayah berjanji akan menyusul. Aku harus turun ke lobi.|Ayah janji akan menyusul. Aku perlu turun ke lobi.|Dad promised he’d catch up. I have to get to the lobby.|お父さんはあとから来るって。ロビーまで行かなきゃ。|爸爸说他马上就来。我得先去大厅。|아빠가 뒤따라온댔어. 로비까지 가야 해.",
    rule:"Biarkan penghuni masuk. Tutup pintu di setiap lantai sebelum hantu menyusul.|Biarkan penghuni masuk. Tutup pintu di setiap tingkat sebelum hantu mengejar.|Let the residents in. Close the gate at every stop before a ghost gets in.|住人を乗せたら、幽霊が入る前に毎階、扉を閉めよう。|让住户进来。每层都要赶在鬼进来前关门。|주민을 태우고 귀신이 들어오기 전에 층마다 문을 닫으세요.",
    calm:"Saat takut, tahan tombol kelinci untuk memeluknya. Pandanganmu akan terhalang.|Jika takut, tekan lama butang arnab untuk memeluknya. Pandangan akan terlindung.|When scared, hold the rabbit button to hug it. It will block part of your view.|怖くなったらウサギのボタンを長押し。抱きしめると視界が狭くなる。|害怕时长按兔子键抱紧它，视线会被挡住一部分。|무서울 땐 토끼 버튼을 길게 눌러 안으세요. 시야가 조금 가려집니다.",
    hug:"Peluk boneka|Peluk arnab|Hug rabbit|抱きしめる|抱紧兔子|토끼 안기",
    promise:"“Nao, tunggu Ayah di bawah.”|“Nao, tunggu ayah di bawah.”|“Nao, wait for me downstairs.”|「ナオ、下で待ってて」|“奈绪，在楼下等爸爸。”|“나오야, 아래에서 기다려.”",
    knock:"Tiga ketukan. Itu tanda kami.|Tiga ketukan. Itu isyarat kami.|Three knocks. Our secret signal.|三回のノック。二人だけの合図。|敲三下。那是我们的暗号。|세 번 두드리기. 우리만의 신호.",
    smile:"Ayah masih tersenyum.|Ayah masih tersenyum.|Dad was still smiling.|お父さん、まだ笑ってた。|爸爸还在笑。|아빠는 여전히 웃고 있었어.",
    crowd:"Sesak sekali. Aku tak bisa bergerak.|Sesaknya. Aku tak boleh bergerak.|I can’t move. There are too many people.|ぎゅうぎゅうで、動けないよ。|好挤。我动不了。|사람이 너무 많아. 꼼짝도 못 하겠어.",
    overload:"“Terlalu berat! Turunkan satu orang!”|“Terlalu berat! Seorang kena turun!”|“We’re over the limit! Someone get out!”|「重量オーバーだ！ 一人降りろ！」|“超载了！得下去一个人！”|“정원 초과야! 한 명 내려!”",
    shove:"Dia mendorongku keluar.|Dia tolak aku keluar.|He pushed me out.|この人に、押し出された。|他把我推了出去。|저 사람이 날 밀어냈어.",
    alone:"Lantai 40. Tinggal kami berdua, Kelinci.|Tingkat 40. Tinggal kita berdua, Arnab.|40th floor. Just you and me, Bunny.|40階。ウサちゃんと二人きり。|40楼。小兔子，只剩我们俩了。|40층. 토끼야, 이제 우리 둘뿐이야.",
    other:"Masih ada satu lift di ujung lorong.|Masih ada satu lif di hujung koridor.|There’s another lift at the end of the hall.|廊下の奥に、もう一つある。|走廊尽头还有一部电梯。|복도 끝에 승강기가 하나 더 있어.",
    wait:"Tunggu sampai ia masuk.|Tunggu dia masuk dahulu.|Wait until they’re inside.|中に入るまで待とう。|等人进来。|안에 들어올 때까지 기다려.",
    shut:"Tutup pintu untuk turun.|Tutup pintu untuk turun.|Close the gate to descend.|扉を閉めて下へ。|关门下楼。|문을 닫고 내려가.",
    move:"“Minggir! Aku dulu!”|“Tepi! Aku dulu!”|“Move! Me first!”|「どけ！ 俺が先だ！」|“让开！我先上！”|“비켜! 나부터야!”",
    help:"“Tolong… jangan tutup dulu…”|“Tolong… jangan tutup lagi…”|“Please… don’t close it yet…”|「お願い…まだ閉めないで…」|“求你……先别关门……”|“제발… 아직 닫지 마…”",
    vengeance:"“Kalian meninggalkanku di sini…”|“Kamu semua tinggalkan aku di sini…”|“You left me here…”|「私を置いていったね…」|“你们把我丢在这里……”|“날 여기 버리고 갔잖아…”",
    man:"Orang itu… yang mendorongku tadi.|Dia… yang tolak aku tadi.|That’s him… the man who pushed me.|あの人…私を押した人だ。|是他……把我推出去的那个人。|저 사람이야… 날 밀어낸 사람.",
    breathe:"Tanganku gemetar. Peluk Kelinci.|Tanganku menggigil. Peluk Arnab.|My hands are shaking. Hug Bunny.|手が震える。ウサちゃんを抱っこしよう。|手在发抖。抱紧小兔子。|손이 떨려. 토끼를 꼭 안자.",
    echo:"Kenapa kembali ke lantai 50?|Kenapa kembali ke tingkat 50?|Why are we back on the 50th floor?|どうしてまた50階に？|怎么又回到50楼了？|왜 다시 50층이지?",
    me:"Itu… aku.|Itu… aku.|That’s… me.|あれ…私だ。|那是……我。|저건… 나잖아.",
    father:"Ayah? Kenapa tidak mengetuk?|Ayah? Kenapa tak ketuk pintu?|Dad? Why didn’t you knock?|お父さん？ どうしてノックしないの？|爸爸？你怎么没敲门？|아빠? 왜 노크 안 해?",
    hold:"Tahan tombol kelinci|Tekan lama butang arnab|Hold the rabbit button|ウサギのボタンを長押し|长按兔子键|토끼 버튼 길게 누르기",
    now:"Itu bukan Ayah! Tutup pintu!|Itu bukan ayah! Tutup pintu!|That’s not Dad! Close the gate!|お父さんじゃない！ 閉めて！|那不是爸爸！快关门！|아빠가 아니야! 문 닫아!",
    lobby:"Lobi. Aku keluar paling akhir.|Lobi. Aku keluar paling akhir.|The lobby. I was the last one out.|ロビーだ。私は最後に降りた。|到大厅了。我最后一个出来。|로비에 도착했어. 내가 맨 마지막으로 내렸어.",
    nobody:"Tak ada yang keluar bersamaku.|Tiada sesiapa keluar bersamaku.|Nobody came out with me.|一緒に降りる人はいなかった。|没有人和我一起出来。|나와 함께 내린 사람은 없었어.",
    stayed:"Pria itu menemaniku menunggu Ayah.|Lelaki itu temankan aku menunggu ayah.|The man waited with me for Dad.|あの人も一緒に、お父さんを待ってくれた。|那个人陪我一起等爸爸。|그 사람이 나와 함께 아빠를 기다려 줬어.",
    left:"Aku masih ingat wajahnya saat kututup pintu.|Aku masih ingat wajahnya ketika aku tutup pintu.|I still see his face as I closed the gate.|扉を閉めた時のあの人の顔、今も覚えてる。|我还记得关门时他的表情。|문을 닫던 순간 그 사람의 얼굴이 아직도 떠올라.",
    dawn:"Sampai pagi, tak ada tiga ketukan.|Hingga pagi, tiga ketukan itu tak kedengaran.|Dawn came. The three knocks never did.|朝になっても、三回のノックは聞こえなかった。|天亮了，还是没听见那三声敲门声。|아침이 와도 세 번의 노크는 들리지 않았어.",
    years:"Dua puluh tahun kemudian, aku masih menunggu.|Dua puluh tahun kemudian, aku masih menunggu.|Twenty years later, I’m still waiting.|二十年経った今も、私は待っている。|二十年过去了，我还在等。|20년이 지난 지금도 난 기다리고 있어.",
    lost:"Pintu itu terlambat kututup.|Aku terlambat menutup pintu.|I closed the gate too late.|扉を閉めるのが遅かった。|我关门太迟了。|문을 너무 늦게 닫았어.",
    out:"Keluar! Biar aku saja!|Keluar! Biar aku seorang!|Get out! I’m going alone!|降りろ！ 俺だけでいい！|滚出去！我一个人走！|내려! 나 혼자 갈 거야!",
    left:"Dorong kiri|Tolak kiri|Push left|左に押す|向左推|왼쪽으로 밀기",
    right:"Dorong kanan|Tolak kanan|Push right|右に押す|向右推|오른쪽으로 밀기",
    trapped:"Dia terjepit pintu… Dia meninggal.|Dia tersepit di pintu… Dia dah mati.|The gate crushed him… He’s dead.|扉に挟まれて…死んじゃった。|他被门夹住了……他死了。|문에 끼어서… 죽었어.",
    ejected:"Dia mendorongku keluar dari lift barang.|Dia tolak aku keluar dari lif barang.|He pushed me out of the freight lift.|荷物用のエレベーターから突き落とされた。|他把我推出了货梯。|그 사람이 나를 화물용 승강기 밖으로 밀어냈어.",
    saved:"Selamat|Selamat|Rescued|救出|获救|구조",
    best:"Rekor|Rekod|Best|最高記録|最佳纪录|최고 기록"
  };
  return Object.fromEntries(codes.map((code,i)=>[code,Object.fromEntries(
    Object.entries(lines).map(([k,v])=>[k,v.split("|")[i]]))]));
})();
if(typeof module!=="undefined")module.exports=NaoText;

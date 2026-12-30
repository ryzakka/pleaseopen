// Shared guest room. Only a publishable key is shipped to the browser.
(() => {
  const url = "https://mdazazvabuxotrrlwcdm.supabase.co", apikey = "sb_publishable_UpyJUSpg1nSzDtcuMaq_pg_FKNJyWSw";
  const $ = id => document.getElementById(id);
  const chat = $("chat"), radio = $("radio"), air = $("air"), log = $("transmissions");
  const alias = $("alias"), message = $("message"), notice = $("radioNotice");
  const tapLabels = {
    id:"Ketuk untuk mengetik", en:"Tap to type", "ms-MY":"Ketik untuk menaip",
    ja:"タップして入力", "zh-Hans":"轻触输入", ko:"탭하여 입력"
  };
  const labels = {
    id: "Komunitas|Global|Menghubungkan…|Luring · mencoba lagi|pemain daring|Nama|Penghuni|Tulis pesan…|Kirim|Pesan publik · Jangan bagikan data pribadi|Belum ada pesan. Mulai obrolan.|Tunggu sebentar sebelum mengirim lagi.|Gagal mengirim. Coba lagi.|Periksa nama dan isi pesan.|Pengaturan chat|Layar penuh|Panel kecil|Tutup|Ikon chat|Chat saat bermain|Pesan transparan|Lencana pesan baru|Opasitas pesan|Terhubung",
    en: "Community|Global|Connecting…|Offline · retrying|online|Name|Resident|Write a message…|Send|Public chat · Keep personal details private|No messages yet. Start the conversation.|Wait a moment before sending again.|Could not send. Try again.|Check your name and message.|Chat settings|Full screen|Small panel|Close|Chat icon|Chat during play|Live overlay|Unread badge|Message opacity|Connected",
    "ms-MY": "Komuniti|Global|Menyambung…|Luar talian · mencuba lagi|dalam talian|Nama|Penghuni|Tulis mesej…|Hantar|Sembang awam · Jangan kongsi maklumat peribadi|Belum ada mesej. Mulakan sembang.|Tunggu sebentar sebelum menghantar lagi.|Gagal menghantar. Cuba lagi.|Semak nama dan mesej.|Tetapan sembang|Skrin penuh|Panel kecil|Tutup|Ikon sembang|Sembang semasa bermain|Mesej lut sinar|Lencana mesej baharu|Kelegapan mesej|Bersambung",
    ja: "コミュニティ|全体|接続中…|オフライン・再試行中|人が接続中|名前|住人|メッセージを入力…|送信|公開チャット・個人情報は書かないでください|まだメッセージはありません。|少し待ってから送信してください。|送信できません。もう一度お試しください。|名前と内容を確認してください。|チャット設定|全画面|小窓|閉じる|チャットアイコン|プレイ中のチャット|メッセージ表示|未読バッジ|不透明度|接続済み",
    "zh-Hans": "社区|全球|连接中…|离线 · 重试中|人在线|昵称|住户|输入消息…|发送|公开聊天 · 请勿透露个人信息|暂无消息，开始聊天吧。|请稍后再发送。|发送失败，请重试。|请检查昵称和消息。|聊天设置|全屏|小窗口|关闭|聊天图标|游戏中聊天|透明消息|未读标记|消息不透明度|已连接",
    ko: "커뮤니티|전체|연결 중…|오프라인 · 재시도 중|명 접속 중|이름|입주민|메시지 입력…|보내기|공개 채팅 · 개인 정보를 공유하지 마세요|첫 메시지를 보내세요.|잠시 후 다시 보내세요.|전송 실패. 다시 시도하세요.|이름과 메시지를 확인하세요.|채팅 설정|전체 화면|작은 창|닫기|채팅 아이콘|게임 중 채팅|투명 메시지|읽지 않은 메시지|메시지 불투명도|연결됨"
  };
  function read(key, fallback) {
    try { return localStorage.getItem("pleaseopen.chat."+key) ?? fallback; }
    catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem("pleaseopen.chat."+key,value); } catch {}
  }
  let guest = read("guest","");
  if (!/^[a-f0-9]{64}$/.test(guest)) {
    guest = Array.from(crypto.getRandomValues(new Uint8Array(32)), n=>n.toString(16).padStart(2,"0")).join("");
    save("guest", guest);
  }
  const corner = $("chatCorner"), menuTools = document.querySelector(".menuControls");
  const rows = new Map();
  let copy, unread = 0, paused = false, currentState, allowLive, pinned, count = 0;
  let connected = false, accessible = null, syncing = false, again = false;
  const options = ["floatChat","playChat","liveChat","badgeChat","opacityChat"];
  function label(button, text) {
    button.title = text;
    button.setAttribute("aria-label", text);
  }
  // Count Unicode code points like PostgreSQL char_length, including emoji.
  function countChars(field) {
    const limit = Number(field.dataset.limit);
    const chars = Array.from(field.value);
    if (chars.length > limit) {
      // Preserve the rest of the draft when pasting in the middle.
      const caret = Array.from(field.value.slice(0,field.selectionStart)).length;
      const start = Math.max(0,caret - (chars.length - limit));
      chars.splice(start,chars.length - limit);
      field.value = chars.join("");
      const next = chars.slice(0,start).join("").length;
      field.setSelectionRange(next,next);
    }
    const counter = $(field.id+"Count");
    counter.textContent = chars.length+"/"+limit;
    counter.classList.toggle("atLimit",chars.length >= limit);
  }
  for (const field of [alias,message]) {
    field.oninput = e => { if (!e.isComposing) countChars(field); };
    field.oncompositionend = () => countChars(field);
  }
  function showName(name) {
    alias.value = name;
    countChars(alias);
    $("editName").querySelector("bdi").textContent = alias.value;
    label($("editName"),copy[5]+" · "+alias.value);
  }
  function commitName() {
    countChars(alias);
    const name = alias.value.trim();
    if (name) save("name",name);
    showName(name || read("name",copy[6]));
  }
  alias.onblur = commitName;
  function finishName() {
    alias.blur();
    tune(false);
    $("tune").focus({preventScroll:true});
  }
  $("editName").onclick = () => {
    tune(true);
    alias.focus();
    alias.select();
  };
  function language() {
    copy = (labels[document.documentElement.lang] || labels.en).split("|");
    $("chatTitle").textContent = copy[0];
    $("tapToChat").textContent = $("tapToWrite").textContent =
      tapLabels[document.documentElement.lang] || tapLabels.en;
    $("room").textContent = copy[1];
    $("aliasLabel").textContent = copy[5];
    showName(read("name",copy[6]));
    countChars(message);
    message.placeholder = copy[7];
    message.setAttribute("aria-label",copy[7]);
    label(radio, copy[0]);
    label($("send"),copy[8]);
    label($("tune"),copy[14]);
    label($("closeChat"),copy[17]);
    notice.textContent = copy[9];
    notice.classList.remove("error");
    options.forEach((id,i) => $(id).nextElementSibling.textContent = copy[18+i]);
    status();
  }
  function status() {
    $("linkState").textContent = accessible === false ? copy[3] :
      connected && count ? count+" "+copy[4] : accessible ? copy[23] : copy[2];
    $("signal").classList.toggle("online", accessible === true);
    log.dataset.empty = accessible ? copy[10] : "";
  }
  function badge() {
    const indicator = radio.querySelector("small");
    indicator.hidden = !unread || !$("badgeChat").checked;
    indicator.textContent = unread > 99 ? "99+" : unread;
    label(radio,indicator.hidden ? copy[0] : copy[0]+" ("+indicator.textContent+")");
  }

  // Keep the passive feed inside the active top-layer dialog. It never
  // blocks the game controls, and only opening the composer pauses play.
  const dialogs = [...document.querySelectorAll("dialog:not(#chat)")];
  function place() {
    const modal = dialogs.filter(d=>d.open).at(-1);
    const page = modal?.id || state;
    const playing = ["visit","travel","platform"].includes(page) && $("playChat").checked;
    const archive = ["story","result"].includes(page);
    const header = ["settingsPanel","vault"].includes(page) && modal.querySelector("header");
    const enabled = !!header || page==="menu" || archive || playing;
    radio.hidden = !enabled || (page!=="settingsPanel" && !$("floatChat").checked);
    radio.style.visibility = chat.open ? "hidden" : "";
    const host = archive ? modal.querySelector("header") : page==="menu" ? menuTools : document.body;
    if (corner.parentElement!==host) host.append(corner);
    if (header) header.insertBefore(radio,header.lastElementChild);
    else if (page==="menu") menuTools.insertBefore(radio,$("settingsButton"));
    else if (radio.parentElement!==corner) corner.append(radio);
    allowLive = !chat.open && $("liveChat").checked && (playing || archive || page==="menu");
    pinned = playing || archive;
    if (!allowLive || (!pinned && air.classList.contains("pinned"))) air.replaceChildren();
    air.classList.toggle("pinned",pinned);
    corner.hidden = !enabled || !!header || chat.open;
    $("tapToChat").hidden = !allowLive || !pinned || radio.hidden;
    renderCorner();
    $("opacityValue").value = $("opacityChat").value+"%";
    air.style.opacity = $("opacityChat").value/100;
    chat.style.setProperty("--live-opacity",air.style.opacity);
    badge();
  }
  window.communityChat = {scene(next) {
    if (currentState !== next) { currentState = next; place(); }
  }};
  const observer = new MutationObserver(place);
  dialogs.forEach(d=>observer.observe(d,{attributes:true,attributeFilter:["open"]}));
  observer.observe($("menu"),{attributes:true,attributeFilter:["hidden"]});
  new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  options.forEach(id=>{
    const field = $(id), range = field.type==="range";
    if (range) field.value = read(id,90);
    else field.checked = read(id,"true") === "true";
    field.oninput = ()=>{
      save(id,range ? field.value : field.checked);
      place();
    };
  });
  function composer(show) {
    $("broadcast").hidden = !show;
    $("tapToWrite").hidden = show;
    log.scrollTop = log.scrollHeight;
  }
  function startTyping() {
    composer(true);
    message.focus({preventScroll:true});
  }
  function resize(full) {
    chat.classList.toggle("wide",full);
    composer(full);
    label($("resizeChat"),copy[full?16:15]);
    $("resizeChat").querySelector("use").setAttribute("href",full?"#shrink":"#expand");
    log.scrollTop = log.scrollHeight;
  }
  function tune(on) {
    $("radioOptions").hidden = !on;
    $("tune").setAttribute("aria-expanded",String(on));
    log.scrollTop = log.scrollHeight;
  }
  // Some phone keyboards only shrink the visual viewport.
  function fitKeyboard() {
    if (!chat.open || !window.visualViewport) return;
    const {height,offsetTop} = window.visualViewport;
    const bottom = Math.max(0,innerHeight-height-offsetTop);
    chat.style.setProperty("--visible-height",height+"px");
    chat.style.setProperty("--keyboard-bottom",bottom>60 ? bottom+"px" : "");
  }
  window.visualViewport?.addEventListener("resize",fitKeyboard);
  window.visualViewport?.addEventListener("scroll",fitKeyboard);
  function openChat(full, typing = false) {
    if (chat.open) return;
    paused = ["visit","travel","platform"].includes(state);
    if (paused) fx.pause();
    unread = 0;
    tune(false);
    if (art.cover) $("chatArt").style.setProperty("--art", "url("+art.cover.src+")");
    // Align the input with the same corner as the text, below the back button.
    const anchor = corner.getBoundingClientRect();
    chat.style.setProperty("--chat-top",Math.max(8,anchor.top)+"px");
    chat.style.setProperty("--chat-right",Math.max(10,innerWidth-anchor.right)+"px");
    chat.showModal();
    resize(full);
    fitKeyboard();
    place();
    if (typing) startTyping();
    refresh();
  }
  $("tune").onclick = () => tune($("radioOptions").hidden);
  $("resizeChat").onclick = () => resize(!chat.classList.contains("wide"));
  radio.onclick = () => openChat(radio.parentElement === menuTools);
  $("tapToChat").onclick = () => openChat(false,true);
  $("tapToWrite").onclick = startTyping;
  $("closeChat").onclick = () => chat.close();
  chat.onclick = e => { if (e.target===chat) chat.close(); };
  chat.onclose = () => {
    if (paused) { lastFrame = performance.now(); if (!document.hidden) fx.init(); }
    paused = false;
    place();
  };
  // Stop capture-phase game shortcuts too, without suppressing text editing.
  window.addEventListener("keydown",e=>{
    if (e.target===alias && e.key==="Enter" && !e.isComposing) {
      e.preventDefault();
      finishName();
    }
    if (chat.open || radio.contains(e.target) || e.target===$("tapToChat")) e.stopPropagation();
  },true);

  function lineFor(row) {
    const line = document.createElement("div");
    line.style.setProperty("--voice",row.style.getPropertyValue("--voice"));
    line.append(row.firstChild.cloneNode(true),part("span",row.lastChild.textContent));
    return line;
  }
  function renderCorner() {
    if (!allowLive || !pinned) return;
    const latest = [...rows.keys()].sort((a,b)=>b-a).slice(0,10).reverse();
    air.replaceChildren(...latest.map(id=>lineFor(rows.get(id))));
    fitFeed();
  }
  // Fit whole messages, newest first, after wrapping or rotating the phone.
  function fitFeed() {
    if (!allowLive || !pinned || !air.clientWidth) return;
    const lines = [...air.children];
    lines.forEach(line=>line.hidden=false);
    const limit = parseFloat(getComputedStyle(air).maxHeight);
    const bottom = lines.at(-1)?.getBoundingClientRect().bottom;
    const cutoff = lines.findIndex(line=>bottom-line.getBoundingClientRect().top <= limit+1);
    for (const line of lines.slice(0,cutoff)) line.hidden=true;
  }
  window.addEventListener("resize",fitFeed);
  function paint() {
    const follow = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
    const ordered = [...rows.keys()].sort((a,b)=>a-b);
    ordered.slice(0,-100).forEach(forget);
    let previous = null;
    for (const id of ordered.slice(-100).reverse()) {
      const row = rows.get(id);
      if (!row.isConnected || row.nextSibling!==previous) log.insertBefore(row,previous);
      previous = row;
    }
    if (follow) log.scrollTop = log.scrollHeight;
    renderCorner();
  }
  function part(type,value) {
    const node = document.createElement(type);
    node.textContent = value;
    return node;
  }
  function receive(m,live=false) {
    if (!m?.id || rows.has(m.id)) return;
    const row = document.createElement("article");
    const name = part("bdi",m.nickname), tag = part("small","#"+m.sender);
    const time = part("time",new Date(m.created_at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",hourCycle:"h23"}));
    const body = part("div",m.body);
    body.dir = "auto";
    row.style.setProperty("--voice",["#ffad8c","#e9cb8c","#bcd8c3","#b7cfea","#e8b7cf"][parseInt(m.sender.slice(-2),16)%5]);
    row.append(name,tag,time,body);
    rows.set(m.id,row);
    if (!live || chat.open) return;
    unread++;
    badge();
    if (allowLive && !pinned) {
      const line = lineFor(row);
      if (air.children.length>=3) air.firstChild.remove();
      air.append(line);
      setTimeout(()=>line.remove(),6500);
    }
  }
  async function api(path,payload) {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),10000);
    try {
      const response = await fetch(url+"/rest/v1/"+path,{
        headers:payload ? {apikey,"Content-Type":"application/json"} : {apikey},
        method:payload?"POST":"GET", body:JSON.stringify(payload),
        cache:"no-store", signal:controller.signal
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      return result;
    } finally { clearTimeout(timeout); }
  }
  // Reconcile deletions after a disconnect without discarding inserts that
  // arrived on the socket while the history request was in flight.
  function forget(id) {
    rows.get(id)?.remove();
    rows.delete(id);
  }
  let initialized = false;
  async function refresh() {
    if (syncing) { again = true; return; }
    syncing = true;
    try {
      const prior = new Set(rows.keys());
      const history = await api("community_messages?select=*&order=id.desc&limit=100");
      const latest = Math.max(0,...rows.keys());
      for (const item of history.reverse()) {
        prior.delete(item.id);
        receive(item,initialized && item.id>latest);
      }
      prior.forEach(forget);
      initialized = accessible = true;
      paint();
    } catch { accessible = false; }
    finally {
      syncing = false;
      status();
      if (again) { again=false; refresh(); }
    }
  }
  $("broadcast").onsubmit = async e => {
    e.preventDefault();
    countChars(message);
    countChars(alias);
    const name = alias.value.trim(), text = message.value.trim();
    if (!name || !text) {
      if (!name) tune(true);
      (name ? message : alias).focus();
      notice.classList.add("error");
      notice.textContent = copy[13];
      return;
    }
    if ($("send").disabled) return;
    if (!chat.classList.contains("wide")) tune(false);
    $("send").disabled = true;
    message.readOnly = true;
    try {
      const data = await api("rpc/send_community_message",{guest_key:guest,nickname:name,body:text});
      receive(Array.isArray(data)?data[0]:data);
      paint();
      log.scrollTop = log.scrollHeight;
      message.value = "";
      countChars(message);
      notice.classList.remove("error");
      notice.textContent = copy[9];
      if (!chat.classList.contains("wide")) composer(false);
      accessible = true;
      status();
    } catch (err) {
      notice.classList.add("error");
      notice.textContent = copy[err.message==="slow_down"?11:err.message==="invalid_message"?13:12];
    } finally {
      message.readOnly = false;
      $("send").disabled = false;
      if (chat.open && !$("broadcast").hidden) message.focus();
    }
  };
  language();
  place();
  refresh();
  window.addEventListener("offline",()=>{ accessible = false; status(); });
  window.addEventListener("online",refresh);
  document.addEventListener("visibilitychange",()=>{ if (!document.hidden) refresh(); });
  setInterval(()=>{ if (!document.hidden && (!connected || !accessible)) refresh(); },15000);
  if (window.ChatRealtime) {
    const client = new ChatRealtime(url.replace("https:","wss:")+"/realtime/v1",{params:{apikey},accessToken:async()=>apikey});
    const room = client.channel("pleaseopen-global",{config:{postgres_changes_options:{wait:true}}});
    room.on("postgres_changes",{event:"INSERT",schema:"public",table:"community_messages"},({new:item})=>{
      receive(item,true);
      paint();
    }).on("postgres_changes",{event:"DELETE",schema:"public",table:"community_messages"},({old})=>{
      forget(old.id);
      renderCorner();
    }).on("presence",{event:"sync"},()=>{
      count = Object.keys(room.presenceState()).length;
      status();
    }).subscribe(s=>{
      connected = s==="SUBSCRIBED";
      if (connected) {
        room.track({online:true});
        refresh();
      }
      status();
    });
  }
})();

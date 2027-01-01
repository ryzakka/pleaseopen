// This client-side code is a convenience for playtesting, not an account or
// a reward service. The session and its private score tables live in memory.
async function testCode(value) {
  const code = value.trim().toUpperCase();
  if (!/^(?:[A-Z0-9]{9}|[A-Z0-9]{14})$/.test(code)) return false;
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
  const digest = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,"0")).join("");
  if (digest === "a868c9e97fec381904d7158757c9b8c3df3e2274a925214c4f452ca96caf8e7e") return "archive";
  return digest === "3ebd6dcaab76ab58398870e5e6bb36c7f68425f2e8c956b82a5e2e661de8c1ab" ? "chapters" : false;
}

// Build a separate session before switching the menu. Neither the gallery
// nor its sample totals should mark a chapter cleared or trigger a greeting.
function testSession(mode) {
  const book=progressLog(busRecord(null),busRecord(null),true);
  if (mode==="archive") {
    const library=Album.library();
    for (const c of campaign) sampleFilms(library,c);
    testFilms.set(book,library);
    for (const fraction of [.33,.75,1])
      book.endings.remember(storyEnding(targets.map(n=>Math.round(n*fraction))));
    book.previewArchive=true;
  }
  return book;
}

function syncSettings() {
  const on = Boolean(document.fullscreenElement);
  el("soundSetting").setAttribute("aria-checked",String(!muted));
  el("screenSetting").setAttribute("aria-checked",String(on));
  el("soundSetting").querySelector("use").setAttribute("href",muted ? "#silent" : "#sound");
  el("screenSetting").querySelector("use").setAttribute("href",on ? "#shrink" : "#expand");
  el("testFlag").hidden = !logbook.testing;
  el("giftEntry").hidden = logbook.testing;
  el("exitTest").hidden = !logbook.testing;
  el("testArchive").hidden = !logbook.previewArchive;
  el("testArchive").textContent = filmWords().labels[0];
  el("giftNotice").textContent = logbook.previewArchive ? words.archiveNotice : logbook.testing ? words.testNotice : "";
}

function bindSettings() {
  const panel = el("settingsPanel"), credits = el("creditsPanel");
  const form = el("giftForm"), field = el("giftValue");
  const toggleForm = show => {
    el("gift").setAttribute("aria-expanded",String(show));
    form.hidden = !show;
    field.value = "";
    syncSettings();
    if (show) (logbook.previewArchive ? el("testArchive") : logbook.testing ? el("exitTest") : field).focus();
  };
  // The pencil in Community deep-links to the same settings and returns to chat.
  const back = el("backSettings");
  function showChatOptions(show, shortcut = false) {
    el("generalSettings").hidden = show;
    el("settingsTitle").hidden = show;
    el("radioOptions").hidden = !show;
    el("chatSettingsTitle").hidden = !show;
    back.hidden = !show || shortcut;
    panel.setAttribute("aria-labelledby",show ? "chatSettingsTitle" : "settingsTitle");
    panel.scrollTop = 0;
  }
  el("chatSetting").onclick = () => {
    showChatOptions(true);
    back.focus();
  };
  back.onclick = () => {
    showChatOptions(false);
    el("chatSetting").focus();
  };
  panel.oncancel = event => {
    if (!back.hidden) {
      event.preventDefault();
      back.click();
    }
  };
  el("editName").onclick = () => {
    showChatOptions(true,true);
    panel.showModal();
    el("alias").focus();
    el("alias").select();
  };
  el("settingsButton").onclick = () => {
    showChatOptions(false);
    toggleForm(false);
    panel.showModal();
  };
  el("closeSettings").onclick = () => panel.close();
  panel.onclick = event => {
    if (event.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) panel.close();
  };
  panel.onclose = () => toggleForm(false);
  el("soundSetting").onclick = () => el("audio").click();
  el("screenSetting").hidden = !document.fullscreenEnabled;
  el("screenSetting").onclick = () => el("full").click();
  el("creditsButton").onclick = () => credits.showModal();
  credits.onclick = event => {
    if (!event.target.closest("a")) credits.close();
  };
  el("gift").onclick = () => toggleForm(form.hidden);
  field.oninput = () => { el("giftNotice").textContent = ""; };
  form.onsubmit = async event => {
    event.preventDefault();
    if (logbook.testing) return;
    const input = field.value;
    let mode;
    try { mode = await testCode(input); }
    catch { el("giftNotice").textContent = words.unavailable; return; }
    if (!panel.open || form.hidden || input !== field.value || logbook.testing) return;
    if (!mode) {
      el("giftNotice").textContent = words.invalidCode;
      field.select();
      return;
    }
    logbook = testSession(mode);
    menuLabel();
    toggleForm(true);
  };
  el("testArchive").onclick = () => {
    if (!logbook.previewArchive) return;
    panel.close();
    openArchive();
  };
  el("exitTest").onclick = () => {
    logbook = playerLog;
    menuLabel();
    toggleForm(false);
    el("gift").focus();
  };
}

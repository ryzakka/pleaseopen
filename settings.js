// This client-side code is a convenience for playtesting, not an account or
// a reward service. The session and its private score tables live in memory.
async function testCode(value) {
  const code = value.trim().toUpperCase();
  if (!/^[A-Z0-9]{14}$/.test(code)) return false;
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
  const digest = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,"0")).join("");
  return digest === "3ebd6dcaab76ab58398870e5e6bb36c7f68425f2e8c956b82a5e2e661de8c1ab";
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
  el("giftNotice").textContent = logbook.testing ? words.testNotice : "";
}

function bindSettings() {
  const panel = el("settingsPanel"), credits = el("creditsPanel");
  const form = el("giftForm"), field = el("giftValue");
  const toggleForm = show => {
    el("gift").setAttribute("aria-expanded",String(show));
    form.hidden = !show;
    field.value = "";
    syncSettings();
    if (show) (logbook.testing ? el("exitTest") : field).focus();
  };
  el("settingsButton").onclick = () => {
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
    let valid;
    try { valid = await testCode(input); }
    catch { el("giftNotice").textContent = words.unavailable; return; }
    if (!panel.open || form.hidden || input !== field.value || logbook.testing) return;
    if (!valid) {
      el("giftNotice").textContent = words.invalidCode;
      field.select();
      return;
    }
    logbook = progressLog(busRecord(null),busRecord(null),true);
    menuLabel();
    toggleForm(true);
  };
  el("exitTest").onclick = () => {
    logbook = playerLog;
    menuLabel();
    toggleForm(false);
    el("gift").focus();
  };
}

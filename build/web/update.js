// Pages only. A standalone copy has no remote release channel.
(() => {
  const root = document.documentElement;
  const build = Number(root.dataset.build);
  if (!Number.isSafeInteger(build) || !/^https?:$/.test(location.protocol)) return;
  const $ = id => document.getElementById(id);
  const prompt = $("updatePrompt");
  const texts = {
    id: ["Versi baru tersedia", "Muat ulang untuk memainkan versi terbaru.", "Perbarui", "Nanti", "Masih melihat versi lama?", "Ketuk ⋮ lalu ikon muat ulang ↻.", "Ketuk ↻ di bilah alamat.", "Jika masih sama, buka tautan gim di tab privat untuk memeriksa versi terbaru."],
    en: ["Update available", "Reload to play the latest version.", "Update", "Later", "Still seeing the old version?", "Tap ⋮ then the reload icon ↻.", "Tap ↻ in the address bar.", "If needed, open the game link in a private tab to check the latest version."],
    "ms-MY": ["Versi baharu tersedia", "Muat semula untuk bermain versi terkini.", "Kemas kini", "Nanti", "Masih melihat versi lama?", "Ketik ⋮ kemudian ikon muat semula ↻.", "Ketik ↻ pada bar alamat.", "Jika perlu, buka pautan permainan dalam tab peribadi untuk menyemak versi terkini."],
    ja: ["新しいバージョンがあります", "再読み込みすると最新版で遊べます。", "更新", "後で", "古いバージョンのままですか？", "⋮ を開いて ↻ をタップ。", "アドレスバーの ↻ をタップ。", "変わらない場合はプライベートタブでゲームのリンクを開いて最新版を確認してください。"],
    "zh-Hans": ["新版本可用", "重新加载即可体验最新版本。", "更新", "稍后", "仍然显示旧版本？", "点按 ⋮，再点按刷新图标 ↻。", "点按地址栏中的 ↻。", "若仍未更新，请在无痕标签页中打开游戏链接查看最新版本。"],
    ko: ["새 버전이 있습니다", "새로고침하여 최신 버전을 플레이하세요.", "업데이트", "나중에", "이전 버전이 계속 보이나요?", "⋮ 메뉴에서 새로고침 ↻ 을 누르세요.", "주소창의 ↻ 을 누르세요.", "계속 문제가 있으면 비공개 탭에서 게임 링크를 열어 최신 버전을 확인하세요."]
  };
  const key = "pleaseopen.later";
  let deferred = 0, pending, checking = false, lastCheck = -Infinity;
  try { deferred = Number(sessionStorage.getItem(key)) || 0; } catch {}
  const page = new URL(location.href);
  if (page.searchParams.has("po_build")) {
    page.searchParams.delete("po_build");
    history.replaceState(history.state,"",page);
  }
  function showWhenSafe() {
    if (!pending || document.hidden || $("menu").hidden || document.querySelector("dialog[open]")) return;
    const t = texts[root.lang] || texts.en;
    $("updateTitle").textContent = t[0];
    $("updateText").textContent = "v"+pending.version+" · #"+pending.build+" — "+t[1];
    $("updateNow").textContent = t[2];
    $("updateLater").textContent = t[3];
    $("updateHelp").textContent = t[4];
    const steps = ["Windows / Linux — Ctrl + Shift + R", "Mac (Chrome, Firefox) — ⌘ + Shift + R", "Safari (Mac) — ⌥ + ⌘ + R",
      "Android (Chrome) — "+t[5], "iPhone / iPad (Safari) — "+t[6], t[7]];
    $("updateSteps").replaceChildren(...steps.map(text => {
      const item = document.createElement("li");
      item.textContent = text;
      return item;
    }));
    prompt.querySelector("details").open = false;
    prompt.showModal();
  }
  function later() {
    deferred = pending.build;
    try { sessionStorage.setItem(key,String(deferred)); } catch {}
    pending = null;
    prompt.close();
  }
  prompt.oncancel = event => { event.preventDefault(); later(); };
  $("updateLater").onclick = later;
  $("updateNow").onclick = () => {
    const next = new URL(location.href);
    next.searchParams.set("po_build",String(pending.build));
    location.replace(next);
  };
  async function check() {
    if (document.hidden || checking || prompt.open) return;
    if (performance.now()-lastCheck < 15000) return showWhenSafe();
    lastCheck = performance.now();
    checking = true;
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const response = await fetch("version.json",{cache:"no-store",signal:controller.signal});
      if (!response.ok) return;
      const remote = await response.json();
      if (!Number.isSafeInteger(remote.build) || !/^\d+\.\d+\.\d+$/.test(remote.version)) return;
      pending = remote.build > Math.max(build,deferred) ? remote : null;
      showWhenSafe();
    } catch {
      // Gameplay and local saves are independent of update checks.
    } finally {
      clearTimeout(timeout);
      checking = false;
    }
  }
  const observer = new MutationObserver(showWhenSafe);
  observer.observe($("menu"),{attributes:true,attributeFilter:["hidden"]});
  document.querySelectorAll("dialog").forEach(d=>observer.observe(d,{attributes:true,attributeFilter:["open"]}));
  document.addEventListener("visibilitychange",check);
  window.addEventListener("online",check);
  setInterval(check,5*60*1000);
  check();
})();

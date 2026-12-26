const el = (id) => document.getElementById(id);
const ctx = el("view").getContext("2d", { alpha: false });
const closeButton = el("close");
const art = {};
const clamp = (n) => Math.min(1, Math.max(0, n));
const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const digits = (n) => String(n).padStart(2, "0");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Letterpress wear, drawn once at high resolution.
function title() {
  const g = el("title").getContext("2d");
  g.font = "400px Anton, sans-serif";
  function line(str, y, h, color) {
    const m = g.measureText(str);
    g.save();
    g.translate(4, y + h);
    g.scale(988 / m.width, h / m.actualBoundingBoxAscent);
    g.fillStyle = color;
    g.fillText(str, 0, 0);
    g.restore();
  }
  line("PLEASE", 6, 345, "#e9e6d9");
  line("OPEN", 382, 438, "#ca2b22");
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 70000; i++) {
    const r = Math.random() ** 5;
    g.globalAlpha = 0.15 + Math.random() * 0.77;
    g.fillRect(
      Math.random() * 1000,
      Math.random() * 830,
      1 + r * 2,
      r * (i % 80 ? 4 : 55),
    );
  }
  for (let i = 0; i < 420; i++) {
    g.globalAlpha = 0.65;
    const x = Math.random() * 1000,
      y = Math.random() * 830;
    for (let j = 0; j < 35; j++)
      g.fillRect(x + Math.random() * 10, y + Math.random() * 22, 2, 2);
  }
}
document.fonts.load("400px Anton").then(title, title);

let elevator, renderActor;
let loadFailed = false,
  ready = false,
  pendingStart = false;
Promise.all(
  ["lift", "halls", "ghosts", "people", "residents"].map(async (key) => {
    const img = (art[key] = new Image());
    img.src = "assets/" + key + ".webp";
    await img.decode();
  }),
)
  .then(() => {
    elevator = makeElevator(art.lift);
    renderActor = makeActors(art);
    ready = true;
    if (pendingStart) start();
  })
  .catch(() => {
    loadFailed = true;
    el("loading").textContent =
      location.protocol === "file:"
        ? "Untuk bermain luring, buka build/web/index.html."
        : "Aset gagal dimuat. Muat ulang halaman.";
  });

let stops,
  index,
  stop,
  state = "menu",
  t,
  shut,
  travel,
  passengers,
  missed,
  killer,
  lastFrame;
function start() {
  if (loadFailed) return;
  fx.init();
  if (!ready) {
    pendingStart = true;
    el("loading").textContent = "Memuat lift…";
    return;
  }
  if (state !== "menu" && state !== "result") return;
  el("loading").textContent = "";
  el("result").close();
  el("menu").hidden = true;
  el("game").hidden = false;
  stops = route();
  index = 0;
  passengers = [];
  missed = 0;
  arrive();
  lastFrame = performance.now();
  draw();
  requestAnimationFrame(frame);
}
function arrive() {
  stop = stops[index];
  t = 0;
  shut = Infinity;
  state = stop.floor === 1 ? "exit" : "visit";
  el("floor").textContent = digits(stop.floor);
  el("count").textContent = digits(passengers.length);
  closeButton.disabled = true;
  fx.door(true);
}
function closeLift() {
  if (state !== "visit" || t < opening || isFinite(shut)) return;
  shut = t;
  closeButton.disabled = true;
  el("hint").textContent = "";
  fx.door(false);
}
function finish(lost) {
  state = "result";
  el("where").textContent = "MENARA SUNYI  /  LANTAI " + digits(stop.floor);
  el("outcome").textContent = lost
    ? "Game over"
    : !missed
      ? "Semua selamat"
      : passengers.length
        ? "Tiba di lobi"
        : "Lift kosong";
  el("summary").textContent = lost
    ? "Hantu masuk ke lift. " +
      passengers.length +
      " penumpang ada di dalam saat pintu gagal menutup."
    : passengers.length + " orang selamat. " + missed + " orang tertinggal.";
  el("result").showModal();
}
function positionAt(time) {
  const next = stops[index + 1].floor;
  return stop.floor + (next - stop.floor) * smooth(time / travel);
}
function update(dt) {
  const prev = t;
  t += dt;
  if (state === "travel") {
    const floor = Math.round(positionAt(t));
    if (floor !== Math.round(positionAt(prev))) {
      el("floor").textContent = digits(floor);
      fx.rail();
    }
    if (t >= travel) {
      index++;
      arrive();
    }
  } else if (state === "exit") {
    passengers.forEach((skin, i) => {
      const exit = t - opening - i * 0.54;
      if (
        exit >= 0 &&
        exit < 3.4 &&
        Math.floor(Gait.leaving(skin, exit).phase * 2) !==
          Math.floor(Gait.leaving(skin, exit - dt).phase * 2)
      )
        fx.step(0.076 / (1 + exit));
    });
    if (t > opening + passengers.length * 0.54 + 3.4) finish(false);
  } else if (state === "caught") {
    if (t > 1.65) finish(true);
  } else if (state === "visit") {
    if (t >= opening && prev < opening) closeButton.disabled = false;
    for (const a of stop.actors) {
      if (a.reveal > prev && a.reveal <= t && t < shut + seal) fx.rattle();
      if (Gait.step(a, t) !== Gait.step(a, prev) && t < a.at && t < shut + seal)
        fx.step(0.17 / (1 + a.at - t));
      if (prev < a.at && t >= a.at && a.at < shut + seal) {
        if (a.kind !== "H") {
          killer = a;
          state = "caught";
          t = 0;
          closeButton.disabled = true;
          el("hint").textContent = "";
          fx.alarm();
          return;
        }
        passengers.push(a.skin);
        el("count").textContent = digits(passengers.length);
        if (!reduced)
          el("count").animate(
            [
              { color: "#deffe2", background: "#36533d" },
              { background: "transparent" },
            ],
            600,
          );
      }
    }
    if (t >= shut + closing) {
      missed += stop.actors.filter(
        (a) => a.kind === "H" && a.at >= shut + seal,
      ).length;
      state = "travel";
      t = 0;
      travel = 1.15 + 0.32 * (stop.floor - stops[index + 1].floor);
      fx.motor(travel);
    }
    if (index === 0 && !isFinite(shut)) {
      el("hint").textContent =
        t < stop.actors[0].at
          ? "Tunggu penumpang masuk."
          : "Ketuk CLOSE untuk turun.";
    }
  }
}

function person(a, time = t) {
  const blocked = a.at >= shut + seal && time >= shut + seal;
  const left = blocked ? Math.max(a.at - time, 0.04) : a.at - time;
  const pass = clamp(-left / 0.56);
  if (pass >= 1) return;
  const m = Gait.walk(a, blocked ? Math.min(time, a.at - 0.04) : time);
  const lane = a.lane || (a.skin % 2 ? -0.035 : 0.035);
  const peek =
    blocked && m.ghost && !a.lane
      ? smooth((time - shut - seal) / 0.28) * 0.2
      : 0;
  const x = lane * 0.245 + Math.sign(lane) * (peek + 0.85 * smooth(pass));
  const distance = 0.975 + left * Gait.speed;
  const light =
    (0.24 + 0.84 * clamp(1.6 / distance)) * (0.96 + 0.08 * Math.cos(left * 5));
  renderActor(ctx, m, a.skin, x, distance, light);
}
function lobby() {
  passengers.forEach((skin, i) => {
    const elapsed = t - opening - 0.54 * i;
    if (elapsed < 0 || elapsed > 3.4) return;
    const x =
      (i % 2 ? 1 : -1) *
      (0.205 + 0.43 * (1 - smooth(elapsed / 0.58)) + 0.025 * elapsed);
    const motion = Gait.leaving(skin, elapsed);
    ctx.globalAlpha = 1 - smooth((elapsed - 2.3) / 1.1);
    renderActor(ctx, motion, skin, x, 0.85 + Gait.speed * elapsed, 0.82, true);
    ctx.globalAlpha = 1;
  });
}
function landing(floor) {
  const leaving = state === "travel";
  const level = floor === stop.floor ? stop : stops[index + 1];
  const hall = level.hall;
  const time = leaving ? (level === stop ? shut + closing + t : 0) : t;
  ctx.drawImage(
    art.halls,
    (hall % 2) * 627 + 2,
    Math.floor(hall / 2) * 627 + 2,
    623,
    623,
    elevator.jamb,
    (540 - elevator.width) / 2,
    elevator.width,
    elevator.width,
  );
  if (hall === 3) {
    if (state === "exit") lobby();
  } else {
    for (let k = level.actors.length - 1; k >= 0; k--)
      if (time < level.actors[k].at || level.actors[k].at >= shut + seal)
        person(level.actors[k], time);
    const flicker =
      !reduced &&
      !leaving &&
      (Math.sin(t * 14 + index) > 0.97 ||
        level.actors.some(
          (a) => a.reveal > 0 && Math.abs(a.reveal - t) < 0.08,
        ));
    ctx.fillStyle = flicker ? "#02040672" : "#0204061a";
    ctx.fillRect(elevator.jamb, 0, elevator.width, 540);
  }
}
function draw() {
  if (state === "caught") {
    ctx.fillStyle = "#090203";
    ctx.fillRect(0, 0, 960, 540);
    const shake = reduced ? 0 : Math.sin(t * 120) * 10;
    const z = reduced ? 1 : smooth(t / 0.21);
    const h = killer.crawl ? 490 + z * 540 : 1080 + z * 1220;
    // The impact cut uses the original close-up portrait.
    const height = killer.crawl ? 444 : 810;
    const w = (h * 428) / height;
    ctx.save();
    ctx.filter = "brightness(1.4)";
    ctx.drawImage(
      art.ghosts,
      406,
      killer.crawl ? 810 : 0,
      428,
      height,
      480 + shake - w / 2,
      killer.crawl ? 0 : -60 * z,
      w,
      h,
    );
    ctx.restore();
    ctx.fillStyle = "rgba(12,0,0," + smooth((t - 0.83) / 0.77) + ")";
    ctx.fillRect(0, 0, 960, 540);
    return;
  }
  const moving = state === "travel";
  const shutting = isFinite(shut);
  const progress = moving ? 1 : shutting ? (t - shut) / closing : t / opening;
  const motion = cabMotion(
    t,
    moving,
    travel,
    moving ? 1 + t / closing : progress,
    reduced,
  );
  ctx.save();
  // A small overscan keeps the canvas covered at the extremes of sway.
  if (!reduced) {
    ctx.translate(480 + motion.x, 270 + motion.y);
    ctx.rotate(motion.roll);
    ctx.scale(1.021, 1.021);
    ctx.translate(-480, -270);
  }
  elevator.cabin(ctx);
  ctx.save();
  ctx.beginPath();
  ctx.rect(elevator.jamb, 0, elevator.width, 540);
  ctx.clip();
  if (state === "travel") {
    elevator.descend(
      ctx,
      positionAt(t),
      stop.floor,
      stops[index + 1].floor,
      landing,
      reduced,
    );
  } else landing(stop.floor);
  elevator.doors(ctx, progress, shutting, reduced);
  ctx.restore();
  // Once through the threshold, a passenger passes in front of the doors.
  if (state === "visit")
    for (const a of stop.actors) {
      if (a.kind === "H" && t >= a.at && a.at < shut + seal) person(a);
    }
  ctx.restore();
}
function frame(now) {
  if (state === "menu" || state === "result") return;
  update(Math.min(0.08, Math.max(0, (now - lastFrame) / 1000)));
  lastFrame = now;
  if (state === "result") return;
  draw();
  requestAnimationFrame(frame);
}
el("start").onclick = start;
el("guide").onclick = () => el("help").showModal();
closeButton.onclick = closeLift;
el("retry").onclick = start;
el("home").onclick = () => el("result").close();
el("result").onclose = () => {
  if (state !== "result") return;
  state = "menu";
  el("menu").hidden = false;
  el("game").hidden = true;
  fx.pause();
};
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !["menu", "result"].includes(state)) {
    e.preventDefault();
    if (!e.repeat) closeLift();
  }
});
function tool(id, icon, label) {
  const btn = el(id);
  btn.querySelector("use").setAttribute("href", "#" + icon);
  btn.title = label;
  btn.setAttribute("aria-label", label);
}
el("audio").onclick = () =>
  fx.toggle()
    ? tool("audio", "silent", "Aktifkan suara")
    : tool("audio", "sound", "Matikan suara");
if (!document.fullscreenEnabled) el("full").hidden = true;
el("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
document.onfullscreenchange = () =>
  document.fullscreenElement
    ? tool("full", "shrink", "Keluar layar penuh")
    : tool("full", "expand", "Layar penuh");
document.onvisibilitychange = () => {
  if (document.hidden) fx.pause();
  else if (state !== "menu") fx.init();
};

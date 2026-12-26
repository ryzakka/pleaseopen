const { route, seal } = require("./route.js");
const assert = require("node:assert/strict");
const test = require("node:test");
test("Each route goes from 50 to 1 via distinct descending stops", () => {
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const stops = route();
    assert.equal(stops[0].floor, 50);
    assert.equal(stops.at(-1).floor, 1);
    assert.equal(stops.at(-1).actors.length, 0);
    for (let j = 1; j < stops.length; j++)
      assert.ok(stops[j].floor < stops[j - 1].floor);
    seen.add(stops.map((s) => s.floor).join(","));
  }
  assert.ok(seen.size > 1);
});
test("All humans arrive first and can be rescued before the door seals", () => {
  for (let i = 0; i < 500; i++) {
    for (const { actors } of route().slice(0, -1)) {
      assert.ok(actors.length);
      let danger = false,
        last = 0;
      for (const a of actors) {
        assert.ok(a.at > last);
        if (a.kind === "H") assert.ok(!danger);
        else {
          assert.ok(a.at - seal - last >= 0.69);
          if (a.kind === "M") assert.ok(a.at - seal - a.reveal >= 0.89);
          danger = true;
        }
        last = a.at;
      }
    }
  }
});

const { panelMotion, cabMotion } = require("./elevator.js");
test("Panels reach both stops, rebound briefly and stay latched", () => {
  for (const side of [-1, 1]) {
    for (const reduced of [true, false]) {
      assert.equal(panelMotion(0, side, reduced), 0);
      assert.equal(panelMotion(1, side, reduced), 1);
      assert.equal(panelMotion(20, side, reduced), 1);
      for (let i = 0; i <= 1000; i++) {
        const p = panelMotion(i / 1000, side, reduced);
        assert.ok(p >= 0 && p <= 1);
        if (i >= 720) assert.ok(p > 0.79);
      }
    }
    assert.ok(panelMotion(0.91, side, false) > panelMotion(0.94, side, false));
  }
});
test("Sway is bounded, disabled for reduced motion and settles at rest", () => {
  const still = { x: 0, y: 0, roll: 0 };
  for (const moving of [true, false]) {
    for (let i = 0; i <= 300; i++) {
      const t = i / 100;
      const progress = moving ? 1 + t : t;
      assert.deepEqual(cabMotion(t, moving, 3, progress, true), still);
      const m = cabMotion(t, moving, 3, progress, false);
      assert.ok(Math.abs(m.y) + 480 * Math.abs(m.roll) < 5.5);
      assert.ok(Math.abs(m.x) + 270 * Math.abs(m.roll) < 10);
    }
  }
  assert.deepEqual(cabMotion(3, false, 0, 3, false), still);
});

const Gait = require("./gait.js");
test("Feet and crawling palms stay planted as the body advances", () => {
  for (const [kind, crawl] of [
    ["H", false],
    ["G", false],
    ["G", true],
  ]) {
    for (let skin = 0; skin < 4; skin++) {
      const a = { kind, skin, crawl, reveal: 0, at: 5 };
      const { phase, span } = Gait.walk(a, 1);
      const strike = 1 + ((Math.ceil(phase) - phase) * span) / Gait.speed;
      const sample = (phaseOffset) => {
        const time = strike + (phaseOffset * span) / Gait.speed;
        const m = Gait.walk(a, time);
        const limb = (crawl ? Gait.crawler(m) : Gait.upright(m, skin)).limbs[0];
        const contact = crawl ? limb.wrist : limb.ankle;
        return { depth: m.until * Gait.speed - contact.z, y: contact.y };
      };
      const start = sample(0.01);
      for (const p of [0.1, 0.2, 0.3, 0.37]) {
        const stance = sample(p);
        assert.ok(Math.abs(stance.depth - start.depth) < 1e-8);
        assert.equal(stance.y, start.y);
      }
      assert.ok(sample(0.78).y > start.y + 0.06);
      assert.ok(Math.abs(sample(1.01).depth - start.depth + span) < 1e-8);
      assert.equal(
        Gait.step(a, strike + 0.001) - Gait.step(a, strike - 0.001),
        1,
      );
    }
  }
});
test("The arms oppose each stride and weight shifts onto the supporting leg", () => {
  for (let id = 0; id < 4; id++) {
    const pose = (p) =>
      Gait.upright(Gait.leaving(id, (p * Gait.stride[id]) / Gait.speed), id);
    for (const phase of [0, 0.5]) {
      const [left, right] = pose(phase).limbs;
      assert.ok(
        (left.wrist.z - right.wrist.z) * (left.ankle.z - right.ankle.z) < 0,
      );
      assert.equal(
        Math.sign(pose(phase + 0.25).pelvis.x),
        phase === 0 ? -1 : 1,
      );
    }
  }
});
test("A disguised ghost walks like a resident until the reveal", () => {
  const a = { kind: "M", skin: 1, crawl: false, reveal: 2, at: 4 };
  assert.deepEqual(Gait.walk(a, 1.99), Gait.walk({ ...a, kind: "H" }, 1.99));
  assert.equal(Gait.walk(a, 2).ghost, true);
  assert.equal(Gait.walk(a, 2).until, 2);
});

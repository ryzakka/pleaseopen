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

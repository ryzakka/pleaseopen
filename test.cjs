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

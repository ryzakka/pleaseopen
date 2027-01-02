const {
  route,
  rescueTargets,
  planSeat,
  footprintGhost,
  npcRate,
  opening,
  seal,
  closing,
  feignPanic,
  planTrip,
  planGrab,
  startPanic,
} = require("./route.js");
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

const { panelMotion, cabMotion, lampDip } = require("./elevator.js");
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
  for (const crawl of [false, true]) {
    for (let skin = 0; skin < 4; skin++) {
      const a = { kind: "G", skin, crawl, reveal: 0, at: 5 };
      const { phase, span } = Gait.walk(a, 1);
      const strike = 1 + ((Math.ceil(phase) - phase) * span) / Gait.speed;
      const sample = (phaseOffset) => {
        const time = strike + (phaseOffset * span) / Gait.speed;
        const m = Gait.walk(a, time);
        const limb = (crawl ? Gait.crawler(m) : Gait.upright(m)).limbs[0];
        const contact = crawl ? limb.wrist : limb.ankle;
        return { depth: m.distance - contact.z, y: contact.y };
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
  for (const rush of [0, 1]) {
    const pose = (phase) =>
      Gait.upright({ phase, span: 0.867, surge: 0, windup: 0, rush });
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

test("Each trip has a random mix of ambushes and ordinary approaches", () => {
  const choices = new Set();
  for (let n = 0; n < 500; n++) {
    const stops = route();
    const attacks = [];
    for (const [i, stop] of stops.entries()) {
      const lastHuman = stop.actors.filter((a) => a.kind === "H").at(-1);
      for (const a of stop.actors) {
        if (a.rushAt == null) continue;
        attacks.push(i);
        assert.ok(a.kind === "G" || a.form === "guard");
        assert.ok(a.rushAt >= (lastHuman?.at ?? 1.89));
        assert.ok(a.at - a.rushAt - seal >= 0.69);
      }
    }
    assert.ok(attacks.length >= 2 && attacks.length <= 4);
    choices.add(attacks.join(","));
  }
  assert.ok(choices.size > 1);
});
test("Ambushes accelerate without jumping, reach the door on time and speed up the steps", () => {
  for (const crawl of [false, true]) {
    const a = { kind: "G", crawl, at: 4.5, rushAt: 3, reveal: 0, skin: 2 };
    const distance = (t) => Gait.walk(a, t).distance;
    const steps = (t) => Gait.step(a, t + 1) - Gait.step(a, t);
    assert.ok(distance(1) - distance(2) < Gait.speed * 0.5);
    assert.ok(distance(3.3) - distance(4.3) > Gait.speed * 1.8);
    assert.ok(steps(3.3) > steps(1));
    for (let i = 1; i <= 450; i++) {
      const delta = distance((i - 1) / 100) - distance(i / 100);
      assert.ok(delta > 0 && delta < 0.02);
    }
    assert.equal(distance(a.at), 0);
    const ordinary = { ...a, rushAt: undefined };
    assert.equal(Gait.walk(ordinary, 2).distance, 2.5 * Gait.speed);
  }
});

test("Each new apparition leads an encounter without duplicating a passenger", () => {
  for (let i = 0; i < 200; i++) {
    const stops = route();
    const seen = new Set();
    for (const { actors } of stops) {
      const lead = actors.find((a) => a.kind !== "H");
      if (!lead) continue;
      seen.add(lead.form);
      if (lead.form === "neck" || lead.form === "guard") {
        assert.equal(lead.kind, "M");
        assert.equal(lead.skin, lead.form === "neck" ? 1 : 3);
        assert.ok(!actors.some((a) => a.kind === "H" && a.skin === lead.skin));
        assert.equal(Gait.walk(lead, lead.reveal - 0.001).ghost, false);
        assert.equal(Gait.walk(lead, lead.reveal).ghost, true);
      }
      if (lead.form === "doll") assert.equal(lead.rushAt, undefined);
      if (lead.form === "teke") assert.equal(lead.crawl, true);
    }
    for (const form of ["neck", "guard", "doll", "teke", "wraith", "crawler"])
      assert.ok(seen.has(form));
  }
});
test("Guard pauses through the eye drop and sprints, office worker only quickens", () => {
  const actors = route().flatMap((s) => s.actors);
  const guard = actors.find((a) => a.form === "guard");
  const neck = actors.find((a) => a.form === "neck");
  assert.ok(guard.pauseAt < guard.reveal && guard.reveal < guard.rushAt);
  for (const time of [guard.reveal, guard.rushAt]) {
    assert.equal(
      Gait.walk(guard, time).left,
      Gait.walk(guard, guard.pauseAt).left,
    );
    assert.equal(
      Gait.walk(guard, time).phase,
      Gait.walk(guard, guard.pauseAt).phase,
    );
  }
  const pace = (a, t) =>
    (Gait.walk(a, t).left - Gait.walk(a, t + 0.1).left) * 10;
  assert.ok(pace(guard, guard.rushAt) > 1.6);
  assert.ok(pace(neck, neck.reveal) > 1.1 && pace(neck, neck.reveal) < 1.4);
  for (const a of actors.filter((a) =>
    ["neck", "guard", "doll", "teke"].includes(a.form),
  )) {
    assert.ok(Math.abs(Gait.walk(a, a.at).left) < 1e-8);
    let previous = Infinity;
    for (let t = 0; t < a.at; t += 0.01) {
      const { left } = Gait.walk(a, t);
      // A kick pushes Teke-Teke back for 0.24 s. Only samples
      // straddling that interval can move away from the door.
      const recoil =
        a.grab && t >= a.grab.release && t - 0.01 < a.grab.release + 0.24;
      assert.ok(left > 0);
      assert.ok(previous === Infinity || previous - left < 0.02);
      if (recoil) {
        assert.ok(left - previous < 0.067);
        if (t <= a.grab.release + 0.24) assert.ok(left >= previous);
      } else assert.ok(left <= previous);
      previous = left;
    }
  }
});

const { stepMix, roomTones } = require("./audio.js");
test("Approaching steps grow louder and brighter with less relative echo", () => {
  const far = stepMix(5, -1);
  const mid = stepMix(2, -1);
  const near = stepMix(0.1, -1);
  for (const [a, b] of [
    [far, mid],
    [mid, near],
  ]) {
    assert.ok(a.gain < b.gain && a.cutoff < b.cutoff);
    assert.ok(b.echo < a.echo);
  }
  assert.equal(near.pan, -stepMix(0.1, 1).pan);
  assert.equal(stepMix(1, 0).pan, 0);
  assert.ok(stepMix(0.1, -1, true).gain > near.gain);
});
test("The floor display has a distinct seven-segment pattern for every digit", () => {
  const { segmentMasks } = require("./retro.js");
  assert.deepEqual(
    segmentMasks.map((mask) =>
      [..."abcdefg"].filter((_, i) => mask & (1 << i)).join(""),
    ),
    [
      "abcdef",
      "bc",
      "abdeg",
      "abcdg",
      "bcfg",
      "acdfg",
      "acdefg",
      "abc",
      "abcdefg",
      "abcdfg",
    ],
  );
});

test("The chapter and cab have separate labels and the symbol-only switch has an accessible name", () => {
  const html = require("node:fs").readFileSync(
    require.resolve("./index.html"),
    "utf8",
  );
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["site", "cabSite", "siteName"]) assert.ok(ids.includes(id));
  const button = html.match(
    /<button\b[^>]*id="close"[^>]*>([\s\S]*?)<\/button>/,
  );
  assert.match(button[0], /aria-label="Tutup pintu lift"/);
  assert.equal(button[1].replace(/<[^>]+>/g, "").trim(), "");
});

const { cabinLayout, floorPanel } = require("./cabin.js");
test("Every random stop has a stable key. Only the next destination lights until the lobby", () => {
  for (let chapter = 0; chapter < rescueTargets.length; chapter++) {
    for (let j = 0; j < 20; j++) {
      const stops = route(chapter);
      const floors = stops.map((s) => s.floor);
      for (const [i, stop] of stops.entries()) {
        const wide = floorPanel(stops, i, false),
          compact = floorPanel(stops, i, true);
        const expected = stops[i + 1]?.floor ?? null;
        assert.deepEqual(wide.numbers, floors);
        assert.deepEqual(compact.numbers, [expected ?? 1]);
        for (const panel of [wide, compact]) {
          assert.equal(panel.next, expected);
          assert.equal(
            panel.numbers.filter((n) => n === panel.next).length,
            stop.floor === 1 ? 0 : 1,
          );
        }
      }
    }
  }
});

test("Passengers move forward before turning past either side of the viewer", () => {
  for (const lane of [-1, 0, 1]) {
    const a = { kind: "H", lane };
    assert.equal(boardingPose(a, -0.001), null);
    const start = boardingPose(a, 0),
      step = boardingPose(a, 0.15),
      turn = boardingPose(a, 0.55);
    assert.equal(start.zoom, 1);
    assert.equal(Math.abs(step.offset), 0);
    assert.ok(step.zoom > 1 && turn.zoom > step.zoom);
    assert.equal(Math.sign(turn.offset), lane || -1);
    assert.ok(turn.light < step.light);
    assert.ok(Math.abs(turn.offset) * turn.zoom > 210);
    assert.equal(boardingPose(a, 1), null);
    assert.equal(boardingPose({ ...a, panic: {} }, 0.7), null);
    assert.equal(boardingPose({ ...a, chair: true }, 1).lean, 0);
    for (const kind of ["M", "G"])
      assert.equal(boardingPose({ kind, lane }, 0.25), null);
  }
});
test("The second step inside the cabin turns each local costume toward its exit", () => {
  const { cabinStep } = require("./entrances.js");
  for (const lane of [-1, 0, 1]) {
    for (let building = 0; building < 6; building++) {
      for (let role = 0; role < 4; role++) {
        const actor = { kind: "H", lane, role };
        const turn = age => cabinStep(actor, boardingPose(actor, age), building);
        assert.equal(turn(0), null);
        const shoulder = turn(0.24), profile = turn(0.38);
        assert.equal(shoulder.flip, lane <= 0);
        assert.equal(profile.flip, shoulder.flip);
        assert.equal(profile.sheet, "turn" + Math.floor(building / 2));
        assert.notDeepEqual(shoulder.rect, profile.rect);
      }
    }
    for (let skin = 0; skin < 4; skin++) {
      const actor = { kind: "H", skin, lane, panic: {} };
      const frames = [0.08, 0.18, 0.29].map(age => cabinStep(actor, boardingPose(actor, age), 0));
      assert.equal(new Set(frames.map(f => f.rect)).size, 3);
      assert.ok(frames.every(f => f.sheet === "cabinTurn" && f.flip === (lane <= 0)));
    }
  }
  for (const [building, actor] of [[3, {chair:true,role:4}], [9, {crutch:true}], [10, {}], [11, {}]]) {
    assert.equal(cabinStep({kind:"H", ...actor}, {u:0.5}, building), null);
  }
});

test("Charging costumes have separate planted and lifted images, with a grounded footfall", () => {
  const { chaseFrame, landingWeight } = require("./cast.js");
  const frames = new Set();
  for (let chapter = 0; chapter < 5; chapter++) {
    for (let role = 0; role < 4; role++) {
      for (const phase of [0, 1]) {
        const {sheet, rect} = chaseFrame(chapter, role, phase);
        const [x, y, w, h] = rect;
        assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x+w <= 1086 && y+h <= 1448);
        frames.add([sheet,...rect].join("/"));
        assert.deepEqual(chaseFrame(chapter,role,phase+4).rect, rect);
      }
    }
  }
  assert.equal(frames.size, 40);
  for (const running of [false,true]) {
    const strike = landingWeight(0, running, false, false);
    const flight = landingWeight(1, running, false, false);
    assert.ok(strike.rise < 0.001 && flight.rise > strike.rise);
    assert.ok(landingWeight(1,running,false,true).rise < flight.rise);
    assert.ok(flight.shift * landingWeight(3,running,false,false).shift < 0);
    assert.deepEqual(landingWeight(1,running,true,false), {shift:0,rise:0,lean:0});
  }
});

test("The shared gameplay toolbar only offers sound and fullscreen, with no pause shortcut", () => {
  const read = name => require("node:fs").readFileSync(require.resolve(name), "utf8");
  const html = read("./index.html");
  const toolbar = html.match(/<div class="tools"[^>]*>([\s\S]*?)<\/div>/)[1];
  assert.deepEqual([...toolbar.matchAll(/<button[^>]*\bid="([^"]+)"/g)].map(m => m[1]), ["audio", "full"]);
  assert.doesNotMatch(html, /id="busPause"/);
  assert.doesNotMatch(read("./game.js"), /\bKeyP\b/);
});

test("The full doorway and separate controls fit phones, tablets and desktops", () => {
  for (const [width, height] of [
    [320, 480],
    [612, 872],
    [400, 310],
    [360, 270],
    [1916, 872],
    [360, 800],
    [320, 568],
    [390, 844],
    [430, 932],
    [768, 1024],
    [720, 720],
    [844, 390],
    [568, 320],
    [1366, 768],
    [2560, 1080],
  ]) {
    const l = cabinLayout(width, height);
    const ui = [
      l.tools,
      l.readout,
      l.cabSite,
      l.destinations,
      l.count,
      l.close,
      l.hint,
    ];
    assert.ok(l.tools[0] * l.scale <= 15 && l.tools[1] * l.scale <= 15);
    assert.ok(l.tools[3] * l.scale >= 43.99);
    assert.ok(
      l.count[0] * l.scale <= 24 &&
        (l.h - l.count[1] - l.count[3]) * l.scale <= 18,
    );
    assert.equal(
      l.cabSite[0] + l.cabSite[2] / 2,
      l.readout[0] + l.readout[2] / 2,
    );
    assert.ok(l.cabSite[1] + l.cabSite[3] <= l.readout[1]);
    assert.equal(l.close[2], l.close[3]);
    const [vx, vy, vw, vh] = l.view;
    assert.ok(vw / vh <= 0.77, "door is taller than it is wide");
    assert.ok(
      vh >= l.h * (l.tall ? 0.81 : 0.97),
      "avoid bulky horizontal panels",
    );
    assert.ok(Math.abs((l.aspect * 600) / vw - 540 / vh) < 1e-6);
    if (l.tall) {
      for (const control of [l.readout, l.destinations, l.count, l.close])
        assert.ok(control[1] >= vy + vh);
      assert.ok(
        l.count[0] + l.count[2] < l.readout[0] && l.readout[0] < l.close[0],
      );
    } else {
      for (const control of [l.readout, l.destinations, l.close])
        assert.ok(control[0] > vx + vw);
      assert.equal(
        l.readout[0] + l.readout[2] / 2,
        l.close[0] + l.close[2] / 2,
      );
      assert.ok(l.count[0] + l.count[2] < vx);
    }
    assert.ok(l.hint[1] + l.hint[3] <= vh);
    for (const [x, y, w, h] of [...ui, l.view]) {
      assert.ok(x >= 0 && y >= 0);
      assert.ok((x + w) * l.scale <= width + 0.001);
      assert.ok((y + h) * l.scale <= height + 0.001);
    }

    for (const [i, [x, y, w, h]] of ui.entries()) {
      for (const [u, v, a, b] of ui.slice(i + 1)) {
        assert.ok(x + w <= u || u + a <= x || y + h <= v || v + b <= y);
      }
    }
    assert.ok(l.close[3] * l.scale >= 44 - 1e-6);
  }
});

const {
  entrancePose,
  roomContact,
  hingedLeaf,
  roomBounds,
  standingProjection,
  boardingPose,
} = require("./entrances.js");
test("Each route stages all three entrances and preserves ordinary ghosts", () => {
  const variations = new Set();
  for (let i = 0; i < 500; i++) {
    const found = [];
    const floors = [];
    let ordinary = false;
    for (const { actors, hall, floor } of route()) {
      const lead = actors.find((a) => a.kind !== "H");
      for (const a of actors) {
        if (!a.entry) {
          assert.equal(entrancePose(a, 1), null);
          if (a.kind === "G") ordinary = true;
          continue;
        }
        const { type, side, start, emerge } = a.entry;
        if (a.kind === "H") {
          assert.equal(type, "door");
          assert.equal(a.entry.wood, hall === 2);
          continue;
        }
        assert.equal(a, lead);
        assert.equal(a.kind, "G");
        assert.equal(Math.abs(side), 1);
        found.push(type);
        floors.push([side, floor]);
        if (type === "ceiling") {
          assert.equal(a.form, "crawler");
          assert.ok(a.crawl);
          assert.equal(entrancePose(a, 1).ceiling, true);
          assert.equal(entrancePose(a, a.at).lane, a.lane);
          continue;
        }
        assert.equal(hall, type === "hand" ? 2 : 0);
        assert.equal(a.form, type === "hand" ? "wraith" : "doll");
        assert.ok(start > 1 && emerge > start);
        assert.ok(a.at - emerge - seal > 1.8);
        if (a.rushAt != null) assert.ok(a.rushAt >= emerge + 0.8);
      }
    }
    assert.deepEqual(found.sort(), ["ceiling", "door", "hand"]);
    assert.ok(ordinary);
    variations.add(JSON.stringify(floors));
  }
  assert.ok(variations.size > 1);
});
test("The latch and hand precede the body, which clears the room before arrival", () => {
  for (const a of route()
    .flatMap((s) => s.actors)
    .filter((a) => a.entry?.start != null)) {
    const { start, emerge, side, type } = a.entry;
    assert.equal(entrancePose(a, start).swing, 0);
    const cue = entrancePose(a, start + (type === "hand" ? 0.78 : 0.37));
    assert.ok(cue.swing > 0 && !cue.visible);
    const first = entrancePose(a, emerge);
    assert.equal(first.visible, true);
    assert.equal(Math.sign(first.offset), side);
    const last = entrancePose(a, a.at - seal);
    assert.equal(last.swing, 1);
    assert.equal(Math.abs(last.offset), 0);
    assert.equal(last.lane, a.lane);
    assert.equal(last.light, 1);
  }
});

test("Room hardware follows the actual panel on either wall, from latch to first step", () => {
  const { fitRoomDoor } = require("./story.js");
  for (let c = 0; c < 6; c++) for (const hall of [0, 7]) for (const side of [-1, 1]) {
    const entry = { side, type: "hand", start: 1, emerge: 1.87 };
    fitRoomDoor(entry, c, hall);
    const actor = { entry, role: 0, lane: side, at: 4.33 };
    const at = u => entrancePose(actor, entry.start + u * (entry.emerge - entry.start));
    const closed = roomContact(entry, at(0));
    assert.ok(at(0.09).press > 0 && at(0.09).swing === 0);
    assert.equal(at(0.42).press, 0);
    assert.equal(at(0.42).lean, 0);
    assert.ok(at(0.9).lean > 0 && !at(0.9).visible);
    let gap = -1;
    for (let i = 0; i <= 100; i++) {
      const p = at(i / 100);
      const edge = roomContact(entry, p);
      assert.ok(edge.gap >= gap - 1e-6);
      if (entry.hinged) assert.equal(edge.x, hingedLeaf(entry, p.swing).x);
      else if (entry.shutter) assert.ok(Math.abs(edge.y + edge.gap - closed.y) < 1e-6);
      else assert.ok(edge.x >= closed.x && edge.x <= p.far && edge.gap <= p.far - p.near);
      gap = edge.gap;
    }
  }
});

test("A pause in depth never freezes a sideways step or changes the boarding time", () => {
  for (const side of [-1, 1]) {
    const entry = { type: "door", start: 1, emerge: 2, side, hinged: true };
    const actor = { entry, role: 1, at: 4.46, lane: side, track: { sample: () => ({u: 0}) } };
    const first = entrancePose(actor, 2);
    assert.equal(first.lean, 1);
    assert.equal(first.step, 0);
    const step = entrancePose(actor, 2.2);
    assert.equal(step.step, 1);
    assert.ok(Math.abs(step.offset) < Math.abs(first.offset));
    assert.equal(step.fraction, 0);
    assert.equal(entrancePose(actor, 3.6).out, 1);
    assert.equal(actor.at, 4.46);
  }
});

test("Residents share both kinds of door with ghosts at random stops", () => {
  const landings = new Set();
  for (let k = 0; k < 500; k++) {
    const stops = route();
    const rooms = [];
    const materials = { H: new Set(), G: new Set() };
    for (const { actors, hall, floor } of stops) {
      const users = actors.filter((a) => a.entry?.start != null);
      assert.ok(users.length <= 1);
      for (const a of users) {
        assert.equal(hall, a.entry.wood ? 2 : 0);
        assert.ok(a.entry.start > 1);
        assert.ok(a.entry.emerge < a.at - seal);
        materials[a.kind].add(hall);
        if (a.kind === "H") {
          assert.equal(a.entry.type, "door");
          assert.notEqual(floor, 50);
          rooms.push(floor);
        }
      }
    }
    assert.ok([2, 3].includes(rooms.length));
    assert.deepEqual(materials.H, new Set([0, 2]));
    assert.deepEqual(materials.H, materials.G);
    landings.add(rooms.join(","));
  }
  assert.ok(landings.size > 1);
});

test("A hinged door passes edge-on and reveals its reverse face on both walls", () => {
  for (const side of [1, -1]) {
    const entry = { wood: true, side };
    const [near, far, lintel, top, sill, bottom] = roomBounds(entry);
    const closed = hingedLeaf(entry, 0);
    assert.ok(
      Math.abs(closed.x - near) < 1e-6 && Math.abs(closed.y - lintel) < 1e-6,
    );
    assert.ok(Math.abs(closed.base - sill) < 1e-6);
    let previous = closed;
    for (let i = 1; i <= 100; i++) {
      const edge = hingedLeaf(entry, i / 100);
      assert.ok(edge.x > previous.x);
      assert.ok(edge.y <= top && edge.base >= bottom);
      assert.ok(edge.thickness > 0);
      previous = edge;
    }
    assert.ok(previous.x > far + 80);
  }
});

test("Room arrivals fit the frame, stay grounded and match corridor scale when boarding", () => {
  for (const side of [1, -1])
    for (const wood of [true, false]) {
      const entry = { side, wood, type: "door", start: 1.1, emerge: 2.16 };
      const a = { entry, lane: 0, at: 4.62 };
      const initial = entrancePose(a, entry.emerge);
      for (const skin of [0, 1, 2, 3, undefined]) {
        let previous = standingProjection(2.46, initial, skin);
        assert.equal(previous.feet, initial.threshold);
        const ratio = previous.height / initial.doorwayHeight;
        assert.ok(ratio > 0.77 && ratio < 0.86);
        for (let i = 1; i <= 100; i++) {
          const t = entry.emerge + (i * (a.at - entry.emerge)) / 100;
          const pose = entrancePose(a, t);
          const next = standingProjection(a.at - t, pose, skin);
          assert.ok(
            next.feet >= previous.feet && next.height >= previous.height,
          );
          previous = next;
        }
        const atLift = standingProjection(0, null, skin);
        assert.ok(Math.abs(atLift.height - previous.height) < 1e-6);
        assert.ok(Math.abs(atLift.feet - previous.feet) < 1e-6);
      }
    }
});

const {
  blockedByDoor,
  planImpact,
  planDeparture,
  shaftFault,
  impactFrame,
} = require("./impacts.js");
test("Only a blocked, nearby ghost can hit the doors", () => {
  const shut = 3;
  const human = { kind: "H", skin: 2, at: shut + seal };
  const ghost = { ...human, kind: "M", form: "guard", rushAt: 2 };
  assert.equal(planImpact([human], shut, seal, closing), null);
  assert.equal(
    planImpact([{ ...ghost, at: ghost.at - 0.001 }], shut, seal, closing),
    null,
  );
  assert.equal(planImpact([ghost], 1, seal, closing), null);
  const hit = planImpact([ghost], shut, seal, closing);
  assert.equal(hit.actor, ghost);
  assert.equal(hit.type, "ram");
  assert.ok(Math.abs(shut + hit.delay - ghost.at) < 1e-7);
  assert.ok(hit.hold + closing > hit.delay);
});
test("The strike follows the leading ghost, its lane and its movement", () => {
  for (const [form, type] of [
    ["guard", "ram"],
    ["neck", "pound"],
    ["doll", "print"],
    ["teke", "claw"],
    ["crawler", "roof"],
  ]) {
    for (const lane of [-1, 1]) {
      const a = {
        kind: "G",
        at: 4,
        form,
        lane,
        crawl: form === "teke" || form === "crawler",
      };
      if (form === "crawler") a.entry = { type: "ceiling", side: lane };
      const next = { ...a, at: 4.4, lane: -lane };
      const strike = planImpact([a, next], 3, seal, closing, () => 0.1);
      assert.equal(strike.side, lane);
      assert.equal(strike.actor, a);
      assert.equal(strike.type, type);
      assert.ok(strike.hold + closing >= strike.delay + 0.7);
    }
  }
});
test("Impact movement decays and respects reduced motion", () => {
  for (const type of ["ram", "print", "claw", "roof", "pound", "short"]) {
    const strike = { type, side: -1, strength: 1.18 };
    assert.equal(impactFrame(strike, -0.01, false), null);
    assert.equal(impactFrame(strike, 2.3, false), null);
    assert.equal(impactFrame(strike, 2.25, false).fade, 0);
    for (let i = 0; i < 220; i++) {
      const age = i / 100;
      const frame = impactFrame(strike, age, false);
      assert.ok(Math.abs(frame.x) < 12 && Math.abs(frame.y) < 12);
      assert.ok(Math.abs(frame.flex) < 0.066 && Math.abs(frame.roll) < 0.011);
      if (age > 1.65) assert.ok(Math.abs(frame.x) + Math.abs(frame.y) < 0.01);
      const still = impactFrame(strike, age, true);
      for (const key of ["x", "y", "roll", "flex", "dim"])
        assert.ok(still[key] === 0);
    }
  }
});
test("Shaft sparks are occasional and do not delay the descent", () => {
  assert.equal(
    shaftFault(closing, () => 0.5),
    null,
  );
  assert.equal(
    shaftFault(closing, () => 0.1),
    null,
  );
  const fault = shaftFault(closing, () => 0.02);
  assert.ok(fault.delay > closing);
  assert.equal(fault.hold, 0);
  assert.equal(fault.actor, undefined);
});

test("Decimal deadlines exactly at the seal count as blocked", () => {
  assert.equal(blockedByDoor(4.56, 4, seal), true);
  assert.equal(blockedByDoor(4.55999, 4, seal), false);
  assert.equal(blockedByDoor(4.56, Infinity, seal), false);
  assert.ok(planImpact([{ kind: "G", at: 4.56, skin: 1 }], 4, seal, closing));
});

const { pullPose } = require("./abduction.js");
test("One upright ghost stays on the landing until CLOSE", () => {
  for (let i = 0; i < 200; i++) {
    const stops = route();
    const watchers = stops
      .flatMap((s) => s.actors)
      .filter((a) => a.watchAt != null);
    assert.equal(watchers.length, 1);
    const [a] = watchers;
    assert.ok(["doll", "neck"].includes(a.form));
    assert.equal(a.rushAt, undefined);
    assert.ok(a.watchAt > a.reveal && a.watchAt < a.at);
    assert.ok(!stops[1].actors.includes(a));
    assert.equal(planImpact([a], a.at - 0.65, seal, closing), null);
    for (const shut of [a.at - 0.65, a.at + 60]) {
      const d = planDeparture(
        [a],
        shut,
        seal,
        closing,
        { hits: 0, lastHit: false },
        () => 0,
      );
      assert.equal(d.type, "watch");
      assert.equal(d.stopAt, a.watchAt);
    }
  }
});
test("Most close calls are quiet, with a cooldown and two strikes per ride at most", () => {
  for (const rushAt of [undefined, 2]) {
    const a = { kind: "G", form: "wraith", at: 4, rushAt };
    const plan = (history, roll) =>
      planDeparture([a], 3, seal, closing, history, () => roll);
    let hits = 0;
    for (let i = 0; i < 100; i++) {
      const d = plan({ hits: 0, lastHit: false }, i / 100);
      if (d.type === "strike") hits++;
      else {
        assert.equal(d.type, "watch");
        assert.ok(d.stopAt < a.at);
      }
    }
    assert.equal(hits, rushAt ? 32 : 18);
    assert.equal(plan({ hits: 1, lastHit: true }, 0).type, "watch");
    assert.equal(plan({ hits: 1, lastHit: false }, 0).type, "strike");
    assert.equal(plan({ hits: 2, lastHit: false }, 0).type, "watch");
    assert.equal(
      planDeparture([a], 1, seal, closing, { hits: 0 }, () => 0).type,
      "leave",
    );
  }
});
test("A ghost can only drag the last stranded human after closure, with no strike", () => {
  const decide = (actors) =>
    planDeparture(actors, 4, seal, closing, { hits: 0 }, () => 0);
  const ghost = { kind: "G", at: 5.4, form: "doll" };
  const safe = { kind: "H", lane: 1, at: 4.559 };
  const missed = { kind: "H", lane: -1, at: 4.56 };
  assert.equal(decide([missed]).type, "leave");
  assert.equal(decide([safe, ghost]).type, "strike");
  assert.equal(decide([safe, { ...ghost, at: 4.5599 }]).type, "breach");
  for (const first of [safe, { ...safe, at: 4.56 }]) {
    for (const a of [ghost, { ...ghost, watchAt: 4.8 }]) {
      const d = decide([first, missed, a]);
      assert.equal(d.type, "drag");
      assert.equal(d.victim, missed);
      assert.equal(d.side, -1);
      assert.equal(d.hit, undefined);
      assert.equal(d.start, 4 + closing);
      assert.equal(pullPose(d.hold, false).alpha, 0);
    }
  }
});
test("The grip settles before the pull and the figures recede together", () => {
  for (const reduced of [true, false]) {
    assert.equal(pullPose(0, reduced).grip, 0);
    assert.equal(pullPose(0.62, reduced).grip, 1);
    assert.equal(pullPose(0.62, reduced).yank, 0);
    let last = 1;
    for (let i = 0; i <= 170; i++) {
      const p = pullPose(i / 100, reduced);
      assert.ok(p.depth >= last);
      assert.ok(p.alpha >= 0 && p.alpha <= 1);
      last = p.depth;
    }
    assert.ok(last > 3);
  }
  assert.ok(pullPose(0.85, true).lean < pullPose(0.85, false).lean);
});

test("One or two random residents notice a visible ghost, never a hidden one", () => {
  const counts = new Set(),
    skins = new Set(),
    sides = new Set(),
    floors = new Set();
  for (let i = 0; i < 300; i++) {
    let count = 0;
    for (const { actors, floor } of route()) {
      for (const a of actors) {
        if (a.kind !== "H" || !a.panic) continue;
        count++;
        const { notice, runAt, walkAt, side } = a.panic;
        const ghost = actors.at(-1);
        assert.equal(a.kind, "H");
        assert.equal(a, actors.at(-2));
        assert.equal(ghost.kind, "G");
        assert.ok(!ghost.entry || ghost.entry.type === "ceiling");
        assert.equal(side, -a.lane);
        assert.ok(notice > 0.94 && notice < runAt && runAt < a.at);
        assert.ok(a.panic.arrival < walkAt && walkAt + seal < ghost.at);
        assert.equal(
          a.at,
          a.panic.arrival + (a.trip ? 1 : 0) + (a.trip?.grab?.duration ?? 0),
        );
        assert.ok(a.at + seal < ghost.at);
        if (actors.length === 3) assert.ok(a.at - actors[0].at > 0.55);
        skins.add(a.skin);
        sides.add(side);
        floors.add(floor);
      }
    }
    counts.add(count);
  }
  assert.deepEqual(counts, new Set([1, 2]));
  assert.deepEqual(sides, new Set([-1, 1]));
  assert.equal(skins.size, 4);
  assert.ok(floors.size > 2);
});

test("Residents glance, stop, sprint with alternating feet and cross on their actual deadline", () => {
  for (let i = 0; i < 70; i++) {
    const a = { kind: "H", skin: i % 4, lane: i % 2 ? 1 : -1, at: 4.6 };
    startPanic(a);
    const { notice, runAt, walkAt, side } = a.panic;
    const pose = (t) => Gait.walk(a, t);
    assert.equal(pose(notice - 0.1).left, walkAt - (notice - 0.1));
    assert.equal(pose(notice - 0.1).frame, undefined);
    assert.equal(pose(notice + 0.05).frame, 0);
    assert.equal(pose(notice + 0.3).frame, 1);
    assert.equal(pose(notice + 0.3).flip, side > 0);
    assert.equal(pose(notice + 0.3).left, pose(runAt).left);
    assert.equal(Gait.step(a, notice + 0.3), Gait.step(a, runAt));
    assert.equal(pose(runAt).running, true);
    assert.ok(pose(runAt + 0.25).left - pose(runAt + 0.75).left > 0.84);
    assert.equal(pose(a.at).left, 0);
    let last = pose(notice - 0.01).left,
      foot,
      steps = 0;
    for (let time = notice; time < a.at; time += 0.01) {
      const m = pose(time);
      assert.ok(last >= m.left && last - m.left < 0.021);
      last = m.left;
      if (m.running && Gait.step(a, time) !== Gait.step(a, time - 0.01)) {
        assert.equal(m.frame, 3);
        assert.notEqual(m.flip, foot);
        foot = m.flip;
        steps++;
      }
    }
    assert.ok(steps >= 4);
    const ghost = { kind: "G", form: "doll", at: walkAt + 1.5 };
    const decide = (shut) =>
      planDeparture([a, ghost], shut, seal, closing, { hits: 0 }, () => 1);
    assert.equal(decide(a.at - seal).type, "drag");
    assert.equal(decide(a.at - seal + 0.01).type, "leave");
  }
});

function decoyPair(lane = 1, skin = 0) {
  return [
    { kind: "M", form: "mimic", lane, skin, at: 4.6, reveal: 2.95 },
    {
      kind: "G",
      form: "crawler",
      lane: -lane,
      crawl: true,
      at: 6.3,
      reveal: 0,
    },
  ];
}
test("A single 20% roll can replace only the MG mimic, never a passenger", () => {
  let admitted = 0;
  for (let i = 0; i < 100; i++) {
    const actors = decoyPair();
    feignPanic(actors, i / 100);
    if (actors[0].form === "grin") admitted++;
    else assert.deepEqual(actors, decoyPair());
  }
  assert.equal(admitted, 20);
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const stops = route();
    const actors = stops.flatMap((s) => s.actors);
    const fakes = actors.filter((a) => a.form === "grin");
    assert.ok(fakes.length <= 1);
    seen.add(fakes.length);
    assert.equal(actors.filter((a) => a.kind === "H").length, 13);
    if (!fakes.length) continue;
    const [fake] = fakes;
    const index = stops.findIndex((s) => s.actors[0] === fake);
    assert.ok(index >= 4);
    const [, pursuer] = stops[index].actors;
    assert.equal(pursuer.kind, "G");
    assert.ok(pursuer.at > fake.at + seal);
    assert.ok(!fake.watchAt && fake.kind === "M" && fake.panic);
  }
  assert.equal(seen.size, 2);
});
test("Panic mimic copies a living runner until close, then holds and lunges without a jump", () => {
  for (const lane of [-1, 1])
    for (let skin = 0; skin < 4; skin++) {
      const actors = decoyPair(lane, skin);
      feignPanic(actors, 0);
      const [a, other] = actors;
      const h = {
        ...a,
        form: undefined,
        kind: "H",
        at: a.panic.arrival,
        reveal: 0,
      };
      assert.ok(Math.abs(other.at - a.at - 1.7) < 1e-8);
      assert.ok(a.reveal - a.panic.runAt > 0.7);
      for (let t = 0; t < a.reveal; t += 0.015) {
        assert.deepEqual(Gait.walk(a, t), Gait.walk(h, t));
        assert.equal(Gait.step(a, t), Gait.step(h, t));
      }
      const pose = (t) => Gait.walk(a, t);
      assert.equal(pose(a.reveal).ghost, true);
      assert.ok(pose(a.reveal).left < 0.65);
      assert.equal(pose(a.reveal + 0.2).left, pose(a.reveal + 0.8).left);
      assert.equal(Gait.step(a, a.reveal + 0.2), Gait.step(a, a.reveal + 0.8));
      let prev = pose(a.reveal - 0.01).left;
      for (let t = a.reveal; t < a.at; t += 0.01) {
        const { left } = pose(t);
        assert.ok(left >= 0 && left <= prev && prev - left < 0.021);
        prev = left;
      }
      assert.ok(Math.abs(pose(a.at).left) < 1e-8);
      const outcome = (delay) =>
        planDeparture(
          actors,
          a.reveal + delay,
          seal,
          closing,
          { hits: 0 },
          () => 1,
        );
      assert.equal(outcome(0.96).type, "watch");
      assert.equal(outcome(0.961).type, "breach");
    }
});
function tripLanding(roll = 0, skin = 0, lane = 1) {
  const runner = { kind: "H", skin, lane, at: 4.5 };
  startPanic(runner);
  const ghost = {
    kind: "G",
    form: "teke",
    crawl: true,
    at: 5.82,
    rushAt: 4.5,
    lane: -lane,
  };
  const stop = { actors: [runner, ghost] };
  planTrip(stop, roll);
  return stop;
}
test("One fall per journey at most, preserving the 25% chance for a real runner", () => {
  let count = 0;
  for (let i = 0; i < 100; i++) {
    const stop = tripLanding(i / 100);
    if (stop.actors[0].trip) count++;
  }
  assert.equal(count, 25);
  const actors = decoyPair();
  feignPanic(actors, 0);
  planTrip({ actors }, 0);
  assert.ok(!actors[0].trip);
  const counts = new Set();
  for (let i = 0; i < 500; i++) {
    const stops = route();
    const falls = stops.filter((s) => s.actors.some((a) => a.trip));
    counts.add(falls.length);
    assert.ok(falls.length <= 1);
    assert.equal(stops.filter((s) => s.dimAt != null).length, 2 + falls.length);
    for (const s of falls) {
      const r = s.actors.at(-2),
        g = s.actors.at(-1);
      assert.ok(r.kind === "H" || (r.kind === "M" && r.form === "grin"));
      assert.ok(r.trip.start > r.panic.runAt);
      assert.ok(r.trip.start < s.dimAt && r.trip.land > s.dimAt);
      assert.ok(r.at - r.trip.end > 0.35);
      if (r.kind === "H")
        assert.ok(
          (g.at - r.at) / npcRate - seal >= (r.trip.grab ? 1.02 : 1.08999),
        );
      else {
        assert.ok((r.at - r.reveal) / npcRate - seal > 1.28);
        assert.ok(g.at > r.at + seal);
      }
      if (g.rushAt != null) assert.ok(g.rushAt >= r.at);
    }
  }
  assert.deepEqual(counts, new Set([0, 1]));
});
test("A stumble has a grounded pause between two runs, with no footsteps while down", () => {
  for (let skin = 0; skin < 4; skin++)
    for (const lane of [-1, 1]) {
      const [a] = tripLanding(0, skin, lane).actors;
      const { start, land, end } = a.trip;
      const pose = (t) => Gait.walk(a, t);
      assert.ok(pose(start - 0.01).running && pose(end + 0.01).running);
      assert.equal(pose(land).fall.pose, 2);
      assert.equal(pose(land).left, pose(land + 0.65).left);
      assert.equal(Gait.step(a, start), Gait.step(a, end - 0.001));
      assert.ok(Gait.step(a, a.at) > Gait.step(a, end));
      const seen = new Set();
      let left = pose(start - 0.01).left;
      for (let t = start; t < a.at; t += 0.01) {
        const m = pose(t);
        assert.ok(left >= m.left && left - m.left < 0.021 && m.left >= 0);
        if (t < end) {
          seen.add(m.fall.pose);
          assert.ok(!m.running && m.fall.progress >= 0 && m.fall.progress < 1);
        }
        left = m.left;
      }
      assert.equal(seen.size, 6);
      assert.ok(pose(a.panic.arrival).left > 0);
      assert.equal(pose(a.at).left, 0);
    }
});
test("Early departure respects recovery and the runner's revised boarding time", () => {
  const { actors } = tripLanding();
  const [a] = actors;
  const decide = (shut) =>
    planDeparture(actors, shut, seal, closing, { hits: 0 }, () => 1);
  const missed = decide(a.trip.land);
  assert.equal(missed.type, "drag");
  assert.equal(missed.victim, a);
  assert.ok(missed.start >= a.trip.end);
  assert.ok(missed.hold > missed.soundAt);
  assert.equal(decide(a.at - seal).type, "drag");
  assert.notEqual(decide(a.at - seal + 0.01).type, "drag");
  assert.equal(decide(a.at + 0.75).type, "watch");
  assert.equal(decide(a.at + 0.77).type, "breach");
});
test("Lamp fades ease back to normal, with no dimming in reduced motion", () => {
  assert.equal(lampDip(3, undefined, false), 0);
  assert.equal(lampDip(1.9, 2, false), 0);
  assert.equal(lampDip(3.6, 2, false), 0);
  assert.ok(lampDip(2.3, 2, false) > 0.95);
  let prev = 0;
  for (let i = 0; i <= 170; i++) {
    const t = 2 + i / 100,
      dip = lampDip(t, 2, false);
    assert.ok(dip >= 0 && dip <= 1 && Math.abs(dip - prev) < 0.06);
    assert.equal(lampDip(t, 2, true), 0);
    prev = dip;
  }
});

test("Only 7% of all rides allow the falling disguise, never alongside a real fall", () => {
  let fakes = 0,
    humans = 0;
  for (let mimic = 0; mimic < 100; mimic++) {
    for (let roll = 0; roll < 100; roll++) {
      const real = tripLanding(1);
      const fake = { actors: decoyPair() };
      feignPanic(fake.actors, mimic / 100);
      planTrip(real, roll / 100, fake);
      if (real.actors[0].trip) humans++;
      if (fake.actors[0].trip) {
        assert.equal(fake.actors[0].form, "grin");
        assert.equal(real.actors[0].trip, undefined);
        fakes++;
      }
    }
  }
  assert.equal(fakes, 700);
  assert.equal(humans, 2500);
});
test("The fallen mimic is indistinguishable until it raises its head, then sprints", () => {
  for (const lane of [-1, 1])
    for (let skin = 0; skin < 4; skin++) {
      const stop = { actors: decoyPair(lane, skin) };
      feignPanic(stop.actors, 0);
      planTrip(null, 0.4, stop);
      const [a, g] = stop.actors;
      const person = {
        ...a,
        kind: "H",
        form: undefined,
        reveal: 0,
        at: a.panic.arrival + 1,
      };
      const pose = (t) => Gait.walk(a, t);
      assert.ok(a.trip.land < a.reveal && a.reveal < a.trip.end);
      for (let t = 0; t < a.reveal; t += 0.01) {
        assert.deepEqual(pose(t), Gait.walk(person, t));
        assert.equal(Gait.step(a, t), Gait.step(person, t));
      }
      assert.equal(pose(a.reveal - 0.001).fall.pose, 2);
      assert.ok(pose(a.reveal).ghost);
      assert.equal(pose(a.reveal).fall.pose, 3);
      assert.equal(pose(a.trip.end).running, true);
      assert.equal(
        Gait.step(a, a.trip.start),
        Gait.step(a, a.trip.end - 0.001),
      );
      assert.ok(Gait.step(a, a.at) - Gait.step(a, a.trip.end) >= 3);
      let last = pose(a.reveal - 0.01).left;
      for (let t = a.reveal; t < a.at; t += 0.01) {
        const m = pose(t);
        assert.ok(
          m.ghost && m.left >= 0 && m.left <= last && last - m.left < 0.021,
        );
        if (m.fall) assert.ok(m.fall.pose >= 3 && m.fall.pose <= 5);
        last = m.left;
      }
      assert.equal(pose(a.at).left, 0);
      assert.ok(g.at > a.at + seal);
      const outcome = (delay) =>
        planDeparture(
          stop.actors,
          a.reveal + delay * npcRate,
          seal * npcRate,
          closing * npcRate,
          { hits: 0 },
          () => 1,
        );
      assert.equal(outcome(1.28).type, "watch");
      assert.equal(outcome(1.29).type, "breach");
    }
});
test("The slower NPC clock leaves door seal and full closure in real seconds", () => {
  assert.equal(npcRate, 0.8);
  assert.equal(seal, 0.56);
  assert.equal(closing, 0.78);
  const actors = decoyPair();
  feignPanic(actors, 0);
  const a = actors[0];
  const decide = (delay) =>
    planDeparture(
      actors,
      a.reveal + delay * npcRate,
      seal * npcRate,
      closing * npcRate,
      { hits: 0 },
      () => 1,
    );
  assert.equal(decide(1.34).type, "watch");
  assert.equal(decide(1.35).type, "breach");
  const [h, g] = tripLanding().actors;
  assert.ok((g.at - h.at) / npcRate - seal >= 1.08999);
});

test("An ankle grab needs a fallen human and Teke-Teke on the same landing", () => {
  for (const [kind, form, roll] of [
    ["M", "teke", 0],
    ["H", "doll", 0],
    ["H", "teke", 0.8],
  ]) {
    const s = tripLanding(roll);
    s.actors[0].kind = kind;
    s.actors[1].form = form;
    planGrab(s);
    assert.ok(!s.actors[1].grab);
  }
  for (let i = 0; i < 300; i++) {
    const stops = route();
    const grabs = stops.filter((s) => s.actors.at(-1)?.grab);
    assert.ok(grabs.length <= 1);
    for (const { actors } of grabs) {
      const runner = actors.at(-2),
        ghost = actors.at(-1);
      assert.equal(runner.kind, "H");
      assert.equal(ghost.form, "teke");
      assert.equal(ghost.grab, runner.trip.grab);
      assert.equal(ghost.lane, -runner.lane);
    }
    const pairs = stops.filter((s) => s.actors.length === 3);
    const staggered = pairs.filter(
      ({ actors: [first, second] }) =>
        (second.panic?.walkAt ?? second.at) - first.at > 1.3,
    );
    assert.equal(staggered.length, 1);
  }
});

test("The grip interrupts footsteps, the kick repels the pursuer, both resume at the planned depth", () => {
  for (const length of [0, 0.5, 1])
    for (const rush of [true, false]) {
      const s = tripLanding();
      s.floor = 32;
      const [a, g] = s.actors;
      if (!rush) delete g.rushAt;
      const arrival = a.at;
      planGrab(s, length, 0.5);
      const { start, release, duration } = g.grab;
      assert.equal(a.at, arrival + duration);
      assert.ok(a.trip.land < start && start < release && release < a.trip.end);
      for (let t = start; t < release; t += 0.037) {
        assert.ok(Gait.walk(g, t).holding);
        assert.ok(Gait.walk(a, t).fall.struggle >= 0);
        for (const actor of [a, g])
          assert.equal(Gait.step(actor, t), Gait.step(actor, start));
      }
      assert.ok(Gait.walk(g, release + 0.24).left > Gait.walk(g, release).left);
      assert.ok(Gait.walk(a, a.trip.end).running);
      for (const actor of [a, g]) {
        for (const t of [start, release, release + 0.24, a.trip.end, a.at]) {
          assert.ok(
            Math.abs(
              Gait.walk(actor, t + 1e-5).left - Gait.walk(actor, t - 1e-5).left,
            ) < 0.001,
          );
        }
        assert.ok(Math.abs(Gait.walk(actor, actor.at).left) < 1e-7);
      }
    }
});

const Recovery = require("./recovery.js");
test("The two actors share a single pose from ankle contact to the exact kick", () => {
  for (const length of [0, 0.5, 1]) for (const lane of [-1,1]) {
    const stop = tripLanding(0, 1, lane);
    stop.floor = 25;
    planGrab(stop, length, 0);
    const [runner, pursuer] = stop.actors;
    const {start, release} = pursuer.grab;
    for (const worker of [false, true]) {
      const at = t => Recovery.action(Gait.walk(runner,t).fall,worker,false,false);
      const poses = new Set();
      for (let i = 0; i < 100; i++) {
        const t = start + (release-start)*i/100;
        const p = at(t);
        assert.equal(p.paired, Gait.walk(pursuer,t).holding);
        assert.equal(p.sheet,worker ? "shiftFall" : "ankle");
        poses.add(p.frame);
      }
      assert.equal(poses.size,4);
      assert.ok(!at(start-.001).paired && !at(release).paired);
      assert.ok(at(release).lift > 0 && at(release+.4).lift < at(release).lift);
      assert.ok(Math.abs(at(runner.trip.end-.01).lift) < 1e-9);
      assert.ok(Gait.walk(runner, runner.trip.end).running);
    }
  }
  for (const soft of [true,false]) {
    const drag = t => Recovery.grip(t,soft).drag;
    assert.ok(drag(.30) > drag(.46) && drag(.71) > drag(.30));
    assert.ok(drag(.99) < drag(.71));
  }
});

test("Ankle, scramble and factory frames stay inside their sheets and fit narrow jambs", () => {
  for (const [sheet, count] of [["ankle",4],["scramble",4],["shiftFall",16]]) {
    const data = require("node:fs").readFileSync(require.resolve("./assets/"+sheet+".webp"));
    assert.equal(data.toString("ascii",8,16),"WEBPVP8X");
    assert.ok(data[20]&16);
    const width = data.readUIntLE(24,3)+1, height = data.readUIntLE(27,3)+1;
    for (let skin=0;skin<4;skin++) for (let i=0;i<count;i++) {
      const rect = Recovery.crop(sheet,skin,i);
      const [x,y,w,h] = rect;
      assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=width && y+h<=height);
      for (const aspect of [.36,.43,.69,1.1]) for (const center of [415,480,545]) {
        const p = Recovery.fitPair(center,190,rect,aspect);
        assert.ok(Math.abs(p.x-480)+p.size*w/h/2 < 300*aspect);
      }
    }
  }
});

test("A normal fall catches on palms and recovers, with the same costume until the first sprint", () => {
  const [runner] = tripLanding().actors;
  for (const worker of [false,true]) {
    const frames = new Set();
    for (let i=0;i<124;i++) {
      const {fall} = Gait.walk(runner,runner.trip.start+i/100);
      const p = Recovery.action(fall,worker,false,false);
      assert.equal(p.sheet==="shiftFall",worker);
      assert.ok(!p.paired);
      frames.add(p.sheet+p.frame);
    }
    assert.ok(frames.size >= (worker ? 8 : 10));
  }
});

test("Closing during a grip, after boarding and past the deadline has three distinct outcomes", () => {
  const windows = [];
  for (const floor of [2, 25, 49]) {
    const s = tripLanding();
    s.floor = floor;
    planGrab(s, 0.7, 0.5);
    const [a, g] = s.actors;
    const decide = (when) =>
      planDeparture(
        s.actors,
        when,
        seal * npcRate,
        closing * npcRate,
        { hits: 0 },
        () => 1,
      );
    const early = decide(g.grab.start);
    assert.equal(early.type, "drag");
    assert.equal(early.ankle, true);
    assert.equal(early.victim, a);
    assert.ok(early.start < g.grab.release);
    const deadline = g.at - seal * npcRate;
    const margin = (deadline - a.at) / npcRate;
    assert.ok(margin >= 1.02 && margin <= 1.46);
    windows.push(margin);
    for (const when of [a.at, deadline, deadline - 0.01]) {
      assert.ok(["watch", "leave"].includes(decide(when).type));
    }
    assert.equal(decide(deadline + 0.01).type, "breach");
  }
  assert.ok(windows[0] < windows[1] && windows[1] < windows[2]);
});

const { rideProgress, rideDuration, doorGlass } = require("./elevator.js");
const { hallBeat } = require("./ambience.js");

test("The slower lift keeps every floor visible, including on a long run", () => {
  for (const floors of [1, 2, 4, 9, 37, 49]) {
    const duration = rideDuration(floors);
    assert.ok(duration > 1.15 + 0.32 * floors);
    assert.equal(rideProgress(-1, duration), 0);
    assert.equal(rideProgress(duration + 1, duration), 1);
    assert.ok(Math.abs(rideProgress(duration / 2, duration) - 0.5) < 1e-10);
    const seen = new Set();
    let previous = 0;
    for (let time = 0; time <= duration; time += 0.08) {
      const position = floors * rideProgress(time, duration);
      assert.ok(position >= previous && position - previous <= 0.08 / 0.62);
      assert.ok(
        Math.abs(
          position + floors * rideProgress(duration - time, duration) - floors,
        ) < 1e-8,
      );
      seen.add(Math.round(position));
      previous = position;
    }
    assert.equal(seen.size, floors + 1);
    assert.ok(rideProgress(0.1, duration) < rideProgress(0.2, duration) / 3);
  }
});

test("Inspection panes expose the hall while leaving a solid lower door", () => {
  const { height, width, top, inset } = doorGlass;
  assert.ok(top > 0 && top + height < 540);
  assert.ok(width / 2 < 127 && width - 2 * inset > 138);
  assert.ok(top + inset < 45 && top + height - inset > 360);
  assert.ok(height - 2 * inset >= 340);
  assert.ok(540 - top - height >= 140);
});

test("The first leak lands after opening and the archive slip falls only once", () => {
  for (let floor = 2; floor <= 50; floor++) {
    for (let hall = 0; hall < 3; hall++) {
      const beat = (t) => hallBeat(hall, floor, t);
      assert.equal(beat(1).cycle, -1);
      assert.equal(beat(3).cycle, 0);
      assert.ok(beat(3).age > 0);
      if (hall === 1) assert.equal(beat(80).cycle, 0);
      else {
        const later = beat(3 + beat(3).period);
        assert.equal(later.cycle, 1);
        assert.ok(Math.abs(later.age - beat(3).age) < 1e-8);
      }
    }
  }
});

const {
  chapters: allChapters, targets,
  locationTile,
  dressRoute,
  progressLog,
} = require("./story.js");
const chapters = allChapters.slice(0, rescueTargets.length);
test("Six successive destinations each have eight unique corridors, their own lobby and a faster clock", () => {
  const locations = new Set();
  assert.equal(chapters.length, 6);
  for (const [n, c] of chapters.entries()) {
    assert.ok(n === 0 || c.rate > chapters[n - 1].rate);
    assert.equal(c.roles.length, c.height.length);
    for (let h = 0; h < 9; h++) locations.add(locationTile(n, h).join("-"));
    assert.notDeepEqual(locationTile(n, 3), locationTile(n, 0));
  }
  assert.equal(locations.size, 54);
});

test("All local casts reach their lobby with fair seals, door geometry and distinct roles", () => {
  for (const [chapter, building] of chapters.entries()) {
    for (let i = 0; i < 240; i++) {
      const stops = dressRoute(route(), chapter, (cards) => cards.reverse());
      const roles = new Set(),
        spirits = new Set();
      assert.deepEqual(
        new Set(stops.map((s) => s.hall)),
        new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]),
      );
      assert.equal(stops[0].floor, 50);
      assert.equal(stops.at(-1).floor, 1);
      for (const { actors, hall } of stops) {
        const last = actors.filter((a) => a.kind === "H").at(-1);
        const press = last
          ? last.at + 0.3 * building.rate
          : 1.3 * building.rate;
        const d = planDeparture(
          actors,
          press,
          seal * building.rate,
          closing * building.rate,
          { hits: 0 },
          () => 1,
        );
        assert.ok(!["drag", "breach"].includes(d.type));
        for (const a of actors) {
          if (a.role != null) {
            assert.ok(building.roles[a.role]);
            assert.ok(!a.panic);
            if (a.kind === "H") roles.add(a.role);
            else spirits.add(a.role);
          }
          if (a.kind === "M") {
            assert.equal(
              a,
              actors.find((n) => n.kind !== "H"),
            );
            assert.ok((a.at - a.reveal) / building.rate - seal > 0.96);
          }
          if (a.chair)
            assert.ok(
              chapter === 3 && a.kind === "H" && a.role >= 4 && !a.entry,
            );
          if (a.entry?.start != null) {
            assert.ok(hall === 0 || hall === 7);
            assert.deepEqual(
              [a.entry.sheet, a.entry.tile],
              locationTile(chapter, hall),
            );
            const [near, far, lintel, top, sill, bottom] = roomBounds(a.entry);
            assert.ok(near < far && lintel < top && sill > bottom);
            assert.ok(Number.isFinite(hingedLeaf(a.entry, 1).x));
          }
        }
      }
      assert.equal(roles.size, building.roles.length);
      assert.equal(spirits.size, 4);
    }
  }
});
test("Story progress unlocks in order, remembers personal bests and keeps the train locked after a low-scoring first bus circuit", () => {
  const progress = progressLog();
  progress.complete(1, 13);
  assert.equal(progress.unlocked(), 0);
  progress.complete(0, 12);
  progress.complete(0, 1);
  assert.equal(progress.unlocked(), 1);
  assert.equal(progress.best[0], 12);
  progress.complete(1, 13);
  assert.equal(progress.unlocked(), 2);
  assert.equal(progress.available(8), false);
  progress.complete(2, 15);
  progress.complete(8, 9);
  progress.complete(6, 13);
  assert.equal(progress.unlocked(), 6);
  assert.equal(progress.best.length, 17);
});

test("Each chapter has a distinct cabin and long windows inside each sliding door", () => {
  const { cabinModels } = require("./elevator.js");
  assert.equal(cabinModels.length, chapters.length);
  for (const key of [(c) => c.glass.shape, (c) => c.lamp, (c) => c.sway]) {
    assert.equal(new Set(cabinModels.map(key)).size, chapters.length);
  }
  for (const { glass, sway } of cabinModels) {
    const { width, height, top, inset } = glass;
    assert.ok(top > 4 && top + height + 4 < 540);
    assert.ok(height - 2 * inset >= 340);
    assert.ok(540 - top - height >= 140);
    assert.ok(width - 2 * inset >= 150);
    assert.ok(width / 2 + 4 < 127, "rim clears the centre seal");
    assert.ok(sway > 0 && sway < 1.5);
  }
});

test("Every lift has its own ballast, motor and arrival signal", () => {
  const { liftSounds } = require("./audio.js");
  assert.equal(liftSounds.length, chapters.length);
  for (const key of ["type", "buzz", "drive", "bell"]) {
    assert.equal(new Set(liftSounds.map((s) => s[key])).size, chapters.length);
  }
  for (const { joint, drive, buzz, flutter, hum, bell } of liftSounds) {
    assert.ok(joint >= 0.3 && joint < 1);
    assert.ok(
      [drive, buzz, flutter, hum, bell].every(
        (value) => Number.isFinite(value) && value > 0,
      ),
    );
  }
});

test("Corridors and lighting rotate, incident slots stay sparse and leave scripted scenes alone", () => {
  const sounds = new Set(),
    sides = new Set(),
    kinds = new Set();
  let seed = 3194;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function mix(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
  for (let c = 0; c < chapters.length; c++)
    for (let n = 0; n < 150; n++) {
      const stops = dressRoute(route(), c, mix, rand);
      let last = -3,
        cuts = 0,
        other = 0;
      const rooms = new Set();
      for (const [i, s] of stops.entries()) {
        if (s.floor === 1) {
          assert.equal(s.hall, 3);
          assert.ok(!s.incident);
          continue;
        }
        rooms.add(s.hall);
        assert.notEqual(s.hall, stops[i - 1]?.hall);
        assert.notEqual(s.light, stops[i - 1]?.light);
        assert.ok(
          roomTones[s.ambience].every((v) => Number.isFinite(v) && v > 0),
        );
        sounds.add(s.ambience);
        if (!s.incident) continue;
        kinds.add(s.incident.kind);
        sides.add(s.side);
        assert.ok(i >= 2 && i - last >= 3);
        last = i;
        assert.equal(s.dimAt, undefined);
        assert.ok(
          !s.actors.some((a) => a.panic || a.entry || a.trip || a.grab),
        );
        assert.ok(s.incident.at > 1 && s.incident.at < 1.8);
        if (s.incident.kind === "blackout") cuts++;
        else other++;
      }
      assert.equal(rooms.size, 8);
      assert.ok(cuts <= 1 && other <= 1);
    }
  assert.equal(sounds.size, Object.keys(roomTones).length);
  assert.deepEqual(sides, new Set([-1, 1]));
  assert.deepEqual(kinds, new Set(["blackout", "knock", "shadow", "signal"]));
});
test("The full power cut preserves the NPC clock across dropped frames", () => {
  const {
    outageStep,
    outageDarkness,
    outageDuration,
  } = require("./ambience.js");
  for (const hz of [12, 30, 60, 144]) {
    let time = 0,
      elapsed = 0;
    for (let frame = 1; frame <= hz * 6; frame++) {
      ({ time, elapsed } = outageStep(time, 1 / hz, elapsed, 1.27));
      const wall = frame / hz;
      assert.ok(Math.abs(time + elapsed - wall) < 1e-8);
      if (wall > 1.27 && wall < 1.27 + outageDuration)
        assert.ok(Math.abs(time - 1.27) < 1e-8);
    }
    assert.equal(elapsed, outageDuration);
    assert.ok(Math.abs(time - (6 - outageDuration)) < 1e-8);
  }
  assert.equal(outageDarkness(0), 0);
  assert.ok(outageDarkness(0.14) > outageDarkness(0.29));
  for (let i = 54; i <= 174; i++) assert.ok(outageDarkness(i / 100) > 0.99999);
  assert.equal(outageDarkness(outageDuration), 0);
});

const { storyEnding } = require("./story.js");
const {
  directRoute,
  scareFamily,
  stageTail,
  cutOutcome,
  floorPace,
  stageCut,
  stageTrick,
  stagePursuit,
  stageApproach,
  borrowFace,
  reaction,
} = require("./pacing.js");
test("All three endings use the latest completed runs, including zero survivors", () => {
  const store = new Map();
  const old = global.localStorage;
  global.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  };
  try {
    const previous = [13, 13, 15, 17, 20];
    store.set("pleaseopen.chapters.1", JSON.stringify(previous));
    const bus={best:0}, rail={best:0};
    const log = progressLog(bus,rail);
    assert.ok(!log.available(5));
    assert.equal(log.unlocked(), 8);
    assert.deepEqual(log.latest, [...previous,...Array(targets.length-previous.length).fill(null)]);
    log.complete(8, 0);
    assert.equal(storyEnding(log.latest), null);
    assert.equal(storyEnding([13, 13, 13, 13]), null);
    assert.equal(progressLog().unlocked(), 6);
    assert.equal(storyEnding(log.latest), null);
    log.complete(6, 24);
    assert.equal(storyEnding(log.latest), null);
    bus.best=25;
    rail.best=32;
    log.complete(12,18);
    log.complete(13,44);
    log.complete(5,22);
    log.complete(9, 26);
    assert.equal(storyEnding(log.latest), null);
    log.complete(10, 28);
    assert.equal(storyEnding(log.latest), null);
    log.complete(11, 25);
    log.complete(17,35);
    log.complete(18,30);
    log.complete(14,18);
    assert.equal(storyEnding(log.latest),null);
    log.complete(15,30);
    assert.equal(storyEnding(log.latest),null);
    log.complete(16,20);
    assert.equal(storyEnding(log.latest).title, "True Ending");
    log.complete(0, 12);
    assert.equal(storyEnding(progressLog().latest).title, "Normal Ending");
    assert.equal(progressLog().best[0], 13);
    log.complete(0, 0);
    log.complete(1, 0);
    log.complete(2, 2);
    log.complete(5, 11);
    log.complete(6, 12);
    log.complete(9, 13);
    log.complete(10, 14);
    log.complete(11, 13);
    log.complete(12,9);
    log.complete(13,22);
    log.complete(14,9);
    log.complete(15,15);
    log.complete(17,17);
    log.complete(16,10);
    log.complete(18,15);
    assert.equal(storyEnding(log.latest).total, 199);
    assert.equal(storyEnding(log.latest).title, "Normal Ending");
    log.complete(2, 1);
    assert.equal(storyEnding(progressLog().latest).title, "Bad Ending");
    for (let i = 0; i < allChapters.length; i++) log.complete(i, 0);
    assert.equal(storyEnding(progressLog().latest).total, 0);
    // The epilogue uses only the first 24 seats. Progress needs a second circuit.
    assert.ok(!progressLog().available(7));
    assert.ok(progressLog({best:25}).available(7));
    const saved=JSON.parse(store.get("pleaseopen.chapters.2"));
    delete saved.latest;
    store.set("pleaseopen.chapters.2",JSON.stringify(saved));
    assert.deepEqual(progressLog().latest, targets);
  } finally {
    if (old) global.localStorage = old;
    else delete global.localStorage;
  }
});
test("Floor pressure increases at every boundary, with real seconds reserved after a cut", () => {
  assert.deepEqual(reaction, [2.5, 2.2, 1.9, 1.6, 1.3, 1.16]);
  const rolls = Array.from({ length: 100 }, (_, i) =>
    cutOutcome((i + 0.5) / 100),
  );
  assert.deepEqual(
    ["quiet", "charge", "runner", "stare"].map(
      (k) => rolls.filter((a) => a === k).length,
    ),
    [40, 30, 20, 10],
  );
  for (let c = 0; c < chapters.length; c++) {
    let prev = 0;
    for (const floor of [40, 39, 29, 19, 9]) {
      const pace = floorPace(c, floor);
      assert.ok(pace.rate > prev);
      prev = pace.rate;
      if (c > 0) assert.ok(pace.rate > floorPace(c - 1, floor).rate);
      for (const kind of ["runner", "charge", "stare"]) {
        const a = {
          kind: kind === "runner" ? "H" : "M",
          at: 4.25,
          skin: 0,
          role: 0,
          reveal: 0,
        };
        const s = {
          ...pace,
          actors: [a],
          incident: { kind: "blackout", at: 1.21 },
        };
        stageCut(s, c, kind, seal);
        const start = a.act.start;
        assert.ok(
          Gait.walk(a, start - 0.01).left > Gait.walk(a, start + 0.01).left,
        );
        assert.equal(Gait.walk(a, start + 0.01).running, kind !== "stare");
        if (kind === "stare") assert.ok(a.watchAt < a.at);
        if (kind === "charge") {
          assert.ok(
            blockedByDoor(
              a.at,
              start + reaction[c] * pace.rate,
              seal * pace.rate,
            ),
          );
          assert.ok(
            !blockedByDoor(
              a.at,
              a.at - seal * pace.rate + 0.001,
              seal * pace.rate,
            ),
          );
        }
      }
    }
  }
});
test("Rare approaches stop, disappear, turn or wait for the last passenger", () => {
  for (const kind of ["brake", "blink", "backward", "late"]) {
    const a = { kind: "G", skin: 1, role: 1, at: 5 },
      human = { kind: "H", at: 3.4 };
    const s = { actors: [human, a], ...floorPace(4, 5) };
    stageTrick(s, a, kind, seal);
    const { start, launch } = a.act;
    const pose = (u) => Gait.walk(a, start + u * (launch - start));
    assert.ok(start > human.at);
    assert.ok(a.at - launch > (seal + 1) * s.rate);
    assert.ok(pose(1.02).running);
    if (kind === "late")
      assert.ok(pose(-1).hidden && pose(0.5).hidden && !pose(0.94).hidden);
    if (kind === "blink")
      assert.ok(
        !pose(0).hidden && pose(0.5).hidden && pose(1).left < pose(0.1).left,
      );
    if (kind === "brake") assert.ok(pose(0.72).still && pose(0.72).tilt > 0.5);
    if (kind === "backward")
      assert.ok(pose(0.1).rear && pose(0.6).turnBack > 0 && !pose(1).rear);
  }
});
test("Every route preserves its rescue target, spaces threats and varies scares", () => {
  for (let c = 0; c < chapters.length; c++)
    for (let n = 0; n < 350; n++) {
      const reduced = n % 2 === 0;
      const stops = directRoute(
        dressRoute(route(c), c, (items) => items.reverse()),
        c,
        seal,
        reduced,
      );
      let people = 0,
        cuts = 0,
        tricks = 0;
      const reflections = stops.filter((s) => s.actors[0]?.falseReflection);
      assert.ok(reflections.length <= 1);
      for (const s of reflections) {
        const [a] = s.actors;
        assert.ok(stops.indexOf(s) >= 4 && s.actors.length === 1);
        assert.ok(!s.scare && !s.incident && s.dimAt == null);
        assert.ok(!a.entry && !a.approach && !a.act && !a.seat && !a.trail);
        assert.equal(a.kind, "M");
        assert.ok(a.role >= 0 && a.role < 4);
      }
      const tails = stops.filter((s) => s.actors.at(-1)?.tail);
      assert.ok(tails.length <= Number(c >= 2));
      for (const s of tails) {
        const a = s.actors.at(-1);
        assert.ok(!s.incident && s.dimAt == null);
        assert.equal(a.tail.lead, s.actors.at(-2));
        assert.equal(a.tail.lead.kind, "H");
        assert.ok(!a.act && !a.entry && !a.grab && !a.trail && !a.seat);
        assert.ok(Number.isFinite(Gait.walk(a, a.rushAt).left));
      }
      const trails = stops.filter((s) => s.actors[0]?.trail);
      assert.ok(trails.length <= 1);
      for (const s of trails) {
        assert.ok(stops.indexOf(s) >= 4);
        assert.equal(s.actors.length, 1);
        assert.ok(!s.incident && s.dimAt == null);
        const [a] = s.actors;
        assert.equal(a.kind, "G");
        if (c === 5) assert.ok(a.mask && a.role != null);
        else assert.equal(a.role, undefined);
        assert.ok(!a.act && !a.entry && !a.seat);
      }
      const seats = stops.filter((s) => s.actors[0]?.seat);
      for (const s of seats) {
        assert.ok(c >= 2 && stops.indexOf(s) >= 4);
        assert.equal(s.actors.length, 1);
        const [a] = s.actors;
        assert.equal(a.role, c === 3 ? 3 : 1);
        assert.ok(!a.entry && !a.act && !a.panic && !a.watchAt);
        assert.ok(!s.incident && s.dimAt == null);
        assert.ok(Number.isFinite(a.at));
      }
      for (const s of stops) {
        if (s.incident?.kind === "blackout") cuts++;
        let last = 0,
          ghost = false;
        for (const a of s.actors) {
          if (a.kind === "H") {
            people++;
            assert.ok(!ghost);
            assert.ok(a.at > last);
            last = a.at;
          } else {
            ghost = true;
            if (last && a.watchAt == null)
              assert.ok((a.at - last) / s.rate > seal + 0.54);
          }
          if (a.act?.launch != null) {
            tricks++;
            assert.ok(!s.incident);
            assert.equal(s.dimAt, undefined);
            assert.ok(stops.indexOf(s) >= 3 && s.tier > 0);
            assert.ok(
              !s.actors.some((n) => n.entry || n.trip || n.chair || n.grab),
            );
          }
          if (reduced)
            assert.ok(
              !["blink", "vanish", "charge", "runner", "stare"].includes(
                a.act?.kind,
              ),
            );
          if (a.act) assert.ok(!a.entry && !a.panic && !a.trip && !a.grab);
        }
      }
      assert.equal(people, rescueTargets[c]);
      const gestures = new Set();
      let slipped = 0, borrowed = 0, lastGesture = -2;
      for (const [i, s] of stops.entries()) {
        for (const a of s.actors) {
          if (!a.approach) continue;
          assert.ok(i >= 3 && i - lastGesture > 1);
          assert.ok(!s.incident && !s.scare && s.dimAt == null);
          assert.ok(!a.panic && !a.act && !a.seat && !a.entry && a.role != null);
          const key = a.kind + a.approach.gesture;
          assert.ok(!gestures.has(key));
          gestures.add(key);
          lastGesture = i;
          if (a.approach.slip != null) {
            assert.ok(!reduced && c >= 2 && ++slipped <= 1);
          }
          if (a.approach.borrow) assert.ok(c >= 2 && ++borrowed <= 1);
          if (a.kind === "M") {
            assert.ok((a.at - a.reveal) / s.rate - seal >= 0.8 - 1e-9);
            assert.ok(s.actors.every(n => n.kind !== "H" || n.at < a.reveal));
          }
        }
      }
      const specials = stops.filter(s => s.scare);
      assert.equal(specials.length,tricks+tails.length);
      assert.ok(cuts<=1 && specials.length <= c+1);
      assert.equal(new Set(specials.map(s=>scareFamily(s.scare))).size,specials.length);
      for(const s of specials){
        const i=stops.indexOf(s);
        for(const other of [stops[i-1],stops[i+1]]){
          assert.ok(!other.scare && other.incident?.kind!=="blackout");
          assert.ok(!other.actors.some(a=>a.seat||a.trail||a.grab||a.trip));
        }
      }
    }
});

function pursuitScene(kind, chapter = 4, floor = 5) {
  const h = { kind: "H", at: 4.3, lane: 1, skin: 0 };
  const a = { kind: "G", lane: -1, skin: 1 };
  if (kind === "chase") startPanic(h);
  const s = { ...floorPace(chapter, floor), actors: [h, a] };
  stagePursuit(s, kind, chapter, seal);
  const { start, launch } = a.act;
  const pose = (f) => Gait.walk(a, start + f * (launch - start));
  return { h, a, s, pose };
}
test("The last passenger covers the spirit until the boarding turn", () => {
  const { h, a, s, pose } = pursuitScene("shadow");
  assert.equal(h.at, a.act.start);
  assert.equal(h.lane, pose(-1).lane);
  assert.equal(pose(-1).cover, 1);
  assert.ok(pose(-1).left > a.act.launch - h.at);
  assert.ok(pose(0.5).lane > 0 && pose(0.5).cover < 1);
  assert.equal(pose(1).cover, 0);
  assert.ok(pose(1).left < 1);
  assert.ok(boardingPose(h, (a.act.launch - h.at) / s.rate).offset < -100);
});
test("The sprint closes on the last runner without crossing or jumping", () => {
  const { h, a, pose } = pursuitScene("chase");
  assert.ok(a.rushAt < h.panic.runAt);
  assert.equal(a.act.launch, h.at);
  let prevGap = Infinity;
  let steps = 0;
  for (let i = 0; i <= 120; i++) {
    const now = a.rushAt + (i / 120) * (h.at - a.rushAt);
    const m = Gait.walk(a, now);
    const gap = m.left - Gait.walk(h, now).left;
    assert.ok(m.running && !m.hidden && gap > 0 && gap <= prevGap + 1e-8);
    if (i) assert.ok(prevGap - gap < 0.04);
    prevGap = gap;
    if (i && Gait.step(a, now) !== Gait.step(a, now - (h.at - a.rushAt) / 120))
      steps++;
  }
  assert.ok(steps >= 4 && steps <= 6);
  assert.ok(pose(1).left < 1 && pose(0).lane * h.lane < 0);
});
test("Two disappearances alternate sides and finish close enough to fill the doorway", () => {
  const { h, a, pose } = pursuitScene("vanish");
  assert.ok(
    !pose(-0.1).hidden &&
      pose(0.1).hidden &&
      !pose(0.4).hidden &&
      pose(0.8).hidden,
  );
  assert.ok(pose(0.4).lane * pose(1).lane < 0);
  assert.ok(pose(-0.1).left > pose(0.4).left && pose(0.4).left > pose(1).left);
  assert.ok(pose(1).left < 0.7 && !pose(1).hidden && a.act.launch > h.at);
});
test("A timely close saves the passenger in all three attacks, a late press lets the spirit in", () => {
  for (const kind of ["shadow", "chase", "vanish"]) {
    let previousChapter = Infinity;
    for (let c = 0; c < chapters.length; c++) {
      let last = Infinity;
      for (const floor of [39, 29, 19, 9]) {
        const { h, a, s } = pursuitScene(kind, c, floor);
        const press = a.at / s.rate - seal;
        const margin = press - a.act.launch / s.rate;
        assert.ok(margin >= 0.76 - 1e-9 && margin < last);
        last = margin;
        assert.ok(press > h.at / s.rate);
        assert.ok(!blockedByDoor(h.at / s.rate, press, seal));
        assert.ok(blockedByDoor(a.at / s.rate, press, seal));
        assert.ok(!blockedByDoor(a.at / s.rate, press + 0.01, seal));
        assert.ok(Math.abs(Gait.walk(a, a.at).left) < 1e-8);
      }
      assert.ok(c === 5 ? Math.abs(last - previousChapter) < 1e-9 : last < previousChapter);
      previousChapter = last;
    }
  }
});

test("Seated encounters use separate chapter, identity and attack rolls", () => {
  const roll = (chapter, ...values) => planSeat(chapter, () => values.shift());
  for (const [c, chance] of [0, 0, 0.25, 0.45, 0.65, 0.72].entries()) {
    assert.equal(roll(c, chance), null);
    if (!chance) continue;
    const h = roll(c, chance - 0.001, 0.499, 0);
    const leap = roll(c, 0, 0.5, 0.499, 0);
    const crawl = roll(c, 0, 0.999, 0.5, 0);
    assert.equal(h.kind, "H");
    assert.equal(h.seat.attack, null);
    assert.equal(leap.kind, "M");
    assert.equal(leap.seat.attack, "leap");
    assert.equal(crawl.kind, "M");
    assert.equal(crawl.seat.attack, "crawl");
    for (const a of [h, leap, crawl]) {
      assert.equal(a.seat.turn, 0.94 + 1.5);
      assert.equal(a.seat.face, h.seat.turn + 1.1);
      assert.equal(Gait.step(a, a.seat.launch), Gait.step(a, 0));
      assert.ok(blockedByDoor(a.at, 0.94, seal));
    }
    assert.equal(Gait.step(leap, leap.at), 0);
    assert.equal(Gait.step(crawl, crawl.at), 4);
    assert.ok(Gait.step(h, h.at) > 0);
  }
});

test("Seated ghosts allow a full decision window in real seconds before sealing", () => {
  for (const c of [2, 3, 4, 5]) {
    for (const floor of [45, 39, 29, 19, 9]) {
      for (const attack of [0, 0.5]) {
        const rolls = [0, 0.5, attack, 0.99];
        const a = planSeat(c, () => rolls.shift());
        const [s] = directRoute(
          [{ floor, actors: [a] }, { floor: 1, actors: [] }],
          c, seal, false,
        );
        assert.equal(a.reveal, a.seat.face);
        assert.ok(a.seat.turn < a.reveal && a.reveal < a.rushAt);
        const press = a.reveal / s.rate + [1.3, 1, 0.8, 0.76][c - 2];
        const close = (t) =>
          planDeparture(
            [a], t * s.rate, seal * s.rate, closing * s.rate,
            { hits: 0, lastHit: false }, () => 0,
          );
        assert.equal(close(0.94).type, "leave");
        assert.equal(close(press).type, "strike");
        assert.equal(close(press).hit.type, a.crawl ? "claw" : "ram");
        assert.equal(close(press + 0.001).type, "breach");
      }
    }
  }
});

test("Seated passengers can be left behind or board with the ordinary walk", () => {
  for (const c of [2, 3, 4, 5]) {
    const a = planSeat(c, () => 0);
    const stops = [{ floor: 17, actors: [a] }, { floor: 1, actors: [] }];
    const [s] = directRoute(stops, c, seal, false);
    assert.ok(blockedByDoor(a.at, 0.94 * s.rate, seal * s.rate));
    assert.ok(!blockedByDoor(a.at, a.at, seal * s.rate));
    assert.equal(boardingPose(a, -0.01), null);
    assert.equal(boardingPose(a, 0).opacity, 1);
    assert.equal(Gait.walk(a, a.at).left, 0);
    assert.equal(Gait.walk(a, a.seat.launch).left, 0.9);
  }
});

const { seatedPose } = require("./seated.js");
test("Every seated identity shares the turn and reveals on the same cue", () => {
  for (const c of [2, 3, 4, 5]) {
    const poses = new Set();
    for (const attack of [null, "leap", "crawl"]) {
      const rolls = [0, attack ? 0.5 : 0, attack === "crawl" ? 0.5 : 0, 0];
      const a = planSeat(c, () => rolls.shift());
      const { turn, face, launch } = a.seat;
      const sample = (time) => {
        const pose = seatedPose(a, time);
        poses.add(pose);
        return pose;
      };
      assert.deepEqual(
        [0, turn, (turn + face) / 2, face - 1e-6].map(sample),
        [0, 1, 2, 3],
      );
      assert.equal(sample(face), attack ? 8 : 4);
      for (let i = 1; i < 100; i++) {
        const pose = sample(face + ((launch - face) * i) / 100);
        assert.ok(attack ? pose >= 8 && pose <= 10 : pose >= 4 && pose <= 7);
      }
      if (attack) {
        const sequence = Array.from({ length: 8 }, (_, i) =>
          sample(launch + ((a.at - launch) * (i + 0.5)) / 8),
        );
        assert.deepEqual(
          sequence,
          a.crawl ? [12, 13, 14, 15, 12, 13, 14, 15] : Array(8).fill(11),
        );
      }
    }
    assert.equal(poses.size, 16);
  }
});

test("Wet steps alternate, grow nearer and leave time to seal the lift", () => {
  for (const [c, chance] of [0.2, 0.25, 0.3, 0.35, 0.4, 0.46].entries()) {
    assert.equal(footprintGhost(c, () => chance), null);
    const a = footprintGhost(c, () => chance - 0.001);
    assert.equal(a.trail.length, 8);
    assert.ok(a.trail[0].at > 0.94);
    for (let i = 1; i < a.trail.length; i++) {
      const prev = a.trail[i - 1], next = a.trail[i];
      assert.equal(next.side, -prev.side);
      assert.ok(next.at > prev.at && next.at < a.at);
      assert.ok(next.y > prev.y && next.size > prev.size);
      assert.ok(next.distance < prev.distance);
      assert.ok(stepMix(next.distance, next.side).gain > stepMix(prev.distance, prev.side).gain);
    }
    for (const floor of [43, 35, 29, 16, 2]) {
      const { rate } = floorPace(c, floor);
      const lastPress = a.at / rate - seal;
      assert.ok(lastPress - a.trail[4].at / rate > 0.75);
      const close = (at) => planDeparture(
        [a], at * rate, seal * rate, closing * rate,
        { hits: 0, lastHit: false }, () => 0,
      );
      assert.equal(close(0.94).type, "leave");
      assert.equal(close(lastPress).type, "leave");
      assert.equal(close(lastPress + 0.001).type, "breach");
    }
  }
});

const languages = require("./languages.js");
test("All six languages cover every menu, control and story field", () => {
  const html = require("node:fs").readFileSync(require.resolve("./index.html"), "utf8");
  const keys = [...html.matchAll(/data-(?:text|label)="(\w+)"/g)].map((m) => m[1]);
  const options = [...html.matchAll(/<option value="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(options, ["id", "ms-MY", "en", "ja", "zh-Hans", "ko"]);
  assert.deepEqual(Object.keys(languages), options);
  function check(value, reference, path) {
    assert.equal(typeof value, typeof reference, path);
    if (typeof value === "object") {
      assert.deepEqual(Object.keys(value).sort(), Object.keys(reference).sort(), path);
      for (const key of Object.keys(reference))
        check(value[key], reference[key], path + "." + key);
    } else {
      const line = typeof value === "function" ? value(1, 2) : value;
      assert.ok(line.trim(), path);
      assert.doesNotMatch(line, /undefined|NaN/, path);
      assert.equal(line.split("**").length % 2, 1, path);
    }
  }
  for (const code of options) {
    const pack = languages[code];
    check(pack, languages.id, code);
    for (const key of keys) assert.equal(typeof pack[key], "string", key);
    assert.equal(pack.chapters.length, allChapters.length);
    assert.equal(pack.voices.length, allChapters.length);
    assert.doesNotMatch(JSON.stringify(pack), /sora|ソラ/i);
    for(const [i,site] of pack.chapters.entries()){
      if (i === 8) {
        assert.ok(pack.shop.enter && site.warning && site.intro && site.waiting && site.outside);
        continue;
      }
      if (i === 7) {
        assert.ok(pack.rail.enter && pack.rail.open && pack.rail.close && site.warning && site.intro);
        continue;
      }
      assert.ok(site.waiting && site.outside && site.outside!==site.waiting);
      assert.ok(pack.capacity(allChapters[i].target).includes(String(allChapters[i].target)));
    }
    pack.chapters.forEach((c, i) => assert.equal(c.roles.length, allChapters[i].height.length));
    assert.match(pack.record(7, 11), /7.*11/);
    assert.match(pack.destination(42), /42/);
  }
});

test("Simplified Chinese and Korean cover chapter locks, urgent actions and endings", () => {
  for (const [code, script] of [["zh-Hans", /\p{Script=Han}/u], ["ko", /\p{Script=Hangul}/u]]) {
    const pack = languages[code];
    for (const label of [pack.start, pack.locked, pack.shop.slide, pack.shop.tail(3),
      pack.rail.tap(false, 6), pack.bus.terminal, pack.strain(4), pack.lost,
      ...pack.chapters.flatMap(c => [c.name, c.intro, c.warning, ...c.roles]),
      ...pack.voices, ...pack.endings.flatMap(e => [e.title, e.voice, e.last])]) {
      assert.match(label, script);
    }
    assert.match(pack.finishShop(pack.chapter("03"), pack.chapters[8].name), /03.*06:00/);
    for (const [target, site, bus] of [[20, 4, true], [25, 3, false]]) {
      const name = pack.chapters[site].name;
      const goal = pack.journey(target, name, bus);
      assert.ok(goal.includes(String(target)) && goal.includes(name));
    }
  }
});

test("Translation preserves the three endings, rescue thresholds and film frames", () => {
  for (const pack of Object.values(languages)) {
    assert.equal(storyEnding([13, 13, 13, 13], pack), null);
    for (const [counts, index] of [
      [[13, 13, 12, 11, 0, 0, 12, 13, 14, 13, 9, 22, 9, 15, 10, 17, 15], 0],
      [[13, 13, 13, 11, 0, 0, 12, 13, 14, 13, 9, 22, 9, 15, 10, 17, 15], 1],
      [[13, 13, 15, 17, 20, 22, 23, 26, 28, 25, 18, 44, 18, 30, 20, 35, 30], 1],
      [[13, 13, 15, 17, 20, 22, 24, 26, 28, 25, 18, 44, 18, 30, 20, 35, 30], 2],
    ]) {
      const ending = storyEnding(counts, pack);
      assert.equal(ending.index, index);
      assert.equal(ending.time, ["23.46", "06.31", "06.32"][index]);
      assert.equal(ending.title, pack.endings[index].title);
      assert.equal(ending.voice, pack.endings[index].voice);
      assert.equal(ending.last, pack.endings[index].last);
    }
  }
});

const { planHaunting, startHaunting, hauntingFrame } = require("./haunting.js");

function hauntingRoute() {
  return [50, 46, 41, 37, 33, 28, 22, 14, 8, 1].map((floor, i) => ({
    floor,
    actors: i === 9 ? [] : [i === 3 || i === 6
      ? { kind: "G", role: 1, lane: -1 }
      : { kind: "H" }],
  }));
}

test("Cabin sightings become more likely in each subsequent chapter", () => {
  for (const [chapter, chance] of [24, 30, 36, 46, 56, 64].entries()) {
    const stops = hauntingRoute();
    stops[0].chapter = chapter;
    let sightings = 0;
    for (let i = 0; i < 100; i++) {
      if (planHaunting(stops, false, () => i / 100)) sightings++;
    }
    assert.equal(sightings, chance);
  }
});

test("Cabin events share one rare draw, skip tutorials and respect reduced motion", () => {
  const stops = hauntingRoute();
  const before = structuredClone(stops);
  const counts = { reflection: 0, follower: 0, none: 0 };
  for (let i = 0; i < 100; i++) {
    const plan = planHaunting(stops, false, () => i / 100);
    counts[plan?.kind ?? "none"]++;
    if (!plan) continue;
    assert.ok(plan.index >= 2 && plan.index < stops.length - 2);
    const s = stops[plan.index];
    if (plan.kind === "reflection") assert.ok(s.actors.every((a) => a.kind === "H"));
    else assert.equal(plan.actor, s.actors[0]);
  }
  assert.deepEqual(counts, { reflection: 18, follower: 18, none: 64 });
  assert.equal(planHaunting(stops, true, () => 0), null);
  assert.deepEqual(stops, before);
});

test("The visitor on the pane is the blocked ghost and can only return on a threatening floor", () => {
  const stops = hauntingRoute();
  const follow = () => planHaunting(stops, false, () => 0.2);
  const plan = follow();
  assert.equal(plan.index, 3);
  assert.equal(plan.actor, stops[3].actors[0]);
  assert.equal(plan.side, -1);
  assert.equal(plan.echo, 6);
  stops[6].actors = [{ kind: "H" }];
  assert.equal(follow().echo, null);
  stops[4].incident = { kind: "blackout" };
  assert.equal(follow(), null);
  delete stops[4].incident;
  for (const field of ["trail", "seat", "act", "trip", "grab"]) {
    stops[3].actors[0][field] = {};
    assert.equal(follow(), null);
    delete stops[3].actors[0][field];
  }
  stops[4].floor = 35;
  assert.equal(follow(), null);
});

test("Strikes, abductions, faults, breaches and unrevealed mimics cancel the entire haunting", () => {
  const plan = planHaunting(hauntingRoute(), false, () => 0.25);
  for (const type of ["strike", "drag", "breach"])
    assert.equal(startHaunting(plan, { type }, null, 4, 3), null);
  const leave = { type: "leave" };
  assert.equal(startHaunting(plan, leave, { type: "short" }, 4, 3), null);
  assert.equal(startHaunting(plan, leave, null, rideDuration(2), 3), null);
  const mimic = { ...plan, actor: { kind: "M", reveal: 3.1 } };
  assert.equal(startHaunting(mimic, leave, null, 4, 3), null);
  assert.ok(startHaunting(mimic, leave, null, 4, 3.2));
});

test("A haunting fits in the closed-door ride and cannot leak into another stop", () => {
  for (const roll of [0, 0.2]) {
    const plan = planHaunting(hauntingRoute(), false, () => roll);
    const i = plan.index;
    assert.equal(hauntingFrame(plan, i, 1), null);
    for (const floors of [3, 4, 9, 22]) {
      const duration = rideDuration(floors);
      const event = startHaunting({ ...plan, offset: 1 }, { type: "watch" }, null, duration, 4);
      assert.ok(event.start >= 0.6);
      assert.equal(hauntingFrame(event, i, event.start - 0.01), null);
      assert.equal(hauntingFrame(event, i, event.start + 1).kind, plan.kind);
      assert.equal(hauntingFrame(event, i + 1, event.start + 1), null);
      assert.equal(hauntingFrame(event, i, duration - 0.4), null);
    }
  }
});

const { insertPhantom, travelNumber } = require("./phantom.js");

function phantomRoute() {
  return [50, 49, 48, 12, 6, 1].map((floor) => ({
    floor,
    hall: floor === 50 ? 7 : 2,
    actors: floor === 1 ? [] : [{ kind: "H", at: 4 }],
  }));
}

test("An unlisted stop repeats the readout but leaves every installed key intact", () => {
  const stops = phantomRoute();
  const original = stops.slice();
  insertPhantom(stops, 3, false, () => 0);
  const phantom = stops[4];
  assert.ok(phantom.phantom);
  assert.equal(phantom.hall, original[0].hall);
  assert.equal(phantom.floor, 7);
  assert.deepEqual(phantom.actors, []);
  assert.deepEqual(stops.filter((s) => !s.phantom), original);
  assert.deepEqual(
    [12, 11, 10, 9, 8, 7].map((floor) => travelNumber(floor, phantom)),
    [12, 11, 10, 9, 9, 9],
  );
  assert.equal(travelNumber(6, stops[5]), 6);
  for (const tall of [true, false]) {
    const panel = floorPanel(original, 3, tall);
    assert.deepEqual(floorPanel(stops, 3, tall), panel);
    assert.deepEqual(floorPanel(stops, 4, tall), panel);
    assert.deepEqual(floorPanel(stops, 5, tall), floorPanel(original, 4, tall));
  }
  // Make the preceding segment too short to host a separate haunting.
  stops[2].floor = 13;
  assert.equal(planHaunting(stops, false, () => 0), null);
  assert.equal(planDeparture([], 1, seal, closing, {}).type, "leave");
});

test("The extra stop needs a quiet gap, an eligible chapter and one winning roll", () => {
  for (const [c, chance] of [[0, 0], [1, 0], [3, 0.19], [4, 0.24]]) {
    for (const reduced of [true, false]) {
      for (const roll of [0, chance, 0.99]) {
        const stops = phantomRoute();
        insertPhantom(stops, c, reduced, () => roll);
        assert.equal(stops.length, !reduced && roll < chance ? 7 : 6);
      }
    }
  }
  for (const conflict of [
    { floor: 9 },
    { incident: { kind: "blackout" } },
    { actors: [{ tail: {} }] },
    { actors: [{ trail: {} }] },
    { actors: [{ seat: {} }] },
  ]) {
    const stops = phantomRoute();
    Object.assign(stops[3], conflict);
    insertPhantom(stops, 4, false, () => 0);
    assert.equal(stops.length, 6);
  }
});

test("A close follower leaves the promised real time after boarding at every speed", () => {
  for (const [c, seconds] of [0, 0, 0.8, 0.68, 0.56, 0.56].entries()) {
    for (const floor of [41, 35, 24, 11, 3]) {
      for (const panic of [true, false]) {
        const stops = phantomRoute();
        const s = stops[3];
        s.floor = floor;
        stops[4].floor = 2;
        const [h] = s.actors;
        h.lane = 1;
        h.skin = 0;
        if (panic) startPanic(h);
        const a = { kind: "M", role: 1, at: 7, lane: -1, form: "mimic" };
        s.actors.push(a);
        const boarding = h.at;
        Object.assign(s,floorPace(c,floor));
        if (c >= 2) stageTail(s, c, seal);
        else directRoute(stops,c,seal,false,()=>0.999);
        assert.equal(h.at, boarding);
        if (c < 2) {
          assert.ok(!a.tail);
          continue;
        }
        assert.equal(a.rushAt, boarding);
        const press = boarding / s.rate + seconds;
        const close = (when) => planDeparture(
          s.actors, when * s.rate, seal * s.rate, closing * s.rate,
          { hits: 0, lastHit: false }, () => 0.99,
        );
        assert.equal(close(press - 0.01).type, "watch");
        assert.equal(close(press).type, "watch");
        assert.equal(close(press + 0.01).type, "breach");
        assert.ok(!blockedByDoor(h.at / s.rate, press, seal));
        const crossing = Gait.walk(a, boarding);
        assert.ok(crossing.ghost && crossing.running && crossing.lane < 0);
        assert.ok(crossing.left > 0 && crossing.left < 0.8);
        assert.equal(Gait.walk(a, a.at).left, 0);
        assert.ok(Number.isFinite(Gait.step(a, boarding)));
      }
    }
  }
});

const { chapterShots } = require("./memories.js");
test("Chapter conclusions use actual passengers, including empty cabins and a perfect final run",()=>{
  for(const [c,n] of rescueTargets.entries()){
    const all = Array.from({length:n},(_,role)=>({kind:"H",role:role%4}));
    for (const pack of Object.values(languages)) {
      const [shot] = chapterShots(c,[],all,pack);
      assert.equal(shot.exterior,c);
      assert.equal(shot.crowd,all);
      assert.equal(shot.line,pack.chapters[c].outside);
      for(const count of [1,n]){
        const lost=all.slice(0,count).map((actor,i)=>({level:{floor:49-i},people:[actor]}));
        const aboard=all.slice(count);
        const shots=chapterShots(c,lost,aboard,pack);
        assert.deepEqual(shots.flatMap(s=>s.people??[]),all.slice(0,count));
        assert.equal(shots.at(-1).lobby,aboard);
        assert.equal(shots.at(-1).line,count===n?pack.silence:pack.chapters[c].waiting);
        assert.ok(!shots.some(s=>s.crowd));
      }
    }
  }
});
test("Longer routes split passengers, keep unique descending calls and leave room for 00",()=>{
  assert.deepEqual(rescueTargets,[13,13,15,17,20,22]);
  let previous, max=0;
  for(let c=0;c<chapters.length;c++){
    const sizes=new Set();
    for(let i=0;i<350;i++){
      const ss=directRoute(dressRoute(route(c),c,a=>a.reverse()),c,seal,false,Math.random,previous);
      const patterns=ss.filter(s=>s.scare);
      if(patterns.length){
        assert.notEqual(scareFamily(patterns[0].scare),scareFamily(previous));
        previous=patterns.at(-1).scare;
      }
      const calls=ss.length-1;
      sizes.add(calls);
      assert.ok(calls>=[13,13,15,18,21,25][c] && calls<=[13,13,16,19,23,27][c]);
      if(c>=2) assert.ok(calls>max);
      insertPhantom(ss,c,false,()=>0);
      assert.equal(ss.filter(s=>s.odd).length, Number(c===2 || c===5));
      if(c!==5) assert.ok(!ss.some(s=>s.bait));
      assert.equal(ss[0].floor,50);
      assert.equal(ss.at(-1).floor,1);
      assert.equal(ss.flatMap(s=>s.actors).filter(a=>a.kind==="H").length,rescueTargets[c]);
      for(let j=1;j<ss.length;j++){
        assert.ok(ss[j].floor<ss[j-1].floor);
        assert.ok(ss[j].actors.length || ss[j].phantom || ss[j].floor===1);
      }
    }
    if(c>=2) assert.ok(sizes.size>1);
    max=Math.max(...sizes)+Number(c>=2);
  }
});

test("A hesitant passenger and a mimic have identical movement and footsteps before the reveal", () => {
  for (const gesture of ["plead", "recoil", "sidestep"]) {
    for (const [chapter] of chapters.entries()) {
      const rate = floorPace(chapter, 12).rate;
      const person = { kind: "H", lane: 0, skin: 1, role: 1, at: 6 };
      const ghost = { ...person, kind: "G" };
      for (const a of [person, ghost])
        stageApproach(
          { actors: [a], rate },
          a,
          gesture,
          chapter,
          seal,
          false,
          () => 0.65,
        );
      assert.equal(person.at, 6);
      assert.equal(ghost.kind, "M");
      assert.equal(ghost.approach.call, person.approach.call);
      const { start, duration, call } = person.approach;
      assert.equal(call != null, gesture === "plead");
      const pose = (u) => Gait.walk(person, start + duration * u);
      if (gesture === "recoil") assert.ok(pose(0.69).left > pose(0.22).left);
      if (gesture === "sidestep") assert.ok(Math.abs(pose(1).lane) > 0.5);
      if (gesture === "plead")
        assert.ok(Math.abs(pose(0.58).left - pose(0.21).left) < 1e-8);
      for (let time = 0; time < ghost.reveal; time += 0.03) {
        assert.deepEqual(Gait.walk(ghost, time), Gait.walk(person, time));
        assert.equal(Gait.step(ghost, time), Gait.step(person, time));
      }
      assert.equal(Gait.walk(ghost, ghost.reveal).ghost, true);
      assert.equal(Gait.walk(person, ghost.reveal).ghost, false);
      for (const a of [person, ghost]) {
        assert.equal(Gait.walk(a, a.at).left, 0);
        assert.equal(Gait.walk(a, a.at).lane, a.lane);
      }
    }
  }
});

test("A slip can recover, then the final reveal keeps the full closing window", () => {
  for (const reduced of [false, true]) {
    for (const [chapter] of chapters.entries()) {
      const rate = floorPace(chapter, 4).rate;
      const h = { kind: "H", at: 4.2 };
      const a = { kind: "G", skin: 2, lane: 1, at: 5.6 };
      stageApproach(
        { actors: [h, a], rate },
        a,
        "recoil",
        chapter,
        seal,
        reduced,
        () => 0,
      );
      const { slip } = a.approach;
      if (reduced || chapter < 2) assert.equal(slip, undefined);
      else {
        assert.ok(Gait.walk(a, slip + 0.1 * rate).ghost);
        assert.ok(!Gait.walk(a, slip + 0.35 * rate).ghost);
      }
      assert.ok(a.reveal >= h.at + 0.46 * rate - 1e-9);
      assert.ok(
        (a.at - a.reveal) / rate - seal >= (reduced ? 1.08 : 0.8) - 1e-9,
      );
      for (let t = a.reveal; t <= a.at; t += 0.01) {
        const m = Gait.walk(a, t);
        assert.ok(m.ghost && Number.isFinite(m.phase) && m.left >= 0);
      }
      const press = a.at - seal * rate;
      assert.ok(!blockedByDoor(h.at, press, seal * rate));
      assert.ok(blockedByDoor(a.at, press, seal * rate));
      assert.ok(!blockedByDoor(a.at, press + 0.01, seal * rate));
    }
  }
});

test("Borrow a rescued face with matching body language without altering the passenger or queue", () => {
  const ghost = {
    role: 1,
    skin: 1,
    kind: "M",
    at: 5,
    approach: { borrow: true, gesture: "plead" },
  };
  const s = { actors: [{ kind: "H", role: 3, at: 3 }, ghost] };
  const saved = [
    { kind: "H", role: 0, skin: 2, approach: { gesture: "plead" } },
    { kind: "H", role: 2, skin: 0 },
    { kind: "H", role: 3, skin: 1 },
    { kind: "H", role: 5, chair: true },
  ];
  const before = structuredClone(saved);
  borrowFace(s, []);
  assert.equal(ghost.role, 1);
  borrowFace(s, saved);
  assert.deepEqual(
    [ghost.role, ghost.skin, ghost.at, ghost.kind],
    [0, 2, 5, "M"],
  );
  assert.deepEqual(saved, before);
});

test("A masked pursuer can run behind the passenger until just before boarding", () => {
  const { h, a, s } = pursuitScene("chase", 5, 6);
  a.kind = "M";
  a.reveal = a.act.launch - 0.29 * s.rate;
  assert.ok(!Gait.walk(a, a.reveal - 0.001).ghost);
  assert.ok(Gait.walk(a, a.reveal).ghost);
  assert.ok(a.reveal < h.at);
  assert.ok((a.at - h.at) / s.rate - seal >= 0.76 - 1e-9);
});

test("The floor can betray one solo impostor per descent, never a passenger or a crowd", () => {
  const build = (roll) => {
    const ghost = () => ({ kind: "M", skin: 1, form: "neck", at: 4.1 });
    const human = { kind: "H", role: 1, skin: 1, at: 4 };
    const actors = [
      [ghost()], [ghost()], [ghost()], [ghost()], [human], [human, ghost()],
      [ghost()], [ghost()], [ghost()], [],
    ];
    const stops = actors.map((actors, i) => ({ actors, floor: 50 - i * 5 }));
    stops[6].incident = { kind: "knock" };
    let first = true;
    directRoute(stops, 0, seal, false, () => {
      if (!first) return 0.99;
      first = false;
      return roll;
    });
    return stops.flatMap((s, i) => s.actors.filter(a => a.falseReflection).map(() => i));
  };
  assert.deepEqual(build(0.12), []);
  assert.deepEqual(build(0.119), [8]);
});

test("The reflection fits above the sill before the ordinary walk gives way to a full warning", () => {
  for (const [c, building] of chapters.entries()) {
    for (const reduced of [false, true]) {
      const a = { kind: "G", role: 3, skin: 3, rushAt: 2, at: 4 };
      const s = { actors: [a], floor: 8, dimAt: 2 };
      const stops = [50, 41, 32, 23].map(floor => ({ floor, actors: [] }));
      directRoute([...stops, s, { floor: 1, actors: [] }], c, seal, reduced, () => 0);
      assert.ok(a.falseReflection && !a.rushAt && !s.dimAt);
      const clock = 2.85 * s.rate;
      const { feet, height } = standingProjection(a.at - clock);
      assert.ok(feet + height * building.height[a.role] * 0.78 < 540);
      assert.ok(clock < a.reveal);
      const person = { kind: "H", role: 3, skin: 3, at: a.at };
      assert.deepEqual(Gait.walk(a, clock), Gait.walk(person, clock));
      assert.equal(Gait.walk(a, a.reveal).ghost, true);
      const latest = a.at / s.rate - seal;
      assert.ok(latest - a.reveal / s.rate >= reaction[c] + (reduced ? 0.28 : 0) - 1e-9);
      assert.ok(blockedByDoor(a.at / s.rate, latest - 0.01, seal));
      assert.ok(!blockedByDoor(a.at / s.rate, latest + 0.01, seal));
    }
  }
});

test("Kurogane deals six facial cues without repeats and keeps all workers rescuable", () => {
  for (let n = 0; n < 240; n++) {
    const stops = directRoute(dressRoute(route(5), 5, cards => cards.reverse()), 5, seal, !!(n % 2));
    const signs = [];
    for (const s of stops) {
      for (const a of s.actors) {
        assert.ok(Number.isInteger(a.role) && a.role >= 0 && a.role < 4);
        if (a.kind === "H") {
          assert.ok(!a.mask && !a.stride);
          continue;
        }
        const { cue, tell, rate } = a.mask;
        assert.ok(!a.crawl && (!a.entry || a.entry.type === "door"));
        assert.ok(!a.trip || a.role === 1);
        assert.equal(rate, s.rate);
        assert.notEqual(tell, signs.at(-1));
        signs.push(tell);
        if (a.watchAt != null) assert.ok(cue <= a.watchAt);
        const visible = Math.max(cue, a.entry?.emerge ?? 0, a.act?.launch ?? 0);
        assert.ok((a.at - visible) / rate >= seal + 0.76 - 1e-8);
        const press = Math.max(visible, s.actors.findLast(p => p.kind === "H")?.at ?? 0);
        assert.ok(blockedByDoor(a.at, press + 0.54 * rate, seal * rate));
      }
    }
    for (let i = 0; i < signs.length; i += 6) {
      const hand = signs.slice(i, i + 6);
      assert.equal(new Set(hand).size, hand.length);
    }
  }
});

test("Final strides get faster by chapter without moving the deadline or skipping a footfall", () => {
  let speed = 0;
  for (let c = 0; c < 6; c++) {
    const a = { kind: "M", skin: 1, role: 0, form: "mimic", at: 5, lane: 0 };
    const s = { floor: 21, actors: [a] };
    directRoute([s, { floor: 1, actors: [] }], c, seal, false, () => 0.99);
    assert.equal(a.at, 5);
    const left = t => Gait.walk(a, t).left ?? a.at - t;
    const last = left(a.at - 0.01) / 0.01 * s.rate;
    assert.ok(last > speed);
    speed = last;
    assert.equal(left(a.at), 0);
    if (!c) continue;
    const start = a.stride.start;
    assert.ok(Math.abs(Gait.walk(a, start).phase - Gait.walk(a, start - 0.001).phase) < 0.01);
    for (let i = 1; i <= 500; i++) assert.ok(left(i / 100) < left((i - 1) / 100));
  }
});

const {
  oddEvent, tapRatchet, ratchetPosition, oddOutcome, oddSwing,
} = require("./odd.js");

test("The factory and mall always get an unlisted landing, with no change to the keys or manifest", () => {
  for (const c of [2, 5]) for (const reduced of [true, false]) {
    for (const roll of [0, 0.39, 0.99]) {
      const stops = phantomRoute();
      const original = stops.slice();
      insertPhantom(stops, c, reduced, () => roll);
      const landing = stops[4];
      assert.ok(landing.odd && landing.phantom);
      assert.equal(travelNumber(landing.floor, landing), "--");
      assert.deepEqual(landing.actors, []);
      assert.deepEqual(stops.filter(s => !s.odd), original);
      for (const tall of [true, false]) {
        assert.deepEqual(floorPanel(stops, 4, tall), floorPanel(original, 3, tall));
      }
    }
  }
});

test("A jam rejects early presses, holds each partial closure and buffers seven separate taps", () => {
  for (const c of [2, 5]) for (const reduced of [true, false]) {
    const event = oddEvent(c, reduced);
    const start = event.release;
    for (let i = 0; i < 10; i++) tapRatchet(event, start - 0.1);
    assert.equal(event.strokes.length, 0);
    tapRatchet(event, start);
    const partial = ratchetPosition(event, start + 0.5, reduced);
    assert.ok(partial > 0 && partial < 0.2);
    assert.equal(ratchetPosition(event, start + 1, reduced), partial);
    for (let i = 1; i < 6; i++) tapRatchet(event, start + 1);
    assert.equal(oddOutcome(event, event.deadline), "caught");
    assert.ok(ratchetPosition(event, event.deadline, reduced) < 1);
    for (let i = 0; i < 5; i++) tapRatchet(event, start + 1.2);
    assert.equal(event.strokes.length, 7);
    assert.ok(event.end < event.deadline);
    assert.equal(oddOutcome(event, event.end - 0.01), "jam");
    assert.equal(ratchetPosition(event, event.end, reduced), 1);
    assert.equal(oddOutcome(event, event.deadline + 0.5), "sealed");
    const late = oddEvent(c, reduced);
    for (let i = 0; i < 7; i++) tapRatchet(late, late.deadline - 1);
    assert.equal(oddOutcome(late, late.end), "caught");
  }
});

test("Unlisted scenes are distinct, local to each building and vary across retries", () => {
  let seed = 21;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const c of [2, 5]) {
    const local = c === 2 ? ["checkout", "shutter"] : ["steam", "siren"];
    const openings = new Set(), attacks = new Set(), patterns = new Set();
    let previous;
    for (let i = 0; i < 1000; i++) {
      const event = oddEvent(c, i % 2 === 0, random, previous);
      const { attack, scenes, release, run, figure, hall } = event;
      const order = scenes.map(s => s.kind);
      const first = order[0];
      assert.notEqual(first, previous?.first);
      assert.notEqual(attack, previous?.attack);
      assert.equal(new Set(order).size, order.length);
      assert.ok(order.length === 3 || order.length === 4);
      assert.ok(order.includes("cut"));
      assert.equal(order.filter(kind => local.includes(kind)).length, 1);
      assert.equal(!!figure.mask, c === 5);
      if (order.includes("slam") || order.includes("hinge")) assert.equal(hall, 7);
      let end = 0.94;
      for (const scene of scenes) {
        assert.ok(end < scene.start && scene.start < scene.end);
        end = scene.end;
      }
      assert.ok(end < release && event.light < release && release < run);
      assert.equal(run, event.trail[0].at);
      assert.ok(event.deadline - release > (c === 2 ? 5.7 : 4.45));
      previous = { first, attack };
      openings.add(first);
      attacks.add(attack);
      patterns.add(order.join(","));
    }
    assert.deepEqual(openings, new Set([...local, "cut", "slam", "hinge", "crossing", "retreat"]));
    assert.deepEqual(attacks, new Set(["prints", "ceiling", "blink"]));
    assert.ok(patterns.size > 100);
  }
});

test("Metal panels settle, then each attack accelerates with extra time at the mall", () => {
  for (const side of [-1, 1]) {
    const slam = { kind: "slam", side };
    const hinge = { kind: "hinge", side };
    assert.ok(oddSwing(slam, 0.3, side, false) > 0.7);
    assert.equal(oddSwing(slam, 0.1, -side, false), 0);
    assert.equal(oddSwing(slam, 2.2, side, false), 0);
    assert.ok(oddSwing(hinge, 0.6, side, false) > oddSwing(hinge, 1.3, side, false));
    assert.equal(oddSwing(hinge, 1.7, side, false), 0);
  }
  const { trail, deadline } = oddEvent(5, false, () => 0.5);
  assert.ok(oddEvent(5, true, () => 0.5).deadline > deadline);
  const mall = oddEvent(2, false, () => 0.5);
  assert.ok(mall.deadline - mall.run > deadline - trail[0].at + 1);
  let interval = Infinity;
  for (let i = 1; i < trail.length; i++) {
    const mark = trail[i], prev = trail[i - 1];
    assert.ok(mark.at - prev.at < interval);
    assert.ok(mark.at > prev.at && mark.at < deadline);
    assert.ok(mark.distance < prev.distance && mark.y > prev.y);
    assert.equal(mark.side, -prev.side);
    interval = mark.at - prev.at;
  }
});

test("The slow worker is overtaken, turns back and stays rescuable exactly once below", () => {
  for (const reduced of [true, false]) {
    for (const roll of [0.5, 0.9]) {
      const rooms = [50, 45, 35, 30, 27, 25, 24, 20, 1].map((floor, i) => ({
        floor, actors: floor === 1 ? [] : [{ kind: i === 1 ? "G" : "H", role: i === 1 ? 2 : 1, at: 5 }],
      }));
      directRoute(rooms, 5, seal, reduced, () => roll);
      const { bait, rate, actors: [ghost] } = rooms[1];
      if (roll === 0.9) {
        assert.ok(!bait);
        continue;
      }
      const { cross, worker } = bait;
      assert.equal(worker.kind, "H");
      assert.equal(rooms.slice(3).flatMap(s => s.actors).filter(n => n === worker).length, 1);
      const gap = time => Gait.walk(ghost, time).left - Gait.slowWorker(bait, time).left;
      assert.ok(gap(cross - 0.5) > 0);
      assert.equal(gap(cross), 0);
      assert.ok(gap(cross + 0.5) < 0);
      assert.ok(Gait.slowWorker(bait, cross + 0.5).rear);
      assert.equal(Gait.walk(ghost, ghost.at).left, 0);
      assert.ok((ghost.at - cross) / rate - seal > 1);
    }
  }
});

const { busRoute, busWalk } = require("./bus.js");
test("Kisaragi has 24 rescuable passengers, three kinds of stop and one terminal", () => {
  const lengths = new Set(), rides = new Set(), paths = new Set();
  assert.equal(targets[6],24);
  for (let i=0; i<600; i++) {
    const stops = busRoute(i%2 === 0);
    const normal = stops.filter(s => !s.terminal && !s.odd);
    lengths.add(normal.length);
    assert.equal(new Set(normal.map(s => s.name)).size, normal.length);
    assert.equal(stops.at(-1).terminal,true);
    assert.equal(stops.at(-1).hall,8);
    assert.equal(stops.length, normal.length+2);
    assert.equal(new Set(normal.map(s=>s.hall)).size, 8);
    const k = stops.findIndex(s => s.odd);
    assert.ok(k>=7 && k<stops.length-3);
    assert.equal(stops[k-1].ride, "tunnel");
    assert.equal(stops[k].odd.figure.mask, undefined);
    assert.equal(stops.flatMap(s=>s.actors).filter(a=>a.kind==="H").length,24);
    assert.equal(normal[0].actors[0].kind,"H");
    assert.equal(normal[1].actors[0].kind,"G");
    for (let j=2;j<normal.length;j++)
      assert.ok(normal.slice(j-2,j+1).some(s=>s.actors[0].kind==="H"));
    for (const s of normal) {
      if (s.ride) rides.add(s.ride);
      let last = 0;
      for (const a of s.actors) {
        paths.add(a.approach);
        assert.ok(a.at>last);
        assert.ok(busWalk(a,a.at).u>0.999);
        assert.ok(busWalk(a,a.at-0.2).u<1);
        if(a.seat) assert.ok(s.hall<3);
        if (a.kind==="G") {
          assert.equal(a,s.actors.at(-1));
          assert.ok(a.at-Math.max(a.reveal,last)>seal+0.68);
        }
        last = a.at;
      }
    }
  }
  assert.deepEqual(lengths, new Set([28,29,30,31]));
  assert.deepEqual(paths, new Set(["front","side","bench","shop","alley","crosswalk"]));
  assert.ok(rides.has("runner") && rides.has("mirror"));
});
test("The bus ending remembers street names and the actual people left behind",()=>{
  const people=[{kind:"H",role:0}], level={name:"MATSUBA",hall:0};
  for(const pack of Object.values(languages)){
    const [left,empty]=chapterShots(6,[{level,people}],[],pack);
    assert.match(left.tag,/MATSUBA/);
    assert.equal(left.people, people);
    assert.equal(empty.line,pack.bus.empty);
    assert.equal(chapterShots(6,[],people,pack)[0].crowd,people);
  }
});

test("Kisaragi uses its own commuters, including seated doubles and the unlisted stop", () => {
  const seated = { H: new Set(), G: new Set() };
  let seed = 151;
  const rng = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) {
    for (const stop of busRoute(i % 2, null, rng)) {
      if (stop.odd) assert.equal(stop.odd.figure.cast, 6);
      const unique = stop.actors.filter((a, i) => {
        if (a.trick !== "double" || i === 0) return true;
        assert.equal(stop.actors[i - 1].kind, "H");
        assert.equal(a.role, stop.actors[i - 1].role);
        return false;
      });
      assert.equal(new Set(unique.map(a => a.role)).size, unique.length);
      for (const a of stop.actors) {
        assert.equal(a.cast, 6);
        assert.ok(allChapters[6].height[a.role]);
        if (a.seat) {
          assert.ok(a.seat.rise > opening && a.seat.rise < a.start);
          assert.equal(busWalk(a, a.seat.rise).light, 0);
          seated[a.kind].add(a.role);
        }
      }
    }
  }
  const roles = new Set(allChapters[6].roles.keys());
  assert.equal(roles.size, 8);
  assert.deepEqual(seated.H, roles);
  assert.deepEqual(seated.G, roles);
});

test("Waiting silhouettes only gain light as they approach, with time to shut the door", () => {
  for (const reduced of [true, false]) {
    for (const { actors } of busRoute(reduced)) {
      for (const a of actors) {
        for (const time of [0, opening, a.start]) {
          const idle = busWalk(a, time);
          assert.ok(idle.waiting && !idle.running && !idle.ghost);
          assert.equal(idle.phase, 0);
          assert.equal(idle.light, 0);
        }
        let previous = 0;
        for (let i = 1; i <= 20; i++) {
          const age = a.start + (a.at - a.start) * i / 20;
          const m = busWalk(a, age);
          assert.ok(!m.waiting && m.light >= previous && m.light <= 1);
          assert.equal(m.light, busWalk({...a, reveal: Infinity, kind: "H"}, age).light);
          previous = m.light;
        }
        assert.equal(previous, 1);
        if (a.kind === "G") {
          const visible = busWalk(a, a.at - seal - 0.69);
          assert.ok(visible.ghost && visible.light > 0.8);
        }
      }
    }
  }
});

test("Survival keeps adding stops and crowds while preserving a safe closing window", () => {
  const { busHeat } = require("./bus.js");
  let seed = 1771;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tricks = new Set(), faces = new Set(), queues = new Set();
  const history = {};
  let offset = 0, lastTrickAt = -4, lastFace, lastTrick;
  for (let lap = 0; lap < 80; lap++) {
    const reduced = lap % 2 === 1;
    const route = busRoute(reduced, null, random, offset, history);
    assert.ok(route.length <= 33 && route.at(-1).terminal);
    assert.equal(route.filter(s => s.odd).length, 1);
    for (const stop of route) {
      assert.equal(stop.number, ++offset);
      const ghosts = stop.actors.filter(a => a.kind === "G");
      const riders = stop.actors.filter(a => a.kind === "H");
      assert.deepEqual(stop.actors, riders.concat(ghosts));
      queues.add(stop.actors.map(a => a.kind).join(""));
      if (ghosts.length && riders.length)
        assert.ok(ghosts[0].at - riders.at(-1).at > seal + 0.46);
      for (const a of ghosts) {
        assert.notEqual(a.face, lastFace);
        faces.add(lastFace = a.face);
        assert.ok(a.at - a.reveal >= 1.28);
        const warning = busWalk(a, a.at - 1.25);
        assert.ok(warning.ghost && !warning.hidden && warning.light > 0.8);
        if (a.trick) {
          assert.ok(stop.number - lastTrickAt >= 4);
          lastTrickAt = stop.number;
          assert.notEqual(a.trick, lastTrick);
          tricks.add(lastTrick = a.trick);
          const before = busWalk(a, a.reveal - 0.2);
          assert.equal(before.hidden, a.trick === "vanish");
          assert.equal(before.ghost, false);
          assert.equal(busWalk(a, a.reveal - 0.5).ghost, a.trick === "relapse");
        }
      }
    }
  }
  assert.ok(offset > 1500 && busHeat(offset) > busHeat(100) && busHeat(offset) < 1);
  assert.ok(queues.has("HHGG") && queues.has("HHHG"));
  assert.deepEqual(faces, new Set(["smile","hollow","tears","blank","crooked"]));
  assert.deepEqual(tricks, new Set(["relapse","double","vanish","swerve"]));
});

test("Survival records boardings across terminals independently from chapter progress", () => {
  const { busRecord } = require("./bus.js");
  const previous = global.localStorage;
  const saved = new Map([["pleaseopen.chapters.1", "[13]"], ["pleaseopen.survival.1", "-10"]]);
  try {
    global.localStorage = {getItem: k => saved.get(k), setItem: (k,v) => saved.set(k,v)};
    const run = busRecord();
    assert.equal(run.best, 0);
    for (const n of [24, 302, 7, NaN, Infinity, 400.5]) run.note(n);
    assert.equal(busRecord().best, 302);
    assert.equal(saved.get("pleaseopen.chapters.1"), "[13]");
    global.localStorage = null;
    const offline = busRecord();
    offline.note(58);
    assert.equal(offline.best, 58);
  } finally {
    if (previous === undefined) delete global.localStorage;
    else global.localStorage = previous;
  }
});

test("Each opening has a unique Japanese address matching its romanized block number", () => {
  const { streetAddress } = require("./cinema.js");
  const addresses = allChapters.map((_, n) => streetAddress(n));
  assert.equal(new Set(addresses.map(([jp]) => jp)).size, allChapters.length);
  for (const [jp, roman] of addresses) {
    const numbers = jp.match(/(\d+)丁目(\d+)番(\d+)号$/);
    assert.ok(numbers && roman.startsWith(numbers.slice(1).join("-") + " "));
  }
});

test("Guide lessons follow playable chapters, including both travel milestones and tester access", () => {
  const { campaign } = require("./story.js");
  const log = progressLog();
  const unlockAt = [1, 1, 1, 4, 5, 7, 9, 10, 14, 17, 18, 15, 19, 16];
  for (const [index, id] of campaign.entries()) {
    const available = [...unlockAt.keys()].filter(i => unlockAt[i] <= index+1).sort((a,b)=>unlockAt[a]-unlockAt[b]);
    for (const page of unlockAt.keys()) assert.equal(log.lessonAvailable(page), available.includes(page));
    for (const [i,page] of available.entries()) {
      assert.equal(log.nextLesson(page), available[i+1] ?? null);
      assert.equal(log.nextLesson(page,-1), available[i-1] ?? null);
    }
    assert.equal(log.unlocked(), id);
    if (id === 6) log.bus.best = 25;
    else if (id === 7) log.rail.best = 32;
    else log.complete(id, 1);
  }
  const tester = progressLog(undefined, undefined, true);
  for (const page of unlockAt.keys()) assert.ok(tester.lessonAvailable(page));
  assert.ok(!tester.lessonAvailable(unlockAt.length));
});

test("The illustrated guide has a title, instructions and a warning in each language", () => {
  for (const pack of Object.values(languages)) {
    assert.equal(pack.lessons.length, 14);
    assert.match(pack.lessons[5][1], /07/);
    for (const page of pack.lessons) {
      assert.equal(page.length, 3);
      assert.ok(page.every(line => line.trim().length));
    }
    assert.match(pack.lessons[3][1], /04/);
    assert.match(pack.lessons[4][1], /05/);
  }
});

test("Final portraits follow the role at impact, even after a borrowed face or an odd stop", () => {
  const { lastPortrait } = require("./cinema.js");
  const seen = new Set();
  for (let chapter = 0; chapter < 5; chapter++) {
    for (let role = 0; role < 4; role++) {
      const [sheet, col, row] = lastPortrait({ role, form: "mimic", skin: 3 }, chapter);
      assert.deepEqual([sheet, col, row], ["last", role, chapter]);
      seen.add(row * 4 + col);
    }
  }
  assert.equal(seen.size, 20);
  for (let role = 0; role < 4; role++)
    assert.deepEqual(lastPortrait({ role, mask: {tell: "extra"}, oddAttack: "ceiling" }, 5),
      ["masks", role, 1, 4, 2]);
  for (const [i, form] of ["neck", "guard", "doll", "teke"].entries())
    assert.deepEqual(lastPortrait({form}, 1), ["scares", i%2, i>>1, 2, 2]);
  assert.equal(lastPortrait({ form: "footprints" }, 3)[0], "drowned");
  assert.equal(lastPortrait({ form: "grin", skin: 1 }, 2)[0], "grin");
  assert.equal(lastPortrait({ crawl: true }, 0)[0], "specter");
});

test("All forty Kisaragi ghost faces map to distinct negatives", () => {
  const { lastPortrait } = require("./cinema.js");
  const faces = ["smile", "tears", "blank", "hollow"];
  const exposures = new Set();
  for (let role = 0; role < 8; role++) {
    for (const face of [...faces, "crooked"]) {
      const [sheet, col, row, width, height] = lastPortrait({ role, cast: 6, face }, 6, faces);
      assert.ok(col >= 0 && col < width && row >= 0 && row < height);
      assert.equal(sheet, face === "crooked" ? "lastBus" : role < 4 ? "nightA" : "nightB");
      exposures.add([sheet, col, row].join("/"));
    }
  }
  assert.equal(exposures.size, 40);
});

const { planSnares, snareStop, tapSnare, snareOutcome } = require("./snare.js");

test("Lift snares preserve every passenger slot and leave special landings alone", () => {
  const seen = new Set();
  for (let c = 0; c < 6; c++) {
    for (let n = 0; n < 70; n++) {
      const reduced = n % 2 === 0;
      const stops = directRoute(dressRoute(route(c), c, a => a.reverse()), c, seal, reduced);
      insertPhantom(stops, c, reduced);
      const haunting = planHaunting(stops, reduced);
      const before = stops.slice();
      planSnares(stops, c, reduced, haunting, () => 0);
      const kinds = new Set();
      assert.equal(stops.length, before.length);
      for (const [i, s] of stops.entries()) {
        if (!s.snare) continue;
        const old = before[i];
        assert.ok(i >= 4 && i < stops.length - 1);
        assert.ok(!old.incident && !old.bait && !old.scare && !old.phantom);
        assert.ok(!stops[i - 1].snare && !stops[i - 1].phantom && !stops[i + 1].phantom);
        if (haunting) assert.ok(![haunting.index, haunting.index + 1, haunting.echo].includes(i));
        assert.equal(s.floor, old.floor);
        assert.equal(s.hall, old.hall);
        const people = level => level.actors.filter(a => a.kind === "H").length;
        assert.equal(people(old), people(s));
        assert.equal(s.actors.at(-1).form, "guard");
        assert.ok(!kinds.has(s.snare.kind));
        kinds.add(s.snare.kind);
        seen.add(s.snare.kind);
      }
    }
  }
  assert.deepEqual(seen, new Set(["hook", "grab"]));
  planSnares([], 6, false, null, () => assert.fail("bus must not roll lift encounters"));
});

test("Shock discards early taps, and even the fastest seal lets the victim board", () => {
  for (const reduced of [false, true]) {
    for (let c = 0; c < 6; c++) {
      const { actors: [victim, guard], snare: s } = snareStop({}, "grab", c, reduced);
      assert.ok(s.release - s.contact > 2.5);
      assert.equal(guard.at, s.deadline);
      assert.ok(victim.at < s.release);
      assert.equal(tapSnare(s, s.contact), false);
      assert.equal(tapSnare(s, s.release - 0.001), false);
      assert.equal(s.taps, 0);
      for (let i = 0; i < s.required; i++) assert.ok(tapSnare(s, s.release));
      assert.equal(tapSnare(s, s.release + 0.1), false);
      assert.ok(victim.at < s.end - closing + seal);
      assert.equal(snareOutcome(s, s.end), "sealed");
    }
  }
});

test("The guard catches an unfinished door, but never wins during the last queued stroke", () => {
  for (const kind of ["hook", "grab"]) {
    let previousRate = 0;
    for (let c = 0; c < 6; c++) {
      const { snare: s } = snareStop({}, kind, c, false);
      const assisted = snareStop({}, kind, c, true).snare;
      assert.ok(assisted.deadline >= s.deadline + 1.49);
      const rate = s.required / (s.deadline - s.release);
      assert.ok(rate > previousRate && rate < 4);
      previousRate = rate;
      const initial = kind === "hook" ? 0.2 : 0;
      assert.equal(ratchetPosition(s, s.release, false), initial);
      for (let i = 0; i < s.required - 1; i++) {
        const now = s.release + 0.2 * i;
        const old = ratchetPosition(s, now, false);
        assert.ok(tapSnare(s, now));
        assert.ok(ratchetPosition(s, now + 0.15, false) > old);
      }
      assert.ok(ratchetPosition(s, s.deadline, false) < 1);
      assert.equal(tapSnare(s, s.deadline), false);
      assert.equal(snareOutcome(s, s.deadline), "caught");
      assert.ok(tapSnare(s, s.deadline - 0.001));
      assert.equal(snareOutcome(s, s.deadline), "closing");
      assert.equal(snareOutcome(s, s.end), "sealed");
      assert.equal(ratchetPosition(s, s.end, false), 1);
    }
  }
});

const { railRoute, platforms, chaseMotion, railNearMiss } = require("./rail.js");
test("Aone shuffles eight distinct villages, empties at Kamisato and keeps numbering", () => {
  assert.deepEqual(railRoute(false,0,()=>0)[1].actors.map(a=>a.kind), ["G"]);
  const orders = new Set();
  for (let lap = 0; lap < 180; lap++) {
    const stops = railRoute(lap % 2 === 0, 9 * lap);
    assert.equal(stops.length, 9);
    assert.deepEqual(stops.map(s => s.name).sort(), [...platforms].sort());
    assert.ok(stops.at(-1).terminal);
    assert.equal(stops.at(-1).hall, 8);
    assert.deepEqual(stops.at(-1).actors, []);
    if (!lap) {
      assert.equal(stops[0].hall, 0);
      assert.deepEqual(stops[0].actors.map(a => a.kind), ["H"]);
      assert.deepEqual(stops[1].actors.map(a => a.kind), ["G"]);
    }
    orders.add(stops.map(s => s.hall).join());
    for (const [i, s] of stops.entries()) {
      assert.equal(s.chapter, 7);
      assert.equal(s.number, 9 * lap + i + 1);
      assert.deepEqual(locationTile(7, s.hall), ["platforms", s.hall]);
      if (s.terminal) continue;
      assert.ok(s.actors.length > 0 && s.actors.length <= 4);
      if (i > 0) assert.notEqual(s.actors[0].role, stops[i-1].actors[0].role);
      if (s.ride) assert.ok(!stops.slice(Math.max(0, i-2),i).some(prev => prev.ride));
    }
  }
  assert.ok(orders.size > 12);
});

test("Every rail passenger can board before the first pursuer, even deep into survival", () => {
  const { lastPortrait } = require("./cinema.js");
  for (const reduced of [true, false]) {
    for (const offset of [0,9,90,9000]) {
      for (let trial = 0; trial < 90; trial++) {
        for (const s of railRoute(reduced, offset)) {
          let previous = 0, seenGhost = false, lastHuman = 0;
          for (const a of s.actors) {
            assert.ok(a.at > previous);
            assert.ok(a.start > opening && a.at > a.start);
            assert.equal(a.cast, 7);
            assert.ok(allChapters[7].height[a.role]);
            const walk = a.chase ? chaseMotion : busWalk;
            assert.equal(walk(a, 0).light, 0);
            assert.ok(walk(a, a.at).u > 0.999);
            previous = a.at;
            if (a.kind === "H") {
              assert.ok(!seenGhost);
              lastHuman = a.at;
              continue;
            }
            seenGhost = true;
            assert.ok(a.at - lastHuman > seal + 0.5);
            assert.ok(a.at - a.reveal > seal + 0.8);
            const pose = walk(a, a.at - seal - 0.45);
            assert.ok(pose.ghost && !pose.hidden);
            assert.deepEqual(lastPortrait(a, 7), ["railGhosts", a.role % 2, a.role >> 1, 2, 2]);
          }
        }
      }
    }
  }
});

test("Aone varies ambushes across terminals and keeps the first two lessons clear", () => {
  const history = {}, types = new Set(), counts = new Set();
  let previous, seed = 318;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let lap = 0; lap < 100; lap++) {
    const route = railRoute(false, lap * 11, random, history);
    const calls = route.filter(s => s.pursuer);
    counts.add(calls.length);
    assert.equal(new Set(calls.map(s => s.pursuer.chase)).size, calls.length);
    if (!lap) {
      assert.equal(calls.length, 2);
      assert.ok(calls[0].number >= 3);
    }
    for (const [i, s] of calls.entries()) {
      if (i) assert.ok(s.number - calls[i-1].number >= 2);
      const a = s.pursuer, leader = s.actors.at(-2);
      assert.equal(s.actors.at(-1), a);
      assert.equal(a.kind, "G");
      assert.equal(leader.kind, "H");
      assert.ok(leader.runAt < a.reveal && a.reveal < leader.at);
      assert.ok(a.at - leader.at >= seal + .54);
      if (a.chase === "shadow") assert.equal(a.role, leader.role);
      assert.notEqual(a.chase, previous);
      previous = a.chase;
      types.add(previous);
    }
  }
  assert.deepEqual(types, new Set(["flank", "blackout", "shadow"]));
  assert.deepEqual(counts, new Set([2, 3]));
});

test("Aone attacks cover ground, reveal in time and strike only after a narrow save", () => {
  for (const offset of [0, 11, 9000]) {
    const calls = reduced => railRoute(reduced, offset, () => .2).filter(s => s.pursuer);
    const slow = calls(true);
    for (const [i, s] of calls(false).entries()) {
      const a = s.pursuer, b = slow[i].pursuer;
      assert.ok(Math.abs(b.reveal - a.reveal) < 1e-8);
      assert.ok(Math.abs(b.at - a.at - .48) < 1e-8);
      let last = 0;
      for (let t = a.start; t < a.at; t += .025) {
        const m = chaseMotion(a, t);
        assert.ok(m.u >= last && m.u <= 1);
        if (t >= a.reveal) assert.ok(!m.hidden && m.ghost && m.running);
        last = m.u;
      }
      assert.ok(last > .98);
      assert.equal(railNearMiss(a, Infinity, seal), false);
      assert.equal(railNearMiss(a, a.at - 1.1, seal), false);
      assert.equal(railNearMiss(a, a.at - seal, seal), true);
      assert.equal(railNearMiss(a, a.at - seal + .01, seal), false);
    }
  }
});

test("Train records do not change a completed story or the Kisaragi high score", () => {
  const old = global.localStorage;
  const { busRecord } = require("./bus.js");
  const data = new Map([["pleaseopen.chapters.1", JSON.stringify(targets.slice(0,7))]]);
  global.localStorage = { getItem: k => data.get(k), setItem: (k,v) => data.set(k,v) };
  try {
    const bus = busRecord(), train = busRecord("pleaseopen.rail.1");
    bus.note(8);
    train.note(72);
    train.note(1);
    assert.equal(busRecord().best, 8);
    assert.equal(busRecord("pleaseopen.rail.1").best, 72);
    const log = progressLog(bus,train);
    assert.deepEqual(log.latest, [...targets.slice(0,7),...Array(targets.length-7).fill(null)]);
    log.complete(8, 18);
    log.complete(12,18);
    log.complete(13,44);
    log.complete(9, 26);
    assert.equal(storyEnding(log.latest), null);
    log.complete(10, 28);
    assert.equal(storyEnding(log.latest), null);
    log.complete(11, 25);
    log.complete(17,35);
    log.complete(18,30);
    log.complete(14,18);
    assert.equal(storyEnding(log.latest),null);
    log.complete(15,30);
    assert.equal(storyEnding(log.latest),null);
    log.complete(16,20);
    log.complete(7, 25);
    log.complete(7, 72);
    assert.equal(log.available(7), true);
    assert.deepEqual(log.latest, targets);
    assert.equal(storyEnding(log.latest).total, 398);
  } finally {
    if (old) global.localStorage = old;
    else delete global.localStorage;
  }
});

const { forestCalls, forestEvent, forestStep, forestCue, forestTap, forestClosure } = require("./forest.js");

test("The forest adds two or three spaced calls while keeping all nine stations and their passengers", () => {
  const history = {};
  let offset = 0, seed = 101;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const counts = new Set(), combos = new Set();
  let previous;
  for (let lap = 0; lap < 180; lap++) {
    const stops = railRoute(false, offset, random);
    const passengers = stops.map(s => s.actors);
    const circuit = forestCalls(stops, history, false, random);
    assert.deepEqual(circuit.filter(s => !s.forest).map(s => s.actors), passengers);
    assert.ok(circuit.at(-1).terminal && !circuit.at(-2).forest);
    const extras = circuit.length - stops.length;
    assert.ok(extras === 2 || extras === 3);
    counts.add(extras);
    for (const [i,s] of circuit.entries()) {
      assert.equal(s.number, offset + i + 1);
      if (!s.forest) continue;
      assert.ok(i >= 2 && !circuit[i-2].forest && !circuit[i-1].forest);
      assert.equal(circuit[i-1].ride, "brake");
      assert.equal(s.actors.length, 0);
      assert.ok(!s.terminal && !s.odd);
      const e = s.forest;
      for (const key of ["hall","role","omen","fault"]) assert.notEqual(e[key], previous?.[key]);
      combos.add([e.hall,e.role,e.fault,e.omen].join());
      previous = e;
    }
    offset += circuit.length;
  }
  assert.deepEqual(counts, new Set([2,3]));
  assert.ok(combos.size > 80);
});

test("Both brakes spring back once without erasing the emergency reset taps", () => {
  for (const reduced of [true, false]) {
    const e = forestEvent({role:1, side:-1, fault:"rebound"}, 1, reduced, () => .3);
    assert.deepEqual(e.groups, [6, 3, 11]);
    let time = e.release;
    for (let i = 0; i < 6; i++) assert.ok(forestTap(e, time += .2, false));
    const bounce = e.bounce;
    assert.deepEqual(forestCue(e), {i:1,left:3,green:true});
    for (const side of [-1,1]) {
      const held = forestClosure(e, bounce, side, reduced);
      assert.ok(held > .78);
      assert.ok(forestClosure(e, bounce + .55, side, reduced) < held - .35);
    }
    for (let i = 0; i < 3; i++) assert.ok(forestTap(e, time += .28, true));
    assert.equal(e.bounce, bounce);
    assert.deepEqual(forestCue(e), {i:2,left:11,green:false});
  }
});

test("Switch cues reject the wrong key, change at the correct count and seal both leaves", () => {
  for (const fault of ["relay","pressure","power","rebound"]) {
    for (const reduced of [true,false]) {
      for (const roll of [0.17,0.97]) {
        const e = forestEvent({role:0,side:1,fault},1,reduced,()=>roll);
        let time = e.release;
        assert.equal(forestStep(e,time-0.01),"warning");
        assert.equal(forestTap(e,time-0.01,forestCue(e).green),false);
        assert.equal(forestClosure(e,0,1,reduced),1);
        assert.ok(forestClosure(e,time,1,reduced) > forestClosure(e,time,-1,reduced));
        for (const [i,count] of e.groups.entries()) {
          time += 0.36;
          for (let left = count; left; left--) {
            const cue = forestCue(e);
            assert.deepEqual(cue, {i,left,green: (e.groups.length-i)%2===0});
            assert.equal(forestTap(e,time,!cue.green),false);
            assert.equal(forestTap(e,time,cue.green),true);
            time += 0.245;
          }
        }
        assert.equal(e.taps,e.total);
        assert.equal(forestCue(e),null);
        assert.ok(e.last < e.deadline);
        assert.equal(forestStep(e,e.last),"sealing");
        assert.equal(forestTap(e,e.last,false),false);
        assert.equal(forestStep(e,e.end+.01),"safe");
        for (const side of [-1,1]) assert.equal(forestClosure(e,e.end+.01,side,reduced),1);
      }
    }
  }
});

test("Leaking air rolls back only stalled pressure taps and cannot undo a winning press", () => {
  const make = fault => forestEvent({role:1,fault},0,false,()=>0.7);
  for (const fault of ["pressure","power","relay"]) {
    const e = make(fault);
    for (let i=0;i<5;i++) forestTap(e,e.release+i*0.2,forestCue(e).green);
    forestStep(e,e.last+0.79);
    assert.equal(e.taps,5);
    forestStep(e,e.last+1.6);
    assert.equal(e.taps,fault==="pressure"?3:5);
    assert.equal(forestTap(e,e.deadline,false),false);
    assert.equal(forestStep(e,e.deadline),"caught");
    const win = make(fault);
    for (let i=0;i<win.total;i++)
      assert.ok(forestTap(win,win.deadline-0.001,forestCue(win).green));
    assert.equal(forestStep(win,win.deadline),"sealing");
    assert.equal(forestStep(win,win.deadline+2),"safe");
  }
});

test("Forest close-ups match the selected spirit and reduced motion adds two seconds", () => {
  const { lastPortrait } = require("./cinema.js");
  for (const role of [0,1,2]) {
    const spec = {role, fault:"relay", side:-1};
    const e = forestEvent(spec,0.6,false,()=>0.3);
    const gentle = forestEvent(spec,0.6,true,()=>0.3);
    assert.equal(gentle.deadline,e.deadline+2);
    assert.deepEqual(lastPortrait(e.figure,7),["lostFaces",3,role,4,3]);
  }
});

test("The nineteen chapters retain stable scene IDs, with bus and rail milestones in order", () => {
  const { busRecord } = require("./bus.js");
  const { campaign, following, chapterNumber, milestones } = require("./story.js");
  assert.deepEqual(campaign.map(id=>allChapters[id].name),[
    "Apartemen Tua","Apartemen Baru","Pusat Perbelanjaan","Minimarket","Bus Terakhir",
    "Sekolah","KRL Malam","Rumah Sakit","Rumah Sakit Jiwa","Shinkansen","Pabrik Industri","Proyek Terbengkalai","Tambang Batu Bara","Gudang Manekin","KRL Sentral","Gedung Perkantoran","Kuil Jepang","Kereta Gantung","Penginapan Tua"
  ]);
  assert.deepEqual(milestones,{6:25,7:32});
  const bus=busRecord(), train=busRecord("pleaseopen.rail.1");
  const log=progressLog(bus,train);
  for (const [i,id] of campaign.entries()) {
    assert.equal(chapterNumber(id),i+1);
    assert.equal(following(id),campaign[i+1]);
    assert.equal(log.unlocked(), id);
    assert.deepEqual(campaign.filter(log.available), campaign.slice(0,i+1));
    if(milestones[id]) {
      const record=id===6?bus:train;
      record.note(milestones[id]-1);
      record.note(8);
      assert.ok(!log.available(following(id)));
      record.note(milestones[id]);
      if(id===6) log.complete(6,4);
      record.note(0);
      assert.equal(log.record(id),milestones[id]);
    } else log.complete(id,0);
  }
  assert.equal(log.latest[6],4);
  assert.equal(log.record(8),0);
  assert.equal(storyEnding(log.latest).total,4);
});

test("Locked previews name the unmet campaign step without unlocking it", () => {
  const { campaign } = require("./story.js");
  const bus = {best:24}, rail = {best:31};
  const log = progressLog(bus, rail);
  assert.deepEqual(campaign.map(log.prerequisite), [null, ...campaign.slice(0,-1)]);
  assert.deepEqual(campaign.filter(log.available), [0]);
  log.complete(9, 1);
  assert.equal(log.record(9), null);
  for (const id of [0, 1, 2, 8]) log.complete(id, 0);
  assert.equal(log.prerequisite(4), 6);
  bus.best++;
  assert.equal(log.prerequisite(4), null);
  log.complete(4, 0);
  assert.equal(log.prerequisite(7), null);
  assert.equal(log.prerequisite(3), 7);
  rail.best++;
  assert.equal(log.prerequisite(3), null);
  assert.equal(log.unlocked(), 3);
});

test("Existing bus and rail unlocks survive the increase, but new scores cannot qualify by reloading", () => {
  const old = global.localStorage;
  const key = "pleaseopen.chapters.2";
  const data = new Map();
  global.localStorage = {getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v)};
  try {
    const read = (bus, rail) => progressLog({best:bus}, {best:rail});
    const save = {best:[1,1,1,null,1,null,12], store:4, legacy:-1};
    data.set(key, JSON.stringify(save));
    for (let i = 0; i < 2; i++) {
      const log = read(20,25);
      assert.equal(log.unlocked(),3);
      assert.equal(log.record(6),20);
      assert.equal(log.record(7),25);
      assert.equal(log.latest[6],12);
      assert.ok(log.available(4) && log.available(3));
    }
    data.set(key, JSON.stringify(save));
    assert.equal(read(20,24).unlocked(),7);
    assert.equal(read(20,31).unlocked(),7);
    assert.equal(read(20,32).unlocked(),3);
    data.set(key, JSON.stringify({...save,best:[1,1,1]}));
    assert.equal(read(19,0).unlocked(),6);
    assert.equal(read(24,0).unlocked(),6);
    assert.equal(read(25,0).unlocked(),4);
    data.clear();
    const fresh = read(0,0);
    for (const id of [0,1,2,8]) fresh.complete(id,1);
    fresh.complete(6,24);
    assert.equal(read(24,0).unlocked(),6);
    read(25,0).complete(4,1);
    assert.equal(read(25,31).unlocked(),7);
    assert.equal(read(25,32).unlocked(),3);
  } finally {
    if (old) global.localStorage = old;
    else delete global.localStorage;
  }
});

test("Every gap blocks later chapters, even with old access flags, without erasing completed runs", () => {
  const {campaign, scoreSlot, milestones} = require("./story.js");
  const previous = global.localStorage;
  const key = "pleaseopen.chapters.2";
  const data = new Map();
  global.localStorage = {getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v)};
  try {
    for (const [i,missing] of campaign.entries()) {
      const best = targets.slice(), latest = targets.map(n=>n-1);
      const bus = {best:missing===6 ? 24 : 40}, rail = {best:missing===7 ? 31 : 37};
      if (!milestones[missing] && missing!==8) best[scoreSlot(missing)] = latest[scoreSlot(missing)] = null;
      const store = missing===8 ? null : 17;
      const raw = JSON.stringify({best,latest,store,legacy:7,priorFactory:true,priorUnlocks:[],retainedAccess:[]});
      data.set(key,raw);
      const log = progressLog(bus,rail);
      assert.equal(log.unlocked(),missing);
      assert.deepEqual(campaign.filter(log.available),campaign.slice(0,i+1));
      for (const locked of campaign.slice(i+1)) {
        assert.equal(log.prerequisite(locked),missing);
        assert.ok(log.cleared(locked));
        log.complete(locked,0);
      }
      assert.equal(data.get(key),raw);
      const tester=progressLog(undefined,undefined,true);
      assert.ok(campaign.every(tester.available));
      tester.complete(16,0);
      assert.equal(data.get(key),raw);
      if (missing===6) bus.best=25;
      else if (missing===7) rail.best=32;
      else log.complete(missing,0);
      const restored=progressLog(bus,rail);
      assert.ok(campaign.every(restored.available));
      assert.ok(campaign.every(restored.cleared));
      assert.deepEqual(restored.best,best.map(n=>n??0));
      assert.deepEqual(restored.latest,latest.map(n=>n??0));
      assert.equal(restored.record(8),store??0);
      assert.equal(restored.record(6),bus.best);
      assert.equal(restored.record(7),rail.best);
    }
  } finally {
    if (previous===undefined) delete global.localStorage;
    else global.localStorage=previous;
  }
});

test("Legacy scores survive inserted chapters without granting access across a gap", () => {
  const old=global.localStorage;
  const data=new Map();
  global.localStorage={getItem:key=>data.get(key),setItem:(key,v)=>data.set(key,v)};
  try {
    for(let n=0;n<=6;n++){
      data.clear();
      data.set("pleaseopen.chapters.1",JSON.stringify(rescueTargets.slice(0,n)));
      const log=progressLog();
      const {campaign}=require("./story.js");
      assert.deepEqual(campaign.filter(log.available),campaign.slice(0,n>=2?4:n+1));
      assert.deepEqual(log.best.slice(0,n),rescueTargets.slice(0,n));
      assert.equal(log.unlocked(),[0,1,2,8][Math.min(n,3)]);
    }
    data.clear();
    data.set("pleaseopen.chapters.2",JSON.stringify({best:[1,null],legacy:6}));
    const sparse=progressLog();
    assert.equal(sparse.lessonAvailable(3),false);
    assert.equal(sparse.nextLesson(2),null);
    assert.equal(sparse.nextLesson(4,-1),2);
    assert.equal(sparse.unlocked(),1);
    assert.ok(!sparse.available(6));
    data.clear();
    data.set("pleaseopen.chapters.1",JSON.stringify([...rescueTargets,20]));
    const log=progressLog();
    assert.ok(!log.available(7));
    assert.equal(log.prerequisite(7),8);
    assert.equal(log.unlocked(),8);
    assert.equal(log.lessonAvailable(3),true);
    log.complete(8,16);
    assert.equal(progressLog().record(8),16);
    assert.ok(progressLog().available(7));
    data.clear();
    const fresh=progressLog();
    [0,1,2,8,6].forEach(id=>fresh.complete(id,id===6?21:1));
    assert.equal(progressLog().unlocked(),6);
    assert.equal(progressLog({best:25}).unlocked(),4);
    assert.equal(progressLog().available(3),false);
    assert.equal(storyEnding(progressLog().latest),null);
  } finally {
    if(old)global.localStorage=old;
    else delete global.localStorage;
  }
});

test("PCM cues are separate, audible at the event, and fit the animated doors", () => {
  const { clips } = require("./audio.js");
  const bank = require("node:fs").readFileSync(require.resolve("./assets/foley.wav"));
  assert.equal(bank.toString("ascii", 0, 4), "RIFF");
  assert.equal(bank.readUInt16LE(22), 1);
  assert.equal(bank.readUInt32LE(24), 24000);
  assert.equal(bank.readUInt16LE(34), 16);
  assert.equal(bank.toString("ascii", 36, 40), "data");
  let end = 0;
  for (const [cue, [ms, length]] of Object.entries(clips)) {
    const start = 44 + ms * 48;
    assert.ok(start >= end && length > 0, cue);
    end = start + length * 48;
    assert.ok(end <= bank.length, cue);
    let onset = Infinity, peak = 0;
    for (let i = start; i < end; i += 2) {
      const amp = Math.abs(bank.readInt16LE(i));
      peak = Math.max(peak, amp);
      if (amp > 1150 && onset === Infinity) onset = (i - start) / 48;
    }
    assert.ok(peak < 28000 && onset < 70, cue);
    if (/^step|Door|slide|return|chime|ding|cry|scream/.test(cue))
      assert.ok(onset < 20, cue);
  }
  assert.equal(clips.slide[1], opening * 1000);
  assert.equal(clips.railDoor[1], opening * 1000);
  assert.equal(clips.return[1], closing * 1000);
});

const {shopNight,shopVisit,shopInput,shopRelease,shopTick,shopTime,shopCan,shutterStops} = require("./shop.js");
function waitShop(v, seconds, cue) {
  for(let left=seconds; left>1e-8; left-=.05) shopTick(v,Math.min(.05,left),cue);
}
function waitingShop(changes={}) {
  const v=shopVisit({...shopNight(()=>.42)[0],attention:3,...changes},false);
  waitShop(v,2.5);
  return v;
}
test("Minazuki has six hours, two separated incidents, 18 humans, and a shuffled deck of clues",()=>{
  const seen=new Set();
  for(let n=0;n<200;n++){
    const night=shopNight();
    assert.ok(!night[0].ghost && night[1].ghost);
    assert.equal(night[0].minute,0);
    assert.ok(Math.abs(night.at(-1).minute+night.at(-1).span-360)<1e-6);
    for(let h=0;h<6;h++){
      const hour=night.filter(v=>v.hour===h);
      assert.equal(hour.filter(v=>!v.ghost).length,3);
      assert.ok(hour.every(v=>v.minute>=h*60 && v.minute<(h+1)*60));
    }
    const alerts=night.filter(v=>v.alarm);
    assert.equal(alerts.length,2);
    assert.ok(alerts[1].hour-alerts[0].hour>=2);
    for(const [i,v] of night.entries()){
      assert.ok(!v.double || !v.ghost);
      if(v.trick==="return")assert.equal(v.role,night[i-1].role);
      else if(i)assert.notEqual(v.role,night[i-1].role);
      seen.add(v.trick);
      seen.add(v.clue);
    }
  }
  for(const k of ["blood","hair","bend","hand","shadow","mirror","float","twin","echo","return","cart","grip"])
    assert.ok(seen.has(k),k);
});
function holdShopToLimit(v, wait=dt=>waitShop(v,dt)){
  assert.ok(shopInput(v,true,true));
  wait(1.62);
  assert.equal(v.position,shutterStops[3]);
  assert.ok(!v.raising && !shopInput(v,true));
  shopRelease(v);
  assert.ok(shopCan(v,true));
}
test("Shutter holds travel continuously at the same speed and park on release",()=>{
  for(const fps of [30,60,120]){
    const v=waitingShop();
    assert.ok(shopInput(v,true,true));
    for(let i=0;i<fps;i++){
      const prev=v.position;
      shopTick(v,1/fps);
      assert.ok(v.position>prev && v.position-prev<=.161/fps);
    }
    shopRelease(v);
    const parked=v.position;
    assert.ok(Math.abs(parked-.1536)<1e-8);
    waitShop(v,.4);
    assert.equal(v.position,parked);
    holdShopToLimit(v);
  }
});
test("A short tap nudges, a cancelled press brakes immediately and down interrupts raising",()=>{
  const v=waitingShop();
  shopInput(v,true,true);
  shopRelease(v,true);
  waitShop(v,.3);
  assert.equal(v.position,0);
  shopInput(v,true,true);
  shopRelease(v);
  waitShop(v,.3);
  assert.ok(v.position>.02 && v.position<.05);
  shopInput(v,true,true);
  waitShop(v,.83);
  assert.ok(shopInput(v,false));
  shopRelease(v);
  for(const level of [2,1,0]){
    if(level<2)assert.ok(shopInput(v,false));
    waitShop(v,.3);
    assert.equal(v.position,shutterStops[level]);
  }
});
test("A hold started during a short tap keeps the motor moving without a second ramp",()=>{
  const v=waitingShop();
  shopInput(v,true,true);
  waitShop(v,.07);
  shopRelease(v);
  waitShop(v,.05);
  assert.ok(shopInput(v,true,true));
  waitShop(v,.88);
  assert.ok(Math.abs(v.position-.1536)<1e-8);
  assert.ok(v.raising && v.held);
  shopRelease(v);
  assert.ok(!v.raising && !v.held);
});
test("Both kinds of visitor can duck to follow a sustained lift, never a single tap",()=>{
  for(const ghost of [false,true]){
    const v=waitingShop({ghost,watchGap:true,attention:9});
    shopInput(v,true);
    waitShop(v,.8);
    assert.equal(v.noticed,Infinity);
    shopInput(v,true,true);
    waitShop(v,.84);
    assert.ok(v.tracking && shopMotion(v).pose>1);
  }
});
test("Holding at a quarter never admits. Only a fresh press admits a human or ghost",()=>{
  for(const ghost of [false,true]){
    const v=waitingShop({ghost});
    const sounds=[];
    assert.ok(shopInput(v,true,true));
    waitShop(v,2.7);
    assert.equal(v.position,.25);
    assert.ok(!shopCan(v,true) && !shopInput(v,true));
    assert.equal(v.phase,"peek");
    shopRelease(v);
    assert.ok(shopInput(v,true));
    assert.ok(!shopInput(v,false));
    waitShop(v,5,name=>sounds.push(name));
    assert.equal(v.result,ghost?"lost":"saved");
    assert.equal(sounds.filter(name=>name==="board").length,ghost?0:1);
  }
});
test("Looking longer draws both visitors down. A slow decision loses a rescue or the game",()=>{
  for(const ghost of [true,false]){
    const v=waitingShop({ghost,attention:.82});
    waitShop(v,4);
    assert.equal(v.noticed,Infinity);
    shopInput(v,true);
    waitShop(v,1);
    assert.ok(isFinite(v.noticed));
    waitShop(v,8);
    assert.equal(v.result,ghost?"lost":"missed");
  }
});
test("The second pair must move away before opening",()=>{
  for(const delay of [1,3]){
    const v=waitingShop({double:true});
    holdShopToLimit(v);
    waitShop(v,delay);
    shopInput(v,true);waitShop(v,5);
    assert.equal(v.result,delay===1?"lost":"saved");
  }
});
test("A grip or a closing-time surge takes repeated down taps and respects the last safe tap",()=>{
  for(const alarm of [false,true])for(const early of [true,false]){
    const v=waitingShop({trick:alarm?"plain":"grip",ghost:true,alarm});
    if(alarm)waitShop(v,.6);
    else {shopInput(v,true);waitShop(v,.4);shopInput(v,false);}
    assert.equal(v.phase,"fight");
    assert.ok(!shopInput(v,true));
    for(let i=0;i<v.required-1;i++){assert.ok(shopInput(v,false));waitShop(v,.21);}
    waitShop(v,v.deadline-v.age+(early?-.01:.01));
    assert.equal(shopInput(v,false),early);
    waitShop(v,1.5);
    assert.equal(v.result,early?"safe":"lost");
  }
});
test("Minazuki rotates through four cameras, with a single intrusion and at most one late pursuer",()=>{
  const orders=new Set(), signs=new Set(), attacks=new Set();
  let seed=2303;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let n=0;n<160;n++){
    const night=shopNight(random);
    const cameras=night.filter(v=>v.camera);
    assert.deepEqual(cameras.map(v=>v.hour),[1,2,3,4]);
    assert.deepEqual(cameras.map(v=>v.aisle).sort(),[0,1,2,3]);
    orders.add(cameras.map(v=>v.aisle).join(""));
    assert.equal(cameras.filter(v=>v.intruder).length,1);
    assert.ok(!cameras[0].intruder);
    for(const cam of cameras){
      const group=night.filter(v=>v.hour===cam.hour);
      assert.equal(cam,group[0]);
      assert.ok(!cam.alarm && group.every(v=>v.aisle===cam.aisle));
      assert.ok(group.filter(v=>v.sign).length<=1);
      for(const v of group.filter(v=>v.sign)){
        assert.ok(v.ghost && !v.alarm && v.trick==="plain" && v.attention>=2.45);
        assert.equal(v.sign,["paper","frost","strings","reach"][cam.aisle]);
        signs.add(v.sign);
      }
    }
    const hosts=night.filter(v=>v.follower!=null);
    attacks.add(hosts.length);
    for(const v of hosts){
      const i=night.indexOf(v);
      assert.ok(v.hour>=3 && !v.camera && !v.ghost && !v.double);
      assert.ok(v.follower!==v.role && v.follower>=0 && v.follower<6);
      for(const next of [night[i-1],night[i+1]])
        assert.ok(!next.alarm && !next.camera && next.trick==="plain");
    }
  }
  assert.ok(orders.size>1);
  assert.equal(signs.size,4);
  assert.deepEqual([...attacks].sort(),[0,1]);
});
test("CCTV cues are timed once per scene and never spend the visitor's reaction time",()=>{
  const sounds=[["printer","tear"],["compressor","glass"],["spring","spring"],["wheels","rattle"]];
  for(const [aisle,sfx] of sounds.entries()){
    const item={...shopNight(()=>.42)[0],camera:true,aisle,intruder:true};
    const v=shopVisit(item,false), cues=[];
    const record=name=>cues.push([name,Math.round(v.feedTime*100)]);
    waitShop(v,3.1,record);
    assert.deepEqual(cues,[["relay",5],[sfx[0],50],[sfx[1],165],["interference",235]]);
    assert.equal(v.phase,"camera");
    shopTick(v,.04,record);
    assert.equal(v.phase,"knock");
    assert.equal(v.age,0);
    assert.equal(v.exposure,0);
    for(const up of [true,false]){
      const skipped=shopVisit(item,true), after=[];
      waitShop(skipped,.3);
      assert.ok(shopCan(skipped,up) && shopInput(skipped,up));
      assert.ok(!shopInput(skipped,up));
      waitShop(skipped,2.5,c=>after.push(c));
      assert.deepEqual(after,["knock"]);
      assert.equal(skipped.phase,"peek");
      assert.equal(skipped.position,0);
    }
  }
});
test("A pursuer only grabs after a rescue, with one boarding and the right attacker on defeat",()=>{
  const {shopAttacker}=require("./shop.js");
  for(const action of ["refuse","escape","lose","reduced"]){
    const v=waitingShop({hour:5,role:1,follower:0,reduced:action==="reduced"});
    const sounds=[];
    const wait=seconds=>waitShop(v,seconds,c=>sounds.push(c));
    shopInput(v,true);wait(.32);
    if(action==="refuse"){
      shopInput(v,false);wait(3);
      assert.equal(v.result,"missed");
      assert.ok(!v.pursued && !sounds.includes("grab"));
      continue;
    }
    holdShopToLimit(v,wait);
    wait(.56);
    assert.ok(shopInput(v,true));
    wait(2.8);
    assert.equal(v.phase,"fight");
    assert.ok(v.pursued && v.saved && !shopCan(v,true));
    assert.equal(shopAttacker(v),0);
    assert.equal(v.required,10);
    assert.ok(Math.abs(v.deadline-v.phaseAt-(v.reduced?6.7:4.7))<1e-6);
    if(action!=="lose"){
      for(let i=0;i<v.required;i++){assert.ok(shopInput(v,false));wait(.31);}
    }
    wait(7);
    assert.equal(v.result,action==="lose"?"lost":"saved");
    assert.deepEqual(sounds.filter(s=>s==="board" || s==="grab"),["board","grab"]);
  }
});

test("Slides are spaced out, separate from the grip, and skip tutorial and double visitors",()=>{
  let repeats=0,seed=306;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let n=0;n<250;n++){
    const night=shopNight(random);
    const attacks=night.map((v,i)=>v.slider==null?-1:i).filter(i=>i>=0);
    assert.ok(attacks.length>=1 && attacks.length<=2);
    if(attacks.length===2){
      repeats++;
      assert.ok(attacks[1]-attacks[0]>=8);
      assert.notEqual(night[attacks[0]].side,night[attacks[1]].side);
      assert.notEqual(night[attacks[0]].slider,night[attacks[1]].slider);
    }
    for(const i of attacks){
      const v=night[i];
      assert.ok(v.hour>0 && !v.ghost && !v.double && !v.camera && v.follower==null);
      assert.ok(v.slider!==v.role && v.slider>=0 && v.slider<6);
      for(const next of [night[i-1],night[i+1]])
        assert.ok(!next.alarm && next.follower==null && next.trick!=="grip");
    }
  }
  assert.ok(repeats>0 && repeats<250);
});

test("A sliding ghost needs a single timely drop after boarding and slips inside on a miss",()=>{
  const {shopAttacker}=require("./shop.js");
  for(const action of ["refuse","instant","late","fail","reduced"]){
    const v=waitingShop({hour:5,role:2,slider:0,reduced:action==="reduced"});
    const sounds=[];
    const wait=seconds=>waitShop(v,seconds,c=>sounds.push(c));
    shopInput(v,true);wait(.3);
    if(action==="refuse"){
      shopInput(v,false);wait(3);
      assert.equal(v.result,"missed");
      assert.ok(!sounds.includes("board") && !sounds.includes("skid"));
      continue;
    }
    holdShopToLimit(v,wait);
    wait(.5);
    shopInput(v,true);wait(2.15);
    assert.ok(v.saved && !shopInput(v,false));
    wait(.2);
    assert.equal(v.phase,"slide");
    assert.ok(!shopInput(v,true) && shopCan(v,false));
    assert.ok(Math.abs(v.deadline-v.slideAt-(v.reduced?1.66:1.01))<1e-6);
    if(action!=="instant"){
      wait(v.deadline-v.age-.012);
      assert.equal(v.position,.25);
    }
    if(action==="fail"){
      wait(.05);
      assert.ok(!shopInput(v,false) && !v.result);
      assert.equal(shopAttacker(v),0);
    }else{
      assert.ok(shopInput(v,false) && !shopInput(v,false));
      wait(.25);
      assert.equal(v.position,0);
    }
    wait(3);
    assert.equal(v.result,action==="fail"?"lost":"saved");
    assert.deepEqual(sounds.filter(c=>["board","skid","palm","latch"].includes(c)),
      ["board","skid",action==="fail"?"palm":"latch"]);
  }
});

test("A full shift is winnable at modest tap speed with and without reduced motion",()=>{
  for(let n=0;n<20;n++){
    let saved=0,time="00:00";
    for(const item of shopNight()){
      const v=shopVisit(item,n%2);
      for(let frame=0;!v.result&&frame<200;frame++){
        waitShop(v,.29);
        assert.ok(shopTime(v)>=time);
        time=shopTime(v);
        if(v.phase==="fight" || v.phase==="slide")shopInput(v,false);
        if(v.phase!=="peek")continue;
        if(v.raising)continue;
        if(v.held)shopRelease(v);
        if(v.peak<.25)shopInput(v,true,true);
        else if(v.ghost)shopInput(v,false);
        else if(!v.double || v.exposure>2.7)shopInput(v,true);
      }
      assert.equal(v.result,item.ghost?"safe":"saved");
      if(v.saved)saved++;
    }
    assert.equal(saved,18);
  }
});

const {shopMotion} = require("./shop.js");
test("A rescue resumes at the current kneeling or crawling pose, then rises before crossing",()=>{
  for(const delay of [0,.28,.8,1.48,2.7]){
    const v=waitingShop({ghost:false,attention:1.32});
    holdShopToLimit(v);
    waitShop(v,.52+delay);
    const prior=shopMotion(v);
    assert.ok(prior.pose>0);
    assert.ok(shopInput(v,true));
    assert.deepEqual(shopMotion(v),prior);
    waitShop(v,.46);
    assert.ok(shopMotion(v).pose<prior.pose);
    waitShop(v,.5);
    assert.equal(shopMotion(v).pose,0);
    assert.ok(shopMotion(v).walk>0);
  }
});
test("A visitor lowers onto hands before reaching under the gate, with one contact and scrape",()=>{
  for(const ghost of [false,true]){
    const v=waitingShop({ghost,attention:.5});
    const cues=[];
    shopInput(v,true);
    let last=0;
    for(let n=0;n<48;n++){
      waitShop(v,.05,c=>cues.push(c));
      const pose=shopMotion(v).pose;
      assert.ok(pose>=last && pose<=6);
      last=pose;
    }
    assert.equal(last,6);
    assert.deepEqual(cues,["plead","palm","drag"]);
    assert.ok(shopMotion(v).ready>0);
  }
});
test("A jammed gate keeps the visitor down through the last tap and release",()=>{
  const v=waitingShop({ghost:true,trick:"grip",attention:7});
  shopInput(v,true);waitShop(v,.35);
  shopInput(v,false);waitShop(v,.6);
  assert.equal(shopMotion(v).pose,6);
  while(v.phase==="fight"){
    assert.ok(shopInput(v,false));
    waitShop(v,.14);
  }
  assert.equal(v.phase,"seal");
  assert.equal(shopMotion(v).pose,6);
  assert.equal(shopMotion(v).press,0);
});

test("Room exits use clear wall panels and finish the lateral turn before boarding", () => {
  const {fitRoomDoor} = require("./story.js");
  for (let c=0; c<6; c++) for(const hall of [0,7]) for(const side of [-1,1]) {
    const entry = {side,start:1,emerge:2};
    fitRoomDoor(entry,c,hall);
    if(hall===0 && (c===2 || c===3)) assert.equal(entry.side,1);
    if(hall===0 && c===4) assert.equal(entry.side,-1);
    if(hall===7) assert.equal(entry.side,side);
    assert.equal(entry.shutter,c===2 && hall===0);
    assert.equal(entry.hinged, c!==4 && !(c===0 && hall===7) && !entry.shutter);
    const actor={entry,lane:side,at:4.46};
    let distance=Infinity;
    for(let f=0; f<=246; f++) {
      const p=entrancePose(actor,entry.emerge+f/100);
      assert.ok(p.swing>=.97 && p.swing<=1);
      assert.ok(Math.abs(p.offset)<=distance);
      assert.ok(p.out>=0 && p.out<=1);
      distance=Math.abs(p.offset);
    }
    assert.equal(distance,0);
  }
});

test("Local apparitions leave safe floors, existing incidents and rescue deadlines intact",()=>{
  const {planOmens}=require("./omens.js");
  const {lastPortrait}=require("./cinema.js");
  const names=new Set();
  for(let c=0; c<=8; c++) for(const reduced of [true,false]) {
    const floors=Array.from({length:14},(_,i)=>({
      floor:50-3*i,rate:1.04,tier:3,actors:[{kind:"G",skin:1,role:0,lane:0,at:5}]
    }));
    floors[2].actors[0].kind="H";
    floors[3].incident={kind:"blackout"};
    floors[4].snare={};
    floors[5].actors[0].entry={type:"door"};
    floors[6].actors[0].panic={};
    const original=structuredClone(floors);
    planOmens(floors,c,seal,reduced,{index:7,echo:8},()=>0);
    const selected=floors.flatMap((s,i)=>s.actors[0].omen?[i]:[]);
    const enabled=[3,4,5].includes(c);
    assert.deepEqual(selected,enabled?[9,12]:[]);
    for(const [i,s] of floors.entries()){
      if(!selected.includes(i)){assert.deepEqual(s,original[i]);continue;}
      const a=s.actors[0], o=a.omen;
      names.add(o.name);
      assert.equal(a.at,original[i].actors[0].at);
      assert.ok((a.at-o.cue)/s.rate-seal>=1.18);
      assert.ok(o.pause<o.cue && o.cue<o.launch && o.launch<a.at);
      assert.equal(Gait.walk(a,o.pause).left,Gait.walk(a,o.cue).left);
      assert.equal(Gait.walk(a,o.launch).running,true);
      assert.equal(Gait.walk(a,a.at).left,0);
      assert.deepEqual(lastPortrait(a,c),["omenFaces",c-3,o.row,3,2]);
    }
  }
  assert.deepEqual(names,new Set(["mask","walker","register","bow","visor","oil"]));
});

test("Overhead, crawling and limping hunters close on the passenger without crossing early", () => {
  const { stageHunt } = require("./hunters.js");
  const { lastPortrait } = require("./cinema.js");
  const { floorPace } = require("./pacing.js");
  const motions = ["swing", "scuttle", "limp"];
  for (const chapter of [2, 4, 3, 5]) {
    for (const reduced of [false, true]) {
      for (const [row, kind] of motions.entries()) {
        const s = { chapter, ...floorPace(chapter, 6) };
        const lead = { kind: "H", lane: -1, skin: 2, at: 4 * s.rate };
        const a = { kind: "G", lane: 0, skin: 3, at: 5 * s.rate, tail: { lead } };
        s.actors = [lead, a];
        stageHunt(s, kind, seal, reduced, () => 0.5);
        const { cue, launch, crossing } = a.hunt;
        assert.equal(crossing, lead.at);
        assert.ok(cue >= opening * s.rate && cue < launch && launch < crossing);
        assert.ok((a.at - crossing) / s.rate - seal >= (reduced ? 1.14 : 0.78));
        assert.equal(Gait.walk(a, cue - 0.01).ghost, false);
        assert.equal(Gait.walk(a, launch).running, true);
        assert.equal(a.tail, undefined);
        let distance = Infinity;
        for (let t = 0; t < a.at; t += 1 / 60) {
          const m = Gait.walk(a, t);
          assert.ok(m.left <= distance && m.left > Math.max(0, crossing - t));
          assert.ok(Number.isFinite(m.lane));
          assert.equal(Gait.step(a, t), Math.floor(m.phase / 2));
          distance = m.left;
        }
        assert.equal(Gait.walk(a, a.at).left, 0);
        assert.equal(Gait.walk(a, a.at).lane, 0);
        assert.deepEqual(lastPortrait(a, chapter), ["huntFaces", chapter - 2, row, 4, 3]);
        const hit = planImpact(s.actors, a.at - 0.8, seal * s.rate, closing * s.rate);
        assert.equal(hit.type, ["roof", "claw", "ram"][row]);
      }
    }
  }
});

test("Hunters rotate, keep two stops apart and avoid other scripted encounters", () => {
  const { planHunts } = require("./hunters.js");
  for (let chapter = 0; chapter <= 8; chapter++) {
    const stops = Array.from({ length: 16 }, () => ({
      chapter, rate: 1, tier: 4, actors: [
        { kind: "H", at: 4, lane: 1 },
        { kind: "G", at: 6, lane: -1 },
      ],
    }));
    stops[2].actors.pop();
    stops[3].snare = {};
    stops[4].actors[1].entry = {};
    stops[5].actors[0].trip = {};
    stops[6].actors[1].omen = {};
    stops[7].actors[1].falseReflection = true;
    stops[10].odd = {};
    const original = structuredClone(stops);
    planHunts(stops, chapter, seal, false, { index: 8, echo: 9 }, () => 0);
    const chosen = stops.flatMap((s, i) => s.actors.at(-1).hunt ? [i] : []);
    assert.deepEqual(chosen, [2,3,4,5].includes(chapter) ? [11,14] : []);
    for (const [i,s] of stops.entries()) {
      if (!chosen.includes(i)) assert.deepEqual(s, original[i]);
      else assert.deepEqual(s.actors[0], original[i].actors[0]);
    }
    assert.equal(new Set(chosen.map(i => stops[i].actors[1].hunt.kind)).size, chosen.length);
  }
});

test("The guide rollers cross every joint on the indicator tick, including one-floor trips", () => {
  const { rideProfile } = require("./elevator.js");
  for (let n = 1; n <= 49; n++) {
    const leg = rideProfile(n % 6, 50, 50 - n, 0.5);
    assert.equal(leg.duration, rideDuration(n));
    assert.equal(leg.seams.length, n);
    assert.ok(leg.ramp <= leg.coast && leg.coast < leg.brake && leg.brake < leg.duration);
    for (const [i, seam] of leg.seams.entries()) {
      assert.ok(seam.at > 0 && seam.at < leg.brake);
      assert.ok(Math.abs(n * rideProgress(seam.at, leg.duration) - i - 0.5) < 1e-9);
      assert.ok(seam.strength > 0 && seam.strength < 1.3);
      if (i) assert.equal(seam.side, -leg.seams[i-1].side);
    }
  }
});

test("Cabin load changes suspension, not timing, and the brake settles into the next landing", () => {
  const { rideProfile } = require("./elevator.js");
  const still = { x: 0, y: 0, roll: 0 };
  for (let building = 0; building < 6; building++) {
    const empty = rideProfile(building, 50, 45);
    const full = rideProfile(building, 50, 45, 1);
    assert.ok(full.pitch < empty.pitch);
    assert.equal(full.duration, empty.duration);
    assert.equal(full.seams[0].at, empty.seams[0].at);
    assert.ok(full.seams[0].strength < empty.seams[0].strength);
    for (const leg of [empty, full, rideProfile(building, 2, 1)]) {
      const d = leg.duration;
      const at = (s) => cabMotion(s, true, d, 1+s/closing, false, leg);
      assert.deepEqual(cabMotion(-.12, true, d, 3, false, leg), still);
      assert.deepEqual(at(0), cabMotion(2, false, 0, 1, false));
      assert.ok(at(.09).y > 1);
      assert.ok(at(leg.brake + .06).y < -1);
      assert.deepEqual(at(d), cabMotion(0, false, d, 0, false, leg));
      assert.deepEqual(cabMotion(2, false, d, 2/opening, false, leg), still);
      for (let s = 0; s < d; s += .017) {
        const m = at(s);
        assert.ok(Math.abs(m.x) < 4 && Math.abs(m.y) < 5 && Math.abs(m.roll) < .004);
        assert.deepEqual(cabMotion(s, true, d, 1+s/closing, true, leg), still);
      }
    }
  }
});

const { studioExposure } = require("./studio.js");
test("Ryzakka fades into and out of both cards", () => {
  for (const closing of [true, false]) {
    const opacity = t => studioExposure(t, closing, false, false).opacity;
    assert.equal(opacity(0), 0);
    assert.ok(opacity(.4) > 0 && opacity(.4) < 1);
    assert.equal(opacity(1), 1);
    assert.ok(opacity(3.3) > 0 && opacity(3.3) < 1);
    assert.equal(opacity(3.6), 0);
  }
});
test("Only a selected opening can show the figure during the brief splice", () => {
  for (const t of [1.99, 2.3]) {
    assert.equal(studioExposure(t, false, true, false).silhouette, false);
  }
  assert.equal(studioExposure(2.12, false, true, false).silhouette, true);
  assert.equal(studioExposure(2.12, false, false, false).silhouette, false);
  for (const [closing, reduced] of [[true, false], [false, true]]) {
    assert.deepEqual(studioExposure(2.08, closing, true, reduced),
      { opacity: 1, splice: false, silhouette: false });
  }
});

test("Ryzakka fades out before Please Open starts on its own clock", () => {
  const { openingCard } = require("./studio.js");
  assert.deepEqual(openingCard(0), { card:"developer", opacity:0 });
  assert.deepEqual(openingCard(.8), { card:"developer", opacity:1 });
  assert.ok(openingCard(1.6).opacity < .3);
  assert.deepEqual(openingCard(1.7), { card:"title", time:0 });
  assert.equal(openingCard(5.2).card, "title");
  assert.equal(openingCard(5.3).card, "done");
});

test("The game title opens on its own and respects reduced motion", () => {
  const { openingPose } = require("./studio.js");
  assert.equal(openingPose(.1, false).gap, 0);
  assert.equal(openingPose(.1, true).gap, 1);
  const halfway = openingPose(.63, false);
  assert.ok(halfway.gap > 0 && halfway.gap < 1);
  for (const reduced of [true, false]) {
    assert.equal(openingPose(1.1, reduced).gap, 1);
    assert.deepEqual(openingPose(1.8, reduced), { gap: 1, inscription: 1 });
  }
});

const { freightRoute, freightGap } = require("./freight.js");
test("Kasumi spreads all 26 workers over 30–32 calls and leaves time after every reveal", () => {
  const lengths = new Set();
  for (let i=0; i<180; i++) {
    const reduced = i%2===0;
    const route = freightRoute(reduced);
    lengths.add(route.length-1);
    assert.equal(route[0].floor,50);
    assert.equal(route.at(-1).floor,1);
    assert.equal(route.at(-1).hall,3);
    assert.equal(new Set(route.map(s=>s.hall)).size,9);
    const people = route.flatMap(s=>s.actors).filter(a=>a.kind==="H");
    assert.equal(people.length,allChapters[9].target);
    assert.equal(people.length,26);
    assert.equal(new Set(people.map(a=>a.role)).size,4);
    for (const [j, s] of route.slice(0,-1).entries()) {
      assert.ok(s.floor>route[j+1].floor);
      assert.notEqual(s.hall,route[j+1].hall);
      assert.deepEqual(locationTile(9,s.hall),["site",s.hall]);
      assert.ok(s.actors.length);
      if (reduced) assert.equal(s.dimAt,undefined);
      const last=s.actors.at(-1);
      assert.ok(s.actors.slice(0,-1).every(a=>a.kind==="H"));
      if (last.kind!=="M") continue;
      const ready = Math.max(opening, last.reveal/s.rate, (s.actors.at(-2)?.at ?? 0)/s.rate);
      const window = last.at/s.rate - seal - ready;
      const chase = s.actors.length>1;
      const disguise = ["split","fold"].includes(last.form);
      if (chase || disguise) {
        assert.ok(window >= (reduced ? 1.17 : .35));
        assert.ok(window <= (reduced ? 1.45 : .63));
      } else assert.ok(window >= (reduced ? 1.18 : .76));
      assert.equal(Gait.walk(last,last.reveal-.01).ghost,false);
      assert.equal(Gait.walk(last,last.at).ghost,true);
      assert.equal(Gait.walk(last,last.at).left,0);
    }
  }
  assert.deepEqual([...lengths].sort(),[30,31,32]);
});
test("Freight leaves meet at rest and retract on opposite guides", () => {
  for (const reduced of [false,true]) {
    for (let i=0; i<=100; i++) {
      const gap=freightGap(i/100,true,reduced);
      assert.ok(gap>=0 && gap<=1);
      assert.ok(Math.abs(1-gap-freightGap(i/100,false,reduced))<1e-6);
    }
    assert.equal(freightGap(0,false,reduced),0);
    assert.ok(freightGap(1,true,reduced)<1e-6);
    assert.ok(freightGap(seal/closing,true,reduced)<.3);
  }
});
test("A nine-chapter save opens Kasumi without mixing its score with train or shop records",()=>{
  const old=global.localStorage;
  let save=JSON.stringify({best:targets.slice(0,7),latest:targets.slice(0,7),store:15});
  const storage=new Map([["pleaseopen.chapters.2",save]]);
  global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  try {
    const read=()=>progressLog({best:28},{best:33});
    const log=read();
    assert.equal(log.unlocked(),12);
    assert.ok(!log.available(9));
    log.complete(12,18);
    assert.ok(!log.available(9));
    log.complete(13,44);
    assert.ok(read().available(9));
    assert.equal(log.record(9),null);
    assert.equal(storyEnding(log.latest),null);
    log.complete(9,26);
    log.complete(7,2);
    log.complete(9,27);
    assert.equal(read().record(7),33);
    assert.equal(read().record(8),15);
    assert.equal(read().record(9),26);
    assert.equal(storyEnding(read().latest),null);
    assert.ok(read().available(10));
    read().complete(10,28);
    assert.ok(read().available(11));
    assert.equal(storyEnding(read().latest), null);
    read().complete(11,25);
    assert.equal(storyEnding(read().latest),null);
    assert.ok(read().available(17) && read().lessonAvailable(11));
    read().complete(17,35);
    assert.ok(read().available(18) && read().lessonAvailable(13));
    read().complete(18,30);
    assert.ok(read().available(14) && read().lessonAvailable(9));
    read().complete(14,18);
    assert.ok(read().available(15) && read().lessonAvailable(10));
    read().complete(15,30);
    assert.equal(storyEnding(read().latest),null);
    assert.ok(read().available(16) && read().lessonAvailable(12));
    read().complete(16,20);
    assert.equal(storyEnding(read().latest).total,398);
  } finally {if(old)global.localStorage=old;else delete global.localStorage;}
});

const {pumpCage,snagOutcome,snagPosition,snagFrame} = require("./snag.js");
test("Kasumi mixes faults and attacks independently without skipping calls or repeating the last visit", () => {
  let seed=13, last;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const pairs=new Set(), sizes=new Set();
  for (let run=0;run<200;run++) {
    const route=freightRoute(false,random,last);
    const events=route.filter(s=>s.snag).map(s=>s.snag);
    sizes.add(events.length);
    assert.notEqual(events[0].fault,last?.first);
    assert.notEqual(events[0].attack,last?.attack);
    assert.ok(events.some(s=>s.fault==="fall"));
    assert.ok(events.some(s=>s.attack==="climb"));
    for (const key of ["fault","attack","figure"])
      assert.equal(new Set(events.map(s=>key==="figure"?s.figure.role:s[key])).size,events.length);
    let prev= -1;
    for (const [i,level] of route.entries()) {
      const s=level.snag;
      if (!s) continue;
      pairs.add(s.fault+"-"+s.attack);
      assert.ok(i-prev>=5);
      prev=i;
      assert.equal(s.from,level.floor);
      assert.equal(s.to,route[i+1].floor);
      if (s.fault==="fall") assert.ok(s.from-s.caughtAt>=3 && s.from-s.caughtAt<6);
      assert.equal(snagPosition(s,0),s.from);
      assert.equal(snagPosition(s,s.jam),s.caughtAt);
      for (let t=0;t<s.deadline;t+=.05) {
        const p=snagPosition(s,t);
        assert.ok(p<=s.from && p>s.to);
      }
      s.restart=s.deadline+1;
      s.duration=2;
      assert.equal(snagPosition(s,s.restart+s.duration),s.to);
    }
    last={first:events.at(-1).fault,attack:events.at(-1).attack};
  }
  assert.equal(pairs.size,9);
  assert.deepEqual([...sizes].sort(),[2,3]);
});

test("The freight pawl buffers individual taps and the final tooth must land before breach",()=>{
  for (const reduced of [false,true]) {
    for (const {snag:s} of freightRoute(reduced,()=>.12).filter(level=>level.snag)) {
      assert.equal(pumpCage(s,s.release-.01),false);
      assert.equal(snagFrame(s,0,reduced).aperture,0);
      assert.ok(snagFrame(s,s.release,reduced).aperture>.2);
      assert.ok(s.needed>=8 && s.needed<=11);
      const late=structuredClone(s);
      for (let i=0;i<s.needed;i++) {
        assert.ok(pumpCage(s,s.release+.65+i*.29));
        assert.ok(pumpCage(late,late.deadline-.06));
      }
      assert.equal(pumpCage(s,s.release+3.7),false);
      assert.ok(s.end < s.deadline);
      assert.equal(snagOutcome(s,s.end-.01),"jam");
      assert.equal(snagOutcome(s,s.end+.08),"sealed");
      assert.equal(snagOutcome(late,late.deadline+.08),"caught");
      assert.equal(snagOutcome(late,late.end),"caught");
      assert.equal(snagFrame(s,s.end,reduced).aperture,0);
      assert.equal(snagFrame(s,s.end+.7,reduced).fade,0);
      assert.ok(s.strokes.every((stroke,i)=>!i || stroke.start>=s.strokes[i-1].end));
    }
  }
});

test("Reduced motion keeps the same Kasumi route and extends the tap window without shaking",()=>{
  const map=reduced=>freightRoute(reduced,()=>0).filter(x=>x.snag).map(x=>x.snag);
  const normal=map(false);
  for (const [i,s] of map(true).entries()) {
    assert.equal(s.from,normal[i].from);
    assert.equal(s.to,normal[i].to);
    assert.ok(s.deadline>normal[i].deadline+1.5);
    for(let t=0;t<s.deadline;t+=.06) {
      const f=snagFrame(s,t,true);
      assert.ok(!f.x && !f.y && !f.roll);
      assert.ok(f.blackout<.3 && f.aperture>=0 && f.aperture<.5);
    }
  }
});

test("Share cards are readable without scripts and point at the published JPEG", () => {
  const fs = require("node:fs");
  const html = fs.readFileSync(require.resolve("./index.html"), "utf8");
  const head = html.split("</head>")[0].slice(0,4096);
  const meta = Object.fromEntries(
    [...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)"/g)]
      .map(([,name,value]) => [name,value]),
  );
  const home = head.match(/<link rel="canonical" href="(https:\/\/[^"]+)"/)[1];
  assert.equal(meta["og:url"],home);
  assert.equal(meta["og:title"], head.match(/<title>(.+)<\/title>/)[1]);
  assert.ok(meta.description);
  assert.equal(meta["og:description"],meta.description);
  assert.equal(meta["twitter:card"],"summary_large_image");
  for (const key of ["title","description","image","image:alt"])
    assert.equal(meta["twitter:"+key],meta["og:"+key]);
  assert.equal(meta["og:image"],new URL("please-open.jpg?v=129",home).href);
  assert.equal(meta["og:image:type"],"image/jpeg");
  const photo = fs.readFileSync(require.resolve("./assets/please-open.jpg"));
  assert.equal(photo.readUInt16BE(0),0xffd8);
  assert.ok(photo.length < 300*1024);
  assert.equal(meta["og:image:width"],"1200");
  assert.equal(meta["og:image:height"],"630");
  for (const icon of ["icon.svg","favicon.ico","favicon-32.png","apple-touch-icon.png"]) {
    assert.ok(head.includes('href="assets/'+icon+'"'));
    assert.ok(fs.statSync(require.resolve("./assets/"+icon)).size);
  }
});

const {foyerSchedule,foyerBounds,foyerTarget,foyerScenes,foyerPose}=require("./foyer.js");
test("Title hauntings leave quiet intervals, rotate scenes and allow at most one late visitor",()=>{
  const minor=new Set(["blink","fingers","shade","liftHead"]);
  const major=new Set(["doors","face","palm","eyes","tilt","floors"]);
  for (const value of [.08,.42,.95]) {
    const plan=foyerSchedule(()=>value);
    let last,ended=0,visits=0;
    const small=[],large=[];
    for (let i=1;i<=12000;i++) {
      const event=plan.tick(.1,()=>{});
      if (!event && last) ended=i;
      if (event && !last) {
        assert.ok(i-ended>=99);
        if (minor.has(event.name)) small.push(event.name);
        if (major.has(event.name)) large.push(event.name);
        if (event.name==="outside") {assert.ok(i>=1150);visits++;}
      }
      last=event;
    }
    assert.equal(visits,value<.32?1:0);
    for (const [list,expected] of [[small,minor],[large,major]]) {
      assert.deepEqual(new Set(list.slice(0,expected.size)),expected);
      assert.ok(list.every((v,i)=>!i||v!==list[i-1]));
    }
  }
});
test("The hidden taps can be silent, have a cooldown, and interrupt cleanly",()=>{
  const silent=foyerSchedule(()=>.07);
  assert.ok(!silent.tap());
  assert.equal(silent.tick(.1,()=>{}),null);
  const events=foyerSchedule(()=>.95), sounds=[];
  assert.ok(events.tap());
  for(let i=0;i<80;i++){
    const current=events.tick(.05,cue=>sounds.push(cue));
    assert.equal(current.name,"slam");
    assert.ok(!events.tap());
  }
  assert.deepEqual(sounds,["scrape","slam","slide"]);
  events.interrupt();
  assert.ok(!events.tick(.1,()=>assert.fail()));
  assert.ok(!events.tap());
});
test("The cover uses the original crop, with touch targets on phones and desktop",()=>{
  const wide=foyerBounds(1672,941,false);
  assert.deepEqual(wide,{left:852,top:0,width:820,height:941});
  for(const [w,h] of [[320,568],[390,844],[768,1024],[1366,768],[1916,872]]){
    const box=foyerBounds(w,h,w/h<=1.2);
    for(const [x,y] of [[350,281],[355,187]]) {
      assert.ok(foyerTarget(x,y));
      assert.ok(box.left+box.width*x/820>0 && box.left+box.width*x/820<w);
      assert.ok(box.top+box.height*y/941>0 && box.top+box.height*y/941<h);
    }
  }
  assert.ok(foyerTarget(748,465));
  assert.ok(!foyerTarget(550,305));
});
test("Doors trap fingers, reopen empty, then restore the figure. Every scene resets",()=>{
  const frame=age=>foyerPose({name:"doors",age,side:1},false);
  assert.equal(frame(1.9).grip,1);
  assert.ok(frame(1.9).slide>90 && frame(1.9).slide<106);
  assert.ok(frame(5).hide && !frame(5).slide);
  assert.ok(frame(6.8).outage>.95);
  for (const reduced of [true,false]) {
    for (const [name,[age]] of Object.entries(foyerScenes))
      assert.deepEqual(foyerPose({name,age,side:1},reduced),foyerPose(null,reduced),name);
  }
});

test("Kasumi pairs keep a short positive lead, and late disguises hold up to the threshold",()=>{
  const {lastPortrait} = require("./cinema.js");
  let seed=67;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for (let i=0;i<120;i++) {
    const route=freightRoute(!!(i%2),random);
    const forms=new Set();
    for (const s of route) {
      const ghost=s.actors.at(-1);
      if (ghost?.kind!=="M") continue;
      forms.add(ghost.form);
      const human=s.actors.at(-2);
      if (human) {
        // A player who waits to see the count change and reacts within
        // 330 ms can still take the entire crew.
        const shut=human.at+.33*s.rate;
        assert.ok(ghost.at>shut+seal*s.rate);
        assert.ok(!s.wedge);
      }
      if (ghost.portrait==null) continue;
      assert.deepEqual(lastPortrait(ghost,9),["rescueFaces",ghost.portrait%2,ghost.portrait>>1,2,2]);
      if (["fold","split"].includes(ghost.form)) {
        assert.ok(Gait.walk(ghost,ghost.reveal).left<.6);
        assert.ok(!ghost.falseReflection);
        if (human) assert.ok(Math.abs(ghost.reveal-human.at)<1e-8);
      }
      let last=Infinity;
      for (let now=.01;now<ghost.at;now+=.07) {
        const m=Gait.walk(ghost,now);
        assert.ok(m.left<=last && m.left>=0);
        if (human && now<human.at) assert.ok(m.left>human.at-now);
        last=m.left;
      }
    }
    assert.deepEqual(forms,new Set(["throw","accident","runner","fold","split","breach"]));
  }
});

test("Kasumi reveals four trades in different orders, without displacing workers or shaft incidents",()=>{
  const {lastPortrait}=require("./cinema.js");
  let seed=761;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const orders=new Set(), counts=new Set(), kinds=new Set();
  for (let run=0;run<200;run++) {
    const reduced=!!(run%2);
    const route=freightRoute(reduced,random);
    const attacks=route.filter(s=>s.breach);
    assert.deepEqual(new Set(attacks.map(s=>s.breach.role)),new Set([0,1,2,3]));
    counts.add(attacks.length);
    orders.add(attacks.map(s=>s.breach.role).join(""));
    const jams=attacks.filter(s=>s.wedge);
    assert.ok(jams.length===1 || jams.length===2);
    for(const [i,s] of attacks.entries()) {
      const a=s.breach;
      assert.ok(!s.snag && !s.dimAt && !s.actors.some(c=>c.crutch));
      assert.equal(s.actors.at(-1),a);
      if(i) {
        assert.notEqual(a.role,attacks[i-1].breach.role);
        assert.ok(route.indexOf(s)-route.indexOf(attacks[i-1])>=2);
      }
      assert.deepEqual(lastPortrait(a,9),["kasumiFaces",a.role%2,a.role>>1,2,2]);
      const leading=s.actors.at(-2);
      if (s.wedge) {
        assert.ok(!leading && a.bind===s.wedge.kind);
        assert.equal(a.at,s.rate*s.wedge.deadline);
        kinds.add(a.bind);
      }
      if (leading) {
        assert.ok(leading.at>a.reveal && a.at-leading.at>(seal+.33)*s.rate);
        assert.equal(leading.kind,"H");
      }
      const initial=Gait.walk(a,a.reveal-.01);
      assert.equal(initial.ghost,false);
      assert.equal(initial.phase,Gait.walk({...a,kind:"H",form:null},a.reveal-.01).phase);
      assert.equal(Gait.walk(a,a.reveal).ghost,true);
      assert.equal(Gait.walk(a,a.rushAt).left,a.depth);
      let last=Infinity;
      for(let t=0;t<a.at;t+=.048) {
        const m=Gait.walk(a,t);
        assert.ok(m.left<=last && m.left>0);
        if(leading && t<leading.at)assert.ok(m.left>leading.at-t);
        last=m.left;
      }
      assert.equal(Gait.walk(a,a.at).left,0);
    }
  }
  assert.ok(orders.size>20);
  assert.deepEqual(counts,new Set([4,5]));
  assert.deepEqual(kinds,new Set(["blades","cable"]));
});

test("Kasumi blades and cables seal on the last buffered tap, only the cable kicks back",()=>{
  const {breachGate}=require("./freight.js");
  for (const reduced of [false,true]) for(let i=0;i<40;i++){
    const jams=freightRoute(reduced).filter(s=>s.wedge?.kind);
    for(const {wedge:w} of jams){
      const gap=t=>breachGate(w.kind,t,w.needed,1,0,reduced);
      assert.equal(breachGate(w.kind,0,w.needed,0,0,reduced),1);
      assert.equal(gap(w.needed),0);
      const mid=Math.floor(w.needed/2);
      assert.equal(gap(mid)>gap(mid-1),w.kind==="cable");
      for(let n=0;n<w.needed;n+=.125)assert.ok(gap(n)>0 && gap(n)<1);
      assert.equal(pumpCage(w,w.release-.01),false);
      const late=structuredClone(w);
      for(let n=0;n<w.needed;n++) {
        assert.ok(pumpCage(w,w.release+.5+n*(reduced?.38:.25)));
        assert.ok(pumpCage(late,w.deadline-.05));
      }
      assert.equal(snagOutcome(w,w.end-.01),"jam");
      assert.equal(snagOutcome(w,w.deadline),"sealed");
      assert.equal(snagOutcome(late,late.deadline),"caught");
      assert.equal(pumpCage(w,w.deadline),false);
    }
  }
});

test("Kasumi crutch bluff shares gait, leaves two isolated jams, and demands sustained taps",()=>{
  for (const reduced of [false,true]) for(let i=0;i<60;i++) {
    const route=freightRoute(reduced);
    const safe=route.filter(s=>s.actors[0]?.crutch && !s.wedge);
    assert.ok(safe.length===2 || safe.length===3);
    const jams=route.filter(s=>s.wedge && s.actors[0].crutch);
    assert.equal(jams.length,2);
    assert.ok(route.indexOf(jams[1])-route.indexOf(jams[0])>=3);
    for (const s of jams) {
      assert.equal(s.actors.length,1);
      assert.ok(!s.snag && !s.dimAt);
      const a=s.actors[0], w=s.wedge;
      assert.equal(a.at,s.rate*w.deadline);
      assert.ok(w.needed>=21 && w.needed<=24);
      const worker={...a,kind:"H",at:a.reveal+2.42,reveal:undefined};
      for(let t=0;t<a.reveal;t+=.1) {
        const m=Gait.walk(a,t), h=Gait.walk(worker,t);
        assert.ok(Math.abs(m.left-h.left)<1e-8);
        assert.equal(m.phase,h.phase);
        assert.equal(m.ghost,false);
      }
      assert.equal(pumpCage(w,w.release-.01),false);
      const late=structuredClone(w);
      for(let j=0;j<w.needed;j++){
        assert.ok(pumpCage(w,w.release+.5+j*(reduced?.36:.25)));
        pumpCage(late,w.release+.5+j*(reduced?.43:.30));
      }
      assert.ok(w.end-w.release>=5);
      assert.equal(snagOutcome(w,w.deadline),"sealed");
      assert.equal(snagOutcome(late,w.deadline),"caught");
    }
  }
});

const {planTwins,twinMotion} = require("./twins.js");
test("Only the apartments reserve a single cart jam without losing a resident or stacking attacks",()=>{
  const floors=new Set(), sides=new Set();
  for (let c=0;c<allChapters.length;c++) {
    if (c>1) {
      const untouched=[];
      planTwins(untouched,c,false,()=>assert.fail("unrelated chapter rolled the cart"));
      assert.deepEqual(untouched,[]);
      continue;
    }
    for (let i=0;i<160;i++) {
      const reduced=i%2===1;
      const stops=directRoute(dressRoute(route(c),c,x=>x.reverse()),c,seal,reduced);
      const before=stops.slice();
      planTwins(stops,c,reduced);
      planTwins(stops,c,reduced);
      const haunting=planHaunting(stops,reduced);
      planSnares(stops,c,reduced,haunting,()=>0);
      const slots=stops.flatMap((s,n)=>s.snare?.kind==="cart"?[n]:[]);
      assert.equal(slots.length,1);
      const n=slots[0], s=stops[n];
      assert.ok(n>=4 && n<stops.length-1);
      assert.ok(!stops[n-1].snare && !stops[n+1].snare);
      if(haunting)assert.ok(![haunting.index,haunting.index+1,haunting.echo].includes(n));
      assert.ok(!s.incident && !s.scare && !s.phantom);
      assert.deepEqual(s.actors.map(a=>a.form),["cartGirl","cartBoy"]);
      assert.equal(s.actors[1].at,s.snare.deadline);
      assert.deepEqual(stops.map(l=>l.floor),before.map(l=>l.floor));
      assert.deepEqual(stops.map(l=>l.actors.filter(a=>a.kind==="H").length),
        before.map(l=>l.actors.filter(a=>a.kind==="H").length));
      assert.equal(s.hall,before[n].hall);
      floors.add(s.floor);
      sides.add(s.side);
    }
  }
  assert.ok(floors.size>10);
  assert.equal(sides.size,2);
});

test("The cart hits before taps count, the boy sprints through the laugh, and only the final tap saves the run",()=>{
  const {lastPortrait}=require("./cinema.js");
  for(const c of [0,1]) for (const reduced of [true,false]) {
    const stops=route(c);
    planTwins(stops,c,reduced);
    const {snare:s, actors}=stops.find(l=>l.snare);
    assert.deepEqual(lastPortrait(actors[1],c),["twins",2,3,4,4]);
    assert.ok(s.push>opening && s.contact-s.push<.45);
    assert.equal(s.required,c===0?13:15);
    assert.equal(tapSnare(s,s.contact-.01),false);
    assert.equal(ratchetPosition(s,s.contact,reduced),.5);
    const laugh=twinMotion(s,s.contact+.55);
    assert.equal(laugh.walk,0);
    assert.ok(laugh.stride>3);
    assert.ok(twinMotion(s,s.contact+1).walk>0);
    assert.equal(twinMotion(s,s.deadline).distance,0);
    const interval=(c===0?.25:.21)+(reduced?.1:0);
    for(let i=0;i<s.required-1;i++)assert.ok(tapSnare(s,s.contact+.4+i*interval));
    assert.equal(snareOutcome(s,s.deadline),"caught");
    assert.equal(tapSnare(s,s.deadline),false);
    const last=s.contact+.4+(s.required-1)*interval;
    assert.ok(tapSnare(s,last));
    assert.equal(tapSnare(s,last+.01),false);
    assert.equal(snareOutcome(s,last),"closing");
    assert.equal(snareOutcome(s,s.end),"sealed");
    assert.equal(ratchetPosition(s,s.end,reduced),1);
    assert.deepEqual(twinMotion(s,s.end),twinMotion(s,last));
  }
});

test("The boy runs out of the far corridor, passes the cart and accelerates into the lift",()=>{
  for (const chapter of [0,1]) for (const reduced of [false,true]) {
    const stops=route(chapter);
    planTwins(stops,chapter,reduced);
    const s=stops.find(l=>l.snare).snare;
    const at=p=>twinMotion(s,s.push+p*(s.deadline-s.push));
    assert.ok(at(0).height<40 && at(0).floor<300);
    assert.ok(twinMotion(s,s.contact).stride>=1);
    assert.ok(at(.5).lane*s.side<-.9);
    assert.ok(at(.65).height>200);
    assert.ok(at(1).height>540 && Math.abs(at(1).lane)<.001);
    const gains=[];
    let last=at(0);
    for (let i=1;i<=120;i++) {
      const m=at(i/120);
      assert.ok(m.distance<last.distance && m.floor>last.floor);
      assert.ok(m.stride>last.stride && m.height>last.height);
      gains.push(m.height-last.height);
      last=m;
    }
    assert.ok(gains.at(-1)>gains[0]*5);
    assert.equal(twinMotion(s,s.deadline).distance,0);
  }
});

const { planMutations } = require("./mutation.js");

test("Minato and Kurogane reserve distinct, spaced disguises without moving a rescue", () => {
  const { planOmens } = require("./omens.js");
  const { planHunts } = require("./hunters.js");
  for (const id of [0, 1, 2, 4, 6, 7, 8, 9])
    planMutations([], id, seal, false, null, () => assert.fail("unrelated route"));
  for (const id of [3, 5]) for (const reduced of [false, true]) {
    for (let run = 0; run < 100; run++) {
      const stops = directRoute(dressRoute(route(id), id, a => a.reverse()), id, seal, reduced);
      insertPhantom(stops, id, reduced);
      const haunting = planHaunting(stops, reduced);
      const humans = () => stops.flatMap(s => s.actors.filter(a => a.kind === "H"));
      const before = humans().map(a => [a, a.at]);
      planMutations(stops, id, seal, reduced, haunting);
      assert.deepEqual(humans().map(a => [a, a.at]), before);
      const reserved = stops.map(s => s.mutant);
      planSnares(stops, id, reduced, haunting);
      planOmens(stops, id, seal, reduced, haunting);
      planHunts(stops, id, seal, reduced, haunting);
      const roles = new Set();
      let previous = 0;
      for (const [i, actor] of reserved.entries()) {
        if (!actor) continue;
        const s = stops[i];
        assert.ok(i >= previous + 2 && i < stops.length - 1);
        previous = i;
        assert.ok(!roles.has(actor.role));
        roles.add(actor.role);
        assert.equal(actor, s.actors.at(-1));
        assert.ok(!s.scare && !s.odd && !s.phantom && !s.bait && !s.incident);
        assert.ok(!actor.omen && !actor.hunt && !actor.mask);
        assert.ok(actor.reveal / s.rate - .34 > opening);
        assert.ok(actor.reveal < actor.rushAt && actor.rushAt < actor.at);
        assert.ok(Number.isFinite(actor.lane));
        if (s.snare) {
          assert.equal(s.snare.kind, "line");
          assert.equal(s.actors.length, 1);
        }
        const lead = s.actors.at(-2);
        if (!lead) continue;
        assert.equal(lead.kind, "H");
        assert.ok(actor.reveal < lead.at);
        const latest = actor.at - seal * s.rate;
        const margin = (latest - lead.at) / s.rate;
        const min = (id === 3 ? .51 : .38) + (reduced ? .55 : 0);
        assert.ok(margin >= min && margin < min + .18);
        assert.ok(blockedByDoor(actor.at, latest, seal * s.rate));
        assert.ok(!blockedByDoor(actor.at, latest + .001, seal * s.rate));
      }
    }
  }
});

function mutationSet(id, reduced) {
  const stops = Array.from({length: 12}, (_, i) => ({
    side: 1, rate: 1.09, actors: i === 2 ? [{kind: "G"}] : [{kind: "H", lane: -1, at: 4.4}],
  }));
  planMutations(stops, id, seal, reduced, null, () => 0);
  return stops.filter(s => s.mutant);
}

test("All eight mutations begin as people, keep advancing, and end on the right close-up", () => {
  const { lastPortrait } = require("./cinema.js");
  for (const id of [3, 5]) for (const reduced of [false, true]) {
    const floors = mutationSet(id, reduced);
    assert.equal(new Set(floors.map(s => s.mutant.role)).size, 4);
    for (const {mutant: a} of floors) {
      assert.equal(Gait.walk(a, a.reveal - .001).ghost, false);
      assert.ok(Gait.walk(a, a.reveal).still);
      let last = Infinity;
      for (let j = 0; j <= 100; j++) {
        const m = Gait.walk(a, a.rushAt + j / 100 * (a.at - a.rushAt));
        assert.ok(m.running && m.ghost && m.left < last && m.left >= 0);
        last = m.left;
      }
      assert.ok(last < 1e-8);
      assert.deepEqual(lastPortrait(a, id), [id === 3 ? "minatoFaces" : "kuroganeFaces",
        a.role % 2, a.role >> 1, 2, 2]);
    }
  }
});

test("The IV line and machine chain allow early escape, then demand a complete tap sequence", () => {
  for (const id of [3, 5]) for (const reduced of [false, true]) {
    const {snare: s, mutant: a, rate} = mutationSet(id, reduced)[0];
    assert.equal(a.role, 1);
    assert.equal(s.required, id === 3 ? 9 : 12);
    assert.equal(a.at, s.deadline * rate);
    assert.equal(a.rushAt, s.contact * rate);
    assert.ok(s.contact - a.reveal / rate >= (reduced ? .61 : .33));
    assert.equal(tapSnare(s, s.contact - .01), false);
    for (let k = 0; k < s.required - 1; k++) assert.ok(tapSnare(s, s.release + .25 + k * .2));
    assert.equal(snareOutcome(s, s.deadline), "caught");
    assert.equal(tapSnare(s, s.deadline), false);
    assert.ok(tapSnare(s, s.deadline - .01));
    assert.equal(snareOutcome(s, s.deadline), "closing");
    assert.equal(snareOutcome(s, s.end), "sealed");
  }
});

const {planRailSignals, signalCue, tapSignal, signalClosure} = require("./railSignals.js");

test("Aone pursuers rotate four identities across terminals without moving any passenger", () => {
  const {lastPortrait} = require("./cinema.js");
  let seed = 1223;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const history = {}, deck = [];
  for (let lap = 0; lap < 150; lap++) {
    const villages = railRoute(false, lap * 11, random, history);
    const arrivals = () => villages.flatMap(v => v.actors.filter(a => a.kind === "H").map(a => a.at));
    const before = arrivals();
    planRailSignals(villages, history, false, random);
    assert.deepEqual(arrivals(), before);
    const seen = new Set();
    for (const stop of forestCalls(villages, history, false, random)) {
      if (!stop.pursuer) {
        assert.ok(!stop.actors.some(a => a.signal));
        continue;
      }
      const a = stop.pursuer, s = a.signal;
      assert.ok(!seen.has(s.id));
      seen.add(s.id);
      assert.notEqual(deck.at(-1), s.id);
      deck.push(s.id);
      if (deck.length % 4 === 0) assert.equal(new Set(deck.slice(-4)).size, 4);
      assert.equal(s.live, stop.actors.at(-2).at);
      assert.ok(a.reveal > a.start && a.reveal < s.live - seal);
      assert.ok(s.keys.length >= 3 && s.keys.length <= 5);
      assert.equal(s.keys.at(-1), false);
      assert.deepEqual(lastPortrait(a, 7), ["aoneFaces", s.id % 2, s.id >> 1, 2, 2]);
      let u = 0;
      for (let t = a.start; t < a.at; t += .04) {
        const m = chaseMotion(a, t);
        assert.ok(m.u >= u && m.u <= 1);
        u = m.u;
      }
      assert.ok(chaseMotion(a, a.at).u > .999);
    }
  }
});

test("Rapid rail inputs work at maximum heat, with a real pause and no early or wrong taps", () => {
  for (const reduced of [true, false]) for (const roll of [0,.999]) {
    const stops = Array.from({length:4}, () => ({
      actors: [{at:4},{kind:"G"}], pursuer: {heat:1},
    }));
    planRailSignals(stops, {}, reduced, () => roll);
    for (const {pursuer:a} of stops) {
      const s = a.signal;
      assert.equal(signalCue(a, a.reveal - .01), null);
      assert.equal(tapSignal(a, s.live - .001, s.keys[0]), false);
      assert.equal(signalClosure(s, s.live), 0);
      assert.equal(tapSignal(a, a.at, s.keys[0]), false);
      let now = s.live + .28, previous = 0;
      for (const [i, green] of s.keys.entries()) {
        if (s.pause && i === 2) {
          assert.equal(tapSignal(a, s.resume - .01, green), false);
          now = s.resume + .16;
        }
        const cue = signalCue(a, now);
        assert.ok(cue.ready && cue.green === green && cue.count >= 1);
        assert.equal(tapSignal(a, now, !green), false);
        assert.equal(s.taps, i);
        assert.ok(tapSignal(a, now, green));
        const position = signalClosure(s, now + .1);
        assert.ok(position > previous && position < 1);
        previous = position;
        now += .16 + (green !== s.keys[i+1] ? .11 : 0);
      }
      assert.ok(s.done && s.last < a.at);
      assert.equal(signalCue(a, s.last), null);
      assert.equal(signalClosure(s, s.last + .21), 1);
      assert.equal(tapSignal(a, s.last, false), false);
    }
  }
});

test("Rail switch deadlines contract with distance and allow extra time for reduced motion", () => {
  const make = (heat, reduced) => {
    const a = {heat};
    planRailSignals([{actors:[{at:4},a],pursuer:a}], {}, reduced, () => .999);
    return a;
  };
  const first = make(0, false), late = make(.98, false), slow = make(.98, true);
  assert.ok(late.at < first.at);
  assert.ok(late.reveal > first.reveal);
  assert.deepEqual(late.signal.keys, slow.signal.keys);
  assert.ok(Math.abs(slow.at - late.at - .85) < 1e-8);
  assert.ok(Math.abs(late.reveal - slow.reveal - .31) < 1e-8);
});

const Stride = require("./stride.js");
const {doorPace, crossedBeat, practicePattern, challengePattern, doorPattern, advancePattern, patternPress, finalApproach, doorFault} = require("./cadence.js");

test("Guided rehearsal teaches all four actions, including every Aone contact order", () => {
  for (const [kind, order] of Object.entries({
    odd:"0000", pressure:"0000", power:"1000", rebound:"0100", relay:"1010",
  })) {
    const p = practicePattern(kind==="odd" ? 11 : 7,kind,true,false);
    assert.equal(p.stages.map(s=>Number(s.open)).join(""),order);
    assert.deepEqual(p.stages.map(s=>s.type),["tap","hold","beat","tap"]);
    for (const [i,s] of p.stages.entries()) {
      if (i) {
        assert.ok(p.start > p.time);
        assert.equal(patternPress(p,s.open),false);
        advancePattern(p,s.pause+.01);
      }
      if (s.type === "hold") {
        patternPress(p,s.open);
        advancePattern(p,s.duration-.05);
        assert.equal(patternPress(p,s.open,true),false);
        assert.equal(p.index,i);
        patternPress(p,s.open);
        advancePattern(p,s.duration+.35);
        assert.ok(patternPress(p,s.open,true));
      } else {
        for (let n=0;n<s.n;n++) {
          if (s.type === "beat") advancePattern(p,p.beat-p.time);
          assert.ok(patternPress(p,s.open));
        }
      }
    }
    assert.ok(p.done);
  }
});

test("Random practice has the chapter's live cadence, including reduced motion", () => {
  for (const [bab, mode, event] of [
    [4,"odd",{}], [5,"odd",{}], [6,"snare",{kind:"phantom"}],
    ...["pressure","power","rebound","relay"].map(fault=>[7,"forest",{fault}]),
    [8,"snare",{kind:"phantom"}], [9,"odd",{}],
    ...["fall","cut","counterweight"].map(fault=>[10,"cage",{fault}]),
    [11,"wedge",{kind:"winch"}],
  ]) {
    for (const reduced of [false,true]) {
      const live = challengePattern(bab,event,mode,reduced,()=>.22);
      const practice = practicePattern(bab,mode==="forest" ? event.fault : "odd",false,reduced,()=>.22);
      assert.deepEqual(practice.stages,live.stages);
      assert.equal(practice.tolerance,live.tolerance);
      assert.ok(live.stages.every(s=>s.type!=="beat" || s.lead>=.24));
    }
  }
});

test("Reference hands finish with the chapter reserve, including red pauses and side changes",()=>{
  let seed=498;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const margins=[2.5,2.2,1.9,1.7,1.5,1.3,1.15,.95,.80,.65,.45,.35];
  for(let bab=1;bab<=12;bab++) for(const progress of [0,.5,1]){
    const pressure=.8+.2*progress;
    const patterns=new Set();
    let previous="";
    for(let i=0;i<80;i++){
      const kind=bab===7?"relay":bab===1?"cart":"jam";
      const p=challengePattern(bab,{kind},"snare",false,random,progress,previous);
      patterns.add(p.signature);
      previous=p.signature;
      assert.equal(p.pressure,pressure);
      const [min,max]=[[2,2],[2,3],[2,3],[3,3],[3,4],[3,4],[4,5],[4,5],[4,5],[5,6],[5,6],[5,7]][bab-1];
      assert.ok(p.stages.length>=min && p.stages.length<=max);
      assert.ok(p.stages.every(s=>s.n<=(bab<=3?4:bab<=7?5:bab<=10?7:9)));
      let spent=0,scale=1;
      const wait=dt=>spent+=advancePattern(p,dt)*scale;
      for(const [j,s] of p.stages.entries()){
        const swap=j>0 && s.open!==p.stages[j-1].open;
        wait(s.pause);
        for(let k=0;k<s.n;k++){
          wait(s.type==="beat"?p.beat-p.time+(p.steady?.26-p.tolerance:.12):k?.19:swap?.50:.30);
          if(s.type==="hold"){
            assert.equal(patternPress(p,s.open),false);
            wait(s.duration+.2);
          }
          assert.ok(patternPress(p,s.open,s.type==="hold"));
          scale=finalApproach(p,p.budget-spent,scale);
        }
      }
      assert.ok(p.done && !p.mistakes);
      assert.ok(Math.abs((p.budget-spent)/scale-margins[bab-1]/pressure)<1e-8);
    }
    assert.ok(patterns.size>=8);
  }
});

test("Kuroiwa's five brake failures raise pressure from 80% to 100% in order",()=>{
  const {mineRoute}=require("./mine.js");
  const jams=mineRoute(seal,false).filter(s=>s.wedge);
  assert.deepEqual(jams.map(s=>Math.round(100*doorPace(11,s.wedge.progress).pressure)),[80,85,90,95,100]);
  assert.equal(jams.at(-1).floor,1);
});

test("Chapters 1–7 allow two early or one intermediate missed pulse per encounter", () => {
  for (let bab=1;bab<=7;bab++) for (const reduced of [false,true]) {
    const ease = reduced ? 1.35 : 1;
    const kind = bab===7 ? "relay" : bab===3 ? "shutter" : "hook";
    // Select a random beat even in chapters that normally favour taps.
    let seed=111;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let played = 0;
    for (let run=0;run<50;run++) {
      const p = doorPattern(bab,kind,reduced,random);
      const i = p.stages.findIndex(s=>s.type==="beat");
      if (i<0) continue;
      played++;
      const s=p.stages[i];
      const period=[1.08,1.04,1,.98,.95,.92,.90][bab-1];
      assert.equal(s.tempo,period*ease);
      assert.ok(Math.abs(p.tolerance*2-[.83,.79,.75,.71,.68,.65,.64][bab-1]*ease)<1e-8);
      assert.ok(p.budget>p.stages.reduce((sum,item)=>sum+item.cost,0)+s.tempo*(bab<=3?1.75:1));
      p.index=i;
      p.beat=s.tempo+s.lead;
      advancePattern(p,p.beat+p.tolerance+.03);
      assert.equal(patternPress(p,s.open),false);
      assert.equal(p.mistakes,0);
      assert.equal(p.hits,0);
      assert.equal(p.speed,1);
      assert.equal(p.surge,0);
      advancePattern(p,p.beat-p.tolerance-p.time+.01);
      assert.ok(crossedBeat(p,p.time-.02));
      advancePattern(p,.55);
      assert.ok(patternPress(p,s.open));
      if (bab<=3) {
        advancePattern(p,p.beat+p.tolerance-p.time+.01);
        assert.equal(p.mistakes,0);
      }
      advancePattern(p,p.beat+p.tolerance-p.time+.01);
      assert.equal(p.mistakes,1);
      assert.ok(p.surge>0);
    }
    assert.ok(played>0);
  }
});

test("Chapters 8–10 forgive one miss, 11–12 none, and cues sound at midpoint", () => {
  for (let bab=8;bab<=12;bab++) {
    const p=doorPattern(bab,"jam",false,()=>0);
    p.index=p.stages.findIndex(s=>s.type==="beat");
    p.beat=p.stages[p.index].tempo+p.stages[p.index].lead;
    advancePattern(p,p.beat-p.tolerance+.01);
    assert.equal(crossedBeat(p,0),false);
    advancePattern(p,p.tolerance);
    assert.equal(crossedBeat(p,p.time-.02),true);
    advancePattern(p,p.tolerance);
    if(bab<=10) {
      assert.equal(p.mistakes,0);
      advancePattern(p,p.beat+p.tolerance-p.time+.01);
    }
    assert.equal(p.mistakes,1);
  }
});

test("All four station faults use a steady beat and allow time to switch sides", () => {
  let seed = 142;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const reduced of [false,true]) {
    const ease = reduced ? 1.35 : 1;
    for (const fault of ["pressure","power","rebound","relay"]) {
      for (let i=0;i<50;i++) {
        const p = challengePattern(7,{fault},"forest",reduced,random);
        assert.ok(Math.abs(p.tolerance-.32*ease)<1e-9);
        assert.ok(p.stages.some(s=>s.type==="beat"));
        for (const [j,s] of p.stages.entries()) {
          if (s.type!=="beat") continue;
          assert.equal(s.tempo,.90*ease);
          const switched = j>0 && s.open!==p.stages[j-1].open;
          assert.equal(s.lead,(switched ? .65 : .45)*ease);
          assert.equal(s.cost,s.pause+(s.lead+s.n*s.tempo+p.beatOffset));
        }
      }
    }
  }
  assert.equal(challengePattern(7,{},"signal",false).steady,false);
  assert.equal(challengePattern(8,{kind:"phantom"},"snare",false).steady,false);
});

test("Station audio cues fire once when green begins, including in both practice modes", () => {
  for (const p of [challengePattern(7,{fault:"pressure"},"forest",false,()=>0),
    practicePattern(7,"relay",true,false), practicePattern(7,"power",false,false,()=>0)]) {
    p.index = p.stages.findIndex(s=>s.type==="beat");
    const s = p.stages[p.index];
    p.beat = s.tempo + s.lead;
    for (let n=0;n<s.n;n++) {
      const before = p.time;
      advancePattern(p,p.beat - p.tolerance - p.time - .01);
      assert.equal(crossedBeat(p,before),false);
      advancePattern(p,.02);
      assert.ok(crossedBeat(p,p.time-.02));
      advancePattern(p,.39);
      assert.equal(crossedBeat(p,p.time-.39),false);
      assert.ok(patternPress(p,s.open));
    }
    assert.equal(p.mistakes,0);
  }
});

test("Every jam on a route shares its chapter limits regardless of path length",()=>{
  for(let bab=1;bab<=12;bab++) for(const reduced of [true,false]) {
    const level=doorPace(bab,.4,reduced);
    for(const mode of ["shutter","snare","odd","forest","cage","wedge"]) {
      const p=challengePattern(bab,{},mode,reduced,()=>.5,.4);
      assert.equal(p.margin,level.margin);
      assert.equal(p.tolerance,level.tolerance);
      assert.equal(p.freeBeats,level.misses);
      assert.ok(p.stages.every(s=>s.band===level.band));
    }
  }
});

test("A late tap after an anomaly beat misses once and the next pulse is playable", () => {
  const p = challengePattern(8,{kind:"phantom"},"snare",false,()=>0);
  advancePattern(p,p.beat+p.tolerance+.01);
  assert.equal(p.freeBeats,0);
  assert.equal(p.stages[0].type,"beat");
  advancePattern(p,p.beat+p.tolerance-p.time+.01);
  advancePattern(p,.04);
  assert.equal(patternPress(p,false),false);
  assert.equal(p.hits,0);
  assert.equal(p.mistakes,1);
  assert.equal(p.surge,1.25);
  advancePattern(p,p.beat-p.time);
  assert.ok(patternPress(p,false));
  assert.equal(patternPress(p,true),false);
  assert.equal(p.mistakes,2);
  assert.equal(p.surge,3.75);
  advancePattern(p,.15);
  assert.equal(patternPress(p,true),false);
  assert.equal(p.mistakes,3);
});

test("A player can recover from an early wrong button on both long and short anomaly paths", () => {
  for (const [bab, chapter, mode, event] of [
    [3,8,"shutter",{}], [7,7,"forest",{fault:"relay"}], [10,9,"cage",{}], [11,10,"wedge",{kind:"winch"}], [12,11,"wedge",{kind:"plastic"}],
  ]) {
    const p = challengePattern(bab,event,mode,false,()=>0);
    const deadline = 5;
    const path = Stride.challenge(event,mode,0,deadline,p.budget,chapter,{depth:bab===12?2.35:8});
    const d = {p,event:{path},now:0,deadline,scale:deadline/p.budget};
    function wait(dt) {
      while (dt>1e-8) {
        const tick = Math.min(.016,dt);
        d.now += advancePattern(p,tick,d);
        assert.ok(d.now<deadline);
        dt -= tick;
      }
    }
    assert.equal(patternPress(p,!p.stages[0].open),false);
    wait(.08);
    assert.ok(path.sample(d.now).u < .15);
    while (!p.done) {
      const s = p.stages[p.index];
      wait(s.type==="beat" ? p.beat-p.time : Math.max(0,p.start-p.time)+(p.hits ? .145 : .23));
      if (s.type==="hold") {
        patternPress(p,s.open);
        wait(s.duration+.12);
      }
      assert.ok(patternPress(p,s.open,s.type==="hold"));
      d.scale = finalApproach(p,deadline-d.now,d.scale);
    }
    assert.equal(p.mistakes,1);
  }
});

test("Every chapter can finish its jam before impact with just the existing action buttons", () => {
  let seed = 937;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const modes = new Set();
  for (let bab=1; bab<=12; bab++) for (const reduced of [true,false]) {
    for (let n=0; n<110; n++) {
      const kind = bab===7 ? ["pressure","power","relay","rebound"][n%4] : bab<=2 ? "cart" : "jam";
      const p = doorPattern(bab, kind, reduced, random);
      let cost = 0, hits = 0, scale = 1;
      const pass = dt => cost += advancePattern(p,dt)*scale;
      assert.ok(p.stages.length >= 2 && p.stages.length <= 7);
      assert.ok(!p.stages.at(-1).open);
      for (const [i,s] of p.stages.entries()) {
        modes.add(s.type);
        assert.equal(p.index,i);
        if (bab!==7) assert.equal(s.open,false);
        if (i) assert.ok(p.start > p.time);
        pass(p.start-p.time);
        for (let k=0; k<s.n; k++) {
          pass(s.type==="beat" ? p.beat-p.time : bab===11 ? (k ? .14 : .235) : k ? .15 : .26);
          if (s.type==="hold") {
            assert.equal(patternPress(p,s.open),false);
            pass(s.duration + s.band / 2);
          }
          assert.ok(patternPress(p,s.open,s.type==="hold"));
          scale = finalApproach(p,p.budget-cost,scale);
          hits++;
        }
      }
      assert.equal(hits,p.total);
      assert.equal(p.mistakes,0);
      assert.ok(p.done && cost < p.budget);
      assert.equal(patternPress(p,false),false);
    }
  }
  assert.equal(modes.size,3);
});

test("A red interval rejects surplus taps and accelerates the threat without moving the cue", () => {
  const p = doorPattern(1,"cart",false,()=>.7);
  for (let i=0;i<p.stages[0].n;i++) assert.ok(patternPress(p,false));
  const target=p.start;
  assert.equal(patternPress(p,false),false);
  assert.equal(p.hits,0);
  assert.equal(p.mistakes,1);
  assert.ok(advancePattern(p,.07)>.07);
  assert.equal(p.start,target);
  assert.equal(p.time,.07);
  advancePattern(p,.08);
  const speed=p.speed;
  assert.equal(patternPress(p,false),false);
  assert.ok(p.speed>speed);
  advancePattern(p,target-p.time+.01);
  assert.ok(patternPress(p,false));
});

test("Only release inside the hold band counts and an overlong press faults exactly once", () => {
  const p=doorPattern(10,"cage",false,()=>0);
  const stage=p.stages[0];
  assert.equal(stage.type,"hold");
  patternPress(p,false);
  advancePattern(p,stage.duration/2);
  assert.equal(patternPress(p,false,true),false);
  patternPress(p,false);
  advancePattern(p,stage.duration+stage.band+.05);
  assert.equal(p.held,null);
  assert.equal(patternPress(p,false,true),false);
  assert.equal(p.mistakes,2);
  assert.equal(p.index,0);
  patternPress(p,false);
  advancePattern(p,stage.duration+.05);
  assert.ok(patternPress(p,false,true));
  assert.equal(p.index,1);
});

test("Off-beat and wrong-switch taps never pay a tooth, missed beats retry at the next pulse", () => {
  const p=doorPattern(8,"snare",false,()=>0);
  const stage=p.stages[0];
  assert.equal(stage.type,"beat");
  const beat=p.beat;
  assert.equal(patternPress(p,false),false);
  advancePattern(p,beat+p.tolerance+.01);
  assert.equal(p.beat,beat+stage.tempo);
  assert.equal(p.mistakes,1);
  assert.equal(p.freeBeats,0);
  advancePattern(p,p.beat-p.time);
  assert.equal(patternPress(p,true),false);
  assert.equal(p.hits,0);
  assert.ok(patternPress(p,false));
  assert.equal(p.hits,1);
  assert.equal(patternPress(p,false),false);
});

test("The final cue cannot inherit banked seconds, even after very fast taps", () => {
  let seed = 73;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const types = new Set();
  for (let bab=1; bab<=11; bab++) for (let i=0; i<100; i++) {
    const p = doorPattern(bab,"jam",false,random);
    p.index = p.stages.length-1;
    const last = p.stages[p.index];
    types.add(last.type);
    const remaining = last.cost+3;
    const rate = finalApproach(p,remaining,1);
    const spare = remaining/rate-last.cost;
    assert.ok(Math.abs(spare-p.margin)<1e-9);
    assert.equal(finalApproach(p,.05,rate),rate);
    if (last.type==="tap" && last.n>1) {
      p.hits = last.n-1;
      const closing = finalApproach(p,remaining,rate);
      assert.ok(Math.abs(remaining/closing-p.interval-p.margin)<1e-9);
    }
  }
  assert.equal(types.size,3);
});

test("Faults stack even during a lunge and never move a hold or beat target", () => {
  const p=doorPattern(10,"cage",false,()=>0);
  const beat=p.beat;
  const normal=doorPattern(1,"cart",false,()=>0);
  const slow=doorPattern(10,"cage",true,()=>0);
  for (const q of [normal,p,slow]) doorFault(q);
  const debit=advancePattern(p,.2);
  assert.ok(debit>advancePattern(normal,.2));
  assert.ok(debit>advancePattern(slow,.2));
  assert.equal(p.beat,beat);
  assert.ok(Math.abs(p.tolerance-.20)<1e-9);
  const speed=p.speed;
  doorFault(p);
  doorFault(p);
  assert.equal(p.mistakes,2); // one touch cannot charge twice
  advancePattern(p,.15);
  doorFault(p);
  assert.ok(p.speed>speed && p.mistakes===3);
  const path = Stride.course(0,8,8);
  const d = {p,now:0,deadline:8,event:{path},scale:1};
  assert.ok(advancePattern(p,.4,d)>.95);
  assert.equal(p.surge,0);
});

test("Every door has distinct counterattacks with bounded poses and alternating sides", () => {
  const {campaign} = require("./story.js");
  const {planCounter,counterMotion} = require("./counter.js");
  for (const id of campaign) {
    const first = planCounter(id,null,0,()=>0);
    const next = planCounter(id,first,1,()=>0);
    assert.notEqual(first.move,next.move);
    assert.equal(first.side,-next.side);
    assert.equal(planCounter(id,null,0,()=>.99).move,next.move);
    for (const a of [first,next]) {
      assert.equal(counterMotion(a,a.start-.01),null);
      assert.equal(counterMotion(a,a.start+.57),null);
      assert.ok(counterMotion(a,a.start+.23).force>.93);
      for (let i=0;i<56;i++) {
        const c=counterMotion(a,a.start+i/100);
        assert.ok(c.step>=0 && c.step<=8);
        assert.ok(c.alpha>=0 && c.alpha<=1);
        assert.ok(Math.abs(c.dx)<.5 && Math.abs(c.dy)<.7 && Math.abs(c.roll)<.5);
      }
    }
  }
});

test("Counterattacks keep their ground through recovery, skipped frames and repeat strikes", () => {
  const {planCounter, counterFrame, counterDepth} = require("./counter.js");
  const {campaign} = require("./story.js");
  for (const id of campaign) for (const pick of [0,.99]) {
    const first = planCounter(id,null,0,()=>pick);
    const next = planCounter(id,first,.49);
    for (const fraction of [.36,.42,.46,.52,.56,.57,.68,.72,.74,.85]) {
      const depth = (attack,time) => counterDepth(counterFrame(attack,time),fraction);
      assert.equal(depth(first,-.01),0);
      const peak = depth(first,.25);
      assert.ok(Math.abs(peak-fraction)<1e-9);
      for (const time of [.31,.49,.56,.6,1,3])
        assert.equal(depth(first,time),peak);
      assert.equal(depth(next,next.start),peak);
      let last=peak;
      for (let i=1;i<=100;i++) {
        const d=depth(next,next.start+i/100);
        assert.ok(d>=last && d<1);
        last=d;
      }
      assert.ok(last>peak);
    }
  }
});

test("The boy lands farther down the corridor and keeps running from that tile", () => {
  const {planCounter, counterFrame, counterDepth} = require("./counter.js");
  const s={push:1,contact:1.44,deadline:5,side:1,end:Infinity};
  const first=planCounter(0,null,0,()=>0);
  const second=planCounter(0,first,.72);
  const position = t => twinMotion(s,1.6+t,
    counterDepth(counterFrame(t<.72 ? first : second,t),.36));
  let last=position(0);
  for (let i=1;i<=200;i++) {
    const m=position(i/100);
    assert.ok(m.distance<last.distance && m.stride>last.stride);
    assert.ok(m.height>last.height && m.floor>last.floor);
    last=m;
  }
  assert.equal(position(3.4).distance,0);
});

const {mineRoute} = require("./mine.js");
test("Kuroiwa ascends from B50, never strands a miner at a relay and only unloads on the surface", () => {
  let seed=92;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for (const reduced of [false,true]) for (let n=0;n<200;n++) {
    const route=mineRoute(seal,reduced,random);
    assert.ok(route.length>=34 && route.length<=36);
    assert.equal(route[0].floor,50);
    assert.equal(route.at(-1).floor,0);
    assert.ok(route.at(-1).terminal && route.at(-2).wedge);
    assert.equal(route.flatMap(s=>s.actors).filter(a=>a.kind==="H").length,28);
    let jams=0, ambushes=0;
    for(const [i,s] of route.slice(0,-1).entries()) {
      assert.ok(s.floor>route[i+1].floor && !s.terminal);
      assert.notEqual(s.hall,route[i+1].hall);
      if (!s.breach) continue;
      assert.equal(s.actors.at(-1),s.breach);
      if (s.wedge) {
        assert.equal(s.actors.length,1);
        assert.ok(s.wedge.launch<s.wedge.release && s.wedge.deadline>s.wedge.release);
        jams++;
        continue;
      }
      const last=s.actors.at(-2);
      if(last) ambushes++;
      const cue=(last?.at??s.breach.reveal)/s.rate;
      const arrival=s.breach.at/s.rate;
      const margin=arrival-seal-cue-(reduced ? .36 : 0);
      assert.ok(margin>=.17 && margin<=.357);
      assert.ok(blockedByDoor(arrival,cue+.16,seal));
      assert.ok(!blockedByDoor(arrival,arrival-seal+.001,seal));
    }
    assert.equal(jams,5);
    assert.equal(ambushes,17);
  }
});

test("Pit apparitions reveal only at the signal, gain ground and keep their own portraits", () => {
  const {lastPortrait}=require("./cinema.js");
  const stops=mineRoute(seal,false,()=>.39);
  const seen=new Set();
  for (const {breach:a} of stops) {
    if (!a) continue;
    assert.equal(Gait.walk(a,a.reveal-.001).ghost,false);
    assert.ok(Gait.walk(a,a.reveal).ghost);
    let distance=Infinity;
    for (let i=0;i<=100;i++) {
      const m=Gait.walk(a,a.at*i/100);
      assert.ok(m.left<=distance+1e-8);
      distance=m.left;
    }
    assert.ok(distance<1e-8);
    const tile=a.pit.collapse?3:a.role;
    assert.deepEqual(lastPortrait(a,10),["mineFaces",tile%2,tile>>1,2,2]);
    seen.add(tile);
  }
  assert.equal(seen.size,4);
  for(const pack of Object.values(languages)){
    const shots=chapterShots(10,[{level:stops[0],people:stops[0].actors}],[],pack);
    assert.ok(shots[0].tag.includes("B50"));
    assert.ok(shots[1].tag.includes(pack.chapters[10].surface));
    assert.equal(shots[1].line,pack.chapters[10].silence);
  }
});

test("A full approach covers 12 metres and ends on the threshold at each speed tier", () => {
  assert.equal(Stride.length * Stride.metres,12);
  const times = [16,8,16/3,4,8/3,2,4/3];
  for (const [i,speed] of Stride.speeds.entries()) {
    const dt = Stride.seconds(Stride.length,speed);
    assert.equal(dt,times[i]);
    const path = Stride.course(2,2+dt,dt,16,0,speed);
    for (let f=0;f<100;f++) {
      const pos = path.sample(2+dt*f/100);
      assert.equal(pos.speed,speed);
      assert.ok(Math.abs(pos.left-16*(1-f/100))<1e-8);
    }
    assert.equal(path.sample(2+dt).left,0);
  }
});

test("Walking and footfall cues agree in real time regardless of the lift clock", () => {
  for (const rate of [.79,1,1.36]) {
    const a = {kind:"H",skin:0,at:4.3};
    Stride.landing({actors:[a]},0,rate,roomBounds);
    assert.equal(a.at,8*rate);
    for (let n=0;n<=16;n++) {
      const t = rate*n/2;
      assert.equal(Gait.step(a,t),n);
      assert.ok(Math.abs(2*Gait.walk(a,t).left-(16-n))<1e-8);
    }
  }
});

test("Long patterns wait at the far end and all rushes reach the door on the deadline", () => {
  for (const duration of [1.15,2.3,4.7,7,12]) {
    const path = Stride.challenge({},'forest',2,7,duration,7);
    let prev = path.steps;
    for (let n=0;n<200;n++) {
      const t = 2+n/40;
      const {speed,left,contacts} = path.sample(t);
      assert.ok(left<=prev && left>0);
      if (speed) assert.ok(Math.abs(path.clockAt(left)-t)<1e-8);
      else {
        assert.equal(contacts,0);
        assert.equal(left,path.steps);
      }
      prev=left;
    }
    assert.equal(path.sample(7).left,0);
    assert.ok(path.sample(7-.1*5/duration).left>=.79999);
  }
});

test("Faults consume real steps, keep their gains and end in a full charge across frame rates", () => {
  for (const fps of [30,60,120]) {
    const p=doorPattern(1,"cart",false,()=>.7);
    const path=Stride.course(0,8,8);
    const d={p,event:{path},now:0,scale:1,deadline:8};
    function run(frames) {
      for (let n=0;n<frames;n++) {
        const before = path.sample(d.now).left;
        d.now += advancePattern(p,1/fps,d);
        assert.ok(path.sample(d.now).left<before);
      }
    }
    for (const gain of [.5,1,1.5]) {
      doorFault(p);
      const initial=path.sample(d.now).left;
      run(fps/2);
      assert.ok(Math.abs(initial-path.sample(d.now).left-p.speed-gain)<1e-8);
    }
    doorFault(p);
    run(fps/2);
    assert.ok(path.sample(d.now).left<4);
    while (d.now<8) run(1);
    assert.ok(p.time<2.4);
  }
});

test("Kasumi's disguised worker matches a survivor until the throw", () => {
  const levels=freightRoute(false,()=>.31);
  for (const level of levels) Stride.landing(level,9,level.rate,roomBounds);
  const pair = levels.map(l=>l.actors[0]).filter(a=>a?.crutch);
  const worker = pair.find(a=>a.kind==="H"), ghost = pair.find(a=>a.kind==="M");
  for (let t=0;t<ghost.reveal/ghost.pace;t+=.05) {
    const one=Gait.walk(worker,t*worker.pace), two=Gait.walk(ghost,t*ghost.pace);
    assert.ok(Math.abs(one.left-two.left)<1e-8);
    assert.ok(Math.abs(one.phase-two.phase)<1e-8);
  }
});

const Leap = require("./leap.js");
test("The original eleven leap locations have two local uniforms and two distinct leaper portraits", () => {
  const {reelOrder:campaign,chapters}=require("./story.js");
  const portraits=new Set();
  for (const [index,id] of campaign.slice(0,11).entries()) {
    const roles=new Set();
    for (const pick of [0,.99]) {
      const {identity}=Leap.flight(index+1,1,false,4,()=>pick);
      const [sheet,x,y,cols,rows]=identity.portrait;
      assert.ok(chapters[id].height[identity.role]>0);
      roles.add(identity.role);
      assert.ok(x>=0 && x<cols && y>=0 && y<rows);
      portraits.add([sheet,x,y].join("/"));
    }
    assert.equal(roles.size,2);
  }
  assert.equal(portraits.size,22);
});

test("All 22 leapers have five unique full-body images at their original aspect ratio", () => {
  const sizes=new Map();
  for(const sheet of Leap.sheets) {
    const data=require("node:fs").readFileSync(require.resolve("./assets/"+sheet+".webp"));
    assert.equal(data.toString("ascii",8,16),"WEBPVP8X");
    assert.ok(data[20]&16);
    sizes.set(sheet,[data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1]);
  }
  const frames=new Set();
  for(let bab=1;bab<=11;bab++) for(const pick of [0,.99]) {
    const rolls=[.4,pick,.98,.05];
    const j=Leap.flight(bab,1,false,4,()=>rolls.shift());
    j.path="straight";
    const times=[j.launch,j.resume+(j.at-j.resume)*.1,
      j.launch+(j.land-j.launch)*.33,j.launch+(j.land-j.launch)*.73,j.land];
    for(const [frame,time] of times.entries()) {
      const p=Leap.drawing(j,Leap.pose(j,time),time);
      assert.equal(p.frame,frame);
      assert.equal(p.sheet,"leap"+(bab%2 ? bab : bab-1));
      const [x,y,w,h]=p.rect, [width,height]=sizes.get(p.sheet);
      assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=width && y+h<=height);
      assert.ok(Math.abs(p.width/p.height-w/h)<1e-8);
      frames.add([p.sheet,...p.rect].join("/"));
    }
  }
  assert.equal(frames.size,110);
});

test("Both uniforms can walk in disguise, fold on cue or crawl from the start", () => {
  for (let bab=1;bab<=11;bab++) for (const role of [0,.99]) {
    const make=chance=>{
      const rolls=[.52,role,chance,.2];
      return Leap.flight(bab,-1,false,4,()=>rolls.shift());
    };
    const j=make(.1),direct=make(.9);
    assert.equal(j.identity,direct.identity);
    assert.equal(Leap.pose(direct,direct.start).crawl,true);
    assert.equal(Leap.pose(j,j.start-.01).visible,false);
    const walking=Leap.pose(j,j.start);
    assert.ok(walking.visible && !walking.crawl && !walking.ghost);
    const last=Leap.pose(j,j.launch-.25);
    assert.ok(!last.ghost && last.walk===8);
    assert.equal((walking.left-last.left)*2,4);
    const reveal=Leap.pose(j,j.launch-.24);
    assert.ok(reveal.ghost && reveal.crawl);
    const head=dt=>Gait.crawler(Leap.pose(j,j.launch+dt)).head.y;
    assert.ok(head(-.24)>head(-.12) && head(-.12)>head(0));
    assert.equal(j.at-j.land,direct.at-direct.land);
    const steps=[];
    Leap.sounds(j,j.start,j.launch,()=>{},left=>steps.push(left));
    assert.deepEqual(steps,[6,5.5,5,4.5]);
    Leap.sounds(direct,direct.start,direct.launch,()=>{},()=>assert.fail("crawler footstep"));
  }
});

test("The shutter allows the full approach even when the impostor follows a rescue", () => {
  const rescue=6.2;
  const mimic=Leap.flight(3,1,false,rescue+.39,()=>0);
  assert.ok(Math.abs(mimic.start-rescue)<1e-8);
  assert.equal(Leap.pose(mimic,rescue+1.95).ghost,false);
  const direct=Leap.flight(3,1,false,rescue+.39,()=>.99);
  assert.equal(direct.launch,rescue+.39);
});

// The crawler's joint coordinates are local to its supporting surface.
function leapHands(m) {
  const {axis:a,lane}=m;
  return Gait.crawler(m).limbs.map(({wrist:{x,y}})=>a ?
    {x:lane+a.x+a.c*x-a.s*y,y:a.y+a.s*x+a.c*y} : {x:lane+x,y});
}

test("Leapers use the architecture of their stops and keep both approaches available", () => {
  for(let bab=1;bab<=11;bab++) {
    const outdoors=bab===5 || bab===7;
    for(const mimic of [false,true]) {
      const moves=new Set();
      for(let i=0;i<100;i++) {
        const rolls=[.4,.7,mimic?.1:.8,i/100];
        const j=Leap.flight(bab,1,false,4,()=>rolls.shift(),i%8);
        assert.equal(j.mimic,mimic);
        moves.add(j.path);
        assert.ok(j.path);
        if(mimic) assert.equal(Leap.pose(j,j.launch-.32).axis,null);
        if(outdoors) assert.ok(["cross","skim","vault"].includes(j.path));
      }
      assert.ok(moves.size>=3);
      assert.equal(moves.has("wall"),!outdoors && !mimic);
      assert.equal(moves.has("ceiling"),!outdoors && !mimic);
      assert.equal(moves.has("bank"),!outdoors);
    }
  }
});

test("Wall and ceiling grips follow the supporting plane, then release towards the sill", () => {
  for(const side of [-1,1]) for(const bab of [1,3,6,8,9,10,11]) {
    for(const path of ["ceiling","wall","bank"]) {
      const j={...Leap.flight(bab,side,false,4,()=>.88),path};
      const touch=j.launch+(path==="bank"?.38:0)*(j.land-j.launch);
      const grip=Leap.drawing(j,Leap.pose(j,touch),touch);
      assert.equal(grip.frame,path==="bank"?4:0);
      assert.ok(Math.abs(path==="ceiling" ? j.height-grip.y : j.width-side*grip.x)<1e-7);
      for(const hand of leapHands(Leap.pose(j,touch))) {
        const gap=path==="ceiling"?j.height-hand.y:j.width-side*hand.x;
        assert.ok(Math.abs(gap-.049)<1e-7);
      }
      const landed=Leap.pose(j,j.land);
      const sprite=Leap.drawing(j,landed,j.land);
      assert.equal(sprite.frame,4);
      assert.equal(sprite.y,0);
      assert.equal(sprite.angle,0);
      assert.equal(landed.axis,null);
      assert.ok(Math.abs(landed.lane)<1e-8);
      for(const hand of leapHands(landed))assert.equal(hand.y,.049);
    }
  }
});

test("The seven arcs stay continuous and never borrow time from the last two steps", () => {
  for(const side of [-1,1]) {
    const j=Leap.flight(10,side,false,3.2,()=>.9);
    const heights=new Set();
    for(const path of ["ceiling","wall","straight","skim","cross","bank","vault"]) {
      j.path=path;
      let previous=Leap.pose(j,j.launch);
      for(let i=1;i<=160;i++) {
        const pose=Leap.pose(j,j.launch+(j.land-j.launch)*i/160);
        assert.ok(pose.left<previous.left);
        assert.ok(Math.abs(pose.lane-previous.lane)<.05);
        const hands=leapHands(pose);
        const prior=leapHands(previous);
        for(let h=0;h<2;h++)
          assert.ok(Math.hypot(hands[h].x-prior[h].x,hands[h].y-prior[h].y)<.1);
        if(i===80) heights.add(hands[0].y.toFixed(3));
        previous=pose;
      }
      assert.ok(Math.abs(previous.left-1)<1e-8);
      assert.equal(Leap.pose(j,j.at).left,0);
    }
    assert.equal(heights.size,7);
  }
});

test("The leaper lands two floor intervals out, plants both palms and never retreats", () => {
  for (let bab=1; bab<=11; bab++) for (const soft of [false,true]) {
    for (const pick of [0,.45,.99]) {
      const j = Leap.flight(bab,-1,soft,3.2,()=>pick);
      assert.ok([8,9,10].includes(j.span));
      assert.equal(Leap.pose(j,j.launch).left*2,j.span);
      const landing = Leap.pose(j,j.land);
      assert.equal(landing.left*2*Stride.metres,1.5);
      const air = leapHands(Leap.pose(j,(j.land+j.launch)/2));
      const palms = leapHands(landing);
      if (soft) assert.equal(Leap.pose(j,(j.land+j.launch)/2).axis,null);
      for (let i=0;i<2;i++) {
        assert.ok(air[i].y>palms[i].y+.25);
        assert.equal(palms[i].y,.049);
      }
      let prev = Infinity;
      for (let f=0;f<150;f++) {
        const m=Leap.pose(j,j.launch-1.78+(j.at-j.launch+1.78)*f/150);
        assert.ok(m.left<=prev && m.left>0);
        prev=m.left;
      }
      assert.equal(Leap.pose(j,j.at).left,0);
      assert.ok(j.at-j.land>seal);
    }
  }
});

test("Jump, palm impact and the last scrape each sound once even at low frame rates", () => {
  for (const path of ["wall","ceiling","bank","skim"]) for (const fps of [12,30,60,120]) {
    const j={...Leap.flight(11,1,false,3.2),path};
    const cues=[];
    for (let i=0;i<fps*5;i++)
      Leap.sounds(j,i/fps,(i+1)/fps,name=>cues.push(name));
    assert.deepEqual(cues,path==="bank" ? ["coil","jump","rebound","land","scrape"] :
      ["coil","jump","land","scrape"]);
  }
});

test("A leap preserves every boarding and its real seal deadline across lift and transit speeds", () => {
  const {lastPortrait} = require("./cinema.js");
  for (const rate of [.72,1,1.33]) for (const bab of [1,5,7,11]) {
    const human={kind:"H",at:5*rate,lane:-1};
    const safe={rate,actors:[human,{kind:"G"}]};
    const special=["snare","odd","pursuer","wedge","forest","incident","snag","mutant"]
      .map(key=>({[key]:{},actors:[{kind:"G"}]}));
    const stops=[{}, {}, ...special, safe, {}];
    const ghost=Leap.plan(stops,bab,false,rate,null,()=>0);
    assert.deepEqual(safe.actors,[human,ghost]);
    assert.ok(special.every(s=>!s.actors[0].leap));
    assert.ok(ghost.leap.launch>human.at/rate);
    const photo=lastPortrait(ghost,require("./story.js").campaign[bab-1],[]);
    assert.deepEqual(photo,ghost.leap.identity.portrait);
    assert.equal(photo[0],({1:"last",5:"lastBus",7:"railGhosts",11:"mineFaces"})[bab]);
    const latest=ghost.leap.at-seal;
    assert.ok(latest>ghost.leap.land);
    assert.ok(blockedByDoor(ghost.at,latest*rate,seal*rate));
    assert.ok(!blockedByDoor(ghost.at,(latest+.001)*rate,seal*rate));
  }
});

test("The jumping shopper attacks only after a rescue and leaves its score intact", () => {
  const {shopAttacker}=require("./shop.js");
  for (const close of [true,false]) {
    const item=shopNight(()=>.42).find(v=>v.jumper);
    assert.ok(!item.ghost && !item.double && item.slider==null && item.follower==null);
    const v=shopVisit(item,false), events=[];
    const advance=dt=>waitShop(v,dt,name=>events.push(name));
    advance(v.delay+.1);
    holdShopToLimit(v,advance);
    assert.ok(shopInput(v,true));
    advance(2.10);
    assert.ok(v.saved && v.leap && !shopCan(v,true));
    assert.equal(shopAttacker(v),"leaper");
    advance(v.leap.land-v.age+.01);
    assert.ok(shopCan(v,false));
    assert.deepEqual(events.filter(e=>["board","jump","land"].includes(e)),["board","jump","land"]);
    if(close)assert.ok(shopInput(v,false));
    advance(1.2);
    assert.equal(v.result,close?"saved":"lost");
    assert.equal(events.filter(e=>e==="board").length,1);
  }
});

test("Only a successful CLOSE during flight can roll a hard impact", () => {
  const noRoll=()=>assert.fail("rolled outside the airborne window");
  assert.equal(Leap.slam(null,1,seal,closing,noRoll),null);
  for (let bab=1;bab<=11;bab++) {
    const j=Leap.flight(bab,1,false,4,()=>.82);
    const press=(j.launch+j.land)/2;
    for (const t of [j.launch-.001,j.land,j.land+.18,j.at])
      assert.equal(Leap.slam(j,t,seal,closing,noRoll),null);
    assert.equal(Leap.slam({...j,at:press+seal-.001},press,seal,closing,noRoll),null);
    assert.equal(Leap.slam(j,press,seal,closing,()=>.35),null);
    const hit=Leap.slam(j,press,seal,closing,()=>.349);
    assert.equal(hit.type,"slam");
    assert.ok(hit.at>press+closing && hit.at>j.land);
    assert.ok(blockedByDoor(j.at,press,seal));
    assert.equal(impactFrame(hit,-.001,false),null);
  }
});

test("Each door has its own resonance, recoils once and retains the crease at rest", () => {
  const tones=new Set(),materials=new Set();
  for (let bab=1;bab<=11;bab++) {
    for (const side of [-1,1]) {
      const j=Leap.flight(bab,side,false,3,()=>.2);
      const hit=Leap.slam(j,j.launch,seal,closing,()=>0);
      materials.add(hit.material);
      tones.add(hit.hz);
      assert.equal(hit.side,j.path==="cross"?-side:side);
      const kick=impactFrame(hit,.031,false), rest=impactFrame(hit,4,false);
      assert.ok(Math.abs(kick.x)>6 && Math.abs(kick.y)>4);
      assert.ok(kick.depth>1 && Math.abs(rest.depth-1)<.001);
      assert.ok(Math.abs(rest.x)+Math.abs(rest.y)<.001);
      const still=impactFrame(hit,.031,true);
      for (const k of ["x","y","roll","flex","dim"]) assert.equal(Math.abs(still[k]),0);
      assert.equal(still.depth,1);
    }
  }
  assert.equal(tones.size,11);
  assert.equal(materials.size,11);
});

test("Shutter catches an airborne jumper only after the slats shut, with one rescue", () => {
  for (const reduced of [false,true]) {
    const j=Leap.flight(3,-1,reduced,5,()=>.9);
    const v=shopVisit({side:-1,role:1,ghost:false,jumper:true},reduced);
    Object.assign(v,{saved:true,phase:"slide",leap:j,deadline:j.at,position:1,age:j.launch});
    assert.ok(shopInput(v,false));
    assert.equal(shopInput(v,false),false);
    const hit=Leap.slam(j,v.age,0,v.motion,()=>0);
    assert.ok(hit.at>=j.land && hit.at>v.age+v.motion);
    const cues=[];
    waitShop(v,hit.delay,name=>cues.push(name));
    assert.equal(v.phase,"rest");
    assert.equal(v.position,0);
    assert.deepEqual(cues,["latch"]);
    waitShop(v,1);
    assert.equal(v.result,"saved");
  }
});

const Struggle = require("./struggle.js");
test("Only the five pursuit chapters pair the last passenger with a pursuer, away from scripted attacks", () => {
  const {campaign} = require("./story.js");
  for (const [index,id] of campaign.entries()) {
    for (const soft of [false,true]) {
      const calls = Array.from({length:23},()=>({actors:[{kind:"H",at:4,role:1}]}));
      const special=["odd","forest","pursuer","snare","wedge","snag","incident"];
      special.forEach((key,i)=>calls[i+1][key]={});
      const actors=["leap","mutation","trip","chair","crutch","falseReflection"];
      actors.forEach((key,i)=>calls[i+8].actors[0][key]={});
      Struggle.plan(calls,id,1,soft,{index:14,echo:16},()=>0);
      const selected=calls.flatMap((s,i)=>s.clash?[i]:[]);
      assert.deepEqual(selected,![7,3,5,9,10].includes(id) ? [] : soft || id===7 ? [17] : [17,21]);
      assert.equal(calls.at(-1).clash,undefined);
    }
  }
});

test("Struggles preserve rescue totals and boarding margins across train, hospital, factory, site and mine", () => {
  const {chapters}=require("./story.js");
  for (const id of [7,3,5,9,10]) {
    for (const soft of [false,true]) {
      for (let i=0;i<30;i++) {
        const stops=id===7 ? railRoute(soft,i*11) : id===10 ? mineRoute(seal,soft) :
          id===9 ? freightRoute(soft) : directRoute(dressRoute(route(id),id,x=>x.reverse()),id,seal,soft);
        const original=stops.map(s=>s.actors.slice());
        Struggle.plan(stops,id,chapters[id].rate,soft,null);
        let last=-4, count=0;
        for(const [k,s] of stops.entries()) {
          const c=s.clash;
          if (!c) continue;
          assert.ok(k-last>=4);
          last=k;
          count++;
          assert.equal(s.actors.at(-2),c.human);
          assert.equal(s.actors.at(-1),c.spirit);
          const humans=list=>list.filter(a=>a.kind==="H").map(a=>a.role);
          const expected=humans(original[k]);
          expected[expected.length-1]=Struggle.locations[id].human;
          assert.deepEqual(humans(s.actors),expected);
          assert.equal(c.spirit.role,Struggle.locations[id].role);
          assert.equal(humans(s.actors).filter(role=>role===c.human.role).length,1);
          const rate=s.rate??chapters[id].rate;
          const gap=c.danger-c.safe;
          assert.ok(gap>=seal+.49+(soft ? .45 : 0));
          if(original[k].at(-1).kind!=="H")
            assert.ok(gap*rate+1e-8>=original[k].at(-1).at-original[k].at(-2).at);
          assert.ok(blockedByDoor(c.human.at,c.hit*rate,seal*rate));
          assert.ok(!blockedByDoor(c.human.at,c.safe*rate,seal*rate));
          assert.ok(blockedByDoor(c.spirit.at,(c.safe+.4)*rate,seal*rate));
          assert.ok(!blockedByDoor(c.spirit.at,c.danger*rate,seal*rate));
        }
        assert.ok(count<=(id===7||soft?1:2));
      }
    }
  }
});

test("Every ambush uses six complete paired poses from a local transparent atlas", () => {
  for (const [id,theme] of Object.entries(Struggle.locations)) {
    const data=require("node:fs").readFileSync(require.resolve("./assets/grip"+id+".webp"));
    assert.equal(data.toString("ascii",8,16),"WEBPVP8X");
    assert.ok(data[20]&16);
    const width=data.readUIntLE(24,3)+1, height=data.readUIntLE(27,3)+1;
    for (const move of theme.moves) {
      const frames=Struggle.strips[id][move];
      assert.equal(frames.length,6);
      for (const [x,y,w,h,size] of frames) {
        assert.ok(x>=0 && y>=0 && w>0 && h>0 && size>0);
        assert.ok(x+w<=width && y+h<=height);
      }
      for(const soft of [false,true]) {
        const seen=new Set();
        const c={id,move,soft,hit:3,safe:6.5,danger:8};
        for(let i=-3;i<Struggle.run*30;i++) {
          const m=Struggle.pose(c,c.hit+i/30);
          assert.ok(Number.isFinite(m.x+m.y));
          assert.equal(m.frame>=4,i/30>=Struggle.breakFree);
          seen.add(m.frame);
        }
        assert.deepEqual([...seen],[0,1,2,3,4,5]);
      }
    }
  }
});

test("Release leads into a continuous chase all the way to the door", () => {
  for (const id of [7,3,5,9,10]) {
    for (const choice of [0,.8]) {
      const calls=Array.from({length:7},()=>({actors:[{kind:"H",at:5,role:1}]}));
      Struggle.plan(calls,id,1,false,null,()=>choice);
      const events=calls.filter(s=>s.clash).map(s=>s.clash);
      if(id!==7 && choice===0) {
        assert.equal(events.length,2);
        assert.notEqual(events[0].move,events[1].move);
      }
      const c=events[0];
      let previous=0;
      for(let i=1;i<=120;i++) {
        const start=c.hit+Struggle.run;
        const m=Struggle.pose(c,start+(c.danger-start)*i/120);
        assert.equal(m.frame,5);
        assert.ok(m.rush>previous);
        previous=m.rush;
      }
      assert.equal(Struggle.pose(c,c.safe).dash,1);
      assert.equal(Struggle.pose(c,c.danger).rush,1);
    }
  }
});

const Dolls=require("./dolls.js");
test("Shirogane has 25 eligible staff and a readable last delivery on every mixed floor",()=>{
  let seed=192;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const safe=new Set(), cursed=new Set(), attacks=new Set(), cases=new Set(), counts=new Set();
  const gallery=new Set(), tells=new Set();
  for(let round=0;round<300;round++) {
    const levels=Dolls.route(seal,round%2===0,random);
    counts.add(levels.length-1);
    assert.equal(levels[0].floor,50);
    assert.equal(levels[0].load,undefined);
    assert.equal(levels.at(-1).floor,1);
    assert.ok(levels.at(-1).terminal);
    assert.equal(levels.filter(s=>s.hall===3).length,1);
    const used=new Set();
    let previous=-10, rescued=0;
    for(const [index,level] of levels.slice(0,-1).entries()) {
      assert.ok(level.floor>levels[index+1].floor);
      if(level.melody) continue; // The unstaffed solo is tested separately.
      const {actors,load}=level;
      const humans=actors.filter(a=>a.kind==="H");
      const staff=humans.length+(load ? load.role===7 ? 2:1 : 0);
      assert.ok(staff>=1 && staff<=3);
      assert.ok(actors.every(a=>a.stock && a.cast===11));
      if(level.hall===3) gallery.add(!!load);
      rescued+=humans.length;
      for(const a of humans) {
        safe.add(a.role);
        if(a.helper) assert.ok(actors.some(b=>b.role===7 && !b.helper && b.at===a.at));
        assert.ok(Dolls.column(a,a.at-.45)<3);
      }
      if(!load) {
        assert.equal(Dolls.departure(level,opening,seal).hold,0);
        continue;
      }
      assert.equal(load,actors.at(-1));
      assert.equal(humans.length,actors.length-1);
      assert.ok(load.cue>=(humans.at(-1)?.at??opening)+.98);
      assert.ok(Dolls.column(load,load.cue-.01)<3);
      assert.ok(Dolls.column(load,load.cue+.34)<3);
      assert.ok(load.at-seal-load.cue>.84);
      cursed.add(load.role);
      tells.add(load.tell);
      cases.add(level.scene);
      assert.equal(Dolls.departure(level,load.at-seal,seal).type,"display");
      assert.equal(Dolls.departure(level,load.at-seal+.01,seal).type,"leave");
      assert.equal(!!level.wedge,load.attack==="hand");
      if(!load.attack) continue;
      assert.ok(!humans.length && index>=5 && index-previous>=7);
      assert.ok(!used.has(load.attack));
      previous=index;
      used.add(load.attack);
      attacks.add(load.attack);
      assert.ok(load.run>load.drop && load.at>load.run+seal);
    }
    assert.equal(rescued,25);
    assert.ok(used.size<=3);
  }
  assert.equal(safe.size,9);
  assert.deepEqual(cursed,safe);
  assert.deepEqual(attacks,new Set(Dolls.extremes));
  assert.equal(cases.size,7);
  assert.equal(counts.size,5);
  assert.equal(gallery.size,2);
  assert.equal(tells.size,3);
});

test("A plastic hand accepts only Close and the same pattern can release the gate",()=>{
  const level=Dolls.route(seal,false,()=>.5).find(l=>l.wedge);
  const {lastPortrait}=require("./cinema.js");
  const wedge=level.wedge;
  const p=challengePattern(12,wedge,"wedge",false,()=>.4);
  assert.equal(p.chargeAt,2);
  assert.equal(p.freeBeats,0);
  assert.ok(p.stages.every(s=>!s.open && ["hold","beat","tap"].includes(s.type)));
  wedge.patterned=true;
  wedge.needed=p.total;
  assert.equal(pumpCage(wedge,wedge.release-.01),false);
  for(let i=0;i<p.total;i++)assert.ok(pumpCage(wedge,wedge.release+i*5/p.total));
  assert.equal(snagOutcome(wedge,wedge.end),"sealed");
  assert.equal(lastPortrait({cast:11,face:1},11)[0],"shirogane");
});

test("Shirogane foot plants and cargo sway share a clock without giving away a cursed load",()=>{
  for(let role=0;role<9;role++){
    const worker={role,start:1.22,kind:"H"};
    const load={...worker,kind:"M",cue:2.45,span:Dolls.tellSpan(role,false)};
    const cycle=[];
    for(let i=0;i<8;i++){
      const t=worker.start+(i+.01)/5.1;
      cycle.push(Dolls.column(worker,t));
      assert.equal(Math.floor(Dolls.steps(worker,t)),Math.floor(i/2));
    }
    assert.deepEqual(cycle,[0,1,2,1,0,1,2,1]);
    for(let t=1.22;t<=7;t+=.023){
      const m=Dolls.loadMotion(worker,t,false);
      assert.deepEqual(m,Dolls.loadMotion(load,t,false));
      assert.ok(Math.abs(m.sway)<=.012 && m.dip>=0 && m.dip<=.014);
      if(role===1 || role===8) assert.equal(m.dip,0);
      const quiet=Dolls.loadMotion(load,t,true);
      assert.ok(quiet.sway===0 && quiet.dip===0);
    }
  }
});

test("Shirogane groups fit narrow doors and turn only after stepping inside",()=>{
  for(const aspect of [.44,.6,.95,1.2]){
    for(const width of [60,130,210,318]){
      const left=Dolls.corridorX(388,width,aspect);
      const right=Dolls.corridorX(572,width,aspect);
      assert.ok(Math.abs(left+right-960)<1e-6);
      if(width>=560*aspect) assert.equal(left,480);
      else assert.ok(right+width/2<=480+280*aspect+1e-6);
    }
  }
  for(const side of [-1,1]){
    const actor={kind:"H",lane:side*.57,stock:true,role:7};
    assert.equal(boardingPose(actor,-.01),null);
    assert.deepEqual([0,.2,.4,.78].map(t=>Dolls.turnStage(boardingPose(actor,t).u)),[-1,0,1,1]);
    assert.equal(boardingPose(actor,.98),null);
  }
});

test("Each Shirogane tell is a single brief movement on an otherwise identical stride",()=>{
  for(const soft of [false,true]) {
    const seen=new Set();
    for(let i=0;i<30;i++) for(const {actors,load} of Dolls.route(seal,soft)){
      if(!load) continue;
      seen.add(load.role);
      const safe={...load,kind:"H"};
      assert.equal(Dolls.twitch(safe,load.cue+.1),0);
      if(load.stage) assert.ok(load.span>=.84 && load.span<=1.14);
      else {
        const expected = {
          finger:[.60,.70], cuff:[.60,.70], boxWrist:[.56,.66],
          wrist:[.56,.66], grip:[.56,.66], pendulum:[.56,.66],
        }[load.gesture] ?? (load.role===2 ? [.46,.56] : [.40,.52]);
        assert.equal(load.span,expected[Number(soft)]);
      }
      assert.equal(Dolls.twitch(load,load.cue),0);
      assert.equal(Dolls.twitch(load,load.cue+load.span),0);
      assert.ok(load.cue+load.span<(load.drop??load.at-seal));
      for(const a of actors.slice(0,-1))
        assert.equal(boardingPose(a,load.cue-a.at),null);
      let runs=0,prev=0,peak=0;
      for(let time=load.start;time<(load.drop??load.at);time+=.016){
        assert.equal(Dolls.column(load,time),Dolls.column(safe,time));
        assert.ok(Dolls.column(load,time)<3);
        const amount=Dolls.twitch(load,time);
        assert.ok(amount>=0 && amount<=1);
        if(!prev && amount) runs++;
        peak=Math.max(peak,amount);
        prev=amount;
      }
      assert.equal(runs,1);
      assert.ok(peak>.97);
      assert.equal(prev,0);
    }
    assert.equal(seen.size,9);
  }
});

test("Two Shirogane exhibits use separated single calls without displacing the gallery or emergencies",()=>{
  let seed=111;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const outcomes=new Set(),orders=new Set();
  for(let run=0;run<350;run++){
    const stops=Dolls.route(seal,run%2===0,random);
    const events=stops.filter(s=>s.hall===5 && !s.melody);
    assert.equal(events.length,2);
    assert.deepEqual(stops.filter(s=>s.stageUnlock!=null),events);
    assert.ok(stops.indexOf(events[0])>=2);
    assert.ok(stops.indexOf(events[1])-stops.indexOf(events[0])>=5);
    assert.equal(stops.filter(s=>s.hall===3).length,1);
    assert.equal(stops.flatMap(s=>s.actors).filter(a=>a.kind==="H").length,25);
    orders.add(events[0].actors[0].stage);
    outcomes.add(events.map(s=>s.actors[0].kind).join(""));
    assert.notEqual(events[0].actors[0].stage,events[1].actors[0].stage);
    for(const s of events){
      assert.equal(s.actors.length,1);
      const a=s.actors[0];
      assert.ok(!a.attack && !s.wedge && !s.flicker);
      assert.equal(!!s.load,a.kind==="M");
      assert.equal(s.stageUnlock,7);
      assert.ok(a.cue+a.span<s.stageUnlock);
      assert.ok(a.at-seal-a.cue-a.span>1.35);
      assert.ok(blockedByDoor(a.at,s.stageUnlock+1,seal));
      assert.ok(a.at<=clipWindow(a.stage).duration);
      if(s.load) assert.equal(Dolls.departure(s,s.stageUnlock,seal).scene,"glass");
    }
  }
  assert.deepEqual(orders,new Set(["ballet","waltz"]));
  assert.deepEqual(outcomes,new Set(["HH","HM","MH","MM"]));
});

test("The spindle stays in phase through the single wrist or head movement in both directions",()=>{
  for(const spin of [-1,1]) for(const stage of ["ballet","waltz"]) {
    const takes=stage==="ballet"?["reach","bow","crown"]:["partner","glance","part"];
    for(const [take,gesture] of takes.entries()){
      const a={kind:"M",gesture,stage,spin,cue:4,span:.92,at:7,lane:.57};
      const safe={...a,kind:"H"}, poses=new Set();
      for(let i=-100;i<100;i++){
        const time=a.cue+(i+.5)*a.span/13;
        const calm=Dolls.danceFrame(safe,time), haunted=Dolls.danceFrame(a,time);
        assert.ok(calm>=0 && calm<80);
        if(i<0 || i>=13) assert.equal(haunted,calm);
        else {
          poses.add(haunted);
          const base=80+take*13;
          assert.ok(haunted>=base && haunted<base+13);
          assert.equal((haunted-base-6+80)%80,calm);
        }
      }
      assert.equal(poses.size,13);
      const pace=t=>Dolls.escortClock(a,t+.1)-Dolls.escortClock(a,t);
      assert.ok(pace(1)>0 && pace(1)<pace(6) && pace(6)<pace(6.8));
      for(const aspect of [.34,.43,.69]){
        const p=Dolls.stagePose(a,aspect);
        assert.deepEqual(p,Dolls.stagePose(safe,aspect));
        assert.ok(Math.abs(p.x-480)+p.height*.36<aspect*280);
        assert.ok(p.feet-p.height>0 && p.feet<540);
      }
    }
  }
});

test("A rare gallery blackout leaves the shaft running and reveals only the haunted pose",()=>{
  let seed=811, darkRuns=0;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const variants=new Set();
  for(let run=0;run<1000;run++) {
    const reduced=run%5===0;
    const events=Dolls.route(seal,reduced,random).flatMap(s=>s.actors).filter(a=>a.outage);
    assert.ok(events.length<=(reduced?0:1));
    darkRuns+=events.length;
    for(const a of events) {
      const {off,on}=a.outage;
      variants.add([a.stage,a.kind,a.spin].join("/"));
      assert.ok(off<a.cue && on>a.cue && on-off<.7);
      assert.equal(Dolls.stageDarkness(a,off),0);
      assert.equal(Dolls.stageDarkness(a,a.cue),1);
      assert.equal(Dolls.stageDarkness(a,on),0);
      assert.ok(a.cue+a.span-on>.5);
      assert.ok(a.stalls.every(s=>s.start+s.duration<off));
      assert.ok(Math.abs(Dolls.musicTime(a,on)-Dolls.musicTime(a,off)-(on-off))<1e-8);
      assert.ok(Dolls.danceFrame(a,off)<80);
      assert.equal(Dolls.danceFrame(a,on)>=80,a.kind==="M");
      const normal=Dolls.danceFrame({...a,kind:"H"},on);
      assert.equal(normal,a.kind==="H"?Dolls.danceFrame(a,on):((Dolls.danceFrame(a,on)-80)%13-6+80)%80);
    }
  }
  assert.equal(variants.size,8);
  assert.ok(darkRuns>200 && darkRuns<310);
});

test("Shirogane's old gears can catch on either load without covering a tell",()=>{
  let seed=470;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const variants=new Set();
  for(let run=0;run<400;run++){
    const reduced=run%5===0;
    for(const {actors} of Dolls.route(seal,reduced,random)) for(const a of actors){
      if(!a.stage) {
        assert.equal(a.stalls,undefined);
        continue;
      }
      if(reduced) assert.equal(a.stalls.length,0);
      else variants.add([a.stage,a.kind,a.stalls.length].join("-"));
      for(const {start,duration} of a.stalls){
        const end=start+duration;
        assert.ok(start>opening && end<a.cue-.4);
        assert.equal(Dolls.musicTime(a,start),null);
        assert.equal(Dolls.musicTime(a,start+duration/2),null);
        assert.ok(Math.abs(Dolls.musicTime(a,end)-Dolls.shaftTime(a,start))<1e-9);
        assert.equal(Dolls.danceFrame(a,start),Dolls.danceFrame(a,end));
        assert.ok(Dolls.escortClock(a,end)>Dolls.escortClock(a,start));
      }
      if(a.stalls.length){
        for(const offset of [-.25,0,.32,.5,.86,1.1]){
          const time=a.cue+offset*a.span;
          assert.equal(Dolls.danceFrame(a,time),Dolls.danceFrame({...a,stalls:[]},time));
        }
      }
    }
  }
  for(const stage of ["ballet","waltz"]) for(const kind of ["H","M"])
    for(const n of [0,1,2]) assert.ok(variants.has([stage,kind,n].join("-")));
});

test("Unmuting a music box after a double catch resumes at the correct recording offset",()=>{
  const {clipWindow}=require("./audio.js");
  const a={stalls:[{start:1.57,duration:.3},{start:1.995,duration:.16}]};
  for(const tune of ["ballet","waltz"]){
    const start=clipWindow(tune).start;
    for(const fps of [13,24,60,120]){
      let catches=0,resumes=0,paused=false;
      for(let i=0;i<=6*fps;i++){
        const t=i/fps,elapsed=Dolls.musicTime(a,t);
        if(elapsed===null){
          if(!paused) catches++;
          paused=true;
        } else {
          if(paused) resumes++;
          paused=false;
          const offset=clipWindow(tune,1,Infinity,elapsed).start-start;
          assert.ok(Math.abs(offset-(t-[0,.3,.46][resumes]))<1e-9);
        }
      }
      assert.equal(catches,2);
      assert.equal(resumes,2);
    }
  }
});

test("Shirogane guide captions follow all eleven paired shots, including seeks",()=>{
  for (const pack of Object.values(languages)) assert.equal(pack.dollFilm.hints.length,11);
  for (let shot=0;shot<9;shot++) {
    const start=shot*130/25;
    for (const [dt,speed] of [[0,"normal"],[1.5,"slow"],[3,"peak"],[4,"slow"],[5.16,"slow"]])
      assert.deepEqual(Dolls.guideFrame(start+dt),{shot,speed});
  }
  for (const shot of [9,10]) {
    for(const [dt,speed] of [[0,"normal"],[1.5,"slow"],[3.2,"peak"],[4.8,"slow"]])
      assert.deepEqual(Dolls.guideFrame(shot*5.2+dt),{shot,speed});
  }
  assert.equal(Dolls.guideFrame(57.2).shot,10);
  assert.equal(Dolls.guideFrame(2.64).speed,"slow");
  assert.equal(Dolls.guideFrame(5.2+2.64).speed,"peak");
});

test("Shirogane hands land before the head snaps, with a still pose for reduced motion",()=>{
  const seen=new Set();
  for(let i=-40;i<=200;i++){
    const frame=Dolls.porcelainFrame(i/100,false);
    assert.ok(Number.isInteger(frame) && frame>=0 && frame<24);
    assert.equal(Dolls.porcelainFrame(i/100,true),9);
    seen.add(frame);
  }
  assert.equal(seen.size,24);
  assert.equal(Dolls.porcelainFrame(.24,false),10);
  assert.ok(Dolls.porcelainFrame(Dolls.snapAt,false)>12);
  assert.equal(Dolls.porcelainFrame(1,false),23);
});

test("Shirogane lamps dip independently after latching and follow the glass strike",()=>{
  for(const hold of [2.34,3.55]){
    const frame=(age,soft=false)=>Dolls.disturbance("glass",age,hold,soft);
    assert.equal(frame(-.02),null);
    assert.ok(frame(.1).hall>frame(.1).dim);
    assert.ok(frame(.2).dim>frame(.2).hall);
    const impact=hold*Dolls.beats.glass;
    assert.equal(frame(impact).blow,0);
    assert.ok(frame(impact).hall>.65);
    assert.ok(frame(impact+.15).dim>.8);
    assert.equal(frame(impact,true),null);
    assert.equal(Dolls.disturbance("stare",impact,hold,false).dim,0);
    assert.equal(Dolls.disturbance(undefined,.1,0,false).grip,-1);
    assert.equal(frame(hold).dim,0);
    assert.equal(frame(hold).hall,0);
    assert.equal(frame(hold+.7),null);
  }
});

test("A repeat rerolls the actual inputs, not just a different pause", () => {
  let draws=0;
  const first=challengePattern(1,{kind:"cart"},"snare",false,()=>{draws++;return 0;});
  // Recreate the same first draw, then take the other end of the range.
  const random=()=>draws-- > 0 ? 0 : .95;
  const next=challengePattern(1,{kind:"cart"},"snare",false,random,1,first.signature);
  assert.notEqual(next.signature,first.signature);
  assert.deepEqual(next.stages.map(s=>s.n),[4,4]);
});

test("Two early mistakes on the four-step shutter still leave time to recover", () => {
  for(const roll of [0,.3,.75,.99]) {
    const p=challengePattern(3,{},"shutter",false,()=>roll);
    const path=Stride.challenge({},"shutter",0,4,p.budget,8);
    const d={p,event:{path},now:0,deadline:4,scale:4/p.budget};
    function wait(dt) {
      while(dt>1e-8) {
        const tick=Math.min(dt,1/60);
        d.now+=advancePattern(p,tick,d);
        assert.ok(d.now<d.deadline);
        dt-=tick;
      }
    }
    for(let i=0;i<2;i++) {
      assert.equal(patternPress(p,true),false);
      wait(.18);
    }
    assert.equal(p.mistakes,2);
    while(!p.done) {
      const s=p.stages[p.index];
      wait(s.type==="beat" ? p.beat-p.time : p.hits ? .19 : Math.max(0,p.start-p.time)+.30);
      if(s.type==="hold") {
        patternPress(p,false);
        wait(s.duration+.2);
      }
      assert.ok(patternPress(p,false,s.type==="hold"));
      d.scale=finalApproach(p,d.deadline-d.now,d.scale);
    }
    assert.equal(p.mistakes,2);
  }
});

test("Fault escalation and release windows follow the four campaign bands", () => {
  for(let bab=1;bab<=12;bab++) {
    const tier=bab<=3?0:bab<=7?1:bab<=10?2:3;
    const p=challengePattern(bab,{},"jam",false);
    assert.equal(p.chargeAt,[4,3,3,2][tier]);
    assert.ok(p.stages.every(s=>s.band===[.65,.5,.38,.30][tier]));
    const early=doorPace(bab,0),late=doorPace(bab,1),soft=doorPace(bab,1,true);
    assert.ok(early.margin>late.margin && early.tempo>late.tempo && early.penalty<late.penalty);
    assert.ok(soft.margin>late.margin && soft.lunge<late.lunge && soft.band>late.band);
  }
});

test("Tester runs open all 19 chapters and keep player saves and survival records isolated", () => {
  const { busRecord } = require("./bus.js");
  const old = global.localStorage;
  const saved = new Map();
  global.localStorage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key,value) => saved.set(key,value),
  };
  try {
    const player = progressLog(busRecord(),busRecord("pleaseopen.rail.1"));
    player.complete(0,9);
    player.bus.note(12);
    player.rail.note(17);
    const original = new Map(saved);
    const temp = progressLog(busRecord(null),busRecord(null),true);
    assert.equal(temp.record(0),null);
    assert.equal(temp.bus.best,0);
    for(let n=0;n<19;n++) {
      assert.equal(temp.prerequisite(n),null);
      assert.ok(temp.available(n));
      assert.ok(!temp.cleared(n));
    }
    assert.ok(!temp.available(19));
    temp.complete(11,25);
    temp.complete(8,16);
    temp.bus.note(80);
    temp.rail.note(90);
    assert.deepEqual([temp.record(11),temp.record(8),temp.record(6),temp.record(7)],[25,16,80,90]);
    assert.deepEqual(saved,original);
    assert.equal(player.unlocked(),1);
    assert.equal(player.record(0),9);
    assert.equal(player.record(11),null);
    assert.equal(player.bus.best,12);
    assert.equal(player.rail.best,17);
    assert.ok(!progressLog().available(11));
  } finally {
    global.localStorage = old;
  }
});

test("Practice pursuers reach the door, then retry the exact cues with a fresh clock", () => {
  const {practiceChase,advancePractice} = require("./cadence.js");
  const {campaign} = require("./story.js");
  for (const [i,id] of campaign.entries()) for (const guided of [true,false]) {
    const kind = id===8 ? "shutter" : [7,17].includes(id) ? "relay" : "odd";
    const template = practicePattern(i+1,kind,guided,false,()=>.31);
    const d = practiceChase(template,id,kind);
    const path = d.event.path;
    assert.equal(path.steps,id===8 ? 4 : 16);
    let left = path.steps;
    for (let n=0; n<800 && d.now<d.deadline; n++) {
      advancePractice(d,.05);
      const next = path.sample(d.now);
      assert.ok(next.left < left);
      left = next.left;
    }
    assert.equal(left,0);
    assert.equal(d.now,d.deadline);
    const replay = practiceChase(template,id,kind);
    assert.equal(replay.now,0);
    assert.equal(replay.p.time,0);
    assert.equal(replay.p.speed,1);
    assert.equal(replay.p.mistakes,0);
    assert.equal(replay.p.index,0);
    assert.equal(replay.p.held,null);
    assert.equal(replay.p.stages,d.p.stages);
    assert.equal(replay.event.path.sample(0).left,path.steps);
    doorFault(replay.p);
    advancePractice(replay,.07);
    assert.ok(replay.now > .07);
    assert.equal(template.mistakes,0);
  }
});

test("Correct practice taps, holds and beats stop the threat in every chapter", () => {
  const {practiceChase,advancePractice} = require("./cadence.js");
  const {campaign} = require("./story.js");
  for (const [i,id] of campaign.entries()) for (const reduced of [true,false]) {
    for (const guided of [true,false]) {
      const kinds = [7,17].includes(id) ? ["pressure","rebound","power","relay"] : [id===8?"shutter":"odd"];
      for (const kind of kinds) {
        const template = practicePattern(i+1,kind,guided,reduced,()=>.4);
        const d = practiceChase(template,id,kind), p = d.p;
        for (const s of p.stages) {
          advancePractice(d,p.start-p.time);
          for (let j=0;j<s.n;j++) {
            advancePractice(d,s.type==="beat" ? p.beat-p.time : j ? .14 : .24);
            if (s.type==="hold") {
              patternPress(p,s.open);
              advancePractice(d,s.duration+.12);
            }
            assert.ok(d.now<d.deadline);
            assert.ok(patternPress(p,s.open,s.type==="hold"));
            if (!guided) d.scale = finalApproach(p,d.deadline-d.now,d.scale);
          }
        }
        assert.ok(p.done);
        const finished = d.now;
        advancePractice(d,30);
        assert.equal(d.now,finished);
      }
    }
  }
});
const Album = require("./album.js");
const FilmText = require("./filmtext.js");

test("Chapter cards and transport summaries use localized counts and actions", () => {
  const totals = ["18 orang","18 orang","18 people","18人","18人","18명"];
  for (const [i,pack] of Object.values(languages).entries()) {
    assert.ok(pack.ventRecord(23,18).endsWith(totals[i]));
    assert.match(pack.shop.alarm,/▼/);
  }
  assert.match(languages.en.bus.breach(1),/was 1 passenger inside/);
  assert.match(languages.en.bus.breach(2),/were 2 passengers inside/);
  assert.match(languages.en.rail.stats(32,4),/32 boarded/);
});

test("Legacy hospital tapes distinguish nurses from doctors in both separation scenes", () => {
  const context = {
    Album, FilmText, LastCall:require("./lastcall.js"), reelOrder:require("./story.js").reelOrder, innId:16, ropeId:15, ventId:12, shopId:8, mineId:10, dollId:11,
    document:{documentElement:{}}, digits:n=>String(n).padStart(2,"0"), isLift:c=>c===3
  };
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./recordings.js"),"utf8"),context);
  for (const [code,copy] of Object.entries(FilmText)) {
    context.document.documentElement.lang = code;
    context.words = languages[code];
    context.chapters = context.words.chapters;
    for (const c of [3,12]) for (const safe of [true,false]) {
      const people = [
        {name:"Kayo",role:0,safe,floor:7,photo:19,bond:{relation:3,picture:19,other:"Kenta"}},
        {name:"Kenta",role:c===3?4:1,safe:!safe,floor:6,photo:7}
      ];
      const scene = context.filmScript({c,good:false,people}).find(s=>s.pair);
      assert.equal(scene.tag,c===12 ? copy.nurse[0] : copy.ties[3]);
      const line = c===12 ? copy.nurse[safe?1:2] : copy.separated[safe?4:5];
      assert.equal(scene.line,line.replace("A","Kayo").replace("B","Kenta"));
    }
  }
});

test("The archive has a full voice, both endings and every keepsake in six languages", () => {
  assert.deepEqual(Object.keys(FilmText),Object.keys(languages));
  for (const copy of Object.values(FilmText)) {
    for (const [section,count] of Object.entries({labels:14,chapters:95,photos:24,ties:15,separated:12,nurse:3})) {
      assert.equal(copy[section].length,count);
      assert.ok(copy[section].every(text=>typeof text==="string" && text.trim().length));
    }
    const titles=copy.chapters.filter((_,i)=>i%5===1||i%5===3);
    assert.equal(new Set(titles).size,38);
  }
});

test("A single missed person changes each chapter ending. Every eligible person keeps their own last stop",()=>{
  for(const [c,site] of languages.id.chapters.entries()) {
    const stops=Array.from({length:28},(_,i)=>({floor:50-i,hall:i%3,number:i+1,
      name:"Stop "+i,actors:[{kind:"H",role:i%site.roles.length},{kind:"M",role:0},{kind:"G"}]}));
    const people=stops.map(s=>s.actors[0]);
    const first=Album.cast(c,stops,()=>.05);
    assert.equal(new Set(first.map(p=>p.name)).size,28);
    assert.ok(first.every(p=>p.age>0 && !p.name.includes("undefined")));
    assert.ok(stops.every(s=>s.actors.slice(1).every(a=>!a.bio)));
    const all=Album.collect(c,people,[]);
    assert.ok(all.good);
    for (const count of [1,4,15,28]) {
      const tape=Album.collect(c,people.slice(count),people.slice(0,count));
      assert.ok(!tape.good);
      const absent=tape.people.filter(p=>!p.safe);
      assert.equal(absent.length,count);
      absent.forEach((p,i)=>{
        assert.equal(p.name,first[i].name);
        assert.equal(p.floor,stops[i].floor);
        assert.equal(p.place,stops[i].name);
        assert.equal(p.role,people[i].role);
        assert.ok(first[i].photos.includes(p.photo));
      });
    }
    const again=Album.cast(c,stops,()=>.8);
    assert.notDeepEqual(again.map(p=>p.name),first.map(p=>p.name));
    assert.equal(Album.relation(again),undefined);
  }
});

test("A shared memory follows each of four family outcomes without creating another passenger",()=>{
  const a={kind:"H",role:0},b={kind:"H",role:2};
  Album.cast(0,[{actors:[b],floor:42},{actors:[a],floor:16}],()=>0);
  for (const [i,saved] of [[a,b],[a],[b],[]].entries()){
    const tape=Album.collect(0,saved,[a,b].filter(p=>!saved.includes(p)));
    const pair=Album.relation(tape.people);
    assert.equal(pair.outcome,i);
    assert.equal(pair.a.name,"Misaki Tanaka");
    assert.equal(pair.b.name,"Yuta Tanaka");
    assert.equal(pair.a.floor,16);
    assert.equal(pair.b.floor,42);
  }
  Album.cast(0,[{actors:[a]}],()=>0);
  assert.ok(!a.bio.bond);
});

test("Two Shirogane carriers count separately. Rejecting a possessed delivery is safe",()=>{
  const a={kind:"H",role:7},b={...a,helper:true},m={kind:"M",role:0};
  const team=Album.cast(11,[{actors:[a,b,m],floor:28}]);
  assert.equal(team.length,2);
  assert.equal(m.bio,undefined);
  assert.equal(Album.collect(11,[a,b],[]).good,true);
  const lost=Album.collect(11,[],[a,b]);
  assert.notEqual(lost.people[0].name,lost.people[1].name);
  assert.ok(lost.people[1].helper);
});

test("Replay persists the chosen memory without actor references or test-session leakage",()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const lib=Album.library(storage),test=Album.library();
  const a={kind:"H",role:0};
  a.self=a;
  Album.cast(8,[{actors:[a],name:"02:35",hall:1}]);
  lib.save(Album.collect(8,[],[a],()=>0));
  const old=lib.get(8,false).people[0].photo;
  test.save(Album.collect(8,[a],[]));
  assert.ok(!lib.get(8,true));
  assert.equal(Album.library(storage).get(8,false).people[0].photo,old);
  lib.save(Album.collect(8,[],[a],()=>.999));
  lib.save(Album.collect(8,[a],[]));
  assert.notEqual(lib.get(8,false).people[0].photo,old);
  assert.ok(Album.library(storage).get(8,true));
  assert.equal(data.size,1);
});

const {endingScore,createScorePlayer} = require("./score.js");
function scoreShots(count, pair, escape=0) {
  const shots = [{duration:3.8}];
  if (escape) shots.push({duration:escape,crowd:[]});
  shots.push({duration:5.15});
  for (let i=0;i<count;i++)
    shots.push({portrait:{},duration:count===1 ? 7.5 : count<=5 ? 5.6 : 4.45});
  if (pair) shots.push({pair:{},duration:5.6});
  if (count) shots.push({duration:4.3});
  shots.push({final:true,good:!count,duration:4.4});
  return shots;
}

test("The ending title keeps its cadence for every portrait count, including extended rolls",()=>{
  for (const pair of [true,false]) {
    for (let count=0;count<=40;count++) {
      for (const exit of count ? [0] : [0,8.83,9]) {
        const film=scoreShots(count,pair,exit);
        const seconds=film.reduce((sum,s)=>sum+s.duration,0);
        const plan=endingScore([...film,{duration:5},{credit:true,duration:3.6}]);
        assert.equal(plan.good,!count);
        assert.equal(plan.duration,seconds);
        let end=0;
        for (const clip of plan.clips) {
          assert.ok(clip.at>=0 && clip.at<=end+.171);
          assert.ok(clip.length>0 && clip.offset>=0);
          assert.ok(clip.offset+clip.length<=(count ? 98 : 27.8));
          end=clip.at+clip.length;
        }
        const last=plan.clips.at(-1);
        assert.ok(Math.abs(end-seconds)<1e-6);
        assert.ok(Math.abs(last.offset+last.length-(count ? 30.75 : 27.78))<1e-6);
      }
    }
  }
  assert.equal(endingScore([{credit:true,duration:3.6}]),null);
  assert.equal(endingScore(scoreShots(0,true,8.83)).clips.length,1);
  assert.equal(endingScore(scoreShots(1,true)).clips.length,1);
});

test("A late score joins the film in progress, respects skips, and never restarts a closed replay",async t=>{
  const requests=[], sources=[];
  t.mock.method(globalThis,'fetch',url=>new Promise(resolve=>{
    requests.push({url,finish:()=>resolve({ok:true,arrayBuffer:async()=>url})});
  }));
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  const gain={setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}};
  const ctx={
    currentTime:100,
    decodeAudioData:async url=>url,
    createGain(){return {gain,connect(){},disconnect(){}};},
    createBufferSource(){
      const src={connect:g=>g,start(...args){this.params=args;},stop(){this.stopped=true;}};
      sources.push(src);
      return src;
    }
  };
  const player=createScorePlayer(ctx,{});
  player.start(scoreShots(0,true,8.83));
  player.stop();
  requests[0].finish();
  await flush();
  assert.equal(sources.length,0);
  player.start(scoreShots(28,true));
  player.sync(8.2);
  requests[1].finish();
  await flush();
  assert.match(sources[0].buffer,/masih-menunggu/);
  assert.equal(sources[0].params[1],8.2);
  const scheduled=sources.length;
  ctx.currentTime+=.4;
  player.sync(8.6);
  assert.equal(sources.length,scheduled);
  const end=endingScore(scoreShots(28,true)).duration;
  player.sync(end-4.4);
  assert.ok(sources.slice(0,scheduled).every(src=>src.stopped));
  assert.equal(sources.length,scheduled+1);
  assert.ok(Math.abs(sources.at(-1).params[1]-26.35)<1e-6);
  player.sync(end);
  assert.ok(sources.every(src=>src.stopped));
  player.start(scoreShots(0,true,8.83));
  await flush();
  assert.match(sources.at(-1).buffer,/pagi-yang-dijanjikan/);
  assert.equal(requests.length,2);
});

const { yomiClips, roomRecording, clipWindow } = require("./audio.js");

test("Yomi bank follows the source cuts with padding between cues", () => {
  const fs = require("node:fs");
  const manifest = fs.readFileSync(require.resolve("./assets/yomi.txt"), "utf8");
  const lines = manifest.trim().split("\n").slice(3);
  const names = new Set();
  let cursor = 0;
  for (const line of lines) {
    const [, key, from, to, file] = line.match(/^(\w+)\s+([\d.]+)–\s*([\d.]+)\s+(.+\.mp3)$/);
    const length = Math.round(1000 * (Number(to) - Number(from)));
    assert.deepEqual(yomiClips[key], [cursor, length], file);
    cursor += length + 120;
    names.add(file);
  }
  assert.equal(names.size, 44);
  assert.equal(lines.length, Object.keys(yomiClips).length);
  // Constant 80 kbps, allowing one header and the encoder padding.
  const bytes = fs.statSync(require.resolve("./assets/yomi.mp3")).size;
  assert.ok(Math.abs(bytes - cursor * 10) < 2048);
});

test("Yomi trims match the two music boxes without boosting scare peaks", () => {
  const { yomiTrimDb } = require("./audio.js");
  for (const [key, trim] of Object.entries(yomiTrimDb)) {
    assert.ok(yomiClips[key] && Math.abs(trim)<=4);
  }
  // Integrated loudness measured on the decoded 8.93 s bank excerpts.
  assert.ok(Math.abs((-20.5+yomiTrimDb.ballet)-(-17.9+yomiTrimDb.waltz))<.5);
  for (const key of ["child","shout","shriek"]) assert.ok(yomiTrimDb[key]<0);
});

test("Room sounds have quiet intervals and select clips for their location", () => {
  assert.equal(roomRecording("rain", .56), null);
  assert.equal(roomRecording("press", 0), null);
  assert.equal(roomRecording("shutter", .99).name, "escalator");
  for (const [room, names] of [
    ["relay", ["dial", "busy", "ring"]],
    ["rain", ["stormA", "stormB", "stormC"]],
    ["wheel", ["coughA", "coughB", "coughC", "coughD"]],
  ]) {
    const heard = new Set();
    for (let i = 0; i < 100; i++) {
      const cue = roomRecording(room, i / 100);
      if (!cue) continue;
      assert.ok(yomiClips[cue.name] && cue.gain > 0 && cue.gain <= .25);
      heard.add(cue.name);
    }
    assert.deepEqual([...heard], names);
  }
});

test("Music boxes cover each turn and resuming cannot cross into the next sound", () => {
  for (const stage of ["ballet", "waltz"]) {
    const span = clipWindow(stage);
    const resumed = clipWindow(stage, 1, Infinity, 3);
    assert.equal(resumed.start, span.start + 3);
    assert.equal(resumed.duration, span.duration - 3);
    assert.equal(clipWindow(stage, 1, Infinity, span.duration), null);
  }
  assert.notEqual(clipWindow("ballet").start, clipWindow("waltz").start);
  for (const soft of [false, true]) {
    for (const s of Dolls.route(seal, soft)) {
      const a = s.actors[0];
      if (a?.stage) assert.ok(clipWindow(a.stage).duration >= a.at);
    }
  }
  assert.equal(clipWindow("shriek", .94, 1.54).duration, 1.54);
  assert.equal(clipWindow("slide").duration, opening);
  assert.equal(clipWindow("railDoor", 1.12, closing).duration, closing);
});

const distress = require("./distress.js");
test("Each jam uses local foley and a single optional background failure", () => {
  for (let id=0;id<12;id++) {
    const s=distress.plan(id,1,()=>.5);
    assert.ok(clipWindow(s.sound).duration>0);
    assert.ok(!distress.tick(s,1,.1,0,false,false).crash);
    assert.ok(distress.tick(s,2,.67,0,false,false).crash);
    assert.ok(!distress.tick(s,2,.67,0,false,false).crash);
    assert.ok(!distress.tick(s,4,.96,0,false,false).crash);
  }
  assert.equal(distress.warning(1),null);
  assert.ok(distress.warning(.15).warning>distress.warning(.5).warning);
  assert.equal(distress.warning(0),null);
});

test("Faults can break the silence but rapid faults cannot stack impacts", () => {
  const s=distress.plan(10,-1,()=>.07);
  const next = (time,n) => distress.tick(s,time,.7,n,false,false);
  assert.equal(next(3,0).crash,0);
  const first=next(3.1,1);
  assert.ok(first.crash && first.reach);
  assert.equal(next(3.4,2).crash,0);
  assert.equal(next(4.5,2).crash,0);
  const again=next(4.6,3);
  assert.ok(again.crash && !again.reach);
});

test("Pursuit accelerates the pulse, keeps relay cues clear and respects reduced motion", () => {
  const count = (near, rhythm=false) => {
    const s=distress.plan(7,1,()=>0);
    let sum=0;
    for (let i=0;i<200;i++) {
      const f=distress.tick(s,i*.04,near,0,rhythm,true);
      if (f.beat) sum+=f.beat;
      assert.ok(!f.x && !f.y && !f.roll && !f.swing);
      assert.ok(f.dark<=.13);
    }
    return sum;
  };
  assert.ok(count(.9)>2*count(.1));
  assert.ok(count(.9,true)<.3*count(.9));
  const s=distress.plan(9,1);
  const f=distress.tick(s,.1,.3,1,false,true);
  assert.ok(f.crash && !f.x && !f.y && !f.roll && !f.swing);
});

const fright = require("./fright.js");
test("Only the exposed guard portrait releases both eyes, on separate sound cues",()=>{
  assert.ok(fright.isGuard({form:"guard"}));
  for (const extra of [{role:0},{leap:{}},{hunt:{}},{omen:{}}])
    assert.ok(!fright.isGuard({form:"guard",...extra}));
  const [first,second]=fright.releases;
  assert.ok(first>0 && second-first>.14);
  for (const side of [-1,1]) {
    const at=side===-1 ? first : second;
    const eye=dt=>fright.looseEye(at+dt,side);
    assert.equal(eye(0).y,0);
    assert.ok(eye(.11).radius>40 && eye(.11).y<25);
    assert.ok(eye(.244).y>120 && eye(.32).y<eye(.244).y);
    assert.ok(Math.abs(eye(.71).rotation)<.1);
    for(let frame=0;frame<100;frame++) {
      const pose=eye(frame/60);
      assert.ok(Math.abs(pose.x)<62 && pose.y<150);
      assert.ok(Number.isFinite(pose.rotation));
    }
  }
  assert.equal(fright.looseEye(first+.14,1).radius,21);
});

test("Close-up attacks enter from their approach direction and settle before fade",()=>{
  const up=fright.motion({hunt:{kind:"swing"}},0);
  const down=fright.motion({crawl:true},0);
  assert.ok(up.y<0 && down.y>0);
  const neck={form:"neck"}, leap={leap:{}};
  assert.ok(fright.motion(neck,0).tilt<-.3);
  assert.ok(fright.motion(leap,.34).scale>fright.motion(neck,.34).scale);
  for(const actor of [neck,leap,{crawl:true},{entry:{type:"ceiling"}}]) {
    const end=fright.motion(actor,1.1);
    assert.equal(end.scale,1);
    assert.ok(Math.abs(end.tilt)<.01 && Math.abs(end.y)<1);
  }
});

test("Facial joints follow rectangular close-ups and cropped supermarket rows",()=>{
  const wide={width:1672,height:941};
  assert.equal(fright.portraitIndex("scares",wide,2,472),2);
  assert.equal(fright.portraitIndex("scares",wide,838,472),3);
  assert.equal(fright.portraitIndex("shopMasks",{width:1536},1028,558),2);
  assert.equal(fright.portraitIndex("last",{width:1122},282.5,1123),17);
  assert.equal(fright.portraitIndex("huntFaces",{width:1448},1088,726),11);
});

const brink = require("./rescue.js");
function escapeStop(pattern="HHG",rate=1.27) {
  return {rate,actors:Array.from(pattern,(kind,i)=>({kind,at:4+i}))};
}

test("A helper turns back and crosses with the survivor, or both stay behind",()=>{
  for (const id of [1,2,4,3,5,9,10]) {
    for (const soft of [true,false]) {
      const s=escapeStop();
      brink.plan([{},s,{}],id,1,seal,soft,null,()=>0);
      const {kind,friend,human,spirit,safe,danger}=s.rescue;
      assert.equal(kind,"help");
      assert.deepEqual(s.actors,[friend,human,spirit]);
      assert.equal(friend.at,human.at);
      const [,lo]=brink.rules[id];
      assert.ok(Math.abs(danger-safe-seal-lo-(soft?.52:0))<1e-8);
      const blocked=(a,at)=>blockedByDoor(a.at,at*s.rate,seal*s.rate);
      for (const passenger of [friend,human]) {
        assert.ok(blocked(passenger,safe-seal));
        assert.ok(!blocked(passenger,safe));
      }
      assert.ok(blocked(spirit,danger-seal));
      assert.ok(!blocked(spirit,danger-seal+.002));
    }
  }
});

test("Late escapes skip protected scenes, the opening, transit and the mannequin lift",()=>{
  for (const id of [0,6,7,8,11]) {
    const levels=Array.from({length:12},()=>escapeStop());
    brink.plan(levels,id,1,seal,false,null,()=>0);
    assert.ok(levels.every(s=>!s.rescue));
  }
  const levels=Array.from({length:10},()=>escapeStop());
  Object.assign(levels[1],{odd:true});
  levels[2].actors[0].leap={};
  levels[3].actors[0].chair=true;
  levels[7].snare={};
  levels[8].clash={};
  brink.plan(levels,10,1,seal,false,{index:4,echo:6},()=>0);
  assert.ok(levels.every(s=>!s.rescue));
});

test("Random rescues preserve targets, space incidents and keep the ghost advancing",()=>{
  let seed=1234;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32);
  const seen=new Set();
  for(const id of [1,2,4,3,5,9,10]){
    for(let pass=0;pass<80;pass++){
      const levels=Array.from({length:23},(_,i)=>escapeStop(["HH","H","HG","G","HHG"][i%5]));
      const count=s=>s.actors.filter(a=>a.kind==="H").length;
      const before=levels.map(count);
      const soft=pass%3===0;
      brink.plan(levels,id,1,seal,soft,null,random);
      assert.deepEqual(levels.map(count),before);
      const kinds=new Set();
      let last=-10;
      for(const [i,s] of levels.entries()){
        const c=s.rescue;
        if(!c)continue;
        assert.ok(i-last>=5);
        last=i;
        assert.ok(!kinds.has(c.kind));
        kinds.add(c.kind);
        seen.add(c.kind);
        assert.equal(s.actors.at(-1),c.spirit);
        assert.ok(s.actors.slice(0,-1).every(a=>a.kind==="H" && a.at<c.spirit.at));
        if(c.kind==="mimic")assert.ok(id>=3 && !count(s) && c.warning<c.danger-seal);
        let depth=Infinity;
        for(let t=c.hit-2.94;t<c.danger;t+=.04){
          const m=brink.pose(c,t);
          assert.ok(m.depth<=depth && m.height>0 && Number.isFinite(m.base));
          depth=m.depth;
        }
        assert.ok(brink.pose(c,c.danger).depth<1e-8);
      }
      assert.ok(kinds.size<=(id===1||soft?1:2));
    }
  }
  assert.deepEqual(seen,new Set(["rise","back","ankle","crawl","freeze","help","mimic"]));
});

test("Minazuki only extends one regular slider rescue and preserves its emergency drop",()=>{
  const queue=[{slider:0,ghost:true},{slider:2,jumper:true},{slider:1,double:true},{},{slider:0},{slider:3}];
  brink.shop(queue,()=>0);
  assert.deepEqual(queue.filter(v=>v.scramble),[queue[4]]);
  for(const scramble of ["rise","crawl","freeze"])for(const miss of [false,true]){
    const v=waitingShop({hour:5,role:1,slider:2,scramble});
    const sounds=[];
    const wait=dt=>waitShop(v,dt,c=>sounds.push(c));
    holdShopToLimit(v,wait);
    wait(.5);
    assert.ok(shopInput(v,true));
    wait(2.78);
    assert.ok(!sounds.includes("board") && !v.saved);
    wait(.73);
    assert.ok(v.saved && v.phase==="slide");
    assert.equal(sounds.filter(x=>x==="board").length,1);
    assert.equal(sounds.includes("palm"),scramble!=="freeze");
    if(!miss)assert.ok(shopInput(v,false));
    wait(3);
    assert.equal(v.result,miss?"lost":"saved");
  }
});

test("Even the longest mine route can run without a last-second escape",()=>{
  const levels=Array.from({length:35},()=>escapeStop("HG"));
  let rolls=0;
  brink.plan(levels,10,1,seal,false,null,()=>++rolls<=10?.6:0);
  assert.equal(rolls,10);
  assert.ok(levels.every(s=>!s.rescue));
});

test("Rescue projection keeps scale continuous through the second tug, recovery and boarding",()=>{
  for (const [kind,duration] of Object.entries(brink.durations)) {
    const c={hit:3,safe:3+duration,danger:4+duration,kind};
    for (const hz of [30,60,120]) {
      let prev=brink.pose(c,0);
      for (let i=1;i<=Math.ceil(hz*c.danger);i++) {
        const m=brink.pose(c,i/hz);
        assert.ok(m.height>=prev.height && m.size>=prev.size,kind);
        assert.ok(m.height/prev.height<1+2/hz,kind);
        assert.ok(m.stride>=prev.stride && m.stride-prev.stride<6/hz,kind);
        prev=m;
      }
    }
    const impact=brink.pose(c,c.hit);
    const down=brink.pose(c,c.hit+duration*.55);
    const crossing=brink.pose(c,c.safe);
    assert.ok(impact.size>impact.height*.65 && impact.size<impact.height*.75);
    assert.ok(down.size>down.height*.93 && down.size<down.height,kind);
    assert.ok(crossing.size>400 && crossing.size<crossing.height);
    assert.equal(brink.pose(c,c.danger).size,552);
  }
});

test("Close pursuit allows a clean rescue but reaches the door on a late press",()=>{
  for (const id of [1,2,4,3,5,9,10]) {
    const s=escapeStop();
    brink.plan([{},s,{}],id,1,seal,false,null,()=>0);
    const {danger,safe,human,friend,spirit}=s.rescue;
    const window=danger-safe-seal;
    assert.ok(window>=.35 && window<1.36);
    if(id===10)assert.ok(window<.4);
    const feasible=safe+.30;
    assert.ok(!blockedByDoor(human.at/s.rate,feasible,seal));
    assert.ok(!blockedByDoor(friend.at/s.rate,feasible,seal));
    assert.ok(blockedByDoor(spirit.at/s.rate,feasible,seal));
    assert.ok(!blockedByDoor(spirit.at/s.rate,safe+window+.01,seal));
  }
});

const cameraTest = require("./entrances.js").Perspective;
test("Standing scale and ground contact follow the same camera, including seated riders and long approaches",()=>{
  const lens=cameraTest;
  for (const cam of [lens.lift,lens.rail,lens.bus]) {
    const plane=lens.project(0,cam);
    for(const [steps,min,max] of [[0,1,1],[.2,.95,.99],[1,.85,.95],[2,.75,.85],[3,.65,.75]]){
      const height=lens.behind(plane.height,steps);
      const other=lens.atHeight(height,cam);
      assert.ok(height/plane.height>=min && height/plane.height<=max);
      assert.equal(other.feet<plane.feet,steps>0);
    }
  }
  for (const id of [6,7]) for (const actor of [{seat:{}},{},{approach:"crosswalk"}]){
    let last=cameraTest.transit(id,actor,2,0);
    for(let i=1;i<=120;i++){
      const p=cameraTest.transit(id,actor,2,i/120);
      assert.ok(p.height>last.height && p.feet>last.feet);
      last=p;
    }
    assert.ok(Math.abs(last.feet-(id===6?456:472))<1e-6);
    assert.equal(last.height,id===6?338:335);
  }
});

test("A rescue rolls once per stop, preserves timing and does not duplicate the chase on the next rescue",()=>{
  const styles=new Set();
  for(const roll of [0,.4,.8]){
    const s=escapeStop(), random=()=>0;
    let calls=0;
    // Slot, eligibility, helper, priority and kind precede the chase.
    brink.plan([{},s,{}],1,1,seal,false,null,()=>++calls===6 ? roll : random());
    const c=s.rescue;
    assert.equal(c.kind,"help");
    styles.add(c.pursuit);
    assert.equal(c.safe,c.hit+brink.durations.help);
    assert.ok(Math.abs(c.danger-c.safe-seal-1.04)<1e-8);
    for(let i=0;i<100;i++) brink.pose(c,i*.1);
    assert.equal(c.pursuit,[...styles].at(-1));
  }
  assert.deepEqual(styles,new Set(["close","flank","snatch"]));
  const levels=Array.from({length:16},()=>escapeStop("HG"));
  for(let i=2;i<13;i++) levels[i].odd=true;
  brink.plan(levels,10,1,seal,false,null,()=>0);
  const events=levels.filter(s=>s.rescue).map(s=>s.rescue.pursuit);
  assert.equal(events.length,2);
  assert.equal(new Set(events).size,2);
});

test("Only a ghost that actually overtakes can cover the survivor, then falls behind without receding",()=>{
  for(const kind of Object.keys(brink.durations)) for(const pursuit of ["close","flank","snatch"]){
    const c={hit:3,safe:3+brink.durations[kind],kind,pursuit};
    c.danger=c.safe+1.12;
    let front=0,reach=0,prev=brink.pose(c,0);
    for(let i=1;i<=Math.ceil(c.safe*120);i++){
      const m=brink.pose(c,i/120);
      assert.ok(m.size>=prev.size-1e-8 && m.height>=prev.height-1e-8);
      assert.ok(m.size<=1.021*m.height);
      assert.equal(m.ghostGround>m.ground,m.size>m.height);
      const order=[],q=cameraTest.layers();
      q.add(m.ghostGround,()=>order.push("ghost"));
      q.add(m.ground,()=>order.push("human"));
      q.draw();
      if(order[1]==="ghost")front++;
      if(m.reach>.8)reach++;
      prev=m;
    }
    assert.equal(front>0,pursuit==="flank");
    assert.equal(reach>0,pursuit==="snatch");
    assert.ok(front<60 && prev.size<prev.height);
  }
});

test("The same tile at a bus stop has one depth for seated, standing, and distant arrivals",()=>{
  for (const hall of [0,1,2]) {
    for (const height of [139,160,230,298,338]) {
      const floor=cameraTest.pavement({height},hall);
      for(const actor of [{seat:{}},{},{approach:"alley"}]){
        const start=cameraTest.transit(6,actor,hall,0);
        const u=1-(338/height-1)/(338/start.height-1);
        const at=cameraTest.transit(6,actor,hall,u);
        assert.ok(Math.abs(floor.feet-at.feet)<1e-6);
      }
    }
  }
});

const Betrayal=require("./betrayal.js");
function aidPair(id,soft=false,rate=1.27) {
  const stop=escapeStop("HHG",rate);
  brink.plan([{},stop,{}],id,1,seal,soft,null,()=>0);
  Album.cast(id,[stop]);
  return stop.rescue;
}
test("Betrayal rolls once on arrival, never blocks a perfect run or an ordinary solo rescue",()=>{
  for(const [missed,chance,active] of [[0,0,false],[1,.4,false],[1,.39,true],[4,.15,true]]){
    const c=aidPair(1);
    const before=c.danger;
    Betrayal.decide(c,missed,1.27,()=>chance);
    assert.equal(!!c.betrayal,active);
    assert.equal(!!c.friend.captured,active);
    assert.equal(c.danger>before,active);
    const after=c.danger;
    Betrayal.decide(c,2,1.27,()=>assert.fail("cannot reroll the event"));
    assert.equal(c.danger,after);
  }
  const solo=escapeStop("HG");
  brink.plan([{},solo,{}],4,1,seal,false,null,()=>0);
  Betrayal.decide(solo.rescue,1,1.27,()=>0);
  assert.equal(solo.rescue.betrayal,undefined);
});
test("One escape, one memorial entry and one shared deadline for the returning pair",()=>{
  for(const id of [1,2,3,4,5,9,10]) for(const soft of [true,false]) for(const rate of [.83,1.47]){
    const c=aidPair(id,soft,rate);
    const name=c.friend.bio.name;
    Betrayal.decide(c,1,rate,()=>.22);
    const {rise,leap,land,entry}=c.betrayal;
    assert.ok(c.safe<c.hit+rise && rise<leap && leap<land && land<entry-seal);
    assert.equal(c.human.at,c.safe*rate);
    assert.equal(c.spirit.at,c.danger*rate);
    assert.ok(c.friend.captured && !c.human.captured);
    const film=Album.collect(id,[c.human],[c.friend]);
    assert.equal(film.good,false);
    assert.deepEqual(film.people.filter(p=>!p.safe).map(p=>p.name),[name]);
    const closed=(a,t)=>blockedByDoor(a.at,t*rate,seal*rate);
    assert.ok(closed(c.human,c.safe-seal));
    assert.ok(!closed(c.human,c.safe));
    assert.ok(closed(c.spirit,c.hit+land));
    assert.ok(closed(c.spirit,c.danger-seal));
    assert.ok(!closed(c.spirit,c.danger-seal+.001));
  }
});
test("The pair lands close to the player without snapping back or changing layer in mid-air",()=>{
  for(const soft of [true,false]) {
    const c=aidPair(10,soft);
    Betrayal.decide(c,2,1.27,()=>0);
    const b=c.betrayal;
    let previous=[0,0];
    for(let age=b.rise;age<b.entry;age+=1/120){
      const pair=[true,false].map(helper=>Betrayal.rush(c,age,helper));
      assert.ok(pair[0].feet>=pair[1].feet);
      pair.forEach((p,i)=>{
        assert.ok(p.height>=previous[i] && p.lift>=0);
        previous[i]=p.height;
      });
    }
    for(const helper of [true,false]){
      const at=age=>Betrayal.rush(c,age,helper);
      assert.ok(at(b.leap+.27).lift>0);
      assert.ok(at(b.land+.1).height>380);
      assert.equal(at(b.entry).lift,0);
      assert.ok(Math.abs(at(b.entry).height-552)<1e-6);
    }
    assert.equal(Betrayal.escape(Betrayal.cross).height,552);
  }
});

const AfterHours=require("./afterhours.js");
test("All twelve settings rotate props with quiet stops, independently of the passenger",()=>{
  assert.equal(AfterHours.sets.length,12);
  assert.equal(new Set(AfterHours.sets.flat()).size,16);
  for (const [id,pool] of AfterHours.sets.entries()) {
    for (const draw of [.01,.51,.99]) {
      const normal=AfterHours.route(id,()=>draw), danger=AfterHours.route(id,()=>draw);
      let previous, count=0;
      for (let i=0;i<36;i++) {
        const room=normal({actors:[{kind:"H"}]});
        assert.deepEqual(room,danger({ghost:true,breach:{kind:"M"},actors:[{kind:"G"}]}));
        if(!room.item) continue;
        assert.ok(pool.includes(room.item));
        if (previous) {
          assert.notEqual(previous.item,room.item);
          assert.equal(i-previous.i,2+Math.floor(3*draw));
        }
        previous={i,item:room.item};
        count++;
      }
      assert.ok(count>=8);
    }
  }
});

test("Scripted scenes retain their own lighting and close inspections keep clear",()=>{
  const next=AfterHours.route(8,()=>.73);
  for(const key of ["terminal","odd","forest","phantom","snare","wedge","rescue",
    "clash","alarm","stageUnlock"]) assert.equal(next({[key]:true}),null);
  for(const key of ["dimAt","flicker","sign","double"]) assert.equal(next({[key]:true}).item,undefined);
  for(const item of AfterHours.sets[8]){
    for(let frame=0;frame<=180;frame++){
      const pose=AfterHours.pose(item,frame/60);
      assert.ok(AfterHours.position({id:8},pose)>.55);
    }
  }
  assert.equal(next({actors:[{entry:{side:1}}]}).side,-1);
});

test("Spatial cues track each prop through frame skips and mirror with the landing",()=>{
  for(const [id,pool] of AfterHours.sets.entries()){
    for (const item of pool) {
      const beats=AfterHours.taps[item];
      assert.ok(AfterHours.items[item]);
      for(const hz of [2,24,60,144]){
        const heard=[];
        const room={id,item,side:-1,at:1.07};
        for(let i=0;i<hz*4;i++)
          AfterHours.cues(room,i/hz,(i+1)/hz,(name,index,pan)=>heard.push({name,index,pan}));
        assert.equal(heard.length,beats.length);
        AfterHours.cues({...room,side:1},0,4,(name,index,pan)=>{
          assert.ok(Math.abs(pan)<=1);
          assert.deepEqual(heard[index],{name,index,pan:-pan});
        });
      }
    }
  }
  for(const ball of ["ball","football"]){
    const beats=AfterHours.taps[ball];
    for(const beat of beats) assert.equal(AfterHours.pose(ball,beat).lift,0);
    assert.ok(AfterHours.pose(ball,(beats[0]+beats[1])/2).lift>0);
    assert.deepEqual(AfterHours.pose(ball,2),AfterHours.pose(ball,5));
  }
});

const Vent=require("./vent.js");
test("Tsukishiro varies the route while spacing the four manual rescues",()=>{
  const orders=new Set();
  for(let n=0;n<150;n++) {
    const rooms=Vent.route();
    assert.equal(rooms.length,Vent.rooms);
    assert.equal(rooms.flatMap(r=>r.actors).length,allChapters[12].target);
    assert.equal(rooms[0].kind,"clear");
    assert.equal(rooms.filter(r=>r.kind==="grab").length,2);
    assert.equal(rooms.filter(r=>r.kind==="slip").length,2);
    let lastPull=-1;
    for(const [i,r] of rooms.entries()){
      assert.equal(r.floor,i+1);
      if(i)assert.notEqual(r.hall,rooms[i-1].hall);
      assert.equal(!!(r.hold || r.need),!!r.actor);
      if(!(r.hold && r.need))continue;
      assert.ok(i-lastPull>1);
      assert.ok(r.need>=4 && r.need<=7);
      assert.ok(r.window>.4+.19*r.need);
      lastPull=i;
    }
    orders.add(rooms.map(r=>r.kind).join());
  }
  assert.ok(orders.size>100);
});

test("The first ward teaches walking, then both survivors and ghosts can surprise the player",()=>{
  const entries=rooms=>new Set(rooms.map(r=>r.entry));
  const all=new Set(["walk","below","close"]);
  for(const roll of [0,.25,.55,.999]){
    const rooms=Vent.route(()=>roll);
    assert.equal(rooms[0].entry,"walk");
    assert.deepEqual(entries(rooms.slice(0,4)),all);
    assert.deepEqual(entries(rooms.filter(r=>r.actor)),all);
    assert.deepEqual(entries(rooms.filter(r=>!r.actor)),all);
  }
});

test("Vent arrivals cue only their own motion and leave time to close after a surprise",()=>{
  for(const soft of [false,true])for(const roll of [0,.25,.55,.999]){
    for(const room of Vent.route(()=>roll,soft)){
      const v=Vent.enter(room), cues=[];
      const tick=()=>Vent.tick(v,.08,name=>cues.push(name));
      tick();
      assert.equal(v.age,0);
      assert.ok(Vent.press(v));
      while(v.age<.4)tick();
      const occupant=Vent.height(v,!room.actor);
      if(room.entry==="close"){
        assert.deepEqual(cues,["rattle"]);
        assert.ok(occupant.head>Vent.hatch.ceiling-.1 && occupant.head<Vent.hatch.ceiling);
        assert.ok(occupant.hands<Vent.deck);
      } else {
        assert.deepEqual(cues,[]);
        assert.equal(occupant.feet,0);
      }
      if(room.actor && room.spirit)assert.equal(Vent.height(v,true).close,0);
      while(v.age<room.reach)tick();
      assert.equal(Vent.height(v,!room.actor).close,0);
      const sounds=cues.filter(name=>name!=="rush" && name!=="short");
      assert.deepEqual(sounds,room.entry==="walk" ? Array(5).fill("step")
        : [room.entry==="below" ? "rustle" : "rattle"]);
      if(!room.actor){
        const ready={...v,age:.65};
        assert.ok(Vent.active(ready));
        Vent.tick(ready,1.30);
        assert.ok(Vent.press(ready));
      }
    }
  }
});

function pullForTest(v) {
  if(Vent.holding(v)){
    if(v.source==null)assert.ok(Vent.tug(v,1));
  } else {
    Vent.release(v,1);
    assert.ok(Vent.tug(v,1));
    Vent.release(v,1);
  }
}

test("A clean vent run always has time to pull everyone up and seal all 23 rooms",()=>{
  for(const soft of [false,true])for(const hz of [15,30,60,144]){
    let saved=0;
    for (const room of Vent.route(Math.random,soft)) {
      const v=Vent.enter(room);
      Vent.tick(v,4);
      assert.equal(v.age,0);
      assert.ok(Vent.press(v));
      assert.equal(Vent.press(v),false);
      const events=[];
      let result,near=0;
      for(let i=0;i<16*hz && !result;i++){
        if(v.phase==="assist" && v.age-v.since>=.4+.19*v.taps){
          pullForTest(v);
          assert.equal(v.shut,Infinity);
        }
        if(v.phase==="watch" && (room.spirit?v.age>=v.attack+.46:v.safe))
          assert.ok(Vent.press(v));
        result=Vent.tick(v,1/hz,name=>events.push(name));
        assert.ok(Vent.pursuit(v)>=near);
        near=Vent.pursuit(v);
      }
      assert.equal(result,"next");
      assert.equal(events.filter(e=>e==="seal").length,1);
      assert.equal(events.filter(e=>e==="saved").length,Number(!!room.actor));
      saved+=Number(v.safe);
    }
    assert.equal(saved,Vent.goal);
  }
});

test("A missed grip costs one person, but only a breach ends the chapter",()=>{
  for(const kind of ["lone","tail","grab","slip","clear"]){
    const room=Vent.route().find(r=>r.kind===kind);
    const early=Vent.enter(room);
    Vent.press(early);
    Vent.tick(early,.8);
    assert.ok(Vent.press(early));
    assert.ok(!Vent.press(early));
    Vent.tick(early,1.3);
    assert.equal(Vent.tick(early,1.6),"next");
    assert.ok(!early.safe);
    const v=Vent.enter(room);
    Vent.press(v);
    let result;
    for(let i=0;i<500&&!result;i++)result=Vent.tick(v,.04);
    assert.equal(v.failed,!!room.actor);
    assert.equal(v.safe,false);
    assert.equal(result,room.spirit?"lost":undefined);
    assert.equal(Vent.press(v),!room.spirit);
    if(kind==="grab"){
      const fresh=Vent.enter(room);
      Vent.press(fresh);
      while(!fresh.failed)Vent.tick(fresh,.04);
      assert.ok(Vent.press(fresh));
      assert.notEqual(fresh.phase,"caught");
    }
  }
});

test("Missing hospital and train chapters block the factory but preserve scores and film rows",()=>{
  const {reelOrder,campaign,scoreSlot}=require("./story.js");
  assert.deepEqual(campaign.slice(7),[3,12,13,5,9,10,11,17,18,14,15,16]);
  assert.deepEqual(reelOrder,[0,1,8,2,6,4,7,3,5,9,10,11,12,13,14,15,16,17,18]);
  assert.equal(scoreSlot(12),10);
  const old=global.localStorage;
  let save=JSON.stringify({best:targets.slice(0,10),store:11,priorUnlocks:[]});
  try{
    global.localStorage={getItem:key=>key==="pleaseopen.chapters.2"?save:null,setItem:(_,v)=>save=v};
    const read=()=>progressLog({best:30},{best:35});
    let log=read();
    assert.deepEqual(campaign.filter(log.available),campaign.slice(0,9));
    assert.equal(log.prerequisite(5),12);
    assert.equal(log.record(12),null);
    assert.ok(!log.lessonAvailable(8));
    log.complete(11,7);
    assert.equal(read().latest[9],25);
    log.complete(12,18);
    log=read();
    assert.equal(log.record(12),18);
    assert.equal(log.prerequisite(5),13);
    assert.equal(log.unlocked(),13);
    log.complete(13,0);
    log=read();
    assert.ok(log.available(5) && log.lessonAvailable(8));
    assert.equal(log.unlocked(),17);
    log.complete(11,7);
    assert.equal(read().latest[9],7);
    assert.equal(read().record(11),25);
  }finally{if(old)global.localStorage=old;else delete global.localStorage}
});

test("All four Tsukishiro survivors cross the same rim before the counter changes",()=>{
  const {deck,hatch,climb}=Vent;
  assert.equal(deck,2.50);
  for(const kind of ["clear","slip","grab"])for(let role=0;role<4;role++){
    const room=Vent.route().find(r=>r.kind===kind);
    room.actor.role=role;
    const v=Vent.enter(room), cues=[];
    Vent.press(v);
    while(v.phase==="watch")Vent.tick(v,1/60);
    const grip=Vent.height(v);
    assert.ok(grip.hands>=deck-hatch.arm);
    assert.ok(grip.head<hatch.ceiling);
    while(v.phase==="assist"){
      pullForTest(v);
      if(v.phase==="assist")Vent.tick(v,.15);
    }
    let last=0;
    while(!v.safe){
      assert.equal(Vent.press(v),false);
      const z=Vent.height(v);
      assert.ok(z.feet>=last-1e-8 && z.feet<=deck+1e-8);
      if(z.pull>=climb.brace)assert.ok(z.head>deck && z.hands===deck);
      last=z.feet;
      Vent.tick(v,1/60,event=>cues.push(event));
    }
    assert.ok(Math.abs(last-deck)<1e-8);
    assert.deepEqual(cues.filter(c=>c!=="pulse"),room.spirit ?
      ["brace","scrape","rush","saved"] : ["brace","scrape","saved"]);
    assert.ok(Vent.active(v));
    if(room.spirit)assert.ok(v.attack<v.age && v.attack+room.margin-v.age>=.58-1e-8);
  }
});

test("A ghost climbs past the grate only after the last possible seal",()=>{
  for(let role=0;role<3;role++)for(const hz of [15,60,144]){
    const room=Vent.route().find(r=>r.kind==="lone");
    room.spirit.role=role;
    const v=Vent.enter(room), cues=[];
    Vent.press(v);
    const tick=()=>Vent.tick(v,1/hz,event=>cues.push(event));
    while(v.age+1/hz<v.attack+room.margin)tick();
    const sealed={...v};
    assert.ok(Vent.press(sealed));
    for(let i=0;i<hz;i++)Vent.tick(sealed,1/hz);
    assert.equal(sealed.phase,"closing");
    assert.ok(Vent.height(v,true).hands<Vent.deck);
    tick();
    assert.equal(v.phase,"caught");
    assert.equal(Vent.press(v),false);
    assert.equal(cues.at(-1),"claws");
    assert.equal(Vent.height(v,true).hands,Vent.deck);
    while(v.age+1/hz<v.since+v.scare.hit)tick();
    assert.ok(Vent.height(v,true).head>Vent.deck);
    assert.ok(!cues.includes("caught"));
    tick();
    assert.equal(cues.at(-1),"caught");
    for(let i=0;i<hz;i++)tick();
    assert.deepEqual(cues.slice(-3),["claws","caught","recoil"]);
  }
});

test("Vent hand switch isolates holds, distinct taps and the grille latch",()=>{
  const r=Vent.route().find(r=>r.kind==="grab");
  const v=Vent.enter(r);
  assert.equal(Vent.tug(v,1),false);
  assert.equal(v.phase,"sealed");
  assert.ok(Vent.press(v));
  Vent.tick(v,r.reach+1);
  assert.equal(v.phase,"assist");
  assert.ok(Vent.tug(v,"finger"));
  assert.equal(Vent.press(v),false);
  Vent.tick(v,.3);
  Vent.release(v,"finger");
  const start=Vent.progress(v);
  Vent.tick(v,.1);
  assert.ok(Vent.progress(v)<start);
  assert.ok(Vent.tug(v,"finger"));
  Vent.tick(v,r.hold);
  assert.equal(Vent.holding(v),false);
  Vent.release(v,"wrong");
  assert.equal(Vent.tug(v,"finger"),false);
  assert.equal(v.taps,0);
  for(let i=0;i<r.need;i++){
    Vent.release(v,"finger");
    assert.ok(Vent.tug(v,"finger"));
    assert.equal(Vent.tug(v,"finger"),false);
    assert.equal(v.taps,i+1);
  }
  assert.equal(v.phase,"pull");
  assert.equal(Vent.press(v),false);
  assert.equal(Vent.tug(v,"finger"),false);
  Vent.tick(v,Vent.climb.clear+.01);
  assert.ok(v.safe);
  assert.ok(Vent.press(v));
  assert.equal(v.phase,"closing");
});

test("The grille never rescues anyone and a held key cannot complete rapid taps",()=>{
  const r=Vent.route().find(r=>r.need && !r.hold);
  for(const abandon of [false,true]){
    const v=Vent.enter(r);
    Vent.press(v);
    Vent.tick(v,r.reach+1);
    if(abandon){
      assert.ok(Vent.press(v));
      assert.equal(v.phase,"closing");
      assert.equal(v.taps,0);
    } else {
      Vent.tug(v,2);
      Vent.tick(v,r.window+.05);
      assert.equal(v.taps,1);
      assert.equal(v.source,null);
      assert.ok(v.failed);
      assert.ok(Vent.press(v));
    }
    assert.ok(!v.safe);
  }
});

test("Pages update prompt waits for the menu, remembers Later and preserves the URL", async () => {
  const vm = require("node:vm");
  const fs = require("node:fs");
  const nodes = {};
  const node = id => nodes[id] ??= {
    scrollIntoView() { this.scrolled = true; },
    showModal() { this.open = true; }, close() { this.open = false; }
  };
  const prompt = node("updatePrompt"), saved = new Map();
  prompt.style = {setProperty(key,value) { this[key] = value; }};
  const devices = node("updateSteps").children = ["updateAndroid","updateIOS","updatePC","updateMac"].map(node);
  let check, onChange, target, remote = 2, now = 0;
  const context = {
    URL, AbortController, setTimeout, clearTimeout,
    setInterval(fn) { check = fn; },
    performance: { now: () => now += 16000 },
    window: { addEventListener() {} },
    navigator:{userAgent:"Macintosh",maxTouchPoints:5},
    art:{scares:{src:"scares.webp"}},
    location: { protocol:"https:", href:"https://example.org/?lang=id#menu", replace(url) { target = url; } },
    document: {
      documentElement: { lang:"id", dataset:{build:"2"} },
      getElementById: node, createElement: () => ({}),
      querySelectorAll: () => [], querySelector: () => prompt.open || node("chat").open,
      addEventListener() {}
    },
    MutationObserver: class { constructor(fn) { onChange = fn; } observe() {} },
    sessionStorage: { getItem:k=>saved.get(k), setItem:(k,v)=>saved.set(k,v) },
    fetch: async () => ({ok:true, json:async()=>({version:"1.13.0",build:remote})})
  };
  vm.runInNewContext(fs.readFileSync(require.resolve("./update.js"),"utf8"),context);
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(!prompt.open);
  remote = 1;
  await check();
  assert.ok(!prompt.open);
  node("menu").hidden = true;
  remote = 3;
  await check();
  assert.ok(!prompt.open);
  node("chat").open = true;
  node("menu").hidden = false;
  onChange();
  assert.ok(!prompt.open);
  node("chat").open = false;
  onChange();
  assert.equal(prompt.open,true);
  assert.equal(prompt.style["--portrait"],"url(scares.webp)");
  assert.equal(node("updateVersion").textContent,"v1.13.0  ·  #3");
  const guide = node("updateGuide");
  assert.equal(guide.open,false);
  assert.deepEqual(devices.filter(d=>d.open),[node("updateIOS")]);
  guide.open = true;
  guide.ontoggle();
  assert.ok(node("updateIOS").scrolled);
  for (const device of devices) {
    device.open = true;
    device.ontoggle();
    assert.deepEqual(devices.filter(d=>d.open),[device]);
    assert.ok(device.scrolled);
  }
  node("updateLater").onclick();
  await check();
  assert.equal(prompt.open,false);
  remote = 4;
  context.navigator.userAgent = "Linux; Android 14";
  await check();
  assert.equal(prompt.open,true);
  assert.equal(guide.open,false);
  assert.deepEqual(devices.filter(d=>d.open),[node("updateAndroid")]);
  node("updateNow").onclick();
  assert.equal(target.href,"https://example.org/?lang=id&po_build=4#menu");
});

test("A Tsukishiro grab punishes a stall once without losing completed taps",()=>{
  const room=Vent.route().find(r=>r.kind==="grab");
  const v=Vent.enter(room), cues=[];
  const tick=dt=>Vent.tick(v,dt,name=>cues.push(name));
  Vent.press(v);
  tick(room.reach+1);
  pullForTest(v);tick(room.hold);
  pullForTest(v);
  assert.equal(v.taps,1);
  const quick={...v};
  tick(.55);tick(.32);
  assert.equal(v.taps,1);
  assert.equal(cues.filter(c=>c==="yank").length,1);
  assert.ok(cues.includes("pulse"));
  assert.ok(Vent.pressure(v)>Vent.pressure(quick));
  for(const run of [quick,v]){
    while(run.phase==="assist")pullForTest(run);
    assert.equal(run.phase,"pull");
    Vent.tick(run,Vent.climb.clear+.02);
    assert.ok(run.safe && Vent.active(run));
    assert.ok(Vent.height(run,true).jump>0);
    assert.ok(run.attack+room.margin-run.age>=.58);
  }
  assert.ok(v.attack-v.age<quick.attack-quick.age);
});

test("Only a last-instant seal catches fingers, with no attack after the latch",()=>{
  for(const kind of ["lone","tail","grab"])for(const soft of [true,false]){
    const room=Vent.route(Math.random,soft).find(r=>r.kind===kind);
    const v=Vent.enter(room);
    Vent.press(v);
    if(room.actor){
      Vent.tick(v,room.reach+1);
      while(v.phase==="assist"){
        pullForTest(v);
        Vent.tick(v,.16);
      }
      while(!v.safe)Vent.tick(v,.06);
      assert.ok(v.attack+room.margin-v.age>=(soft?1:.58));
    }
    for(const remaining of [.52,.2]){
      const c={...v}, cues=[];
      Vent.tick(c,c.attack+room.margin-remaining-c.age);
      assert.ok(Vent.press(c));
      for(let i=0;i<60;i++)Vent.tick(c,1/60,x=>cues.push(x));
      assert.equal(cues.filter(x=>x==="rake").length,Number(remaining<.38));
      assert.equal(c.phase,"closing");
      assert.ok(cues.includes("seal") && !cues.includes("claws"));
    }
  }
});

const VentOdd=require("./ventOdd.js");
const anomalies=["chase","still","grille","ward","wrist","fall"];
test("Tsukishiro spaces 3–5 distinct interruptions without replacing survivors",()=>{
  const counts=new Set(), seen=new Set();
  for(let i=0;i<250;i++){
    const rooms=VentOdd.plan(Vent.route());
    const marked=rooms.filter(r=>r.incident);
    counts.add(marked.length);
    assert.equal(new Set(marked.map(r=>r.incident.type)).size,marked.length);
    let last=3;
    for(const room of marked){
      assert.ok(room.floor>=last+2);
      last=room.floor;
      seen.add(room.incident.type);
      if(room.incident.type==="wrist")assert.ok(room.actor&&!room.spirit&&room.hold);
    }
    assert.equal(rooms.filter(r=>r.actor).length,18);
    assert.ok(rooms.every((r,j)=>!r.echo||(!r.incident&&!rooms[j+1].incident)));
  }
  assert.deepEqual(counts,new Set([3,4,5]));
  assert.deepEqual(seen,new Set(anomalies));
});

function interruptForTest(type,soft=false){
  const r=Vent.route(Math.random,soft).findLast(r=>r.kind==="clear");
  r.hold=.9;r.need=0;
  r.incident={type,variant:.53,role:1};
  const v=Vent.enter(r);
  if(type==="ward")Vent.press(v);
  if(type==="wrist"){
    Vent.press(v);
    Vent.tick(v,r.reach+1);
    Vent.tug(v,1);
    Vent.tick(v,.33);
    Vent.release(v,1);
  }
  assert.equal(v.odd.type,type);
  return v;
}
function respondForTest(v){
  const o=v.odd,s=VentOdd.step(o);
  if(!VentOdd.ready(o)||s.key==="still")return;
  if(s.hold && v.source!=null)return;
  if(o.age-o.since<.34+.19*o.done)return;
  if(s.key==="hand")Vent.tug(v,1);
  else Vent.press(v,undefined,1);
  if(s.n)Vent.release(v,1);
}
test("Six vent encounters pause the ward and resume the same visit exactly once",()=>{
  for(const type of anomalies)for(const hz of [15,60])for(const soft of [true,false]){
    const v=interruptForTest(type,soft), clock=v.age, sounds=[];
    const tick=()=>Vent.tick(v,1/hz,k=>sounds.push(k));
    for(let i=0;v.odd && i<hz*18;i++){
      const stage=v.odd.index;
      respondForTest(v);
      tick();
      if(v.odd && v.odd.index!==stage)Vent.release(v,1);
      assert.equal(v.age,clock);
    }
    assert.ok(v.cleared && !v.odd);
    assert.equal(v.source,null);
    if(type==="wrist"){
      assert.equal(v.phase,"pull");
      while(!v.safe)tick();
      assert.equal(sounds.filter(k=>k==="saved").length,1);
    }else{
      assert.equal(v.phase,"sealed");
      assert.ok(Vent.press(v));
      assert.equal(v.phase,"watch");
      assert.ok(!v.odd);
    }
    if(type==="grille")assert.ok(sounds.includes("falling"));
    if(type==="ward")assert.ok(sounds.includes("chorus"));
    if(type==="chase")assert.ok(sounds.includes("scuttle"));
  }
});
test("Either button breaks silence, a held grille is not repeated taps and every timeout loses",()=>{
  for(const type of anomalies){
    const v=interruptForTest(type);
    assert.equal(Vent.tug(v,5),false);
    assert.equal(Vent.press(v),false);
    Vent.tick(v,v.odd.intro+.02);
    if(type==="still"){
      const alternate=interruptForTest("still");
      Vent.tick(alternate,alternate.odd.intro+.01);
      Vent.press(alternate);
      assert.equal(alternate.odd.end,"lost");
      Vent.tug(v,2);
    }else if(type==="grille"){
      assert.ok(Vent.press(v,undefined,7));
      Vent.tick(v,1.11);
      assert.equal(v.odd.index,1);
      assert.equal(Vent.press(v,undefined,7),false);
      Vent.release(v,8);
      assert.equal(v.source,7);
      assert.equal(v.odd.done,0);
    }else if(type==="chase"){
      Vent.press(v);
      assert.ok(v.odd.penalty>0);
      assert.equal(v.odd.done,0);
    }
    let result;
    for(let i=0;i<240&&!result;i++)result=Vent.tick(v,.05);
    assert.equal(result,"lost",type);
    assert.equal(v.safe,false);
  }
});
test("Fast hands escape the ankle grab, hesitation allows one yank",()=>{
  for(const soft of [true,false]){
    const v=interruptForTest("chase",soft), cues=[];
    Vent.tick(v,v.odd.intro+.01);
    const quick={...v,odd:{...v.odd}};
    while(!quick.odd.index){
      Vent.tug(quick,1);Vent.release(quick,1);
      Vent.tick(quick,.12,s=>cues.push(s));
    }
    assert.ok(!cues.includes("yank"));
    while(VentOdd.urgency(v.odd)<.8)Vent.tick(v,.04,s=>cues.push(s));
    assert.equal(cues.filter(s=>s==="yank").length,1);
  }
});
test("All 18 rescues remain possible with unexpected rooms, false trails and slow frames",()=>{
  for(let n=0;n<16;n++){
    const rooms=VentOdd.plan(Vent.route(Math.random,!!(n%2)));
    let count=0;
    for(const r of rooms){
      const v=Vent.enter(r);
      let result;
      for(let i=0;i<500&&!result;i++){
        if(v.odd)respondForTest(v);
        else if(v.phase==="sealed" || (v.phase==="watch" && (v.safe||v.age>=v.attack)))Vent.press(v);
        else if(v.phase==="assist")pullForTest(v);
        const stage=v.odd?.index;
        result=Vent.tick(v,.075,key=>{if(key==="saved")count++;});
        if(v.odd && v.odd.index!==stage)Vent.release(v,1);
      }
      assert.equal(result,"next",r.incident?.type||r.kind);
    }
    assert.equal(count,18);
  }
});

test("Door cues follow the actual beat, hold and pause windows without advancing the pattern", () => {
  const context = {cab:{dataset:{}}, siteId:9, shopId:8};
  const vm = require("node:vm");
  vm.runInNewContext(require("node:fs").readFileSync(require.resolve("./cue.js"),"utf8"),context);
  let shown;
  context.showCue = cue => { shown = cue; };
  const p = practicePattern(7,"relay",true,false);
  function check(chapter,action,icon,count) {
    const before = structuredClone(p);
    context.paintCue(p,chapter);
    assert.deepEqual(p,before);
    assert.deepEqual([shown.action,shown.icon,shown.count],[action,icon,count]);
    assert.equal(shown.step,p.index+1);
    assert.equal(shown.total,p.stages.length);
  }
  check(7,"tap","left",3);
  for(let i=0;i<3;i++)patternPress(p,true);
  check(7,"wait","pause",null);
  advancePattern(p,p.start-p.time);
  check(7,"hold","right",null);
  patternPress(p,false);
  advancePattern(p,p.stages[1].duration-.01);
  check(7,"keep","right",null);
  assert.ok(shown.fill<shown.band);
  advancePattern(p,.02);
  check(7,"release","right",null);
  assert.ok(shown.fill>=shown.band);
  assert.ok(patternPress(p,false,true));
  advancePattern(p,p.start-p.time);
  check(7,"beat","left",3);
  advancePattern(p,p.beat-p.time);
  check(7,"now","left",3);
  assert.ok(shown.fill>=shown.band);
  for (const [chapter,icon] of [[0,"close"],[6,"close"],[8,"down"],[9,"gate"],[10,"close"],[11,"close"]]) {
    context.paintCue(practicePattern(1,"odd",true,false),chapter);
    assert.equal(shown.icon,icon);
  }
});

test("Ventilation prompts distinguish automatic holds, release before a burst and complete silence", () => {
  const context = {};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./cue.js"),"utf8"),context);
  let shown;
  context.showCue = cue => { shown = cue; };
  const v={source:0};
  context.paintVentCue(v,{key:"hand",hold:.8},0,2,.91,.6,0,false);
  assert.equal(shown.action,"keep");
  assert.equal(shown.band,undefined);
  const gate={key:"gate",n:5};
  context.paintVentCue(v,gate,1,2,0,.95,0,true);
  assert.equal(shown.action,"release");
  v.source=null;
  context.paintVentCue(v,gate,1,2,.4,.8,2,true);
  assert.deepEqual([shown.action,shown.icon,shown.count],["tap","grille",3]);
  context.paintVentCue(v,{key:"still"},0,1,.31,.69,0,false);
  assert.deepEqual([shown.action,shown.icon,shown.life],["stop","stop",.69]);
  for (const {cadence} of Object.values(languages)) {
    assert.ok(cadence.wait && cadence.stop && cadence.wait!==cadence.stop);
  }
});

test("Tsukishiro losses time the portrait and second impact once per defeat",()=>{
  for(const type of anomalies)for(const hz of [15,60,144]){
    const v=interruptForTest(type),o=v.odd,cues=[];
    const emit=name=>cues.push(name);
    Vent.tick(v,o.intro+.01,emit);
    if(type==="still")Vent.press(v,emit);
    else Vent.tick(v,o.steps[0].limit,emit);
    assert.equal(o.end,"lost");
    assert.equal(o.scare.type,type);
    assert.equal(VentOdd.ready(o),false);
    assert.equal(cues.at(-1),"claws");
    let result;
    for(let i=0;i<hz*2&&!result;i++){
      result=Vent.tick(v,1/hz,emit);
      const elapsed=o.age-o.ended;
      assert.equal(cues.includes("caught"),elapsed>=o.scare.hit);
      assert.equal(cues.includes("recoil"),elapsed>=o.scare.second);
    }
    assert.equal(result,"lost");
    assert.ok(o.age-o.ended>=fright.duration && o.age-o.ended<fright.duration+1/hz+.001);
    assert.deepEqual(cues.slice(cues.indexOf("claws")),["claws","caught","recoil"]);
  }
});

test("The late jolt lifts the brief blackout before the result fades in",()=>{
  for(const type of ["climb",...anomalies,undefined]){
    for(const roll of [0,.4,.79,.99]){
      const p=fright.plan(type,roll);
      assert.ok(p.hit>=0 && p.hit<.22);
      assert.ok(p.second>=.45 && p.second<1.07);
      assert.equal(fright.fade(p.second-.066,p)>.7,p.late);
      assert.equal(fright.fade(p.second+.07,p),0);
      assert.equal(fright.fade(fright.duration,p),1);
    }
  }
});

test("Portrait bus framing keeps both eyes and the mouth inside the phone crop",()=>{
  for(const aspect of [414/805,.68,1,16/9]){
    const width=fright.riderSize(aspect,1);
    assert.ok(width*.19*1.1 < 270*aspect);
    assert.ok(202+width*.36*1.1 < 540);
  }
  assert.equal(fright.portraitIndex("ventFear",{width:1254},943,630),11);
  assert.equal(fright.portraitIndex("ventCrawler",{width:1254},839,420),5);
  assert.equal(fright.portraitIndex("twins",{width:1254},631,941),14);
});

const Shink = require("./shink.js");
test("Hoshimi runners plant alternating feet, stay upright during a chase and clear the sill on both sides",()=>{
  for(let role=0;role<Shink.civilians;role++)for(const lane of [-1,1]){
    const a={kind:"H",role,lane,panic:true};
    const v=Shink.enter({floor:5,actors:[a,{kind:"G",role:18,lane:-lane,speed:1,style:0}]});
    const pose=()=>Shink.passengerMotion(v,a,v.progress,true);
    assert.ok(Object.values(pose()).every(Number.isFinite));
    Shink.press(v,"door",1);
    Shink.tick(v,.5);
    for(const contacts of [0,1,2,3]){
      v.contacts=contacts;
      assert.equal(pose().beat,contacts%2*2);
      assert.ok(pose().lift<1e-12);
    }
    v.contacts=0;
    let depth=0;
    for(let i=0;i<120;i++){
      Shink.tick(v,v.span/120);
      if(v.phase!=="walk")break;
      const m=pose();
      assert.ok(Object.values(m).every(Number.isFinite));
      assert.ok(m.depth>=depth);
      assert.equal(m.grip,0);
      if(v.progress<=.79)assert.equal(Math.abs(m.pass),0);
      depth=m.depth;
    }
    assert.ok(Math.abs(Shink.passengerMotion(v,a,1,true).pass-lane)<1e-12);
    const soft=Shink.passengerMotion(v,a,.6,true,true);
    assert.equal(soft.lift,0);
    assert.equal(soft.sway,0);
  }
});
test("Hoshimi keeps the rider braced until impact and releases them at the same depth",()=>{
  const {v,rider,tick,press}=shinkScenario("snatch");
  const pose=()=>Shink.passengerMotion(v,rider,v.freed?v.progress:Shink.caughtAt,v.freed);
  const caught=pose();
  assert.equal(caught.grip,0);
  tick(.16);
  assert.equal(pose().grip,1);
  press("throw");press("throw");tick(.35);press("throw");press("throw");
  assert.equal(v.phase,"strike");
  tick(.185);
  assert.equal(pose().grip,1);
  tick(.18);
  assert.ok(pose().grip>0 && pose().grip<1);
  tick(.21);
  const ready=pose();
  assert.equal(ready.grip,0);
  assert.equal(ready.depth,caught.depth);
  tick(.02);
  assert.ok(v.freed);
  assert.deepEqual(pose(),ready);
  tick(.12);
  assert.ok(pose().depth>ready.depth);
  assert.equal(v.safe,0);
});
test("Hoshimi shuffles eight cars, seats exactly 44 people and puts infected between parties",()=>{
  let seed=45;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const orders=new Set(), styles=new Set();
  let tandem=false;
  for(let n=0;n<100;n++){
    const line=Shink.route(random);
    assert.deepEqual(line.map(s=>s.floor),[8,7,6,5,4,3,2,1]);
    orders.add(line.map(s=>s.people).join());
    const names=Album.cast(13,line,random);
    assert.equal(new Set(names.map(p=>p.name)).size,Shink.goal);
    assert.equal(names.length,allChapters[13].target);
    for(const c of line){
      assert.equal(c.actors.filter(a=>a.kind==="H").length,c.people);
      assert.ok(c.people<=8 && c.people>=3);
      const order=c.actors.map(a=>a.kind).join("");
      assert.match(order,/^H+G+H.*G$/);
      if(order.includes("GG"))tandem=true;
      c.actors.filter(a=>a.kind==="G").forEach(a=>styles.add(a.style));
    }
  }
  assert.equal(styles.size,6);
  assert.ok(tandem && orders.size>20);
});
test("Hoshimi switches allow full and partial rescues and preserve each missing passenger",()=>{
  for(const fps of [15,60]) for(const early of [false,true]){
    let total=0, left=0, strikes=0;
    const line=Shink.route();
    Album.cast(13,line);
    for(const c of line){
      const v=Shink.enter(c), saved=[];
      function sound(name,a){if(name==="saved")saved.push(a);if(name==="hit")strikes++;}
      let result;
      for(let i=0;i<fps*80 && !result;i++){
        const s=Shink.current(v);
        if(v.phase==="sealed" || early && v.safe===1 ||
            v.phase==="fight" && v.final)Shink.press(v,"door",1,sound);
        else if(v.phase==="fight" && !s.wait && !v.source)Shink.press(v,s.key,1,sound);
        result=Shink.tick(v,1/fps,sound);
      }
      assert.equal(result,"next");
      const lost=c.actors.slice(v.pos).filter(a=>a.kind==="H");
      const tape=Album.collect(13,saved,lost);
      assert.equal(tape.people.length,c.people);
      assert.equal(tape.good,!early);
      assert.ok(tape.people.every(p=>p.floor===c.floor));
      total+=saved.length;left+=lost.length;
    }
    assert.equal(total,early?8:44);
    assert.equal(total+left,44);
    assert.equal(strikes>0,!early);
  }
});
test("Hoshimi grabs the seal, cancels interrupted holds, penalizes a false beat and breaches once",()=>{
  const actor={kind:"G",role:18,style:5,speed:1}, v=Shink.enter({floor:1,actors:[actor,{kind:"H"}]});
  const sounds=[],emit=e=>sounds.push(e);
  Shink.press(v,"door",1,emit);
  Shink.tick(v,.5,emit);
  Shink.press(v,"throw",5,emit);
  Shink.tick(v,.4,emit);
  Shink.release(v,6);
  assert.equal(v.source,5);
  Shink.release(v,5);
  assert.equal(v.held,0);
  Shink.press(v,"throw",7,emit);
  Shink.tick(v,.9,emit);
  assert.equal(Shink.current(v).key,"door");
  Shink.tick(v,.03,emit);
  assert.ok(v.force);
  const life=v.limit;
  Shink.press(v,"throw",8,emit);
  assert.ok(v.limit<life);
  for(let n=0;n<120;n++)Shink.tick(v,.05,emit);
  assert.equal(v.phase,"caught");
  assert.equal(sounds.filter(s=>s==="lost").length,1);
  assert.equal(v.safe,0);
});
test("Hoshimi's final throw buys time but only the door can end the car",()=>{
  const v=Shink.enter({floor:3,actors:[{kind:"G",style:0,speed:1}]});
  Shink.press(v,"door",0);
  Shink.tick(v,.5);
  while(v.phase==="fight")Shink.press(v,"throw",1);
  Shink.tick(v,.7);
  assert.ok(v.lastChance);
  Shink.press(v,"door",1);
  assert.equal(v.phase,"closing");
});
test("Old factory records become playable again after completing Hoshimi",()=>{
  const prev=global.localStorage;
  let raw=JSON.stringify({best:targets.slice(0,11),store:14,priorUnlocks:[]});
  global.localStorage={getItem:k=>k==="pleaseopen.chapters.2"?raw:null,setItem:(_,s)=>raw=s};
  try{
    const read=()=>progressLog({best:25},{best:32});
    const old=read();
    assert.equal(old.unlocked(),13);
    assert.ok(!old.available(5) && !old.available(11));
    assert.ok(old.cleared(5) && old.cleared(11));
    assert.equal(old.record(13),null);
    old.complete(13,38);
    assert.equal(read().record(13),38);
    assert.ok(read().available(5) && read().available(11));
    assert.equal(read().record(5),22);
    assert.equal(read().record(12),18);
  }finally{if(prev)global.localStorage=prev;else delete global.localStorage;}
});

test("Hoshimi has seventeen distinct travelers and six threats, with chases on opposite sides",()=>{
  let seed=951;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const chases=new Set(), slams=new Set();
  for(let run=0;run<100;run++){
    const cars=Shink.route(rand);
    const cast=new Set(), previous={};
    for(const car of cars){
      const riders=new Set();
      slams.add(car.aftershock);
      for(const [i,a] of car.actors.entries()){
        assert.notEqual(a.role,previous[a.kind]);
        previous[a.kind]=a.role;
        cast.add(a.role);
        if(a.kind==="H"){
          assert.ok(a.role>=0 && a.role<Shink.civilians);
          assert.ok(!riders.has(a.role));
          riders.add(a.role);
          assert.equal(!!a.panic,!!car.actors[i+1].chase);
        }else{
          assert.ok(a.role>=Shink.civilians && a.role<Shink.civilians+Shink.infected);
          chases.add(a.chase);
          if(a.chase){
            assert.equal(car.actors[i-1].kind,"H");
            assert.equal(a.lane,-car.actors[i-1].lane);
          }
        }
      }
    }
    assert.equal(cast.size,23);
  }
  assert.equal(chases.size,2);
  assert.equal(slams.size,2);
});

test("Hoshimi lunges keep the reaction budget and the grip survives until impact",()=>{
  const attack=surge=>{
    const v=Shink.enter({floor:4,actors:[{kind:"G",role:19,chase:true,surge,speed:1,style:0}]});
    Shink.press(v,"door",1);
    Shink.tick(v,.5,undefined,()=>0);
    return v;
  };
  const v=attack(true), ordinary=attack(false);
  assert.equal(v.budget,ordinary.budget);
  for(let i=0;i<63;i++){
    const before=v.progress;
    for(const x of [v,ordinary])Shink.tick(x,x.budget/100);
    assert.ok(v.progress>=before);
    assert.equal(v.force,ordinary.force);
  }
  assert.ok(v.progress>ordinary.progress && v.force);
  const grip=Shink.contact(v);
  assert.ok(grip>0 && grip<1);
  Shink.press(v,"throw",1);
  Shink.press(v,"throw",1);
  assert.equal(v.phase,"strike");
  assert.equal(Shink.contact(v),grip);
  const events=[];
  for(let i=0;i<12;i++)Shink.tick(v,.04,name=>events.push(name));
  assert.deepEqual(events,["hit"]);
});

test("Hoshimi only pounds a sealed door once, without reopening or costing a rescue",()=>{
  for(const aftershock of [true,false]){
    const v=Shink.enter({floor:8,aftershock,actors:[{kind:"G",role:21,speed:1,style:0}]});
    const events=[];
    Shink.press(v,"door",1);
    Shink.tick(v,.5);
    Shink.press(v,"door",1);
    for(let i=0;i<50;i++)Shink.tick(v,.03,e=>events.push(e));
    assert.deepEqual(events,aftershock?["seal","slam"]:["seal"]);
    assert.equal(v.open,0);
    assert.equal(v.phase,"cross");
  }
});

test("Hoshimi spreads specials across the train, never on the last switch",()=>{
  let seed=714;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const runs=new Set();
  for(let i=0;i<120;i++){
    const cars=Shink.route(rand), plan=[];
    for(const car of cars){
      const attacks=car.actors.filter(a=>a.attack);
      assert.ok(attacks.length<=1);
      assert.equal(car.actors.at(-1).attack,undefined);
      if(attacks.length){
        const j=car.actors.indexOf(attacks[0]);
        assert.equal(car.actors[j-1].kind,"H");
        assert.ok(car.actors.slice(j+1).some(a=>a.kind==="H"));
      }
      plan.push(attacks[0]?.attack||"-");
    }
    assert.ok(plan.every((attack,i)=>!i||plan[i-1]!==attack));
    for(const k of ["seat","leap","snatch","-"])assert.equal(plan.filter(x=>x===k).length,2);
    runs.add(plan.join());
  }
  assert.ok(runs.size>25);
});

function shinkScenario(attack,rescue=0){
  const rider={kind:"H",role:15,lane:-1,panic:true};
  const enemy={kind:"G",role:20,style:0,attack,rescue,lane:1,speed:1};
  const actors=[rider,enemy,{kind:"H",role:9,lane:1},{kind:"G",role:19,style:0,speed:1}];
  const v=Shink.enter({floor:4,people:2,hall:0,actors});
  const events=[],emit=(name,a)=>events.push([name,a]);
  const tick=dt=>Shink.tick(v,dt,emit,()=>.4);
  const press=key=>Shink.press(v,key,1,emit);
  press("door");
  for(let i=0;i<300 && v.phase!=="fight";i++)tick(.02);
  assert.equal(Shink.actor(v),enemy);
  return {v,press,tick,rider,events};
}
test("Hoshimi leaps from ten steps to two and the seat reveal starts at five",()=>{
  const distance=v=>(1-v.progress)*Stride.length*Stride.metres;
  const {v,tick,events}=shinkScenario("leap");
  assert.equal(distance(v),7.5);
  tick(.35);
  assert.ok(v.air>0 && v.air<1 && !v.force);
  tick(.2);
  assert.ok(Math.abs(distance(v)-1.5)<1e-6);
  tick(.12);
  assert.ok(distance(v)<1.5);
  assert.equal(events.filter(([e])=>e==="land").length,1);
  const seat=shinkScenario("seat");
  assert.equal(distance(seat.v),3.75);
  seat.tick(.2);
  assert.ok(seat.v.rise>0 && seat.v.rise<1 && !seat.v.force);
  seat.tick(.4);
  assert.ok(distance(seat.v)<3.75);
});

test("A held rider crosses only once, after the right sequence and the throw",()=>{
  for(const rescue of [0,1,2]){
    const {v,rider,tick,press,events}=shinkScenario("snatch",rescue);
    assert.equal(v.victim,rider);
    for(let n=0;n<150 && v.phase==="fight";n++){
      const s=Shink.current(v);
      if(!s.wait && v.source==null)press("throw");
      tick(.025);
    }
    assert.equal(v.phase,"strike");
    assert.equal(v.safe,0);
    tick(.6);
    assert.equal(Shink.actor(v),rider);
    assert.equal(v.progress,Shink.caughtAt);
    assert.equal(v.safe,0);
    tick(.52);
    assert.equal(v.safe,1);
    assert.equal(v.pos,2);
    assert.deepEqual(events.filter(([e])=>e==="saved"),[["saved",rider]]);
    assert.equal(events.filter(([e])=>e==="hit").length,1);
    assert.equal(Shink.leftBehind(v).length,1);
  }
});
test("Abandonment, mistimed taps and a failed rescue retain the correct identities",()=>{
  const early=shinkScenario("snatch");
  early.press("door");early.tick(.4);
  assert.equal(early.v.phase,"cross");
  assert.deepEqual(Shink.leftBehind(early.v),[early.rider,early.v.car.actors[2]]);
  const {v,press,tick,events}=shinkScenario("snatch");
  press("throw");press("throw");
  assert.ok(Shink.current(v).wait);
  const limit=v.limit;
  press("throw");
  assert.ok(v.limit<limit);
  tick(v.limit+.01);
  assert.equal(v.phase,"overrun");
  tick(.5);
  assert.equal(v.phase,"caught");
  assert.equal(v.safe,0);
  assert.deepEqual(events.filter(([e])=>e==="lost"),[["lost",v.car.actors[1]]]);
});

test("Car 00 interrupts the eight-car run twice with separated, distinct rooms",()=>{
  let seed=631;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const scenes=new Set(), locations=new Set();
  for(let i=0;i<180;i++){
    const cars=Shink.route(random);
    const stops=cars.filter(c=>c.detour);
    assert.equal(stops.length,2);
    const [first,last]=stops;
    assert.ok(first.floor<8 && last.floor>1 && first.floor-last.floor>=3);
    assert.notEqual(first.detour.scene,last.detour.scene);
    assert.ok(!first.detour.late && last.detour.late);
    assert.equal(cars.reduce((n,c)=>n+c.people,0),44);
    scenes.add(stops.map(c=>c.detour.scene).join());
    locations.add(stops.map(c=>c.floor).join());
  }
  assert.equal(scenes.size,12);
  assert.equal(locations.size,5);
});

test("The 10.5 metre rush ends at two steps, with one impact and no retreat after a mistake",()=>{
  for(let scene=0;scene<4;scene++){
    const v=Shink.oddCar({scene});
    const cues=[],emit=name=>cues.push(name);
    assert.equal(Shink.press(v,"door",1),false);
    Shink.tick(v,v.intro,emit);
    assert.deepEqual(cues,["derail","open","omen","inhale","launch"]);
    assert.equal(v.progress,0);
    Shink.tick(v,v.flight,emit);
    assert.equal(v.progress*Stride.metres*Stride.length,10.5);
    assert.equal((1-v.progress)*Stride.length,2);
    assert.equal(v.landed,true);
    const limit=v.limit;
    const key=Shink.current(v).key;
    assert.equal(Shink.press(v,key==="throw"?"door":"throw",5,emit),false);
    assert.equal(v.limit,limit-.22);
    assert.equal(v.phase,"fight");
    for(let i=0;i<100 && v.phase==="fight";i++){
      const before=v.progress;
      Shink.tick(v,.06,emit);
      assert.ok(v.progress>=before);
    }
    assert.equal(v.phase,"caught");
    assert.equal(Shink.tick(v,1.7,emit),"lost");
    for(const id of ["land","fault","lost"])assert.equal(cues.filter(n=>n===id).length,1);
    assert.equal(Shink.actor(v).role,Shink.civilians+2+scene);
  }
});

test("Every Car 00 pattern is playable with one finger and returns without extra passengers",()=>{
  const patterns=new Set();
  for(let scene=0;scene<4;scene++)for(const fps of [15,60])for(const late of [true,false]){
    const create=(practice,soft)=>Shink.oddCar({scene,late},practice,soft,()=>.98);
    const v=create(false,false);
    assert.ok(create(true,false).budget>v.budget && create(false,true).flight>v.flight);
    assert.ok(v.steps.some(s=>s.key==="throw") && v.steps.at(-1).key==="door");
    patterns.add(v.steps.map(s=>s.wait?"wait":s.key+(s.hold?"-hold":"-tap")).join());
    const sounds=[],emit=e=>sounds.push(e);
    let step=-1,wait=0,result;
    for(let frame=0;frame<fps*15 && !result;frame++){
      if(v.phase==="fight"){
        const s=Shink.current(v);
        if(v.stage!==step){step=v.stage;wait=.28;}
        wait-=1/fps;
        if(!s.wait && v.source==null && wait<=0){
          Shink.press(v,s.key,1,emit);
          wait=.17;
        }
      }
      result=Shink.tick(v,1/fps,emit);
    }
    assert.equal(result,"next");
    assert.equal(v.open,0);
    assert.equal(v.safe,0);
    assert.deepEqual(Shink.leftBehind(v),[]);
    assert.equal(sounds.filter(s=>s==="slam").length,1);
    assert.equal(sounds.filter(s=>s==="throw").length,sounds.filter(s=>s==="hit").length);
    assert.ok(!sounds.includes("fault") && !sounds.includes("lost"));
  }
  assert.equal(patterns.size,4);
});

test("Car 00 attacks cross the booth, ceiling, cases and floor on their own paths",()=>{
  const {zeroMotion}=require("./shinkZero.js");
  for(const soft of [true,false])for(const late of [true,false]){
    for(let scene=0;scene<4;scene++){
      const v=Shink.oddCar({scene,late},false,soft,()=>.65);
      const cues=[],emit=name=>cues.push(name);
      Shink.tick(v,v.intro,emit);
      const route=[];
      for(let i=0;i<60;i++){
        const m=zeroMotion(v,soft);
        assert.ok(m.size>0 && m.targetY>0 && m.targetY<1);
        assert.ok(m.col>=0 && m.col<4);
        if(soft)assert.equal(m.angle,0);
        const a=Shink.actor(v);
        a.lane=-1;
        assert.ok(Math.abs(m.x+zeroMotion(v,soft).x-1)<1e-8);
        a.lane=1;
        route.push(m);
        Shink.tick(v,v.flight/60,emit);
      }
      assert.equal(new Set(route.map(m=>m.col)).size,4);
      assert.equal(cues.filter(c=>c==="scrape").length,scene===0?1:3);
      assert.ok(v.landed);
      assert.equal(v.progress,.875);
      if(scene===0)assert.ok(route[0].x>.8 && route[40].x<.45 && route[30].y<.3);
      if(scene===1)assert.ok(route.every(m=>m.y-m.size/2<.25));
      if(scene===2)assert.ok(route[10].x>.64 && route[30].x<.4 && route[50].x>.64);
      if(scene===3)assert.ok(route[0].x>.8 && route[35].y>.61 && route[59].y<.54);
      const impact=zeroMotion(v,soft);
      v.throwAt=v.age;
      Shink.tick(v,.29,emit);
      assert.equal(zeroMotion(v,soft).col,3);
      assert.ok(impact.targetY>.2 && impact.targetY<.65);
    }
  }
});

test("One unstaffed music box occupies its own random floor on every Shirogane trip",()=>{
  let seed=314;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const floors=new Set(), scores=new Set(), rhythms=new Set(), endings=new Set();
  let pairs=0;
  for(let run=0;run<500;run++){
    const levels=Dolls.route(seal,run%2===0,random);
    const solos=levels.filter(s=>s.melody);
    assert.equal(solos.length,1);
    const [s]=solos;
    assert.ok(s.floor<50 && s.floor>1);
    assert.equal(s.hall,5);
    assert.equal(s.dancer.stage,s.melody.pair?"waltz":"ballet");
    assert.equal(s.dancer.face,s.melody.pair?1:0);
    if(s.melody.pair)pairs++;
    assert.deepEqual(s.actors,[]);
    assert.ok(!s.load && !s.wedge && !s.stageUnlock && !s.flicker);
    assert.equal(levels.filter(x=>x.stageUnlock).length,2);
    assert.equal(levels.flatMap(x=>x.actors).filter(a=>a.kind==="H").length,25);
    const {notes,early,late}=s.melody;
    assert.equal(notes.length,32);
    assert.ok(notes[0].at>opening+1.4);
    for(let i=1;i<notes.length;i++)assert.ok(notes[i].at-notes[i-1].at>early+late);
    const frames=notes.map(n=>Dolls.danceFrame(s.dancer,n.at));
    assert.ok(frames.every(n=>n>=0 && n<80) && new Set(frames).size>=8);
    floors.add(s.floor);
    scores.add(notes.map(n=>n.pitch).join());
    rhythms.add(notes.map(n=>n.at).join());
    endings.add(notes.slice(-8).map(n=>n.pitch).join());
    assert.ok(notes.every(n=>n.pitch>=2 && n.pitch<=19));
  }
  assert.ok(floors.size>25 && rhythms.size>=200 && scores.size>=350);
  assert.ok(pairs>120 && pairs<210 && endings.size>=12);
});

test("Music-box attacks, valid taps and the automatic latch share a score at different frame rates",()=>{
  for(const soft of [true,false]) for(const fps of [15,30,60,120]){
    const m=Dolls.route(seal,soft).find(s=>s.melody).melody;
    const heard=[];
    for(let now=0; now<m.finish;now+=1/fps){
      Dolls.playNotes(m,now,(pitch,delay)=>heard.push({pitch,at:now+delay}));
      const due=m.notes[m.hits]?.at;
      assert.equal(Dolls.judge(m,now,now>=due),"playing");
    }
    assert.deepEqual(heard,m.notes);
    assert.equal(m.hits,m.notes.length);
    assert.equal(Dolls.judge(m,m.finish),"won");
    assert.equal(Dolls.judge(m,m.finish+1,true),"won");
  }
});

test("The solo ignores opening taps but latches a missed, early or duplicate note immediately",()=>{
  for(const soft of [true,false]){
    const score=()=>Dolls.route(seal,soft).find(s=>s.melody).melody;
    const m=score(),at=m.notes[0].at;
    assert.equal(Dolls.judge(m,opening,true),"playing");
    assert.equal(m.hits,0);
    assert.equal(Dolls.judge(m,at+m.late+.001),"lost");
    assert.equal(Dolls.judge(m,at+1,true),"lost");
    for(const kind of ["early","duplicate","late"]){
      const run=score();
      assert.equal(Dolls.judge(run,at-run.early,true),"playing");
      assert.equal(run.hits,1);
      const next=run.notes[1].at;
      const wrong=kind==="early"?next-run.early-.001:kind==="duplicate"?at:next+run.late+.001;
      assert.equal(Dolls.judge(run,wrong,true),"lost");
    }
  }
});

test("Each solo accelerates through four phrases, with no overlapping tap windows",()=>{
  for(const soft of [true,false])for(const r of [0,.4,.999]){
    const m=Dolls.route(seal,soft,()=>r).find(s=>s.melody).melody;
    let previous=Infinity;
    for(let bar=0;bar<4;bar++){
      const phrase=m.notes.slice(bar*8,bar*8+8);
      const mean=(phrase.at(-1).at-phrase[0].at)/7;
      assert.ok(mean<previous);
      previous=mean;
    }
    assert.ok(m.finish>19 && m.finish<29);
    for(let i=1;i<m.notes.length;i++)assert.ok(m.notes[i].at-m.notes[i-1].at>m.early+m.late);
    for(const [i,note] of m.notes.entries())
      assert.equal(Dolls.judge(m,note.at+(i%2 ? .18 : -.14),true),"playing");
    assert.equal(Dolls.judge(m,m.finish),"won");
    assert.equal(Dolls.soloScare(m,m.finish,false),null);
  }
});

test("A wrong or missing pin silences the box, locks the spindle and delays contact until after the stare",()=>{
  const {turn,stare,release,impact}=Dolls.soloBeats;
  for(const soft of [true,false])for(const byPress of [true,false])for(const roll of [.1,.8]){
    const level=Dolls.route(seal,soft,()=>roll).find(s=>s.melody);
    const m=level.melody;
    for(const note of m.notes.slice(0,21))Dolls.judge(m,note.at,true);
    const now=byPress?m.notes[20].at+.08:m.notes[21].at+m.late+.01;
    assert.equal(Dolls.judge(m,now,byPress),"lost");
    assert.equal(m.failedAt,now);
    Dolls.playNotes(m,now+1,()=>assert.fail("note after stop"));
    const frames=new Set(),heads=new Set(),rush=new Set();
    for(let i=0;i<impact*120;i++){
      const age=i/120;
      assert.equal(Dolls.judge(m,now+age,true),"lost");
      frames.add(Dolls.danceFrame(level.dancer,m.failedAt));
      const shot=Dolls.soloScare(m,now+age,soft);
      heads.add(shot.head);
      if(age<turn) assert.equal(shot.head,0);
      if(age>=stare) assert.equal(shot.head,14);
      if(age<release) assert.equal(shot.rush,-1);
      else rush.add(shot.rush);
      if(soft) assert.equal(shot.dark+shot.focus,0);
    }
    assert.equal(m.hits,21);
    assert.equal(m.failedAt,now);
    assert.equal(frames.size,1);
    assert.equal(heads.size,15);
    assert.equal(rush.size,24);
  }
});

test("A replay changes both the opening tune and its rhythm even with the same random draws",()=>{
  for(const soft of [true,false])for(const r of [0,.28,.5,.85,.99]){
    const get=previous=>Dolls.route(seal,soft,()=>r,previous).find(s=>s.melody).melody;
    const a=get(),b=get(a);
    assert.notDeepEqual(a.notes.slice(0,4).map(n=>n.pitch),b.notes.slice(0,4).map(n=>n.pitch));
    assert.notDeepEqual(a.notes.slice(0,8).map(n=>n.at),b.notes.slice(0,8).map(n=>n.at));
    const heard=[];
    Dolls.playNotes(b,b.finish,(pitch,delay,i,pair)=>heard.push({pitch,i,pair}));
    assert.deepEqual(heard,b.notes.map(({pitch},i)=>({pitch,i,pair:b.pair})));
  }
});

test("Both music-box casts cover all 80 frozen angles, head turns and frames of the leap",()=>{
  for(const [stage,width,cols] of [["waltz",96,32],["ballet",64,35]]){
    for(const [suffix,w,h] of [["Turn",width*cols,56*14*80/cols],["Rush",400*6,440*4]]){
      const sheet=stage+suffix;
      assert.ok(Dolls.sheets.includes(sheet));
      const data=require("node:fs").readFileSync(require.resolve("./assets/"+sheet+".webp"));
      assert.equal(data.toString("ascii",8,16),"WEBPVP8X");
      assert.deepEqual([data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1],[w,h]);
    }
  }
});

const ShrineOdd = require("./shrineOdd.js");
const Shrine = require("./shrine.js");
test("Akatsuki has six watches and all 18 guests can reach shelter in either mode",()=>{
  let seed=312;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const noop=()=>{};
  for(const soft of [true,false])for(let run=0;run<60;run++){
    const night=Shrine.route(soft,random);
    assert.equal(night.length,24);
    const guests=new Set(),spirits=new Set();
    let safe=0;
    for(const [i,level] of night.entries()){
      assert.equal(level.watch,Math.floor(i/4));
      assert.equal(level.floor,i+1);
      assert.match(level.actors.map(a=>a.kind).join(""),/^(H|G|HG|HH)$/);
      const ghost=level.actors.find(a=>a.kind==="G");
      if(ghost){
        spirits.add(ghost.role);
        if(ghost.disguise)assert.ok(ghost.reveal>ghost.start && ghost.at-ghost.reveal>=1.4);
      }
      const v=Shrine.visit(level);
      let status;
      if(!v.odd && level.actors[0].kind==="H")Shrine.press(v,true,1,noop);
      for(let t=0;t<300&&!status;t++){
        if(v.odd){
          const cue=ShrineOdd.cue(v);
          if(cue && cue.action!=="stop" && t%4===0)Shrine.close(v,noop);
        }else if(v.fight){
          const cue=Shrine.cue(v);
          if(cue && ["tap","hold"].includes(cue.action) && t%5===0){
            Shrine.press(v,cue.icon==="left",3,noop);
            if(cue.action==="tap")Shrine.release(v,3);
          }
        }else if(!v.motion && (ghost ? ghost.at-v.age<=.62 : Shrine.waiting(v)))Shrine.press(v,false,2,noop);
        status=Shrine.tick(v,.04,noop);
      }
      assert.equal(status,"next");
      assert.equal(v.left.length,0);
      for(const a of v.entered)guests.add(a.role);
      safe+=v.entered.length;
      if(i%4===3)assert.equal(safe,3*(level.watch+1));
    }
    assert.equal(guests.size,8);
    assert.equal(spirits.size,4);
    assert.equal(safe,18);
  }
});

test("Manual shoji notches, holds, reversals and cancelled touches respect the door limits",()=>{
  const level=Shrine.route()[0],v=Shrine.visit(level),emit=()=>{};
  const step=dt=>Shrine.tick(v,dt,emit);
  step(1);
  assert.equal(Shrine.open(v),0);
  assert.equal(Shrine.press(v,false,1,emit),false);
  Shrine.press(v,true,2,emit);Shrine.release(v,2);step(.3);
  assert.equal(Shrine.open(v),.29);
  Shrine.press(v,true,3,emit);step(.34);Shrine.release(v,3);
  const half=v.gap;
  assert.ok(half>.66 && half<.70);
  step(.2);assert.equal(v.gap,half);
  Shrine.press(v,false,4,emit);step(.08);
  Shrine.press(v,true,5,emit);Shrine.release(v,4,true);step(.55);
  assert.equal(v.gap,1);
  Shrine.close(v,emit);step(.3);assert.equal(v.gap,.64);
  Shrine.press(v,false,6,emit);step(.04);Shrine.release(v,6,true);
  const cancelled=v.gap;
  step(.4);assert.equal(v.gap,cancelled);
  Shrine.close(v,emit);Shrine.close(v,emit);step(.4);
  assert.equal(v.gap,0);
});

test("Closing is manual, a slit cannot admit a guest, and the actual gap decides a breach",()=>{
  const level=Shrine.route().find(l=>l.actors.map(a=>a.kind).join("")==="HG");
  const emit=()=>{},[guest,spirit]=level.actors;
  for(const width of [0,.29]){
    const v=Shrine.visit(level);
    if(width){Shrine.press(v,true,1,emit);Shrine.release(v,1);}
    Shrine.tick(v,spirit.at-.1,emit);
    assert.equal(v.gap,width);
    assert.deepEqual(v.left,[guest]);
    assert.equal(v.entered.length,0);
    if(width)Shrine.close(v,emit);
    Shrine.tick(v,.15,emit);
    assert.equal(v.caught,width?spirit:null);
  }
  for(const margin of [.46,.2,0]){
    const v=Shrine.visit(level);
    Shrine.press(v,true,1,emit);
    Shrine.tick(v,spirit.at-margin-.001,emit);
    assert.deepEqual(v.entered,[guest]);
    Shrine.press(v,false,2,emit);
    Shrine.tick(v,margin+.11,emit);
    if(margin>.4){
      assert.equal(v.caught,null);
      assert.equal(v.impact,spirit.at);
      assert.equal(Shrine.tick(v,level.duration-v.age-.01,emit),null);
      assert.equal(Shrine.tick(v,.02,emit),"next");
    }else{
      assert.equal(v.caught,spirit);
      assert.equal(Shrine.tick(v,1.4,emit),"lost");
    }
  }
});
test("Prying hands trigger a fresh closing pattern, and cannot be ignored or held through",()=>{
  const noop=()=>{};
  for(const soft of [true,false]){
    const night=Shrine.route(soft);
    for(const scene of ["pry","peek","stretch","rip"])
      assert.ok(night.some(l=>l.scene===scene && !l.odd));
    const level=night.find(l=>l.grip);
    const v=Shrine.visit(level);
    Shrine.tick(v,level.actors.at(-1).at,noop);
    assert.equal(v.odd.kind,"pry");
    assert.equal(Shrine.open(v),0);
    Shrine.tick(v,.5,noop);
    assert.ok(Shrine.open(v)>0);
    assert.equal(Shrine.press(v,true,1,noop),false);
    Shrine.press(v,false,2,noop);
    Shrine.tick(v,.52,noop);
    assert.equal(v.odd.taps,1);
    Shrine.tick(v,3.6,noop);
    assert.ok(v.caught);
    assert.equal(Shrine.tick(v,1.4,noop),"lost");
  }
});

test("An older save unlocks Yomikawa and its lesson only after Shirogane",()=>{
  const old=global.localStorage;
  const best=targets.slice(0,12);
  best[9]=null;
  let save=JSON.stringify({best,store:18});
  try{
    const storage=new Map([["pleaseopen.chapters.2",save]]);
    global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
    const read=()=>progressLog({best:30},{best:35});
    const log=read();
    assert.ok(log.available(11));
    assert.ok(!log.available(14) && !log.lessonAvailable(9));
    log.complete(11,25);
    assert.equal(read().unlocked(),17);
    assert.equal(read().record(14),null);
    assert.ok(!read().lessonAvailable(9));
    assert.equal(storyEnding(read().latest),null);
    assert.ok(read().available(17) && read().lessonAvailable(11));
    read().complete(17,35);
    assert.ok(read().available(18) && read().lessonAvailable(13));
    read().complete(18,30);
    assert.ok(read().available(14) && read().lessonAvailable(9));
    read().complete(14,18);
    assert.ok(read().available(15) && read().lessonAvailable(10));
    read().complete(15,30);
    assert.equal(storyEnding(read().latest),null);
    assert.ok(read().available(16) && read().lessonAvailable(12));
    read().complete(16,20);
    assert.equal(storyEnding(read().latest).index,2);
  }finally{if(old)global.localStorage=old;else delete global.localStorage}
});

test("The crooked hour never consumes a guest, repeats a scene or follows another too soon",()=>{
  let seed=821;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const seen=new Set(),counts=new Set();
  for(let i=0;i<160;i++){
    const night=Shrine.route(false,random);
    const odd=night.filter(l=>l.odd);
    assert.ok([2,3].includes(odd.length));
    counts.add(odd.length);
    assert.equal(new Set(odd.map(l=>l.odd.kind)).size,odd.length);
    let last=0;
    for(const l of odd){
      seen.add(l.odd.kind);
      assert.deepEqual(l.actors.map(a=>a.kind),["G"]);
      assert.ok(l.watch>0 && l.floor-last>=4);
      assert.equal(l.lightning,Infinity);
      last=l.floor;
    }
  }
  assert.equal(counts.size,2);
  assert.deepEqual(seen,new Set(ShrineOdd.kinds));
});

test("Akatsuki rehearsals restart cleanly, wrong taps charge permanently, ignored cues cause a breach",()=>{
  const sound=()=>{};
  const examples=new Map();
  let seed=412;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<30;i++)
    for(const l of Shrine.route(false,random))if(l.odd)examples.set(l.odd.kind,l);
  assert.equal(examples.size,4);
  for(const level of examples.values()){
    const v=Shrine.visit(level),cues=[];
    const record=event=>cues.push(event);
    Shrine.tick(v,.63,record);
    Shrine.close(v,record);
    assert.equal(v.odd.taps,0);
    assert.equal(ShrineOdd.cue(v),null);
    while(!ShrineOdd.cue(v))Shrine.tick(v,.04,record);
    assert.ok(cues.includes("rewind"));
    if(level.odd.kind==="procession")assert.ok(cues.filter(c=>c==="crowd").length>=10);
    for(let i=0;i<level.odd.stages[0];i++)Shrine.close(v,record);
    assert.equal(ShrineOdd.cue(v).action,"stop");
    const taps=v.odd.taps;
    Shrine.close(v,record);
    assert.equal(v.odd.taps,taps);
    assert.ok(v.odd.penalty>0);
    const retry=Shrine.visit(level);
    assert.equal(retry.odd.penalty,0);
    assert.equal(retry.odd.taps,0);
    let status,prior=0;
    for(let i=0;i<180 && !status;i++){
      status=Shrine.tick(v,.04,record);
      assert.ok(v.odd.progress>=prior);
      prior=v.odd.progress;
    }
    assert.equal(status,"lost");
    assert.equal(cues.filter(c=>c==="caught").length,1);
    assert.ok(v.caught.at<level.odd.end-.35);
    assert.equal(v.caught.role,level.actors[0].role);
    Shrine.close(v,sound);
    assert.equal(v.seal,Infinity);
  }
});

test("Akatsuki budgets every burst and silence, tightening to 400 ms at the last rewind",()=>{
  let seed=711;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let run=0;run<120;run++){
    const hours=Shrine.route(false,random).filter(l=>l.odd);
    const margins=hours.length===2?[.6,.4]:[.6,.5,.4];
    for(const [i,l] of hours.entries()){
      const {start,end,stages}=l.odd;
      const work=stages.reduce((t,n)=>t+(n<0?-n:.30+.19*(n-1)),0);
      assert.ok(Math.abs(end-start-work-margins[i])<1e-8);
      assert.equal(l.actors[0].at,end);
      assert.ok(end+.64<l.duration);
      if(i===hours.length-1)assert.equal(stages.filter(n=>n<0).length,2);
    }
  }
});

test("All four shrine patterns can be sealed with a reaction delay and five taps per second",()=>{
  for(const soft of [false,true]){
    let seed=119;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let run=0;run<50;run++)for(const level of Shrine.route(soft,random)){
      if(!level.odd)continue;
      const v=Shrine.visit(level),events=[];
      const hear=e=>events.push(e);
      let status,next=v.odd.start+.32;
      for(let i=0;i<420 && !status;i++){
        status=Shrine.tick(v,.02,hear);
        const cue=ShrineOdd.cue(v);
        if(cue?.action==="stop")next=v.age+.23;
        else if(cue && v.age>=next){
          Shrine.close(v,hear);
          next=v.age+.19;
        }
      }
      assert.equal(status,"next");
      assert.equal(v.odd.penalty,0);
      assert.equal(v.odd.taps,v.odd.total);
      assert.equal(events.filter(e=>e==="slide").length,2);
      assert.ok(v.impact>v.seal);
      assert.equal(Shrine.open(v),0);
      assert.equal(ShrineOdd.cue(v),null);
      assert.ok(v.age>=level.duration && v.age<level.duration+.021);
    }
  }
});

test("Akatsuki never seals itself after one visitor, a pair or the last watch",()=>{
  for(const soft of [false,true]){
    const night=Shrine.route(soft,()=>.15);
    const single=night[0],pair=night.find(l=>l.actors.length===2 && l.actors.every(a=>a.kind==="H"));
    for(const level of [single,pair,{...pair,floor:24,watch:5}]){
      const v=Shrine.visit(level),sounds=[];
      const emit=name=>sounds.push(name);
      Shrine.press(v,true,1,emit);
      for(let i=0;i<600;i++)assert.equal(Shrine.tick(v,.05,emit),null);
      assert.equal(v.entered.length,level.actors.length);
      assert.equal(sounds.filter(c=>c==="safe").length,level.actors.length);
      assert.equal(sounds.filter(c=>c==="track").length,1);
      assert.equal(Shrine.waiting(v),true);
      assert.equal(Shrine.open(v),1);
      assert.equal(Shrine.clock(v),level.floor/24);
      Shrine.press(v,false,2,emit);
      assert.equal(Shrine.waiting(v),true);
      assert.equal(Shrine.tick(v,.2,emit),null);
      assert.ok(Shrine.open(v)>0 && Shrine.open(v)<1);
      Shrine.tick(v,.22,emit);
      assert.equal(Shrine.tick(v,.28,emit),"next");
      assert.equal(Shrine.open(v),0);
      assert.equal(sounds.filter(c=>c==="track").length,2);
    }
  }
});

test("A pursued guest never prompts a safe seal and the spirit still crosses on time",()=>{
  const level=Shrine.route(false,()=>.1).find(l=>l.actors.map(a=>a.kind).join("")==="HG");
  const v=Shrine.visit(level),events=[];
  const emit=name=>events.push(name);
  const [runner,spirit]=level.actors;
  assert.ok(runner.panic && spirit.strike);
  Shrine.press(v,true,1,emit);
  for(let i=0;i<160 && !v.caught;i++){
    Shrine.tick(v,.04,emit);
    assert.equal(Shrine.waiting(v),false);
  }
  assert.equal(v.caught,spirit);
  assert.deepEqual(v.entered,[runner]);
  assert.ok(v.age>=spirit.at && v.age<spirit.at+.041);
  for(const event of ["gasp","safe","rush","caught"])assert.equal(events.filter(e=>e===event).length,1);
});

test("Akatsuki instructions, watch labels and delayed scares cover every locale and spirit",()=>{
  for(const {shrine,lessons} of Object.values(languages)){
    assert.equal(new Set(shrine.hours).size,7);
    assert.ok(shrine.goal && shrine.proceed && shrine.open && shrine.peek && shrine.pry);
    assert.ok(lessons[9][1].includes("開"));
    assert.ok(lessons[9][1].includes("閉"));
    assert.equal(lessons[9][2],shrine.advice);
  }
  assert.equal(new Set(Object.values(languages).map(w=>w.shrine.proceed)).size,6);
  for(const role of [0,1,2,3]){
    const first=Shrine.unmask(role,"rush"),second=Shrine.unmask(role,"ambush");
    assert.ok(first>0 && first<second && second<.8);
  }
});

test("Shoji encounters only play their cues when the corresponding panel or slit is exposed",()=>{
  const levels=Shrine.route(false,()=>.37);
  function play(scene,mode){
    const v=Shrine.visit(levels.find(l=>l.scene===scene));
    const sounds=[],emit=e=>sounds.push(e);
    if(mode!=="closed"){
      Shrine.press(v,true,1,emit);
      if(mode==="slit")Shrine.release(v,1);
    }
    for(let i=0;i<200 && !v.caught;i++)Shrine.tick(v,.03,emit);
    return sounds;
  }
  assert.ok(!play("peek","closed").includes("peek"));
  assert.ok(!play("peek","wide").includes("peek"));
  assert.equal(play("peek","slit").filter(s=>s==="peek").length,1);
  assert.ok(!play("rip","wide").includes("paper"));
  assert.equal(play("rip","closed").filter(s=>s==="paper").length,1);
  assert.ok(play("stretch","closed").includes("creep"));
  const plea=Shrine.visit(levels.find(l=>l.plead));
  const sounds=[];
  for(let i=0;i<200;i++)Shrine.tick(plea,.03,event=>sounds.push(event));
  assert.ok(sounds.includes("plead") && sounds.indexOf("snatch")>sounds.indexOf("plead"));
  assert.deepEqual(plea.left,[plea.level.actors[0]]);
});

test("False pleas vary by night without displacing a guest, a struggle or a crooked hour",()=>{
  let seed=328;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const counts=new Set(),rhythms=new Set(),faces=new Set();
  for(let i=0;i<240;i++){
    const night=Shrine.route(false,random);
    const callers=night.filter(l=>l.knocks && l.scene!=="rescue");
    const fake=callers.filter(l=>l.scene==="mimic");
    counts.add(fake.length);
    assert.ok(callers.length-fake.length>=2);
    if(fake.length===2)assert.ok(fake[1].floor-fake[0].floor>=6);
    for(const l of callers){
      const a=l.actors[0];
      assert.ok(l.watch>0 && !l.odd && !l.grip && l.actors.length===1);
      assert.equal(l.scene==="mimic",a.kind==="G");
      assert.equal(l.knocks[0],a.callAt);
      assert.ok(l.knocks.at(-1)<a.at);
      if(a.kind==="G"){
        faces.add(a.role);
        rhythms.add(l.knocks.map(t=>Math.round((t-a.callAt)*100)).join(","));
      }
    }
  }
  assert.deepEqual(counts,new Set([0,1,2]));
  assert.deepEqual(faces,new Set([1,2,3]));
  assert.equal(rhythms.size,3);
});

test("A real plea and its imitation sound identical until the player cracks the shoji",()=>{
  const night=Shrine.route(false,()=>.35);
  const level=night.find(l=>l.scene==="mimic");
  const a=level.actors[0];
  const real={...level,scene:undefined,actors:[{...a,kind:"H"}]};
  const events=[];
  for(const l of [real,level]){
    const v=Shrine.visit(l),sounds=[];
    const emit=(name,gain,side)=>sounds.push([name,gain,side]);
    while(v.age<a.callAt+.7)Shrine.tick(v,.02,emit);
    assert.ok(sounds.some(e=>e[0]==="help"));
    assert.ok(sounds.some(e=>e[0]==="rap"));
    events.push(sounds.slice());
    Shrine.press(v,true,1,emit);Shrine.release(v,1);
    Shrine.tick(v,.02,emit);
    assert.equal(isFinite(v.faceAt),l===level);
    if(l===real)Shrine.press(v,true,2,emit);
    while(v.age<(v.fight?.end ?? a.at)+.1 && !v.caught)Shrine.tick(v,.02,emit);
    assert.equal(v.entered.length,l===real?1:0);
    assert.equal(!!v.caught,l===level);
    if(v.caught)assert.ok(v.caught.at>=v.fight.end && v.caught.at<v.fight.end+.021);
    assert.equal(sounds.filter(e=>e[0]==="atSlit").length,l===level?1:0);
  }
  assert.deepEqual(events[0],events[1]);
});

function shojiContest(level,emit){
  const v=Shrine.visit(level);
  Shrine.tick(v,level.knocks[0]+.55,emit);
  Shrine.press(v,true,"peek",emit);
  Shrine.tick(v,.04,emit);
  assert.ok(v.fight && !v.motion && !v.fight.held);
  Shrine.release(v,"peek");
  return v;
}

function playShojiPattern(v,emit){
  const out=v.fight.rescue,key="finger";
  for(const s of v.level.contest.stages){
    const cue=Shrine.cue(v);
    assert.equal(cue.action,s.stop?"stop":s.hold?"hold":"tap");
    assert.equal(cue.icon,s.stop?"stop":out?"left":"close");
    if(s.stop)Shrine.tick(v,s.stop+.01,emit);
    else for(let n=0;n<(s.taps||1);n++){
      Shrine.tick(v,.2,emit);
      Shrine.press(v,out,key,emit);
      if(s.hold)Shrine.tick(v,s.hold+.02,emit);
      Shrine.release(v,key);
    }
  }
}

test("The mimic pulls back, punishes a wrong press and cannot be bypassed by holding through",()=>{
  const emit=()=>{};
  for(const soft of [true,false]){
    const l=Shrine.route(soft,()=>.21).find(l=>l.scene==="mimic");
    const untouched=Shrine.visit(l);
    while(untouched.age<l.duration)Shrine.tick(untouched,.04,emit);
    assert.equal(untouched.faceAt,Infinity);
    assert.equal(untouched.caught,null);
    const v=shojiContest(l,emit);
    Shrine.tick(v,.79,emit);
    const {end}=v.fight,gap=v.gap;
    Shrine.press(v,true,2,emit);
    Shrine.tick(v,.11,emit);
    assert.ok(v.fight.end<end && v.gap>gap);
    Shrine.press(v,false,3,emit);
    Shrine.tick(v,end-v.age+.1,emit);
    assert.ok(v.caught);
    const win=Shrine.visit(l);
    Shrine.tick(win,l.actors[0].at-.04,emit);
    Shrine.press(win,true,1,emit);
    Shrine.tick(win,.06,emit);
    playShojiPattern(win,emit);
    assert.equal(win.gap,0);
    assert.ok(win.blocked);
    assert.equal(Shrine.tick(win,1,emit),"next");
  }
});

test("A muffled knock counts one guest, with a fresh manual seal before the return leap",()=>{
  for(const r of [.12,.67,.98]){
    const level=Shrine.route(false,()=>r).find(l=>l.scene==="rescue");
    const skipped=Shrine.visit(level);
    Shrine.tick(skipped,level.duration,()=>{});
    assert.deepEqual(skipped.left,[level.actors[0]]);
    assert.equal(skipped.caught,null);
    for(const delay of [.43,.38]){
      const events=[],emit=name=>events.push(name);
      const v=shojiContest(level,emit);
      playShojiPattern(v,emit);
      assert.equal(v.gap,1);
      assert.equal(Shrine.cue(v).icon,"close");
      assert.equal(Shrine.cue(v).action,"hold");
      Shrine.tick(v,v.fight.end-v.age-delay,emit);
      assert.equal(v.gap,1);
      Shrine.press(v,false,"seal",emit);
      Shrine.tick(v,delay+.09,emit);
      assert.equal(!!v.caught,delay<.41);
      assert.equal(v.blocked,delay>.41);
      assert.deepEqual(v.entered,[level.actors[0]]);
      for(const event of ["smother","strike","safe","rush"])assert.equal(events.filter(e=>e===event).length,1);
      assert.equal(Shrine.tick(v,2,emit),v.caught?"lost":"next");
    }
  }
  for(const pack of Object.values(languages)){
    assert.ok(pack.shrine.mimic.includes("閉"));
    assert.ok(pack.shrine.rescue.includes("開") && pack.shrine.rescue.includes("閉"));
  }
});

test("A cancelled hold and an impatient tap on red cannot advance the rescue",()=>{
  const level=Shrine.route(false,()=>.7).find(l=>l.scene==="rescue"),emit=()=>{};
  const v=shojiContest(level,emit);
  Shrine.press(v,true,1,emit);
  Shrine.tick(v,.22,emit);
  Shrine.release(v,1,true);
  Shrine.tick(v,.51,emit);
  assert.equal(Shrine.cue(v).action,"hold");
  Shrine.press(v,true,2,emit);
  Shrine.tick(v,.73,emit);
  for(let i=0;i<level.contest.stages[1].taps;i++){
    Shrine.press(v,true,2,emit);
    Shrine.release(v,2);
  }
  const end=v.fight.end;
  assert.equal(Shrine.cue(v).action,"stop");
  Shrine.press(v,true,3,emit);
  assert.ok(v.fight.end<end);
  assert.equal(Shrine.cue(v).action,"stop");
  while(!v.caught && v.age<end+1)Shrine.tick(v,.04,emit);
  assert.ok(v.caught && !v.entered.length);
});

test("Shirogane costumes rotate independently of the danger and stay with both porters",()=>{
  const types={H:new Set(),M:new Set()};
  let seed=3421;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<120;i++){
    const loads=Dolls.route(seal,false,random).flatMap(l=>l.actors);
    const full=[];
    for(const [j,a] of loads.entries()){
      if(a.helper){
        assert.equal(a.outfit,loads[j-1].outfit);
      }else if(a.role===0){
        assert.ok([6,7].includes(a.outfit));
      }else if(a.role===1 || a.role===7){
        assert.ok(Number.isInteger(a.outfit) && a.outfit>=0 && a.outfit<6);
        assert.notEqual(a.outfit,full.at(-1));
        full.push(a.outfit);
      }else assert.equal(a.outfit,undefined);
      if(a.outfit!=null)types[a.kind].add(a.outfit);
    }
    for(let j=0;j<full.length;j+=6){
      const batch=full.slice(j,j+6);
      assert.equal(new Set(batch).size,batch.length);
    }
  }
  for(const styles of Object.values(types))assert.equal(styles.size,8);
});

test("Cloth follows continuous time, never the haunted cue or the sprite column",()=>{
  const display=require("./showroom.js");
  for(let outfit=0;outfit<6;outfit++)for(const trolley of [false,true]){
    const a={outfit,kind:"H",start:1,trolley};
    const ghost={...a,kind:"M",cue:2.1,span:.4};
    const values=new Set();
    for(let i=0;i<120;i++){
      const t=1+i/60;
      const m=display.motion(a,t,false);
      assert.deepEqual(display.motion(ghost,t,false),m);
      assert.deepEqual(display.motion(ghost,t,true),{swing:0,fold:0,trim:0});
      values.add(m.swing);
      const next=display.motion(a,t+.001,false);
      for(const part of ["swing","fold","trim"]){
        assert.ok(Math.abs(m[part])<1.2 && Math.abs(m[part]-next[part])<.012);
      }
    }
    assert.equal(values.size,120);
  }
});

test("Shirogane changes the gesture on repeat deliveries and keeps a clear view at the peak",()=>{
  let seed=1402;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const choices=new Map(), peaks=new Set();
  for(let i=0;i<180;i++){
    const stops=Dolls.route(seal,i%2===0,random);
    let last;
    const previous=new Map();
    for(const {load:a,actors,flicker,melody} of stops){
      for(const worker of actors)if(worker.kind==="H")assert.equal(worker.gesture,undefined);
      if(!a)continue;
      assert.ok(!melody && a.gesture);
      const key=a.stage??a.role;
      assert.notEqual(a.gesture,last);
      assert.notEqual(a.gesture,previous.get(key));
      previous.set(key,a.gesture);
      last=a.gesture;
      if(!choices.has(key))choices.set(key,new Set());
      choices.get(key).add(a.gesture);
      if(a.stage)continue;
      assert.ok(a.cue>=(flicker??0)+.65);
      assert.ok(a.cue>=(actors.at(-2)?.at??0)+.99);
      const end=a.cue+a.span;
      assert.ok(end+.06<=(a.drop??Infinity)+1e-9);
      const lastTap=end+(i%2===0 ? .70 : .60);
      assert.ok(blockedByDoor(a.at,lastTap,seal));
      assert.ok(a.peak>=.33 && a.peak<=.57);
      peaks.add(Math.floor(a.peak*10));
      assert.ok(Dolls.twitch(a,a.cue+a.peak*a.span)>.999);
    }
  }
  assert.equal(choices.size,11);
  for(const options of choices.values())assert.ok(options.size>=3);
  assert.equal(peaks.size,3);
});

const Rope = require("./rope.js");
function ropeTap(v, emit=()=>{}){
  Rope.press(v,1,emit);
  Rope.release(v,1,emit);
}
test("Kurotake randomly distributes 30 identities and never repeats an anomalous car in one night",()=>{
  const sizes=new Set(), kinds=new Set(),roles=new Set();
  let seed=487;
  const roll=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let run=0;run<180;run++){
    const levels=Rope.route(false,roll);
    sizes.add(levels.length);
    const roster=Album.cast(15,levels,roll);
    assert.equal(new Set(roster.map(a=>a.name)).size,30);
    assert.equal(roster.length,targets[require("./story.js").scoreSlot(15)]);
    for(const a of roster)roles.add(a.role);
    const odd=levels.filter(l=>l.odd);
    assert.ok([3,4].includes(odd.length));
    assert.equal(new Set(odd.map(l=>l.odd)).size,odd.length);
    assert.equal(levels.filter(l=>l.rescue).length,1);
    for(const [i,l] of odd.entries()){
      kinds.add(l.odd);
      if(i)assert.ok(l.floor-odd[i-1].floor>=3);
      assert.deepEqual(l.actors.map(a=>a.kind),["G"]);
      assert.ok(l.pattern.stages.every(s=>!s.open && ["tap","hold","beat"].includes(s.type)));
    }
    for(let hour=0;hour<5;hour++){
      const people=levels.filter(l=>l.hour===hour).flatMap(l=>l.actors.filter(a=>a.kind==="H"));
      assert.equal(people.length,6);
    }
  }
  assert.equal(roles.size,8);
  assert.deepEqual(kinds,new Set(Rope.anomalies));
  assert.ok(sizes.size>=4);
});
test("A cancelled contact stays shut. Direct dispatch is reversible and never opens on release",()=>{
  const v=Rope.visit(Rope.route()[0]);
  const advance=steps=>{for(let i=0;i<steps;i++)Rope.tick(v,.02)};
  const emit=()=>{};
  advance(153);
  assert.equal(v.mode,"inspect");
  assert.ok(Math.abs(v.angle)>.001);
  Rope.press(v,1,emit);advance(20);Rope.release(v,1,emit,true);
  advance(90);assert.equal(v.mode,"inspect");
  Rope.press(v,2,emit);advance(40);Rope.release(v,2,emit);
  assert.equal(v.mode,"recall");
  ropeTap(v);advance(30);
  assert.equal(v.mode,"inspect");assert.equal(v.open,0);
  ropeTap(v);advance(270);
  assert.equal(v.entered.length,1);assert.equal(v.mode,"open");
  ropeTap(v);advance(50);assert.equal(v.mode,"depart");
});
function simulatePatrol(generator,target,expected){
  let seed=31;
  const roll=()=>(seed=seed*16807%2147483647)/2147483647;
  const events=new Set();
  for(const dt of [.04,1/60])for(const soft of [false,true])for(let run=0;run<10;run++){
    let saved=0;
    for(const l of generator.route(soft,roll)){
      const humans=l.actors.filter(a=>a.kind==="H");
      const v=Rope.visit(l),emit=name=>{if(name==="safe")saved++};
      let result,when=0;
      for(let i=0;i<2000 && !result;i++){
        if(v.mode==="chase"){
          if(v.danger>.78)ropeTap(v,emit);
        }else if(v.mode==="inspect" && v.contact===null){
          if(humans.length)ropeTap(v,emit);
          else Rope.press(v,1,emit);
        }else if(v.mode==="fight" && !v.p.done){
          events.add(v.event);
          const p=v.p,s=p.stages[p.index];
          if(p.held!=null){
            if(p.time>=p.held+s.duration+.05)Rope.release(v,1,emit);
          }else if(p.time>=p.start+.13 && p.time>=when && (s.type!=="beat" || p.time>=p.beat)){
            if(s.type==="hold")Rope.press(v,1,emit);
            else ropeTap(v,emit);
            when=p.time+.15;
          }
        }else if(["open","escape"].includes(v.mode) && v.entered.length===humans.length)ropeTap(v,emit);
        result=Rope.tick(v,dt,emit);
        assert.ok(Number.isFinite(v.angle) && Math.abs(v.angle)<.25);
      }
      assert.equal(result,"next",v.event);
      assert.deepEqual(v.entered,humans);
    }
    assert.equal(saved,target);
  }
  assert.deepEqual(events,new Set(expected));
}
test("All Kurotake rescues are reachable at 25 and 60 fps including the struggle, departure attack and timed cues",()=>{
  simulatePatrol(Rope,30,[...Rope.anomalies,"rescue","break"]);
});
test("Kurotake reference inputs finish the final anomaly with 310 ms and no hidden grace",()=>{
  let seed=450;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const emit=()=>{};
  for(let run=0;run<50;run++){
    const cars=Rope.route(false,random).filter(l=>l.odd);
    for(const [i,l] of cars.entries()){
      const v=Rope.visit(l);
      for(let frame=0;frame<150 && v.mode!=="fight";frame++)Rope.tick(v,.04);
      const p=v.p;
      assert.equal(v.remaining,l.pattern.budget);
      if(i)assert.ok(p.margin<cars[i-1].pattern.margin);
      const wait=dt=>{
        while(dt>.04){Rope.tick(v,.04);dt-=.04;}
        Rope.tick(v,dt);
        assert.equal(v.mode,"fight");
      };
      for(const s of p.stages){
        wait(s.pause);
        for(let k=0;k<s.n;k++){
          wait(s.type==="beat"?p.beat-p.time+.12:k?.19:.30);
          if(s.type==="hold"){
            Rope.press(v,1,emit);
            wait(s.duration+.2);
            Rope.release(v,1,emit);
          }else ropeTap(v);
        }
      }
      assert.ok(p.done && !p.mistakes);
      assert.ok(Math.abs(v.remaining-p.margin)<1e-8);
      assert.ok(Math.abs(v.danger-(1-v.remaining/p.budget))<1e-8);
      if(i===cars.length-1)assert.ok(Math.abs(v.remaining-.31)<1e-8);
    }
  }
});
test("A missed Kurotake pattern or an unsealed cabin causes a breach, a wrong input spends real distance",()=>{
  const cars=Rope.route(),odd=cars.find(l=>l.odd);
  for(const l of [odd,cars[1]]){
    const v=Rope.visit(l);let result,hits=0;
    const emit=name=>{if(name==="caught")hits++};
    for(let i=0;i<900 && !result;i++){
      if(v.mode==="inspect")ropeTap(v,emit);
      if(v.mode==="fight" && !v.faults){
        const before=v.remaining;
        ropeTap(v,emit);
        Rope.tick(v,.04,emit);
        if(v.faults)assert.ok(v.remaining<before-.3);
      }
      result=Rope.tick(v,.04,emit);
    }
    assert.equal(result,"lost");assert.equal(hits,1);
  }
});
test("Kurotake boots, cable and door stop follow the same travel at different refresh rates",()=>{
  for(const dt of [1/25,1/60]){
    for(const mood of ["quiet","panic","hurt"]){
      const l=Rope.route()[0],a=l.actors[0];
      a.move=mood;a.injured=mood==="hurt";
      const v=Rope.visit(l),sounds=[];
      const emit=(key,who)=>sounds.push([key,who,v.open,v.age]);
      const advance=()=>Rope.tick(v,dt,emit);
      while(v.mode==="arrive")advance();
      assert.ok(Math.abs(v.travel-1)<.00001);
      assert.equal(v.shed,v.age);
      ropeTap(v,emit);
      while(!v.entered.length)advance();
      const steps=sounds.filter(([key,who])=>who===a && key===(a.injured?"drag":"step"));
      assert.equal(steps.length,Rope.gait(a));
      assert.ok(steps.every(s=>s[2]===1));
      ropeTap(v,emit);
      while(v.mode==="shut")advance();
      const impacts=sounds.filter(s=>s[0]==="slam");
      assert.equal(impacts.length,1);
      assert.equal(impacts[0][2],0);
      assert.equal(impacts[0][3],v.shed);
    }
  }
});
test("The empty platform gives away the approaching footsteps without a motor or brake",()=>{
  const l={...Rope.route()[1],odd:"tracks"},v=Rope.visit(l);
  const heard=[];
  for(let i=0;i<200 && v.mode!=="fight";i++)Rope.tick(v,.04,key=>heard.push(key));
  assert.deepEqual(heard,["drag","step","step","slam"]);
});
test("A close shave preserves the last lunge and cracks the pane once, after the gap closes",()=>{
  for(const threshold of [.24,.8]){
    const v=Rope.visit(Rope.route()[1]),hits=[];
    const emit=k=>{if(k==="crack")hits.push([v.open,v.danger])};
    while(v.mode==="arrive")Rope.tick(v,.02,emit);
    ropeTap(v,emit);
    while(v.danger<threshold)Rope.tick(v,.02,emit);
    const distance=v.danger;
    ropeTap(v,emit);
    for(let i=0;i<30;i++){
      Rope.tick(v,.02,emit);
      assert.equal(v.danger,distance);
    }
    assert.deepEqual(hits,threshold>.72?[[0,distance]]:[]);
  }
});

test("Every chapter in six languages has a teaser, two timed shots and a manual mission",()=>{
  const {campaign,chapters,milestones}=require("./story.js");
  const openings=require("./prologues.js");
  for(const lang of Object.keys(languages)){
    const unique=new Set();
    const arcs=campaign.map((_,i)=>openings.arc(lang,i+1));
    assert.deepEqual([...new Set(arcs)].map(arc=>arcs.filter(a=>a===arc).length),[4,6,4,2,3]);
    for(const id of campaign){
      const count=milestones[id]??chapters[id].target;
      const p=openings.read(lang,id,count);
      for(const field of ["teaser","incident","account","objective","report","diary","mission","begin","guide"]){
        assert.ok(p[field].trim().length>0,lang+" "+id+" "+field);
        assert.doesNotMatch(p[field],/undefined|null|\{n\}/);
        if(lang==="ko")assert.match(p[field],/\p{Script=Hangul}/u);
        if(lang==="zh-Hans")assert.match(p[field],/\p{Script=Han}/u);
      }
      unique.add(p.account);
      assert.notEqual(p.teaser,p.incident);
      assert.equal(p.seconds[3],Infinity);
      assert.ok(p.seconds.slice(0,3).every(t=>t>=3 && t<=10));
      if(id===13)assert.match(p.incident,/924/);
      if([0,1,2,3,4,5,6,7,9,10,13,15].includes(id))
        assert.ok(p.objective.includes(String(count)),lang+" "+id);
    }
    assert.equal(unique.size,campaign.length);
  }
});

test("The opening waits indefinitely, skips cleanly and routes mannequins through the guide",()=>{
  const nodes=new Map(),calls=[];
  const ctx={
    el(id){
      if(!nodes.has(id))nodes.set(id,{dataset:{},style:{setProperty(){}},getContext:()=>({clearRect(){}}),
        showModal(){this.open=true},close(){this.open=false},focus(){},removeAttribute(){}});
      return nodes.get(id);
    },
    chapter:0,chapters:require("./story.js").chapters,words:languages.en,
    lessonOrder:require("./story.js").lessonOrder,Prologues:require("./prologues.js"),milestones:{},chapterNumber:require("./story.js").chapterNumber,
    siteId:9,dollId:11,ropeId:15,document:{documentElement:{lang:"en"}},reduced:true,
    performance:{now:()=>0},requestAnimationFrame(){return 123},cancelAnimationFrame(){},
    digits:String,fx:{stopEffects(){},memory(){},init(){},prologue(){}},makeDisplay:()=>()=>{}
  };
  const vm=require("node:vm");
  vm.runInNewContext(require("node:fs").readFileSync(require.resolve("./cinema.js"),"utf8"),ctx);
  ctx.printStill=ctx.slate=()=>{};
  ctx.start=()=>calls.push("play");
  ctx.showDollFilm=()=>calls.push("guide");
  ctx.showOpening();
  ctx.document.hidden=true;
  for(let i=1;i<=200;i++)ctx.projectOpening(i*100);
  assert.equal(ctx.el("prologue").dataset.shot,"location");
  ctx.document.hidden=false;
  for(let i=201;i<=1000;i++)ctx.projectOpening(i*100);
  assert.equal(ctx.el("prologue").dataset.shot,"mission");
  assert.deepEqual(calls,[]);
  ctx.advanceOpening();
  ctx.finishOpening();
  assert.deepEqual(calls,["play"]);
  ctx.chapter=11;
  ctx.showOpening();ctx.finishOpening();ctx.projectOpening(999999);
  assert.deepEqual(calls,["play","guide"]);
  assert.equal(ctx.el("prologue").open,false);
  ctx.chapter=17;
  ctx.showOpening();
  assert.equal(ctx.el("seal").textContent,"第十五章");
  ctx.chapter=16;
  ctx.showOpening();
  assert.equal(ctx.el("seal").textContent,"第十九章");
  ctx.document.createElement=()=>({style:{}});
  ctx.ready=false;
  const frame={querySelector:()=>({replaceChildren(label,seal){
    assert.equal(label,"霧の宿");
    assert.equal(seal.textContent,"十四");
  }})};
  ctx.setPrint({parentElement:frame},12,true);
});

const Inn=require("./inn.js");
test("Kiri no Yado has a quiet introduction, varied rooms and one different curse per floor",()=>{
  let seed=91;
  const roll=()=>(seed=seed*16807%2147483647)/2147483647;
  const orders=new Set();
  for(let i=0;i<120;i++){
    const rooms=Inn.route(false,roll);
    assert.equal(rooms.length,18);
    assert.ok(rooms[0].actors.length && rooms[0].actors.every(a=>a.kind==="H"));
    const odd=rooms.filter(l=>l.odd);
    orders.add(odd.map(l=>l.odd).join());
    assert.equal(new Set(odd.map(l=>l.odd)).size,3);
    assert.equal(rooms.flatMap(l=>l.actors).filter(a=>a.kind==="H").length,20);
    for(let floor=0;floor<3;floor++){
      const wing=rooms.slice(floor*6,floor*6+6);
      assert.equal(wing.filter(l=>l.odd).length,1);
      assert.equal(wing.filter(l=>l.actors.length>1 && l.actors.at(-1).kind==="G").length,floor+1);
      for(const [j,l] of wing.entries()){
        assert.equal(l.number,(floor+1)*100+j+1);
        if(l.odd)assert.deepEqual(l.actors.map(a=>a.kind),["G"]);
        for(const [k,a] of l.actors.entries()){
          assert.ok(a.start<a.at && (!k || l.actors[k-1].at<a.at));
          if(a.kind==="G")assert.equal(k,l.actors.length-1);
        }
      }
    }
  }
  assert.equal(orders.size,6);
});
test("Kiri no Yado allows all twenty guests to escape at 25 and 60 fps",()=>{
  simulatePatrol(Inn,20,["blackout","returning","rafters","barricade"]);
});
test("A guard can turn back, doors stay manual and ignoring a curse causes a breach",()=>{
  const rooms=Inn.route(),v=Rope.visit(rooms[0]);
  function run(scene,frames){
    let result;
    for(let i=0;i<frames && !result;i++)result=Rope.tick(scene,.04);
    return result;
  }
  run(v,50);
  Rope.press(v,1,()=>{});run(v,Math.ceil(Rope.holdTime/.04)+2);
  assert.equal(v.mode,"recall");ropeTap(v);run(v,20);
  assert.equal(v.mode,"inspect");ropeTap(v);run(v,400);
  assert.equal(v.mode,"open");assert.deepEqual(v.entered,v.level.actors);
  ropeTap(v);assert.equal(run(v,60),"next");
  for(const l of rooms.filter(r=>r.odd))assert.equal(run(Rope.visit(l),1500),"lost");
  const mixed=rooms.find(l=>l.actors.length>1 && l.actors.at(-1).kind==="G");
  const chase=Rope.visit({...mixed,chase:null});
  run(chase,100);ropeTap(chase);
  let rush=0;
  while(chase.mode==="open")Rope.tick(chase,.04,event=>{if(event==="rush")rush++});
  assert.equal(rush,1);assert.equal(chase.mode,"caught");
});
test("Please Open keeps The Game in all localizations, including the inn lesson",()=>{
  for(const pack of Object.values(languages)){
    assert.equal(pack.tower,"The Game");
    assert.ok(pack.inn.advice && pack.inn.inspect && pack.inn.goal && pack.inn.recall);
    assert.equal(pack.chapters[16].roles.length,8);
  }
});

test("Kiri no Yado shuffles eight pursuers and spaces corridor sightings away from cursed doors",()=>{
  const seen=new Set();
  let seed=42183;
  const roll=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let n=0;n<200;n++){
    const rooms=Inn.route(n%2===0,roll);
    const roles=rooms.flatMap(l=>l.actors.filter(a=>a.kind==="G").map(a=>a.role));
    assert.equal(new Set(roles.slice(0,8)).size,8);
    const incidents=rooms.filter(l=>l.passage);
    assert.ok([4,5].includes(incidents.length));
    assert.equal(new Set(incidents.map(l=>l.passage.kind)).size,incidents.length);
    for(const [i,l] of rooms.entries()){
      if(!l.passage)continue;
      assert.ok(i>0 && !rooms[i-1].passage && !l.odd);
      seen.add(l.passage.kind);
      assert.ok(l.approach>=3 && l.approach<3.6);
    }
  }
  assert.equal(seen.size,6);
});

test("Corridor sounds fire once at all frame rates, with the controls locked and every guest still inside",()=>{
  for(const l of Inn.route().filter(l=>l.passage && !l.chase)){
    const expected=[];
    Inn.cues(l,0,l.approach,(_,a)=>expected.push(a));
    assert.ok(expected.length>=3);
    for(const dt of [.08,.04,1/60]){
      const v=Rope.visit(l),actual=[];
      while(v.mode==="arrive"){
        assert.equal(Rope.press(v,1,()=>{}),false);
        Rope.tick(v,dt,(name,a)=>{if(name==="passage")actual.push(a)});
      }
      assert.deepEqual(actual,expected);
      assert.equal(v.mode,"inspect");
      assert.equal(v.walk,0);
      assert.equal(v.entered.length,0);
      assert.equal(v.danger,0);
      assert.equal(v.time,0);
    }
  }
});

test("Real pursuits replace one or two sightings, leaving the guest list and cursed rooms separate",()=>{
  let seed=724;
  const roll=()=>(seed=seed*16807%2147483647)/2147483647;
  const totals=new Set(),pursuers=new Set(),signatures=new Set();
  for(let n=0;n<300;n++){
    const rooms=Inn.route(n%2===0,roll),danger=rooms.filter(l=>l.chase);
    totals.add(danger.length);
    if(danger.length===2){
      assert.ok(danger[1].floor-danger[0].floor>=4);
      assert.notEqual(danger[0].chase.actor.role,danger[1].chase.actor.role);
      assert.notEqual(danger[0].chase.pattern.signature,danger[1].chase.pattern.signature);
    }
    for(const l of danger){
      const {actor,pattern,start,window}=l.chase;
      pursuers.add(actor.role);signatures.add(pattern.signature);
      assert.ok(l.floor>2 && l.passage && !l.odd && !l.actors.includes(actor));
      assert.ok(start>.6 && start<l.approach && window>=(l.soft?1.69:1.23));
      assert.ok([3,4].includes(pattern.stages.length));
      for(const [i,s] of pattern.stages.entries()){
        assert.ok(s.type==="tap" && !s.open && s.n>=3 && s.n<=7);
        if(i)assert.ok(s.pause>=.25 && s.n!==pattern.stages[i-1].n);
      }
    }
  }
  assert.deepEqual(totals,new Set([1,2]));
  assert.equal(pursuers.size,4);
  assert.ok(signatures.size>60);
  for(const lang of Object.values(languages)){
    assert.ok(lang.lessons[12][2].includes(lang.inn.escape));
    for(const key of ["hide","brace","caught","hall","escape"])assert.ok(lang.inn[key]);
  }
});

test("Hiding is manual, a press cannot carry over, and both failures show the corridor pursuer",()=>{
  for(const dt of [.08,.04,1/60]){
    const l=Inn.route().find(r=>r.chase);
    for(const hide of [false,true]){
      const v=Rope.visit(l),calls=[];
      const emit=(k,a)=>calls.push([k,a]);
      const tick=()=>Rope.tick(v,dt,emit);
      while(v.mode==="arrive")tick();
      assert.equal(v.mode,"chase");
      assert.equal(v.threat,l.chase.actor);
      while(v.danger<.9)tick();
      if(hide){
        assert.ok(Rope.press(v,17,emit));
        assert.equal(v.mode,"duck");
        assert.ok(!Rope.press(v,18,emit));
        while(v.mode==="duck")tick();
        assert.equal(v.mode,"fight");
        Rope.release(v,17,emit);
        assert.equal(v.p.hits,0);
        for(let i=0;i<v.p.stages[0].n;i++)ropeTap(v,emit);
        tick();
        assert.equal(v.p.index,1);
        const before=v.remaining;
        ropeTap(v,emit);tick();
        assert.equal(v.p.mistakes,1);
        assert.equal(v.p.hits,0);
        assert.ok(v.remaining<before-.3);
        while(v.mode==="fight")tick();
        assert.equal(v.mode,"forced");
      }
      let outcome;
      for(let i=0;i<300 && !outcome;i++)outcome=tick();
      assert.equal(outcome,"lost");
      assert.deepEqual(calls.filter(([k])=>k==="caught"),[["caught",l.chase.actor]]);
      assert.equal(v.entered.length,0);
      assert.equal(v.walk,0);
      assert.equal(l.chase.pattern.index,0);
    }
  }
});

test("Yomikawa always carries 35 distinct commuters to one final stop",()=>{
  const Metro=require("./metro.js");
  let seed=743;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<240;i++){
    const route=Metro.route(i%2===0,random);
    const roster=Album.cast(17,route,random);
    assert.equal(roster.length,35);
    assert.equal(new Set(roster.map(p=>p.name)).size,35);
    assert.equal(route.filter(s=>s.terminal).length,1);
    assert.ok(route.at(-1).terminal && !route.at(-1).actors.length);
    assert.equal(route.filter(s=>s.forest).length,4);
    assert.equal(new Set(route.filter(s=>s.pursuer).map(s=>s.pursuer.signal.id)).size,4);
    assert.equal(route.filter(s=>s.traffic==="pass").length,5);
    assert.equal(route.filter(s=>s.traffic==="transfer").length,6);
    for(const [index,s] of route.entries()){
      assert.equal(s.number,index+1);
      const crossing=s.actors.filter(a=>a.crossing);
      assert.equal(crossing.some(a=>a.kind==="H"),s.traffic==="transfer");
      for (const a of crossing) assert.ok(a.start>2.25 && a.start<s.depart-.61 && a.at>a.start);
      if(s.traffic==="pass") assert.equal(crossing.length,0);
      const last=s.actors.findLast(a=>a.kind==="H"),ghost=s.actors.find(a=>a.kind==="G");
      if (ghost && last) {
        assert.ok(ghost.at-last.at>.56);
        if(ghost.signal)assert.equal(ghost.signal.live,last.at);
      }
    }
  }
});

test("Old inn scores survive insertion of Central before the inn",()=>{
  const previous=global.localStorage;
  const data=new Map([["pleaseopen.chapters.2",JSON.stringify({best:targets.slice(0,15),store:1,priorUnlocks:[]})]]);
  try{
    global.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
    const read=()=>progressLog({best:25},{best:32});
    const log=read();
    assert.equal(log.unlocked(),17);
    assert.equal(log.record(16),20);
    assert.equal(log.record(17),null);
    log.complete(17,35);
    assert.equal(read().record(7),32);
    assert.equal(read().record(16),20);
    assert.ok(!read().available(16)); // previously gated behind Central
    assert.equal(read().unlocked(),18);
    assert.equal(storyEnding(read().latest),null);
    read().complete(18,30);
    assert.equal(storyEnding(read().latest).total,398);
  }finally{if(previous)global.localStorage=previous;else delete global.localStorage}
});

test("Yomikawa keeps its 16 platforms distinct and its old film locations stable",()=>{
  const Metro=require("./metro.js"), {locationTile}=require("./story.js");
  for(let i=0;i<9;i++){
    assert.deepEqual(locationTile(17,i),["metroStops",i]);
    assert.deepEqual(locationTile(17,9+i),["metroLandmarks",i]);
    assert.deepEqual(locationTile(7,i),["platforms",i]);
  }
  for (const soft of [true,false]) for (const r of [0,.27,.5,.99]){
    const line=Metro.route(soft,()=>r);
    assert.ok(line.every(s=>Number.isInteger(s.road) && s.road>=0 && s.road<3));
    const stops=line.filter(s=>!s.forest);
    assert.equal(new Set(stops.map(s=>s.hall)).size,17);
    assert.equal(stops[0].hall,9);
    assert.equal(stops.at(-1).hall,17);
  }
});

test("Each lost platform plays its own impacts before the door drill",()=>{
  const Metro=require("./metro.js");
  for(const soft of [true,false]) for(const n of [0,.39,.62,.99]){
    const route=Metro.route(soft,()=>n);
    const events=route.filter(s=>s.forest).map(s=>s.forest);
    assert.deepEqual(new Set(events.map(e=>e.omen)),new Set(["train","glass","dark","march"]));
    for(const e of events) {
      const beats=Metro.beats[e.omen];
      assert.equal(Metro.shock(e,0),0);
      for(const {at,kick} of beats) {
        assert.ok(at<e.release-1.13);
        assert.ok(Metro.shock(e,at)>=kick);
      }
      assert.ok(Metro.shock(e,e.release)<.001);
      assert.equal(e.taps,0);
      assert.equal(forestStep(e,e.release),"active");
    }
  }
});

test("Shinjō visits 25 different office floors, rescues 30 employees and leaves evacuation lanes clear during all six incidents",()=>{
  const {lastPortrait}=require("./cinema.js");
  const Office=require("./office.js");
  const story=require("./story.js");
  assert.equal(story.following(17),18);
  assert.equal(story.following(18),14);
  assert.equal(story.following(16),undefined);
  assert.equal(story.scoreSlot(18),16);
  assert.equal(story.chapters[18].target,30);
  for(const soft of [false,true])for(const seed of [0,.01,.42,.83,.999,Math.random]){
    const r=typeof seed==="function"?seed:()=>seed;
    const route=Office.route(soft,r);
    assert.equal(route.length,26);
    assert.equal(route[0].floor,50);
    assert.equal(route.at(-1).floor,1);
    assert.equal(route.at(-1).hall,8);
    assert.ok(route.every((s,i)=>!i || route[i-1].floor>s.floor));
    const staff=route.flatMap(s=>s.actors.filter(a=>a.kind==="H"));
    assert.equal(staff.length,30);
    for(let i=0;i<12;i++) {
      assert.ok([2,3].includes(staff.filter(a=>a.role===i).length));
      assert.ok(story.chapters[18].height[i]>0);
      assert.ok(lastPortrait({cast:18,role:i},18).slice(1,3).every(Number.isInteger));
    }
    for(const stop of route)assert.equal(new Set(stop.actors.map(a=>a.role)).size,stop.actors.length);
    assert.equal(route[0].actors[0].kind,"H");
    assert.equal(route.filter(s=>s.breach && !s.wedge && s.actors.length===1).length,3);
    assert.equal(route.filter(s=>s.wedge).length,4);
    const anomalies=route.filter(s=>s.officeEvent);
    assert.deepEqual(new Set(anomalies.map(s=>s.officeEvent)),new Set(Object.keys(Office.incidents)));
    assert.ok(anomalies.every(s=>!s.wedge && s.hall===Office.incidents[s.officeEvent]));
    for(const s of route){
      assert.deepEqual(story.locationTile(18,s.hall),["shinjoRooms",s.hall]);
      const a=s.breach;
      if(!a)continue;
      if(s.wedge) {
        const [passenger,carrier]=s.actors;
        const {launch,toss,impact,release,deadline}=s.wedge;
        assert.equal(passenger.kind,"H");
        assert.equal(carrier,a);
        assert.equal(carrier.cargo,s.wedge.kind);
        assert.ok(launch>.94 && launch<passenger.at && passenger.at<toss);
        assert.ok(toss<impact && impact<release && release<deadline);
        assert.equal(a.at,deadline);
        for(const time of [0,launch,toss,impact,release]){
          assert.equal(Office.pose(a,time).attack,false);
          assert.equal(Office.pose(a,time).distorted,false);
        }
      } else {
        const last=s.actors.findLast(v=>v.kind==="H");
        assert.ok(a.at-(last?.at??0)>.56+.7);
        const lead=a.at-a.tell-(soft?.56:0);
        assert.ok(lead>=1.16-1e-9 && lead<1.76);
        assert.ok(a.tellEnd-a.tell>=.4 && a.tellEnd<a.reveal);
        assert.deepEqual(Office.pose(a,a.tell-.01),Office.pose({kind:"H",track:a.track},a.tell-.01));
        assert.ok(Office.pose(a,a.tell+.1).distorted);
        assert.ok(!Office.pose(a,a.tellEnd).distorted);
        assert.ok(s.actors.every(v=>v===a || v.lane!==a.lane || v.at<a.tell));
        assert.equal(Office.pose(a,a.tell).attack,false);
        assert.equal(Office.pose(a,a.reveal).attack,true);
        assert.equal(Office.pose(a,a.at).distance,0);
      }
    }
  }
});

test("Shinjō luggage drills build to eight stages with alternating actions and a tighter beat",()=>{
  const {challengeNumber}=require("./story.js");
  const Office=require("./office.js");
  const n=challengeNumber(18);
  assert.equal(n,16);
  for(const key of ["margin","tolerance","band"]) {
    assert.ok(doorPace(n)[key]<doorPace(15)[key]);
    assert.ok(doorPace(19)[key]<doorPace(n)[key]);
  }
  for(const soft of [false,true])for(const r of [()=>0,()=>.999,Math.random]){
    const counts=[];
    for(const [i,s] of Office.route(soft,r).entries())if(s.wedge){
      const p=challengePattern(n,s.wedge,"wedge",soft,r,i/24);
      counts.push(p.stages.length);
      assert.deepEqual(new Set(p.stages.map(v=>v.type)),new Set(["beat","tap","hold"]));
      assert.ok(p.stages.every((v,j)=>!v.open && v.type!==p.stages[j-1]?.type));
    }
    assert.deepEqual(counts,[6,7,7,8]);
  }
});

test("The chapter seals and guide inscriptions cover every chapter and lesson",()=>{
  const {reelNumerals,lessonInscriptions}=require("./cinema.js");
  const {campaign}=require("./story.js");
  assert.equal(reelNumerals.length,campaign.length);
  assert.equal(reelNumerals.at(-1),"十九");
  for(const pack of Object.values(require("./languages.js"))){
    assert.equal(lessonInscriptions.length,pack.lessons.length);
    assert.equal(pack.chapters[18].roles.length,12);
  }
});

test("Shinjō walks share the 12 m grid and a throw never resets distance or foot contacts",()=>{
  const Office=require("./office.js"),stride=require("./stride.js");
  for(const soft of [false,true])for(const r of [()=>0,()=>.999,Math.random]){
    const route=Office.route(soft,r);
    const props=route.flatMap(s=>s.wedge?[s.wedge.kind]:[]);
    assert.deepEqual(props.sort(),["briefcase","briefcase","trolley","trolley"]);
    for(const role of [4,6]){
      const cast=route.flatMap(s=>s.actors).filter(a=>a.kind==="H" && a.role===role);
      assert.ok(cast.some(a=>a.cargo) && cast.some(a=>!a.cargo));
    }
    for(const s of route)for(const a of s.actors){
      const at=time=>Office.pose(a,time);
      assert.equal(at(0).distance*2*stride.metres,12);
      if(a.approachPath){
        const {launch,release,deadline}=s.wedge;
        const handoff=at(launch);
        const track=stride.challenge(s.wedge,"wedge",release,deadline,12,1,{depth:handoff.distance});
        Office.pursuit(a,track);
        assert.deepEqual(at(release),handoff);
        assert.equal(a.approachPath.steps+track.steps,stride.length);
        assert.ok(a.reveal>release && a.reveal<a.at && at(a.reveal).distance<2);
        assert.ok(at(a.reveal).attack && !at(a.reveal-.01).attack);
      }
      for(let i=1;i<=90;i++) {
        const prev=at(a.at*(i-1)/90),now=at(a.at*i/90);
        assert.ok(now.distance<=prev.distance+1e-8 && now.phase>=prev.phase-1e-8);
      }
      assert.equal(at(a.at).distance,0);
    }
  }
});

test("Every 1.36 stopping point keeps its unlocked scenes, guides and exact scores across reloads", () => {
  const {campaign,scoreSlot,lessonChapters,milestones}=require("./story.js");
  const previous=[0,1,8,2,6,4,7,3,12,13,5,9,10,11,14,15,17,16,18];
  const old=global.localStorage, key="pleaseopen.chapters.2", data=new Map();
  global.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  try {
    for(let count=0;count<=previous.length;count++){
      const done=previous.slice(0,count), open=previous.slice(0,count+1);
      const best=targets.map(()=>null), latest=best.slice();
      for(const id of done)if(id!==8 && id!==7){
        const slot=scoreSlot(id);
        best[slot]=id===0?0:targets[slot];
        latest[slot]=id===0?0:targets[slot]-1;
      }
      const store=done.includes(8)?0:null;
      const bus={best:done.includes(6)?25:0}, rail={best:done.includes(7)?32:0};
      data.set(key,JSON.stringify({best,latest,store,priorUnlocks:[]}));
      const read=()=>progressLog(bus,rail);
      let log=read();
      assert.deepEqual(log.best,best);
      assert.deepEqual(log.latest,latest);
      assert.equal(log.record(8),store);
      assert.deepEqual(previous.filter(log.cleared),done);
      const check=()=>{
        assert.ok(open.every(log.available));
        lessonChapters.forEach((id,i)=>{if(open.includes(id))assert.ok(log.lessonAvailable(i))});
      };
      check();
      for(const id of campaign.filter(id=>!done.includes(id))){
        assert.equal(log.unlocked(),id);
        if(milestones[id]) (id===6?bus:rail).best=milestones[id];
        if(id!==7)log.complete(id,0);
        log=read();
        check();
        const next=log.nextAfter(id);
        assert.ok(next==null || log.available(next));
      }
      assert.ok(campaign.every(log.cleared));
      assert.equal(log.unlocked(),16);
    }
    data.clear();
    const fresh=progressLog();
    fresh.complete(0,0);
    fresh.complete(1,0);
    assert.ok(!progressLog().available(8));
    data.set(key,JSON.stringify({best:[0,0],priorUnlocks:[]}));
    const migrated=progressLog();
    migrated.complete(8,0);
    assert.equal(migrated.nextAfter(8),2);
    assert.ok(progressLog().available(8));
    assert.ok(!progressLog().available(6));
  } finally { if(old)global.localStorage=old;else delete global.localStorage }
});

test("Main reels keep each earned outcome across reloads without rewriting a 1.37 save or its film library",()=>{
  const previous=global.localStorage;
  const chapterKey="pleaseopen.chapters.2", archiveKey="pleaseopen.endings.1";
  const oldFilm=JSON.stringify({"2-1":{c:2,good:true,people:[{name:"Hana Sato",role:0,safe:true}]}});
  const save=JSON.stringify({best:targets,latest:targets.map(n=>n-1),store:12,priorUnlocks:[],retainedAccess:[]});
  const data=new Map([[chapterKey,save],["pleaseopen.films.1",oldFilm]]);
  global.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const {campaign,scoreSlot}=require("./story.js");
  try{
    const read=()=>progressLog({best:39},{best:40});
    const log=read();
    const normal=398-targets.length;
    assert.deepEqual(log.endings.read(languages.id).map(r=>r?.total??null),[null,normal,null]);
    assert.equal(data.get(chapterKey),save);
    assert.deepEqual(log.best,targets);
    assert.equal(log.record(8),12);
    for(const id of campaign)if(id!==8 && id!==7)log.complete(id,0);
    assert.equal(read().ending(languages.en).index,0);
    assert.equal(read().endings.read(languages.en)[0].total,0);
    assert.equal(read().endings.read(languages.en)[2],null);
    for(const id of campaign)if(id!==8 && id!==7)log.complete(id,targets[scoreSlot(id)]);
    const earned=read().endings.read(languages.ja);
    // During the replay, Kurogane is the last finish below halfway
    // and Kurotake is the last one before the perfect run.
    assert.deepEqual(earned.map(r=>r.total),[186,378,398]);
    assert.deepEqual(earned.map(r=>r.index),[0,1,2]);
    assert.equal(earned[2].title,languages.ja.endings[2].title);
    assert.equal(data.get("pleaseopen.films.1"),oldFilm);
    const raw=data.get(archiveKey);
    const tester=progressLog({best:39},{best:40},true);
    assert.deepEqual(tester.endings.read(languages.id),[null,null,null]);
    for(const id of campaign)tester.complete(id,0);
    assert.equal(tester.ending(languages.id).total,0);
    assert.equal(data.get(archiveKey),raw);
    data.set(archiveKey,JSON.stringify([398,-1,0]));
    assert.deepEqual(read().endings.read(languages.en).map(r=>r?.total??null),[null,null,398]);
  }finally{if(previous)global.localStorage=previous;else delete global.localStorage}
});

test("A missing inn, skipped store or unearned survival mark never reveals the last reel",()=>{
  const previous=global.localStorage;
  const {campaign,milestones,scoreSlot}=require("./story.js");
  try{
    for(const gap of campaign){
      const best=targets.slice();
      if(gap!==8 && !milestones[gap])best[scoreSlot(gap)]=null;
      const save=JSON.stringify({best,store:gap===8?null:0,priorUnlocks:[],retainedAccess:campaign});
      const storage=new Map([["pleaseopen.chapters.2",save]]);
      global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
      const log=progressLog({best:gap===6?24:27},{best:gap===7?31:32});
      assert.equal(log.ending(languages.id),null);
      assert.equal(storage.has("pleaseopen.endings.1"),false);
      assert.ok(log.available(16));
      assert.deepEqual(log.endings.read(languages.id),[null,null,null]);
      assert.equal(storage.get("pleaseopen.chapters.2"),save);
    }
  }finally{if(previous)global.localStorage=previous;else delete global.localStorage}
});

test("All six translations keep the reveal off chapter cards, fragments and mission screens",()=>{
  const LastCall=require("./lastcall.js"), {campaign}=require("./story.js"), prologues=require("./prologues.js");
  const reveal=/\b(?:ayah|dad|daddy|father|daughter|anakku|putriku)\b|お父さん|父親|娘|爸爸|女儿|父亲|아빠|아버지|딸/u;
  for(const [code,pack] of Object.entries(languages)){
    for(const id of campaign){
      const f=LastCall.fragment(code,id);
      const pre=prologues.read(code,id,1);
      for(const text of [f.line,f.tag,pre.teaser,pre.incident,pre.account,pre.objective]){
        assert.ok(text?.trim());
        assert.doesNotMatch(text.toLowerCase(),reveal,code+"/"+id);
      }
      assert.ok(f.panel<12 || f.panel>=27 && f.panel<=33);
    }
    const branches=[targets.map(()=>0),targets.map(n=>n-1),targets].map(counts=>
      LastCall.finale(code,storyEnding(counts,pack),398));
    for(const [i,scenes] of branches.entries()){
      assert.equal(scenes[0].panel,18);
      assert.match(scenes[2].line.toLowerCase(),reveal);
      assert.equal(scenes.filter(s=>s.tape).length,4);
      assert.equal(scenes.at(-1).time,["23:46","06:31","06:32"][i]);
      assert.equal(scenes.at(-1).heading,LastCall.endingTitle(code,i));
      assert.ok(scenes.at(-1).heading.endsWith((i+1)+" - "+scenes.at(-1).line));
      assert.ok(scenes.every(s=>s.line.trim() && s.tag.trim() && s.duration>=4 && s.panel>=0 && s.panel<36));
    }
    assert.equal(new Set(branches.map(s=>s.at(-1).line)).size,3);
  }
});

test("The recurring passenger keeps her costume on film and never changes a route, a pair or an apparition",()=>{
  for(const [c,role] of [[1,3],[2,1],[6,3],[7,3],[17,2]]){
    const actors=["G","M","H","H"].map((kind,i)=>({kind,role,at:2+i,start:i/4}));
    const before=JSON.stringify(actors);
    const bios=Album.cast(c,[{actors,floor:39,number:3}],()=>.7);
    assert.equal(bios.filter(p=>p.traveller).length,1);
    assert.equal(bios[0].age,25);
    assert.equal(JSON.stringify(actors.map(({bio,...a})=>a)),before);
    const tape=Album.collect(c,[actors[2]],[actors[3]]);
    assert.ok(tape.people[0].traveller);
    assert.ok(!tape.people[1].traveller);
    assert.equal(tape.people[0].name,"Nao Mizuno");
  }
});

test("Each main ending has its own score, synchronized in all languages with or without a chapter",()=>{
  const {epilogueScore}=require("./score.js"), L=require("./lastcall.js");
  const paths=new Set();
  assert.equal(epilogueScore(scoreShots(2,true)),null);
  for(const lang of ["id","ms-MY","en","ja","zh-Hans","ko"]) {
    for(const index of [0,1,2]) {
      const scenes=L.finale(lang,{index,time:"06.30"},398);
      const track=epilogueScore(scenes);
      paths.add(track.url);
      assert.ok(require("node:fs").statSync(require.resolve("./"+track.url)).size>500000);
      assert.ok(Math.abs(track.duration-[92.8,96.3,95.8][index])<1e-6);
      assert.equal(track.start,0);
      assert.deepEqual(track.dips.map(d=>Math.round(d.at*10)),index===0?[208,826]:[208]);
      const prefix=[...scoreShots(3,true),L.fragment(lang,16)];
      const combined=epilogueScore([...prefix,...scenes,{credit:true,duration:3.6}]);
      assert.deepEqual(combined,{...track,start:prefix.reduce((t,s)=>t+s.duration,0)});
    }
  }
  assert.equal(paths.size,3);
});

test("Chapter score leaves the fragment clear, then plays the selected epilogue through seeks and stops at credits",async t=>{
  const starts=[], requests=[];
  t.mock.method(globalThis,"fetch",async url=>{
    requests.push(url);
    return {ok:true,arrayBuffer:async()=>url};
  });
  const gain={setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}};
  const ctx={currentTime:0,decodeAudioData:async u=>u,
    createGain:()=>({gain,connect(){},disconnect(){}}),
    createBufferSource:()=>({connect:g=>g,start(now,offset){this.offset=offset;starts.push(this)},stop(){this.stopped=true}})};
  const music=createScorePlayer(ctx,{});
  const film=scoreShots(1,true), end=endingScore(film).duration;
  const epilogue=require("./lastcall.js").finale("id",{index:2,time:"06.32"},398);
  music.start([...film,{duration:5},...epilogue,{credit:true,duration:3.6}]);
  await new Promise(r=>setImmediate(r));
  assert.deepEqual(requests.sort(),["assets/istirahatlah-ayah.mp3","assets/masih-menunggu.mp3","assets/tiga-ketukan.mp3"]);
  assert.match(starts.at(-1).buffer,/masih-menunggu/);
  music.sync(end+.5);
  assert.ok(starts.every(s=>s.stopped));
  music.sync(end+5);
  assert.equal(starts.at(-3).offset,0);
  assert.match(starts.at(-3).buffer,/istirahatlah-ayah/);
  assert.match(starts.at(-2).buffer,/tiga-ketukan/);
  assert.match(starts.at(-1).buffer,/istirahatlah-ayah/);
  assert.equal(starts.at(-1).offset,36.4);
  music.sync(end+5+59.1);
  assert.ok(starts.at(-2).stopped);
  assert.ok(Math.abs(starts.at(-1).offset-51.7)<1e-6);
  ctx.state="running";
  const sustained=starts.length;
  let elapsed=end+5+59.1;
  for(let frame=0;frame<60;frame++){
    ctx.currentTime+=.06;
    elapsed+=music.frameDelta(.07);
    music.sync(elapsed);
  }
  assert.ok(Math.abs(elapsed-(end+5+62.7))<1e-6);
  assert.equal(starts.length,sustained);
  ctx.state="suspended";
  assert.equal(music.frameDelta(.04),.04);
  music.sync(end+5+95.81);
  assert.ok(starts.every(s=>s.stopped));
  music.start(epilogue);
  music.sync(35);
  await new Promise(r=>setImmediate(r));
  assert.match(starts.at(-2).buffer,/tiga-ketukan/);
  assert.ok(Math.abs(starts.at(-2).offset-14.2)<1e-6);
  assert.equal(starts.at(-1).offset,36.4);
  music.stop();
  assert.ok(starts.at(-1).stopped);
});

test("The archive counts both sides by scene ID in campaign order, independently of the three main reels",()=>{
  const context={Album,FilmText};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./recordings.js"),"utf8"),context);
  const {campaign}=require("./story.js");
  const lib=Album.library(),sealed=[null,null,null];
  const index=()=>context.archiveIndex(campaign,lib,sealed);
  assert.equal(index().capacity,41);
  assert.equal(index().total,0);
  const save=(c,good)=>lib.save({c,good,people:[{name:"Kayo",role:0,safe:good}]});
  save(17,false);
  save(7,true);
  save(7,true);
  const partial=index();
  assert.equal(partial.total,2);
  assert.deepEqual(Array.from(partial.volumes.filter(v=>v.count),v=>v.c),[7,17]);
  assert.equal(partial.volumes[14].tapes[0],undefined);
  assert.equal(partial.volumes[14].tapes[1].c,17);
  for (const c of campaign) for (const good of [false,true]) save(c,good);
  assert.equal(index().total,38);
  const full=context.archiveIndex(campaign,lib,[{index:0},{index:1},{index:2}]);
  assert.equal(full.total,41);
  assert.ok(full.volumes.every(v=>v.count===2 && v.tapes[0].good && !v.tapes[1].good));
  for(const copy of Object.values(FilmText))assert.ok(copy.saved.trim());
});

const Journey=require("./journey.js");
const JourneyText=require("./journeyText.js");
test("Chapter 20 uses upright guest photos, keeps families together and never freezes a sprint at rest",()=>{
  const art={visit20:"front",still20:"standing"};
  const view={art,ventId:12,ropeId:15,innId:16,shinkId:13,shrineId:14,metroId:17,officeId:18,siteId:9,
    shopId:8,dollId:11,mineId:10,ropeSprite:(role,col)=>["rope",role,col],
    el:()=>({}),document:{addEventListener(){}},window:{addEventListener(){}}};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./journeyView.js"),"utf8"),view);
  for(let role=0;role<4;role++){
    assert.equal(view.restingGuest(0,{role})[0],"standing");
    const poses=[0,1,2,3].map(step=>view.walkingGuest(12,{role},step));
    assert.ok(poses.every(frame=>frame[0]==="front"));
    assert.notEqual(poses[0][1],poses[1][1]);
    assert.deepEqual(poses[0],poses[2]);
  }
  for(let role=5;role<=16;role++)assert.equal(view.restingGuest(13,{role})[0],"standing");
  for(const c of [15,16]){
    for(let step=0;step<4;step++){
      assert.ok([1,2].includes(view.walkingGuest(c,{role:0},step)[2]));
      assert.equal(view.walkingGuest(c,{role:2},step)[0],"front");
    }
  }
});
test("Farewell visitors share a floor plane and finish their steps before dialogue",()=>{
  const end=Journey.length.approach;
  const shallow=Journey.arrival(0,{},false,356);
  assert.ok(shallow.feet>390);
  assert.equal(Journey.arrival(end,{},false,356).feet,464);
  assert.equal(Journey.arrival(3.45,{},false,356).contact,Journey.arrival(3.45).contact);
  for(const [p,count] of [[{},12],[{age:7},14],[{age:76},10],[{crutch:true},10],[{chair:true},0]]){
    for(const second of [false,true]){
      let prev=Journey.arrival(0,p,second);
      assert.equal(prev.weight,0);
      assert.equal(prev.contact,0);
      if(second)assert.deepEqual(Journey.arrival(.18,p,second),prev);
      for(let i=1;i<=240;i++){
        const path=Journey.arrival(i*end/240,p,second);
        assert.ok(path.feet>=prev.feet && path.depth>=prev.depth);
        assert.equal(path.feet,214+250*path.depth);
        assert.ok(path.contact===prev.contact || path.contact===prev.contact+1);
        if(p.chair)assert.equal(path.weight,0);
        if(second)assert.ok(path.feet<Journey.arrival(i*end/240,p).feet);
        prev=path;
      }
      assert.equal(prev.contact,count);
      assert.equal(prev.phase,2*count);
      assert.equal(prev.weight,0);
      assert.deepEqual(Journey.arrival(end+1,p,second),prev);
    }
  }
});
test("The last ride accepts inherited clearances and refuses every gap without writing a new slot",()=>{
  const {campaign}=require("./story.js");
  assert.equal(campaign.length,19);
  assert.ok(!campaign.includes(Journey.id));
  for(const missing of campaign)assert.equal(Journey.ready(campaign,{cleared:c=>c!==missing}),false);
  const previous=global.localStorage;
  const data=new Map([["pleaseopen.chapters.2",JSON.stringify({
    best:targets,latest:targets.map(n=>n-1),store:16,priorUnlocks:[6,7],retainedAccess:[16]
  })]]);
  global.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  try{
    const book=progressLog({best:20},{best:25});
    const before=[...data];
    assert.ok(Journey.ready(campaign,book));
    const visits=Journey.visit(campaign,{get:()=>undefined},()=>undefined);
    assert.deepEqual(visits.map(v=>v.c),campaign);
    assert.ok(visits.every(v=>!v.visitor));
    assert.deepEqual([...data],before);
    assert.equal(book.latest.length,targets.length);
  }finally{
    if(previous)global.localStorage=previous;
    else delete global.localStorage;
  }
});
test("A missing passenger returns with their partner and the tape stays unmodified",()=>{
  const parent=Object.freeze({name:"Misaki",safe:true,bond:{other:"Yuta"}});
  const child=Object.freeze({name:"Yuta",safe:false});
  const library={get:(c,good)=>({people:good?[parent]:[parent,child]})};
  const [v]=Journey.visit([0],library,()=>false);
  assert.equal(v.visitor,child);
  assert.equal(v.partner,parent);
  assert.ok(v.missing);
  assert.equal(Journey.visit([0],library,()=>true)[0].visitor,parent);
});
test("All 19 doors wait for manual opening, the full thanks, and a fresh close before the lobby",()=>{
  const v=Journey.begin(),advance=dt=>Journey.tick(v,dt),press=key=>Journey.press(v,key);
  assert.equal(advance(8),"waiting");
  for(let i=0;i<19;i++){
    assert.equal(v.index,i);
    advance(60);
    assert.equal(v.stage,"waiting");
    assert.equal(press("exit"),undefined);
    assert.equal(press("open"),"opening");
    assert.equal(press("close"),"hold");
    assert.equal(advance(2.25),"approach");
    advance(2);
    assert.equal(press("close"),"hold");
    advance(1);
    assert.equal(press("close"),undefined);
    advance(1);
    assert.equal(v.time,2);
    assert.equal(advance(5.2),"listen");
    advance(7.3);
    assert.equal(press("close"),"hold");
    advance(2);
    assert.equal(v.time,7.3);
    assert.equal(advance(4.31),"thanks");
    advance(100);
    assert.equal(press("close"),"closing");
    assert.equal(press("open"),undefined);
    assert.equal(advance(2.4),"travel");
    assert.equal(advance(2.6),i===18?"knocks":"waiting");
  }
  assert.equal(v.index,19);
  assert.equal(advance(3.4),"waiting");
  press("open");
  advance(2.25);advance(7.2);
  assert.equal(press("exit"),undefined);
  assert.equal(advance(11.6),"leave");
  advance(100);
  assert.equal(press("close"),undefined);
  assert.equal(press("exit"),"walk");
  assert.equal(advance(82),"tribute");
  assert.equal(advance(82),"end");
});
test("Every locale has two distinct memories per chapter and all farewell prompts",()=>{
  for(const lang of ["id","ms-MY","en","ja","zh-Hans","ko"]){
    const copy=JourneyText(lang);
    assert.equal(copy.lines.length,38);
    assert.equal(new Set(copy.lines).size,38);
    assert.ok([...copy.lines,...Object.values(copy)].every(Boolean));
  }
});
test("The ride score overlaps three looping movements, then plays the exit once and stops both sources",async t=>{
  const player=require("./journeyScore.js");
  const started=[];
  const loaded=()=>new Promise(resolve=>setImmediate(resolve));
  t.mock.method(global,"fetch",async url=>({ok:true,arrayBuffer:()=>url}));
  const context={
    currentTime:0,
    decodeAudioData:url=>({url,duration:135}),
    createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},disconnect(){}}),
    createBufferSource:()=>({
      connect:()=>({connect(){}}),
      start(){started.push(this)},
      stop(time){this.stopped=time}
    })
  };
  const music=player(context,{});
  await loaded();
  for(const [time,floor] of [[129,5],[258,11],[387,15],[516,18]]){
    context.currentTime=time;
    music.tick(floor);
    await loaded();
    assert.ok(started.at(-2).stopped>time);
  }
  assert.deepEqual(started.map(track=>track.buffer.url.split("/").pop()),[
    "satu-perjalanan.mp3","yang-tertinggal.mp3","cahaya-di-lobi.mp3","satu-perjalanan.mp3","yang-tertinggal.mp3"
  ]);
  assert.ok(started.every(track=>track.loop));
  music.leave();
  await loaded();
  assert.match(started.at(-1).buffer.url,/giliran-ayah/);
  assert.equal(started.at(-1).loop,false);
  context.currentTime+=82;
  music.tribute();
  await loaded();
  assert.match(started.at(-1).buffer.url,/pulang-sendiri/);
  assert.equal(started.at(-1).loop,false);
  music.stop();
  assert.ok(started.every(track=>track.stopped<context.currentTime+.3));
  context.currentTime+=200;
  music.tick(19);
  await loaded();
  assert.equal(started.length,7);
});

const Chronicle=require("./chronicle.js");
test("Only a completed ride opens the timeline and the menu memory is consumed just once",()=>{
  const saved=new Map([["pleaseopen.chapters.2","untouched"],["pleaseopen.endings.1","[150,null,398]"]]);
  const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  const journal=Chronicle.journal(storage);
  assert.equal(journal.available(),false);
  assert.equal(journal.heard(),false);
  assert.equal(saved.size,2);
  assert.ok(journal.complete());
  const reloaded=Chronicle.journal(storage);
  assert.ok(reloaded.available() && reloaded.pending());
  assert.ok(reloaded.heard());
  assert.equal(journal.pending(),false);
  assert.equal(journal.complete(),false);
  assert.equal(Chronicle.journal(storage).heard(),false);
  assert.equal(saved.get("pleaseopen.chapters.2"),"untouched");
  assert.equal(saved.get("pleaseopen.endings.1"),"[150,null,398]");
  assert.equal(saved.size,3);
  const rehearsal=Chronicle.journal();
  assert.equal(rehearsal.available(),false);
  const denied=Chronicle.journal({getItem(){throw Error()},setItem(){throw Error()}});
  assert.ok(denied.complete() && denied.available() && denied.heard());
});
test("Timeline uses the actual ending branches, with no locked panel or title in any language",()=>{
  const script=require("./lastcall.js");
  for(const [lang,pack] of Object.entries(require("./languages.js"))){
    const text=Chronicle.copy(lang);
    assert.equal(text.notes.length,20);
    assert.ok([...Object.values(text),...text.notes].every(Boolean));
    for(let mask=0;mask<8;mask++){
      const endings=[0,1,2].map(index=>mask & (1<<index)?{index}:null);
      const pages=Chronicle.pages(lang,pack,endings,script);
      assert.equal(pages.length,13);
      assert.equal(pages.filter(p=>p.branch).length,endings.filter(Boolean).length);
      assert.equal(pages.at(-1).panel,mask&4 || !mask ? "smile" : mask&2 ? 35 : 34);
      for(const [i,page] of pages.slice(8,11).entries()){
        if(!endings[i])assert.deepEqual(page,{locked:true,date:"ABC"[i],title:pack.locked});
        else{
          const real=script.finale(lang,{index:i,title:"",time:"06.30",total:0},398);
          assert.equal(page.line,real.slice(11,-1).map(s=>s.line).join(" "));
          assert.equal(page.title,real.at(-1).line);
        }
      }
    }
  }
});

test("Tiga Ketukan runs once between the old photo and the rabbit in every ending and language",()=>{
  const script=require("./lastcall.js"), {epilogueScore}=require("./score.js");
  for(const lang of Object.keys(languages)){
    for(const index of [0,1,2]){
      const scenes=script.finale(lang,{index,time:"06.30",title:"",total:0},398);
      const parts=scenes.filter(s=>s.flashback);
      assert.deepEqual(parts.map(s=>s.flashback.offset),[0,5.75,16.25]);
      assert.equal(parts.reduce((n,s)=>n+s.duration,0),23);
      const i=scenes.indexOf(parts[0]);
      assert.equal(scenes[i-2].panel,20);
      assert.ok(scenes[i-1].burnIn);
      assert.equal(scenes[i+3].panel,0);
      assert.ok(scenes[i+3].afterKnocks);
      assert.deepEqual(parts.map(s=>s.cue),["overload","silence","silence"]);
      const captions=parts[0].flashback.captions;
      assert.equal(captions.length,5);
      let end=0;
      for(const [from,to,text] of captions){
        assert.ok(from>=end && to>from && to<23 && text.trim());
        assert.ok(![17.33,17.72,18.15].some(t=>from<t && to>t));
        end=to;
      }
      const [before,clip,after]=epilogueScore(scenes).clips;
      assert.equal(before.length,clip.at);
      assert.equal(clip.at+clip.length,after.at);
      assert.equal(clip.length,23);
      assert.match(clip.url,/tiga-ketukan/);
      assert.ok(Math.abs(after.offset+after.length-[75.2,83.5,83][index])<1e-6);
    }
  }
});

test("Archive tester can replay both cuts and all endings without recording any personal progress",()=>{
  const context={
    Album,FilmText,languages,busRoute,railRoute,shopNight,shopTime,freightRoute,
    mineRoute,Dolls,Vent,Shink,Shrine,Rope,Inn,Metro:require("./metro.js"),
    Office:require("./office.js"),busRecord:require("./bus.js").busRecord,
  };
  const vm=require("node:vm");
  for(const file of ["route","story","recordings","settings"])
    vm.runInNewContext(require("node:fs").readFileSync(require.resolve("./"+file+".js"),"utf8"),context);
  const {campaign}=require("./story.js");
  function open(mode){
    const book=context.logbook=context.testSession(mode);
    assert.equal(book.testing,true);
    assert.equal(book.ending(languages.id),null);
    assert.ok(campaign.every(c=>book.available(c) && !book.cleared(c)));
    return context.archiveIndex(campaign,context.filmLibrary(),book.endings.read(languages.id));
  }
  const full=open("archive");
  assert.equal(full.total,41);
  for(const {c,tapes:[good,bad]} of full.volumes){
    assert.equal(good.c,c);
    assert.equal(bad.c,c);
    assert.ok(good.people.length && good.people.every(p=>p.safe));
    assert.ok(bad.people.some(p=>!p.safe));
    const names=tape=>tape.people.map(p=>p.name).sort();
    assert.deepEqual(names(good),names(bad));
  }
  assert.equal(open("chapters").total,0);
  context.logbook={testing:false};
  assert.ok(campaign.every(c=>!context.filmLibrary().get(c,true) && !context.filmLibrary().get(c,false)));
  for(const pack of Object.values(languages))assert.ok(pack.archiveNotice.trim());
});

test("The player's reflection reveals Dad before each distinct farewell, in all six languages",()=>{
  const film=require("./lastcall.js");
  const identity={id:"Akulah ayah Nao","ms-MY":"Akulah ayah Nao",en:"I’m Nao’s father",ja:"私が奈緒の父親だ","zh-Hans":"我就是奈绪的爸爸",ko:"내가 나오의 아빠다"};
  for(const [lang,pack] of Object.entries(languages)){
    const endings=[0,1,2].map(index=>({...pack.endings[index],index,time:"06.30"}));
    const visits=endings.map(({index})=>Chronicle.pages(lang,pack,endings,film,index));
    for(const position of [11,12])assert.equal(new Set(visits.map(p=>p[position].line)).size,3);
    for(const ending of endings){
      const scenes=film.finale(lang,ending,398);
      const reveal=scenes.findIndex(s=>s.panel===25);
      assert.ok(reveal>scenes.findIndex(s=>s.flashback));
      assert.ok(scenes[reveal].line.includes(identity[lang]));
      const cut=scenes.slice(reveal+1,-1);
      assert.equal(cut.at(-1).panel,[34,14,17][ending.index]);
      assert.equal(cut.some(s=>s.cue==="knock"),ending.index===0);
      assert.equal(cut.some(s=>s.panel===16),ending.index===2);
      assert.equal(visits[ending.index].at(-1).panel,[34,35,"smile"][ending.index]);
      if(ending.index<2){
        const copy=Chronicle.coda(lang,ending.index);
        assert.equal(copy.lines.length,8);
        assert.equal(copy.notes.length,4);
        assert.ok(Object.values(copy).flat().every(s=>s.trim()));
        assert.ok(!copy.lines.includes(Chronicle.copy(lang).rest));
      }
    }
  }
});

test("The timeline rejects unearned branches and respects the current cut over higher previous scores",()=>{
  const earned=[{index:0},null,{index:2}];
  assert.equal(Chronicle.branch(earned,0),0);
  assert.equal(Chronicle.branch(earned,2),2);
  assert.equal(Chronicle.branch(earned,1),2);
  assert.equal(Chronicle.branch([null,{index:1},null],2),1);
  assert.equal(Chronicle.branch([null,null,null]),2);
  assert.deepEqual(earned,[{index:0},null,{index:2}]);
});

test("Other farewells unlock the timeline without consuming Nao's greeting or downgrading old saves",()=>{
  for(const previous of [null,"complete","seen"]){
    const key="pleaseopen.farewell.1";
    const data=new Map([[key,previous]]);
    const reload=()=>Chronicle.journal({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
    for(const i of [1,0]){
      reload().complete(i);
      assert.equal(reload().available(),true);
      assert.equal(reload().pending(),previous==="complete");
      assert.equal(data.get(key),previous??"visited");
    }
    reload().complete(2);
    assert.equal(reload().pending(),previous!=="seen");
    reload().heard();
    reload().complete(0);
    assert.equal(data.get(key),"seen");
    assert.equal(data.size,1);
  }
});

test("All ending titles precede the game logo, developer and continuation in each language",()=>{
  const L=require("./lastcall.js"),{creditDuration,creditFrame}=require("./studio.js");
  const titles=["Ending 1 - Tunggu Ayah di Bawah","Ending 2 - Dua Puluh Tahun","Ending 3 - Janji Seorang Ayah"];
  assert.equal(L.label("id","continued"),"Bersambung...");
  for(const lang of Object.keys(languages)){
    assert.ok(L.label(lang,"continued").trim());
    for(const [index,title] of titles.entries()){
      const shot=L.finale(lang,{index,time:"06.30"},398).at(-1);
      assert.ok(shot.slate && !shot.heading.includes("PLEASE OPEN"));
      if(lang==="id")assert.equal(shot.heading,title);
      assert.ok(shot.heading.endsWith((index+1)+" - "+shot.line));
    }
  }
  assert.equal(Journey.length.tribute-creditDuration,69.4);
  for(const [t,card] of [[2,"logo"],[6,"developer"],[10,"continued"]]){
    assert.equal(creditFrame(t).card,card);
    assert.equal(creditFrame(t).opacity,1);
  }
  for(const t of [0,4.2,8.6,creditDuration])assert.equal(creditFrame(t).opacity,0);
});

test("Nao requires every clearance and a finished Chapter 20, even with an old Nao record",()=>{
  const {campaign}=require("./story.js");
  const storage=new Map([["pleaseopen.nao.1","13"]]);
  const journal=Chronicle.journal({getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)});
  const card={dataset:{},setAttribute(k,v){this[k]=v}},canvas={getContext:()=>({drawImage(){}})};
  const ctx={Journey,campaign,ready:true,rideJournal:()=>journal,
    el:id=>id==="naoStory"?card:canvas,art:{farewell:{width:90,height:90},nao:{width:60,height:90}}};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./cinema.js"),"utf8"),ctx);
  const check=(book,open)=>{
    ctx.logbook=book;
    assert.equal(ctx.naoUnlocked(),open);
    ctx.renderStories();
    assert.equal(card.disabled,false);
    assert.equal(card.dataset.locked,String(!open));
    assert.equal(card["aria-label"].includes(ctx.words.locked),!open);
    assert.equal(card.title,open?"":ctx.words.naoRequirement);
  };
  const cleared={cleared:()=>true};
  for(const words of Object.values(languages)){
    ctx.words=words;
    assert.ok(words.keeperTitle && words.naoTitle && words.naoRequirement.includes("20"));
    check(cleared,false);
    check({testing:true,cleared:()=>false},true);
    check(cleared,false);
  }
  for(const cut of [0,1,2]){
    journal.complete(cut);
    for(const gap of campaign)check({cleared:id=>id!==gap},false);
    check(cleared,true);
  }
  journal.heard();
  check(cleared,true);
  ctx.ready=false;
  ctx.renderStories();
  assert.equal(card.disabled,true);
  assert.equal(storage.get("pleaseopen.nao.1"),"13");
});

test("The first tray has two story cassettes and a disabled, localized preview of Endless Mode",()=>{
  const html=require("node:fs").readFileSync(require.resolve("./index.html"),"utf8");
  const cards=html.slice(html.indexOf('<div class="storyRack"'),html.indexOf('<dialog id="naoLock"'));
  assert.deepEqual([...cards.matchAll(/data-text="([^"]+)"/g)].map(m=>m[1]),["keeperTitle","naoTitle","endlessTitle","endlessSoon"]);
  assert.equal(cards.match(/class="storyPrint"/g).length,3);
  assert.match(cards,/<button id="endlessStory"[^>]+disabled>/);
  for(const words of Object.values(languages))assert.ok(words.endlessTitle && words.endlessSoon);
  assert.equal(cards.replace(/<[^>]+>/g,"").trim(),"");
  assert.equal(languages.id.keeperTitle,"Penjaga Pintu");
  assert.equal(languages.id.naoTitle,"Nao Mizuno");
});

const NaoLift=require("./nao.js");
function naoSeed(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32);
}
test("Nao always meets the man, the double and the false father, without losing a resident slot",()=>{
  const routes=new Set(),men=new Set();
  for(let i=1;i<=500;i++){
    const calls=NaoLift.route(naoSeed(i));
    assert.equal(calls[0].floor,40);
    assert.equal(calls.at(-1).floor,1);
    assert.equal(calls.reduce((sum,c)=>sum+c.people,0),13);
    assert.equal(calls.filter(c=>c.pusher).length,1);
    assert.equal(calls.find(c=>c.pusher).actors[0].role,7);
    men.add(calls.find(c=>c.pusher).floor);
    routes.add(calls.map(c=>c.floor).join(","));
    for(const kind of ["father","echo","twin"])assert.equal(calls.filter(c=>c.type===kind).length,1);
    for(const [j,c] of calls.entries()){
      if(j){
        assert.notEqual(c.hall,calls[j-1].hall);
        if(c.type==="echo")assert.deepEqual([calls[j-1].floor,c.floor],[10,50]);
        else assert.ok(c.floor<calls[j-1].floor);
      }
      for(const [k,a] of c.actors.entries()){
        assert.equal(a.kind==="person",k<c.people);
        if(k)assert.ok(a.at-c.actors[k-1].at>=2);
        assert.equal(a.path.sample(a.start).left,a.kind==="father"?5:16);
        assert.equal(a.path.sample(a.at).left,0);
      }
    }
  }
  assert.ok(routes.size>450 && men.size>15);
});
test("Nao's film can be skipped and a quiet stop never closes itself",()=>{
  for(const skip of [true,false]){
    const v=NaoLift.begin();
    NaoLift.press(v);NaoLift.hold(v,true);assert.equal(v.phase,"intro");assert.ok(!v.holding);
    if(skip)NaoLift.skip(v);else NaoLift.tick(v,NaoLift.intro);
    assert.equal(v.floor,40);
    NaoLift.press(v);assert.equal(v.phase,"visit");
    NaoLift.tick(v,30.5);
    assert.equal(v.saved,1);assert.equal(v.phase,"visit");
    assert.equal(v.fear,1);
    NaoLift.hold(v,true);NaoLift.tick(v,1);
    assert.ok(v.fear<.5&&v.hug===1);
    NaoLift.press(v);assert.ok(!v.holding);
    assert.equal(v.phase,"closing");
  }
});
function naoCounter(v){
  NaoLift.tick(v,1.46);
  assert.equal(v.phase,"resist");
  for(const part of v.fight.rounds){
    NaoLift.tick(v,part.rest+.18);
    if(part.hold){
      NaoLift.hold(v,true);
      NaoLift.tick(v,part.hold+.12);
      NaoLift.hold(v,false);
    }else{
      for(const left of part.keys){
        NaoLift.tick(v,.25);
        if(left){NaoLift.hold(v,true);NaoLift.hold(v,false)}
        else NaoLift.press(v);
      }
    }
  }
  assert.equal(v.phase,"repel");
  const events=[];
  for(let i=0;i<140;i++)NaoLift.tick(v,.03,name=>events.push(name));
  assert.deepEqual(events,["slam","jam","crush","rattle","collapseBody","close","travel"]);
}
test("The ambush varies and belongs only to the selfish runner, at most once",()=>{
  const orders=new Set(),positions=new Set();
  let count=0;
  for(let seed=0;seed<600;seed++){
    const triggered=NaoLift.route(naoSeed(seed)).filter(c=>c.ambush);
    assert.ok(triggered.length<=1);
    for(const c of triggered){
      count++;
      assert.equal(c.actors[0].condition,"selfish");
      assert.ok(!c.pusher);
      assert.equal(c.ambush.length,5);
      assert.equal(c.ambush.filter(x=>x.hold).length,1);
      positions.add(c.ambush.findIndex(x=>x.hold));
      orders.add(JSON.stringify(c.ambush.map(x=>x.keys)));
    }
  }
  assert.ok(count>135&&count<225&&orders.size>80);
  assert.deepEqual(positions,new Set([1,2]));
});
function naoAmbush(boarded){
  const v=NaoLift.begin(naoSeed(34));
  v.index=v.line.findIndex(c=>c.ambush);
  NaoLift.skip(v);
  NaoLift.tick(v,boarded?v.call.actors[boarded-1].at+.2:2);
  assert.equal(v.phase,"visit");
  NaoLift.press(v);NaoLift.tick(v,1);
  return v;
}
test("Closing early prevents the attack, pushing back spares only a boarded neighbour",()=>{
  assert.equal(naoAmbush(0).phase,"travel");
  for(const n of [1,2]){
    const v=naoAmbush(n),c=v.call;
    assert.equal(v.phase,"turn");
    assert.equal(v.saved,n);
    naoCounter(v);
    assert.equal(v.phase,"travel");
    assert.equal(v.saved,n-1);
    assert.ok(c.fatal&&!v.fight);
    assert.deepEqual(NaoLift.survivors(c),c.actors.slice(1,n));
    NaoLift.tick(v,v.span);assert.equal(v.call,v.line[v.index]);
  }
});
test("Mistakes, tapping through rests and mistimed releases cost time. Cancelling cannot win",()=>{
  const v=naoAmbush(2);
  NaoLift.tick(v,1.5);
  const f=v.fight;
  const tap=left=>{if(left){NaoLift.hold(v,true);NaoLift.hold(v,false)}else NaoLift.press(v)};
  tap(f.rounds[0].keys[0]);assert.equal(f.hit,1);
  tap(!f.rounds[0].keys[1]);assert.equal(f.hit,0);assert.ok(f.left<f.budget);
  while(!f.rounds[f.index].hold){
    f.rounds[f.index].keys.forEach(tap);
    const time=f.left;
    tap(true);assert.ok(time>f.left&&f.hit===0);
    NaoLift.tick(v,f.rest+.1);
  }
  const step=f.index,hold=f.rounds[step].hold;
  NaoLift.hold(v,true);NaoLift.tick(v,hold+.1);NaoLift.cancelHold(v);
  assert.ok(!f.down&&f.index===step&&!f.held);
  for(const time of [.1,hold+f.release+.01]){
    const before=f.left;
    NaoLift.hold(v,true);NaoLift.tick(v,time);NaoLift.hold(v,false);
    assert.ok(f.left<before-time-.4&&!f.down&&f.index===step);
  }
});
test("Timeout or blind tapping ejects Nao without saving a new record",()=>{
  for(const spam of [true,false]){
    const v=naoAmbush(2);
    NaoLift.tick(v,1.5);
    if(spam)for(let i=0;i<60;i++)NaoLift.press(v);
    else NaoLift.tick(v,v.fight.budget);
    assert.equal(v.phase,"ejected");
    NaoLift.tick(v,2.4);
    assert.ok(v.ejected&&!v.call.fatal&&v.phase==="lost");
    const journal=NaoLift.journal();
    journal.finish(v);assert.equal(journal.best,null);
  }
});
test("All 13 can board through manual presses, including after the reversal and the rabbit hold",()=>{
  for(let run=0;run<80;run++){
    const v=NaoLift.begin(naoSeed(run),run%2===0);
    const leaveMan=run%3===0;
    NaoLift.skip(v);
    for(const c of v.line.slice(0,-1)){
      assert.equal(v.call,c);
      if(c.type==="echo"){
        NaoLift.tick(v,8);
        assert.equal(v.phase,"struggle");
        for(const [i,n] of c.taps.entries()){
          if(i){
            const limit=v.limit;
            NaoLift.press(v);
            assert.ok(v.limit<limit&&v.hit===0);
            NaoLift.tick(v,.5);
          }
          for(let k=0;k<n;k++){NaoLift.tick(v,.24);NaoLift.press(v)}
        }
      }else{
        if(c.type==="father"){
          NaoLift.tick(v,2);NaoLift.press(v);
          assert.equal(v.phase,"visit");
          NaoLift.hold(v,true);NaoLift.tick(v,.6);NaoLift.hold(v,false);
          assert.ok(!v.freed);
          NaoLift.hold(v,true);NaoLift.tick(v,.6);assert.ok(v.freed);
        }else NaoLift.tick(v,c.people&&!(c.pusher&&leaveMan)?c.actors[c.people-1].at+.18:1.4);
        NaoLift.press(v);
      }
      assert.equal(v.phase,"closing");
      NaoLift.tick(v,1);
      if(c.ambush)naoCounter(v);
      assert.equal(v.phase,"travel");
      NaoLift.hold(v,true);NaoLift.tick(v,v.span);NaoLift.hold(v,false);
    }
    assert.equal(v.phase,"ending");
    assert.equal(v.pushed,!leaveMan);
    assert.equal(v.saved,13-Number(leaveMan)-Number(v.line.some(c=>c.ambush)));
    assert.equal(v.line.flatMap(NaoLift.survivors).length,v.saved);
    assert.equal(v.saved,v.line.reduce((sum,c)=>sum+(c.rescued||0),0));
    NaoLift.skip(v);assert.equal(v.phase,"done");
  }
});
test("Nao cannot hug away an intruder or ignore the stuck gate",()=>{
  for(const kind of ["twin","father","echo"]){
    const v=NaoLift.begin();
    v.index=v.line.findIndex(c=>c.type===kind);
    NaoLift.skip(v);NaoLift.hold(v,true);NaoLift.tick(v,kind==="echo"?8:v.call.actors.at(-1).at);
    if(kind==="echo")NaoLift.tick(v,9);
    assert.equal(v.phase,"breach");NaoLift.tick(v,2);
    assert.equal(v.phase,"lost");
  }
});
test("Nao's journal preserves the best completed rescue separately, even at zero",()=>{
  const entries=new Map([["father","unchanged"]]);
  const store={setItem:(k,v)=>entries.set(k,v),getItem:k=>entries.get(k)};
  const j=NaoLift.journal(store);
  assert.equal(j.best,null);
  j.finish({phase:"lost",saved:13});assert.equal(j.best,null);
  for(const saved of [0,11,6])j.finish({phase:"done",saved});
  assert.equal(NaoLift.journal(store).best,11);
  assert.equal(entries.get("father"),"unchanged");
  assert.equal(entries.size,2);
  assert.equal(NaoLift.journal(undefined).best,null);
});
test("All six language packs include the full Nao timeline and controls",()=>{
  const text=require("./naoText.js");
  assert.deepEqual(Object.keys(text).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(text)){
    assert.deepEqual(Object.keys(pack),Object.keys(text.id));
    assert.ok(Object.values(pack).every(s=>s?.trim()));
  }
});

test("The locked Nao card reports genuine clears, including gaps and the final credit",()=>{
  const {campaign}=require("./story.js");
  const elements={naoClears:{},naoMarks:{replaceChildren(...items){this.items=items}},
    naoLock:{showModal(){this.open=true}}};
  const ctx={campaign,el:id=>elements[id],digits:n=>String(n).padStart(2,"0"),
    document:{createElement:()=>({})}};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./cinema.js"),"utf8"),ctx);
  for(const missing of [null,...campaign]){
    ctx.logbook={cleared:c=>c!==missing};
    ctx.rideJournal=()=>({available:()=>missing!=null});
    ctx.explainNaoLock();
    assert.ok(elements.naoLock.open);
    assert.equal(elements.naoClears.textContent,"19 / 20");
    assert.equal(elements.naoMarks.items.length,20);
    assert.equal(elements.naoMarks.items.findIndex(m=>!m.className),missing==null?19:campaign.indexOf(missing));
  }
});

test("Kuroda evacuation preserves physical distance, room to rescue both neighbours, and the grief rush",()=>{
  const floors=new Set();
  for(let seed=0;seed<300;seed++){
    const calls=NaoLift.route(naoSeed(seed));
    const crowd=calls.flatMap(c=>c.actors);
    for(const condition of ["normal","injured","critical","shoved","selfish"]){
      assert.ok(crowd.some(a=>a.kind==="person"&&a.condition===condition));
    }
    const [runner,victim]=calls.find(c=>c.actors[0]?.condition==="selfish").actors;
    const {contact}=runner;
    const gap=t=>runner.path.sample(t).left-victim.path.sample(t).left;
    assert.ok(gap(contact-.2)>0 && gap(contact)===0 && gap(contact+.2)<0);
    assert.ok(victim.at-runner.at>=2);
    const faint=crowd.find(a=>a.condition==="critical");
    assert.equal(faint.path.sample(faint.rest+.6).speed,0);
    assert.ok(faint.path.sample(faint.rest+1.5).speed>0);
    const stop=calls.find(c=>c.type==="grief");
    floors.add(stop.floor);
    const ghost=stop.actors.at(-1);
    assert.equal(ghost.path.sample(ghost.rush-.4).speed,0);
    assert.ok(ghost.path.sample(ghost.rush+.05).speed>3);
    if(stop.people)assert.ok(ghost.rush-stop.actors[0].at>1);
    for(const a of crowd){
      let last=16;
      for(let t=a.start;t<a.at;t+=.12){
        const {left}=a.path.sample(t);
        assert.ok(left<=last&&left>=0);
        last=left;
      }
    }
  }
  assert.ok(floors.size>8);
});

test("Nao hears each evacuation beat once, and closing after a shove only saves the runner",()=>{
  for(const mode of ["selfish","critical","injured","grief"]){
    const v=NaoLift.begin(naoSeed(11)),events=[];
    v.index=v.line.findIndex(c=>c.type===mode||c.actors.some(a=>a.condition===mode));
    NaoLift.skip(v);
    const actor=v.call.actors.find(a=>a.condition===mode||a.kind===mode);
    while(v.time<actor.at&&v.phase==="visit")NaoLift.tick(v,.029,event=>events.push(event));
    const expected={selfish:["shove"],critical:["collapse","cough"],injured:["cough"],grief:["weep","wail","lost"]};
    for(const name of expected[mode])assert.equal(events.filter(e=>e===name).length,1);
    if(mode==="grief")assert.equal(v.phase,"breach");
    else{
      NaoLift.press(v);
      assert.equal(v.phase,"closing");
      assert.equal(v.saved,mode==="injured"?2:1);
    }
  }
});

const Ascent=require("./ascent.js");
test("The return to Kuroda mixes five memories into an ascent with the double on 40",()=>{
  const routes=new Set();
  for(let i=0;i<250;i++){
    const line=Ascent.route(naoSeed(i));
    routes.add(line.map(c=>c.type+c.floor).join(","));
    assert.equal(line.filter(c=>c.type==="grip").length,2);
    assert.equal(line.find(c=>c.type==="child").floor,40);
    assert.deepEqual(line.filter(c=>c.knock!==null).map(c=>c.clue),[0,1,2,3,4]);
    for(const [j,c] of line.entries()){
      assert.ok(c.floor>(line[j-1]?.floor??1)&&c.floor<50);
      if(c.knock!==null)assert.ok(c.knock>0&&c.end-c.knock-1.42>1.25);
      assert.equal(c.path.sample(0).left,16);
      assert.equal(c.path.sample(c.end).left,0);
    }
  }
  assert.ok(routes.size>200);
});
test("Nao can finish alone with or without the message, including both door jams",()=>{
  for(const wait of [true,false]){
    const v=Ascent.begin(naoSeed(690)),sounds=[];
    const emit=name=>sounds.push(name);
    Ascent.skip(v,emit);
    for(let i=0;i<5000&&v.phase!=="done";i++){
      if(v.phase==="visit"&&(!wait||v.time>v.call.end-1.12))Ascent.press(v,emit);
      if(v.phase==="jam")Ascent.press(v,emit);
      Ascent.tick(v,.033,emit);
    }
    assert.equal(v.phase,"done");
    assert.equal(v.floor,50);
    assert.equal(v.saved,wait?5:0);
    assert.equal(sounds.filter(s=>s==="echoTap").length,3*v.saved);
    assert.equal(sounds.filter(s=>s==="jam").length,2);
    assert.equal(sounds.filter(s=>s==="knocks").length,1);
  }
});
test("The return lift is breached by waiting, closing too late or leaving a hand in the gap",()=>{
  for(const cause of ["late","idle","jam"]){
    const v=Ascent.begin(naoSeed(690)),emit=()=>{};
    Ascent.skip(v,emit);
    for(let i=0;i<900&&v.phase!=="lost";i++){
      if(v.phase==="visit"&&(cause==="jam"||cause==="late"&&v.time>=v.call.end-.23))
        Ascent.press(v,emit);
      Ascent.tick(v,.032,emit);
    }
    assert.equal(v.phase,"lost");
    if(cause==="jam")assert.equal(v.call.type,"grip");
  }
});
test("Chapter two saves memories independently and localizes every beat",()=>{
  const data=new Map([["pleaseopen.nao.1","0"]]);
  const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const journal=NaoLift.journal(store,"pleaseopen.nao.2",5);
  journal.finish({phase:"lost",saved:5});
  assert.equal(journal.best,null);
  journal.finish({phase:"done",saved:3});
  assert.equal(NaoLift.journal(store).best,0);
  assert.equal(NaoLift.journal(store,"pleaseopen.nao.2",5).best,3);
  const text=require("./ascentText.js");
  assert.deepEqual(Object.keys(text).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(text)){
    assert.ok(Object.values(pack).every(s=>s?.trim()));
    for(let i=0;i<Ascent.goal;i++)assert.ok(pack["m"+i]);
  }
});

const Below=require("./below.js");
test("The fourth knock requires both Nao clearances and keeps its own best score",()=>{
  for(const a of [null,0,13])for(const b of [null,0,5]){
    const books=[{best:a},{best:b},{best:8}];
    assert.equal(Below.unlocked(books,2,false),a!=null&&b!=null);
    assert.equal(Below.unlocked(books,2,true),true);
  }
  const entries=new Map([["pleaseopen.nao.1","0"],["pleaseopen.nao.2","3"]]);
  const store={getItem:k=>entries.get(k),setItem:(k,n)=>entries.set(k,n)};
  const book=NaoLift.journal(store,"pleaseopen.nao.3",Below.goal);
  book.finish({phase:"lost",saved:6});assert.equal(book.best,null);
  book.finish({phase:"done",saved:7});book.finish({phase:"done",saved:3});
  assert.deepEqual([...entries.values()],["0","3","7"]);
  const text=require("./belowText.js");
  assert.deepEqual(Object.keys(text).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(text))assert.ok(Object.values(pack).every(s=>s?.trim()));
});
test("B1 signals stay readable, provide a response window, and can all be answered",()=>{
  const routes=new Set();
  for(let seed=1;seed<=100;seed++){
    const v=Below.begin(naoSeed(seed));
    const sounds=[],emit=s=>sounds.push(s);
    routes.add(v.line.map(c=>c.type+c.knocks.length).join());
    assert.equal(new Set(v.line.map(c=>c.type)).size,8);
    assert.ok(v.line.some(c=>c.knocks.length===4));
    for(const c of v.line){
      assert.ok(c.window>=1.5);
      assert.ok(c.listen-c.knocks.at(-1)>.5);
      assert.equal(c.path.sample(c.end).left,0);
    }
    if(seed%2)Below.skip(v,emit);
    for(let n=0;n<5000&&v.phase!=="ending";n++){
      if(v.phase==="answer"&&v.time>.45+v.hit*.22&&v.hit<(v.beats===3?3:1))Below.press(v,emit);
      Below.tick(v,.033,emit);
    }
    assert.equal(v.phase,"ending");
    assert.equal(v.saved,Below.goal);
    assert.equal(sounds.filter(s=>s==="echoTap").length,v.line.flatMap(c=>c.knocks).length);
    if(seed%2)Below.skip(v,emit);
    else for(let n=0;n<550;n++)Below.tick(v,.033,emit);
    assert.equal(v.phase,"done");
  }
  assert.ok(routes.size>95);
});
test("An early, incomplete or excessive reply triggers a recoverable grip, silence is fatal",()=>{
  for(const mode of ["early","extra","incomplete","late","ignore"]){
    const v=Below.begin(naoSeed(691)),emit=()=>{};
    Below.skip(v,emit);
    Below.tick(v,1,emit);
    if(mode==="early"||mode==="ignore")Below.press(v,emit);
    else{
      while(v.phase==="listen")Below.tick(v,.025,emit);
      if(mode==="extra")for(let i=0;i<4;i++)Below.press(v,emit);
      if(mode==="incomplete")Below.press(v,emit);
      while(v.phase==="answer")Below.tick(v,.025,emit);
    }
    if(mode==="late"){assert.equal(v.phase,"breach");continue}
    assert.equal(v.phase,"jam");
    if(mode==="ignore"){
      Below.tick(v,v.budget,emit);assert.equal(v.phase,"breach");
    }else{
      for(let i=0;i<v.call.taps;i++)Below.press(v,emit);
      assert.equal(v.phase,"closing");assert.equal(v.saved,0);
      Below.tick(v,1,emit);Below.tick(v,2,emit);
      assert.equal(v.index,1);assert.equal(v.phase,"opening");
    }
  }
});
test("Repeated blind tapping cannot bypass the fourth knock",()=>{
  const v=Below.begin(naoSeed(332)),emit=()=>{};
  Below.skip(v,emit);
  for(let i=0;i<800&&v.phase!=="lost";i++){
    Below.tick(v,.04,emit);Below.press(v,emit);
  }
  assert.equal(v.phase,"lost");
  assert.equal(v.index,3);
  assert.equal(v.chances,0);
  assert.equal(v.saved,0);
});

const Mirror=require("./mirror.js");
test("Nao IV needs three clears, has a separate record and six translations",()=>{
  for(const missing of [0,1,2,3]){
    const books=[0,0,0,0].map((score,i)=>({best:i===missing?null:score}));
    assert.equal(Below.unlocked(books,3,false),missing===3);
    assert.ok(Below.unlocked(books,3,true));
  }
  const packs=require("./mirrorText.js");
  assert.deepEqual(Object.keys(packs).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(packs))assert.ok(Object.values(pack).every(s=>s?.trim()));
  const entries=new Map([["pleaseopen.nao.3","7"]]);
  const store={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
  const book=NaoLift.journal(store,"pleaseopen.nao.4",Mirror.goal);
  book.finish({phase:"lost",saved:9});assert.equal(book.best,null);
  book.finish({phase:"done",saved:8});book.finish({phase:"done",saved:6});
  assert.deepEqual([...entries.values()],["7","8"]);
});
test("The mirror teaches each sign before mixing two and three at a time, up to floor 40",()=>{
  const routes=new Set();
  for(let seed=1;seed<=160;seed++){
    const v=Mirror.begin(naoSeed(seed)),emit=()=>{};
    assert.deepEqual(v.line.slice(0,3).map(c=>c.steps[0].kind),["still","tap","hold"]);
    assert.equal(v.line.at(-1).floor,40);
    routes.add(v.line.map(c=>c.steps.map(s=>s.kind).join("")).join());
    for(const [i,c] of v.line.entries()){
      assert.ok(c.floor>(v.line[i-1]?.floor??0));
      assert.equal(c.steps.length,i<3?1:i<7?2:3);
      for(const [j,s] of c.steps.entries()){
        if(j)assert.notEqual(s.kind,c.steps[j-1].kind);
        assert.ok(s.band>=.33);
        if(s.kind==="tap")assert.ok(s.limit>=.55+.21*s.count);
      }
    }
    if(seed%2)Mirror.skip(v,emit);
    const dt=[.016,.033,.05][seed%3];
    for(let n=0;n<6500&&v.phase!=="done";n++){
      if(v.phase==="sign"&&v.time>.42){
        const s=v.step;
        if(s.kind==="tap"&&v.time>.42+v.hit*.21)Mirror.press(v,emit);
        if(s.kind==="hold"){
          if(v.held===null)Mirror.press(v,emit);
          else if(v.time-v.held>=s.hold+.16)Mirror.release(v,emit);
        }
      }
      if(v.phase==="ending"&&seed%2)Mirror.skip(v,emit);
      Mirror.tick(v,dt,emit);
    }
    assert.equal(v.phase,"done");assert.equal(v.saved,10);assert.equal(v.chances,2);
  }
  assert.ok(routes.size>140);
});
test("A premature release, overhold, missed attack or touching the child brings the reflection closer",()=>{
  for(const fault of ["early","late","idle","touch"]){
    const v=Mirror.begin(naoSeed(881)),emit=()=>{};
    v.index=fault==="touch"?-1:fault==="idle"?0:1;
    Mirror.skip(v,emit);
    Mirror.tick(v,v.duration,emit);
    if(fault!=="idle")Mirror.press(v,emit);
    if(fault==="early")Mirror.release(v,emit);
    if(fault==="late"||fault==="idle")Mirror.tick(v,v.step.limit+.02,emit);
    assert.equal(v.phase,"jam");assert.equal(v.chances,1);
    if(fault==="idle")assert.equal(v.lunge,1);
    Mirror.tick(v,v.budget,emit);assert.equal(v.phase,"breach");
  }
});
test("Mirror retries work twice, never score a damaged floor or permit button spam",()=>{
  const v=Mirror.begin(naoSeed(1)),emit=()=>{};
  Mirror.skip(v,emit);
  for(let i=0;i<3;i++){
    Mirror.tick(v,v.duration,emit);
    Mirror.tick(v,v.step.limit+.01,emit);
    if(v.step.kind==="still"){
      assert.equal(v.phase,"clear");Mirror.tick(v,2,emit);continue;
    }
    Mirror.tick(v,.3,emit);
    for(let k=0;k<v.count;k++)Mirror.press(v,emit);
    assert.equal(v.phase,"clear");assert.equal(v.saved,1);Mirror.tick(v,2,emit);
  }
  assert.equal(v.chances,0);
  Mirror.tick(v,v.duration,emit);
  if(v.step.kind==="still")Mirror.press(v,emit);else Mirror.tick(v,v.step.limit+.01,emit);
  assert.equal(v.phase,"breach");
});

const Thread=require("./thread.js");
test("Nao V respects every earlier clearance, keeps the old saves and has six localizations",()=>{
  for(let i=0;i<=4;i++){
    const books=[0,0,0,0,0].map((best,j)=>({best:j===i?null:best}));
    assert.equal(Below.unlocked(books,4,false),i===4);
    assert.ok(Below.unlocked(books,4,true));
  }
  const entries=new Map([["pleaseopen.nao.4","8"]]);
  const book=NaoLift.journal({getItem:k=>entries.get(k),setItem:(k,n)=>entries.set(k,n)},"pleaseopen.nao.5",Thread.goal);
  book.finish({phase:"lost",saved:8});assert.equal(book.best,null);
  book.finish({phase:"done",saved:9});book.finish({phase:"done",saved:7});
  assert.deepEqual([...entries.values()],["8","9"]);
  const packs=require("./threadText.js");
  assert.deepEqual(Object.keys(packs).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(packs))assert.ok(Object.values(pack).every(s=>s?.trim()));
});
test("The thread never loses ground and 200 random fires can be cleared with human timing",()=>{
  const routes=new Set(),emit=()=>{};
  for(let run=1;run<=200;run++){
    const v=Thread.begin(naoSeed(run));
    routes.add(v.line.map(c=>c.steps.map(s=>s.kind).join("-")).join());
    assert.equal(v.line.length,10);
    for(const [i,c] of v.line.entries()){
      assert.equal(c.floor,41+i);assert.ok(c.pulls>0);
      assert.notEqual(c.type,v.line[i-1]?.type);
      assert.ok(c.steps.length>=(i>=8?5:i>=5?4:2));
      for(const s of c.steps){
        assert.ok(s.band>.27&&s.window>=.28);
        if(s.kind==="burst")assert.ok(s.limit>=.5+.18*s.count);
      }
    }
    const dt=[.016,.033,.05][run%3];
    if(run%2)Thread.skip(v,emit);
    for(let i=0;i<8000&&v.phase!=="done";i++){
      const prior=v.progress;
      if(v.phase==="sign"){
        const s=v.step;
        if(s.kind==="pull"&&v.time>=.42){
          if(v.held===null)Thread.press(v,emit);
          else if(v.time-v.held>=s.hold+.14)Thread.release(v,emit);
        }
        if(s.kind==="burst"&&v.time>=.42+.19*v.hit||s.kind==="beat"&&v.time>=s.beat+.13)Thread.press(v,emit);
      }
      if(v.phase==="ending"&&run%2)Thread.skip(v,emit);
      Thread.tick(v,dt,emit);
      assert.ok(v.progress>=prior&&v.progress<=1);
    }
    assert.deepEqual([v.phase,v.floor,v.saved,v.progress,v.chances],["done",50,10,1,2]);
  }
  assert.ok(routes.size>170);
});
test("A snag pins the attacker until fought off, then repeats the failed cue and costs a perfect floor",()=>{
  const emit=()=>{},v=Thread.begin(naoSeed(2));
  Thread.skip(v,emit);Thread.tick(v,2,emit);
  const pull=v.step;
  Thread.press(v,emit);Thread.tick(v,.25,emit);Thread.release(v,emit);
  const progress=v.progress;
  assert.equal(v.phase,"snag");assert.equal(v.chances,1);
  Thread.tick(v,.4,emit);assert.equal(v.threat,1);
  Thread.tick(v,.4,emit);assert.equal(v.threat,1);
  for(let i=0;i<v.count;i++)Thread.press(v,emit);
  Thread.tick(v,.75,emit);
  assert.equal(v.step,pull);assert.equal(v.phase,"sign");assert.equal(v.progress,progress);
  Thread.press(v,emit);Thread.tick(v,pull.hold+.1,emit);Thread.release(v,emit);
  Thread.tick(v,.6,emit);Thread.tick(v,1.5,emit);
  assert.deepEqual([v.phase,v.saved,v.progress],["clear",0,.1]);
});
test("Red thread ignores held repeats and defeats early beats, late releases, idling and blind tapping",()=>{
  const emit=()=>{};
  for(const mode of ["early","overhold","idle","spam"]){
    const v=Thread.begin(naoSeed(1));
    Thread.skip(v,emit);Thread.tick(v,2,emit);
    if(mode==="early"){v.step=v.line[2].steps[1];Thread.press(v,emit)}
    if(mode==="overhold"){
      Thread.press(v,emit);Thread.tick(v,.3,emit);Thread.press(v,emit);
      assert.equal(v.held,0);
    }
    for(let i=0;i<1500&&v.phase!=="lost";i++){
      if(mode==="spam"){Thread.press(v,emit);Thread.release(v,emit)}
      Thread.tick(v,.03,emit);
    }
    assert.equal(v.phase,"lost");
  }
});

test("Both story strips keep locked previews selectable, cleared stamps and localized labels",()=>{
  function element(){
    return {className:"",icons:[],classList:{add(name){this[name]=true}},
      insertAdjacentHTML(_,icon){this.icons.push(icon)},
      append(...nodes){this.nodes=nodes},setAttribute(k,v){this[k]=v},
      getContext(){return {canvas:this}}};
  }
  const ctx={document:{createElement:element},ready:true,digits:i=>String(i).padStart(2,"0")};
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("./cinema.js"),"utf8"),ctx);
  for(const [code,pack] of Object.entries(languages)){
    ctx.words=pack;
    const title=require("./threadText.js")[code].title;
    const frame=ctx.filmFrame(4,title,true,true,true,g=>g.canvas.painted=true);
    assert.equal(frame.nodes[0].painted,true);
    assert.equal(frame.nodes[1].textContent,"05");
    assert.equal(frame.disabled,false);
    assert.equal(frame["aria-pressed"],"true");
    assert.equal(frame["aria-label"],"05 "+title+", "+pack.locked+", "+pack.cleared);
    assert.equal(frame.icons.length,2);
    assert.equal(ctx.filmFrame(4,title,false,true,false,()=>{},true).disabled,true);
  }
});

const Panes=require("./panes.js");
test("Nao VI requires all five earlier chapters, respects zero scores and has six complete scripts",()=>{
  const packs=require("./panesText.js");
  assert.deepEqual(Object.keys(packs).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(packs)){
    assert.deepEqual(Object.keys(pack),Object.keys(packs.id));
    assert.ok(Object.values(pack).every(s=>s?.trim()));
  }
  const books=Array.from({length:6},()=>({best:0}));
  for(let i=0;i<6;i++){
    books[i].best=null;
    assert.equal(Below.unlocked(books,5,false),i===5);
    assert.equal(Below.unlocked(books,5,true),true);
    books[i].best=0;
  }
  const saved=new Map([["pleaseopen.nao.5","7"]]);
  const book=NaoLift.journal({getItem:k=>saved.get(k),setItem:(k,n)=>saved.set(k,n)},"pleaseopen.nao.6",Panes.goal);
  for(const [phase,n] of [["done",8],["done",3],["lost",10]])book.finish({phase,saved:n});
  assert.equal(book.best,8);assert.equal(saved.get("pleaseopen.nao.5"),"7");
});
test("Two panes descend to the lobby on 200 playable routes with tighter late cues and matching knocks",()=>{
  const variants=new Set(),effects=new Set();
  for(let seed=0;seed<200;seed++){
    const v=Panes.begin(naoSeed(seed)),dt=[.016,.033,.05][seed%3];
    const emit=(name,k)=>{
      if(name==="pane"){
        assert.equal(k,v.step.keys[v.hit]?0:1);
        effects.add(k);
      }
    };
    const last=v.line.at(-1);
    assert.equal(v.line.length,10);assert.equal(last.floor,1);
    assert.equal(last.steps.length,6);assert.equal(v.line[0].steps.length,3);
    assert.ok(last.steps.some(s=>s.kind==="b"&&s.band<=.241));
    assert.ok(last.steps.some(s=>s.kind==="t"&&s.keys.length>=6));
    for(let j=1;j<v.line.length;j++)assert.ok(v.line[j-1].floor>v.line[j].floor);
    variants.add(v.line.map(c=>c.floor).join());
    if(seed%2)Panes.skip(v,emit);
    for(let i=0;i<12000&&v.phase!=="done";i++){
      if(v.phase==="sign"){
        const s=v.step,key=s.keys[v.hit];
        if(s.kind==="t"&&v.time>=.4+.2*v.hit||s.kind==="b"&&v.time>=s.beat+.11||
           s.kind==="h"&&v.held===null&&v.time>=.4)Panes.press(v,emit,key);
        if(v.held!==null&&v.time-v.held>=s.hold+.12)Panes.release(v,emit);
      }
      if(seed%2&&v.phase==="ending")Panes.skip(v,emit);
      Panes.tick(v,dt,emit);
    }
    assert.deepEqual([v.phase,v.saved,v.floor,v.chances],["done",10,1,2]);
  }
  assert.ok(variants.size>180);assert.equal(effects.size,2);
});
test("Wrong-side lunges pin the cracked pane until a perfect counter and repeat the missed command",()=>{
  const v=Panes.begin(naoSeed(690)),emit=()=>{};
  Panes.skip(v,emit);Panes.tick(v,2,emit);
  const original=v.step;
  for(let i=0;i<2;i++){
    Panes.press(v,emit,!original.keys[0]);
    assert.equal(v.phase,"snag");assert.equal(v.chances,1-i);
    Panes.tick(v,.3,emit);Panes.tick(v,.25,emit);assert.equal(v.pressure[v.struck],1);
    for(const key of v.rescue.keys){
      assert.equal(v.pressure[v.struck],1);
      Panes.press(v,emit,key);Panes.tick(v,.18,emit);
    }
    assert.equal(v.phase,"retry");
    Panes.tick(v,.75,emit);
    assert.equal(v.phase,"sign");assert.equal(v.step,original);assert.equal(v.hit,0);
  }
  Panes.press(v,emit,!original.keys[0]);
  assert.equal(v.phase,"breach");Panes.tick(v,2,emit);
  assert.equal(v.phase,"lost");
});
test("Silence, late or early release, missed beats and wrong rescue arrows cannot be bypassed",()=>{
  const emit=()=>{};
  for(const mode of ["stop","overhold","early","premature","idle"]){
    const v=Panes.begin(naoSeed(3));
    Panes.skip(v,emit);Panes.tick(v,2,emit);
    v.step=v.line.flatMap(c=>c.steps).find(s=>s.kind===(mode==="stop"?"s":mode==="premature"?"b":"h"));
    if(mode!=="idle")Panes.press(v,emit,v.step.keys[0]);
    if(mode==="early")Panes.release(v,emit);
    if(mode==="idle"||mode==="overhold")Panes.tick(v,v.step.limit+.01,emit);
    assert.equal(v.phase,"snag");
    Panes.tick(v,.3,emit);
    if(mode==="idle")Panes.tick(v,v.rescue.limit,emit);
    else Panes.press(v,emit,!v.rescue.keys[0]);
    assert.equal(v.phase,"breach");
  }
});

const Tether=require("./tether.js");
test("Nao VII has a separate record, requires every previous chapter and localizes every rescue cue",()=>{
  const packs=require("./tetherText.js");
  assert.deepEqual(Object.keys(packs).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(packs)){
    for(const key of Object.keys(packs.id))assert.ok(pack[key]?.trim(),key);
  }
  const books=Array.from({length:7},()=>({best:0}));
  for(let i=0;i<7;i++){
    books[i].best=null;
    assert.equal(Below.unlocked(books,6,false),i===6);
    assert.equal(Below.unlocked(books,6,true),true);
    books[i].best=0;
  }
  const saved=new Map([["pleaseopen.nao.6","9"]]);
  const book=NaoLift.journal({getItem:k=>saved.get(k),setItem:(k,n)=>saved.set(k,n)},"pleaseopen.nao.7",Tether.goal);
  book.finish({phase:"lost",saved:24});assert.equal(book.best,null);
  book.finish({phase:"done",saved:27});assert.equal(book.best,27);
  assert.equal(saved.get("pleaseopen.nao.6"),"9");
});
test("Thirty pulls on 40F are playable at different frame rates, including both pulse choices and the final setback",()=>{
  const events=new Set(),choices=new Set(),noop=()=>{};
  for(let seed=0;seed<100;seed++){
    const v=Tether.begin(naoSeed(seed)),dt=[.016,.033,.05][seed%3];
    const press=left=>Tether.press(v,noop,left);
    assert.equal(v.line.length,30);
    assert.equal(v.line.filter(c=>c.event==="rush").length,4);
    assert.ok(v.line.some(c=>c.event==="rush"&&c.impact));
    for(const c of v.line)events.add(c.event);
    let reopened=0;
    while(v.age<420&&v.phase!=="done"&&v.phase!=="lost"){
      if(v.phase==="ready"&&v.time>.65)press(false);
      if(v.phase==="unseal"&&v.time>.65){reopened++;press(false)}
      if(v.phase==="sign"&&v.time>.38){
        const s=v.step;
        if(s.kind==="tap"&&v.time>.38+.19*v.hit||s.kind==="hold"&&v.held===null||
          s.kind==="beat"&&v.time>=s.beat+.09)press(true);
        if(s.kind==="door"&&v.time>.59)press(false);
        if(s.kind==="check"&&v.time>2){choices.add(v.call.real);press(v.call.real)}
        if(v.held!==null&&v.time-v.held>=s.hold+.09)Tether.release(v,noop);
      }
      const d=v.distance;
      Tether.tick(v,dt,noop);
      assert.equal(v.floor,40);assert.ok(v.open>=0&&v.open<=1);
      if(v.distance>d+.001)assert.ok(["drag","reel"].includes(v.call.event));
      if(v.phase==="clear")assert.equal(v.distance,29-v.index);
    }
    assert.ok(v.age>240&&v.age<405);
    assert.ok(reopened>=4);
    assert.equal(v.phase,"done");assert.equal(v.saved,30);assert.equal(v.distance,0);
  }
  assert.equal(choices.size,2);
  for(const e of ["fork","false","bite","ride","surrender","reel","drag","ankle","last"])assert.ok(events.has(e));
});
test("Manual shelter preserves progress. Missing a pull costs a rescue. Opening into a charge or trusting an impostor is fatal",()=>{
  const noop=()=>{},v=Tether.begin(naoSeed(61)),press=b=>Tether.press(v,noop,b),tick=t=>Tether.tick(v,t,noop);
  Tether.skip(v,noop);tick(5);press(true);assert.equal(v.phase,"ready");
  press(false);tick(1);tick(2);press(true);tick(.18);
  const d=v.distance;
  assert.ok(d<30);
  press(false);tick(1);assert.equal(v.phase,"unseal");press(false);tick(1);
  assert.equal(v.phase,"sign");assert.equal(v.distance,d);
  tick(v.step.limit);
  assert.equal(v.phase,"save");assert.equal(v.chances,2);tick(.33);
  for(let i=0;i<v.count;i++)press(true);
  tick(1);assert.equal(v.distance,d);assert.equal(v.phase,"sign");
  for(const bad of ["early","idle","fake","miss"]){
    v.phase="sign";v.time=0;v.open=1;
    v.step={kind:bad==="fake"?"check":"door",limit:1};v.call.real=false;
    if(bad==="fake")press(true);
    else if(bad==="miss")tick(1.01);
    else{
      press(false);tick(1);assert.equal(v.phase,"guard");
      if(bad==="early")press(false);
      else{tick(3);assert.equal(v.phase,"unseal");tick(4)}
    }
    assert.equal(v.phase,"breach");tick(2);assert.equal(v.phase,"lost");
  }
});

const Knocks=require("./knocks.js");
test("Nao VIII requires all seven clearances and records perfect replies separately in all six languages",()=>{
  const packs=require("./knocksText.js");
  assert.deepEqual(Object.keys(packs).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(packs)){
    for(const key of Object.keys(packs.id))assert.ok(pack[key]?.trim(),key);
  }
  const books=Array.from({length:8},()=>({best:0}));
  for(let i=0;i<8;i++){
    books[i].best=null;
    assert.equal(Below.unlocked(books,7,false),i===7);
    assert.equal(Below.unlocked(books,7,true),true);
    books[i].best=0;
  }
  const saved=new Map([["pleaseopen.nao.7","30"]]);
  const book=NaoLift.journal({getItem:k=>saved.get(k),setItem:(k,n)=>saved.set(k,n)},"pleaseopen.nao.8",Knocks.goal);
  book.finish({phase:"lost",saved:10});assert.equal(book.best,null);
  book.finish({phase:"done",saved:12});book.finish({phase:"done",saved:0});
  assert.equal(book.best,12);assert.equal(saved.get("pleaseopen.nao.7"),"30");
});
test("Only three tugs count, even under decoy knocks. Every randomized descent can reach the lobby",()=>{
  const routes=new Set();
  for(let seed=0;seed<150;seed++){
    const v=Knocks.begin(naoSeed(seed)),dt=[.016,.033,.05][seed%3];
    routes.add(v.line.map(c=>c.keys.map(Number).join("")).join());
    const modes=new Set(),heard=[];
    const emit=(name,right,hard)=>{
      if(name==="pane"&&v.phase==="listen"&&hard)heard.push(!right);
    };
    for(const [i,c] of v.line.entries()){
      assert.equal(c.floor,40-i*3);
      assert.deepEqual(c.knocks.filter(k=>k.real).map(k=>k.left),c.keys);
      assert.equal(c.keys.length,3);
      if(i)assert.notDeepEqual(c.keys,v.line[i-1].keys);
      if(i<2)assert.equal(c.knocks.length,3);
      else assert.ok(c.knocks.length>=4);
      for(const s of c.trials)modes.add(s.kind);
    }
    assert.equal(modes.size,4);
    assert.equal(v.line.at(-1).trials.length,3);
    const press=left=>Knocks.press(v,emit,left);
    if(seed%2)Knocks.skip(v,emit);
    while(v.age<300&&v.phase!=="done"&&v.phase!=="lost"){
      if(v.phase==="reply"&&v.time>.41+v.hit*.31)press(v.call.keys[v.hit]);
      if(v.phase==="defend"){
        const s=v.step;
        if(s.kind==="beat"&&v.time>s.beat+.11||
          s.kind==="grip"&&v.held===null&&v.time>.39||
          ["flurry","push"].includes(s.kind)&&v.time>.41+.18*v.hit)press(s.keys[v.hit]);
        if(v.held!==null&&v.time-v.held>s.hold+.11)Knocks.release(v,emit);
      }
      if(seed%2&&v.phase==="ending")Knocks.skip(v,emit);
      Knocks.tick(v,dt,emit);
    }
    assert.equal(v.phase,"done");assert.equal(v.floor,1);
    assert.equal(v.saved,13);assert.equal(v.chances,3);
    assert.deepEqual(heard,v.line.flatMap(c=>c.keys));
  }
  assert.ok(routes.size>140);
});
test("A missed reply costs one rescue and a perfect mark. Blind taps and holding too long cannot bypass attacks",()=>{
  const noop=()=>{},v=Knocks.begin(naoSeed(600)),press=b=>Knocks.press(v,noop,b),tick=t=>Knocks.tick(v,t,noop);
  Knocks.skip(v,noop);const original=v.call;
  press(true);assert.equal(v.hit,0);tick(original.duration);
  press(!original.keys[0]);assert.equal(v.phase,"resist");assert.equal(v.chances,2);
  tick(.3);for(let i=0;i<v.count;i++)press(v.first);
  tick(1);assert.equal(v.call,original);assert.equal(v.phase,"listen");
  tick(original.duration);original.keys.forEach(press);tick(1);
  assert.equal(v.phase,"travel");assert.equal(v.saved,0);
  tick(3.4);tick(v.call.duration);tick(v.call.limit);tick(.32);
  press(!v.first);assert.equal(v.phase,"breach");tick(2);assert.equal(v.phase,"lost");
  for(const mode of ["early","late","cancel","wrong","beat"]){
    const s=v.line.flatMap(c=>c.trials).find(s=>s.kind===(mode==="beat"?"beat":"grip"));
    Object.assign(v,{phase:"defend",step:s,time:0,chances:1});
    press(mode==="wrong"?!s.left:s.left);
    if(mode==="early")Knocks.release(v,noop);
    if(mode==="cancel"){Knocks.release(v,noop,true);assert.equal(v.held,null);tick(s.limit)}
    if(mode==="late")tick(s.hold+s.band+.01);
    assert.equal(v.phase,"resist");assert.equal(v.chances,0);
    tick(v.limit+.01);assert.equal(v.phase,"breach");
  }
});

const Watch=require("./watch.js");
test("Nao IX needs all eight seals, retains older scores and supplies six complete scripts",()=>{
  const packs=require("./watchText.js");
  assert.deepEqual(Object.keys(packs).sort(),Object.keys(languages).sort());
  for(const pack of Object.values(packs)){
    for(const key of Object.keys(packs.id))assert.ok(pack[key]?.trim(),key);
  }
  const books=Array.from({length:9},()=>({best:0}));
  for(let i=0;i<9;i++){
    books[i].best=null;
    assert.equal(Below.unlocked(books,8,false),i===8);
    assert.equal(Below.unlocked(books,8,true),true);
    books[i].best=0;
  }
  const saved=new Map([["pleaseopen.nao.8","13"]]);
  const book=NaoLift.journal({getItem:k=>saved.get(k),setItem:(k,n)=>saved.set(k,n)},"pleaseopen.nao.9",Watch.goal);
  book.finish({phase:"lost",saved:14});assert.equal(book.best,null);
  book.finish({phase:"done",saved:24});book.finish({phase:"done",saved:18});
  assert.equal(book.best,24);assert.equal(saved.get("pleaseopen.nao.8"),"13");
});
test("Nao IX randomized watches last eight minutes and need a manual final opening",()=>{
  const routes=new Set(),actions=new Set(),noop=()=>{};
  for(let seed=0;seed<100;seed++){
    const v=Watch.begin(naoSeed(seed)),dt=[.016,.033,.05][seed%3];
    const types=v.line.map(c=>c.type);
    assert.equal(new Set(types).size,7);
    assert.equal(types.filter(k=>k==="mob").length,1);
    assert.ok(types.indexOf("mob")>=18);
    assert.ok(types.every((k,i)=>k!==types[i-1]));
    routes.add(types.join());
    Watch.skip(v,noop);
    while(v.age<510&&v.phase!=="arrived"&&v.phase!=="lost"){
      if(v.phase==="judge"&&v.call.real&&v.time>=.55)Watch.press(v,noop);
      if(v.phase==="defend"){
        const s=v.step;actions.add(s.kind);
        if(s.kind==="hold"){
          if(v.held===null&&v.time>=.48)Watch.press(v,noop);
          if(v.held!==null&&v.time-v.held>=s.mark+.19)Watch.release(v,noop);
        }else if(s.kind==="beat"&&v.time>=s.mark+.2||s.kind==="tap"&&v.time>=.48+.21*v.hit)Watch.press(v,noop);
      }
      Watch.tick(v,dt,noop);
    }
    assert.equal(v.phase,"arrived");assert.equal(v.clock,480);assert.ok(v.age>=480);
    assert.equal(v.saved,Watch.goal);assert.equal(v.chances,Watch.rescues);
    Watch.press(v,noop);Watch.tick(v,10,noop);assert.equal(v.phase,"arrived");
    Watch.press(v,noop,true);assert.equal(v.phase,"ending");
    Watch.tick(v,15,noop);assert.equal(v.phase,"ending");
    Watch.tick(v,3.5,noop);assert.equal(v.phase,"done");
  }
  assert.ok(routes.size>95);assert.equal(actions.size,4);
});
test("Nao IX automatically frames the witness and CCTV, and punishes early opening and wrong beats",()=>{
  const noop=()=>{};
  for(const bad of ["early","ignore","open","stop","beat","hold"]){
    const v=Watch.begin(naoSeed(77)),tick=t=>Watch.tick(v,t,noop);
    Watch.skip(v,noop);
    if(bad==="early"){Watch.press(v,noop,true);tick(.5)}
    else{
      tick(2);assert.equal(v.phase,"knock");
      if(bad==="open"){Watch.press(v,noop,true);tick(.5)}
      else{
        v.call.real=true;
        v.call.steps=[{kind:bad,limit:2.5,mark:1,band:.6}];
        tick(1.7);assert.equal(v.phase,"peek");
        tick(2);assert.equal(v.phase,"shock");tick(2.6);
        assert.equal(v.phase,"judge");
        if(bad==="ignore")tick(4);
        else{
          Watch.press(v,noop);assert.equal(v.phase,"defend");
          Watch.press(v,noop);Watch.release(v,noop);
        }
      }
    }
    assert.equal(v.phase,"resist",bad);assert.equal(v.chances,2);
    if(bad==="early"){
      tick(.5);for(let i=0;i<v.count;i++)Watch.press(v,noop);
      assert.equal(v.phase,"sealed");assert.equal(v.index,0);assert.equal(v.saved,0);
    }else{
      tick(3);assert.equal(v.phase,"breach");tick(2);assert.equal(v.phase,"lost");
    }
  }
});

const Night=require("./naoNight.js");
test("Full anxiety gives a brief chance to calm down, never a free escape",()=>{
  for(const soft of [true,false]){
    const v=NaoLift.begin(naoSeed(32),soft);
    NaoLift.skip(v);
    NaoLift.tick(v,32);
    assert.equal(v.phase,"visit");
    assert.equal(v.fear,1);
    NaoLift.tick(v,2);
    assert.equal(v.phase,"breach");
    assert.ok(v.panicked);
  }
});
test("The night route uses observed silhouettes, a few jams, and thread holds without script prompts",()=>{
  for(let i=1;i<=7;i++){
    const engine=Night.chapter(i);
    for(let seed=1;seed<=100;seed++){
      const line=Night.route(i,naoSeed(seed));
      assert.equal(line.filter(c=>c.people).length,engine.goal);
      assert.ok(line.filter(c=>c.jam).length<=(i===5?2:1));
      assert.equal(line.some(c=>c.cord),[4,6,7].includes(i));
      if(i===4)assert.equal(line.at(-1).actors[0].child,true);
      for(const c of line){
        if(i===2||i===7)assert.equal(c.knocks,c.people?3:4);
        if(i===3)assert.equal(c.masked,!c.people);
        assert.ok(!c.steps&&!c.trials);
        for(const a of c.actors){
          assert.equal(a.path.sample(a.start).left,16);
          assert.equal(a.path.sample(a.at).left,0);
        }
      }
    }
  }
});
test("All seven return journeys can be cleared by observing the landing and following the thread",()=>{
  const noop=()=>{};
  for(let i=1;i<=7;i++){
    const engine=Night.chapter(i);
    for(let seed=0;seed<60;seed++){
      const v=engine.begin(naoSeed(seed),seed%2===0);
      const dt=[.016,.033,.05][seed%3];
      engine.skip(v,noop);
      let hand=0,change=0;
      while(v.age<245&&v.phase!=="ending"&&v.phase!=="lost"){
        const c=v.call;
        if(v.phase==="landing"&&v.time>=v.listen+.45)engine.press(v,noop,c.knocks!==4);
        if(v.phase==="visit"){
          if(Night.pulling(v)){
            const side=c.cord.turns[c.cord.index];
            if(side!==hand){engine.release(v);hand=side;change=v.age+.41}
            if(v.age>=change&&!v.hand)engine.press(v,noop,side<0);
          }else if(c.people?v.crossed&&v.elapsed>=c.actors[0].at+.48:v.time>=3.2){
            engine.release(v);engine.press(v,noop);
          }
        }else if(v.phase==="struggle"&&v.rest===0&&Math.floor(v.time*4)>Math.floor((v.time-dt)*4))engine.press(v,noop);
        engine.tick(v,dt,noop);
      }
      assert.equal(v.phase,"ending",i+" / "+seed);
      assert.equal(v.saved,engine.goal);
      engine.skip(v,noop);assert.equal(v.phase,"done");
    }
  }
});
test("A wrong hand stalls the pull, cancellation releases the cord, and a pursuer still arrives",()=>{
  const m=Night.chapter(6),v=m.begin(naoSeed(390)),noop=()=>{};
  m.skip(v,noop);m.tick(v,2,noop);
  const c=v.call.cord,left=c.turns[0]<0;
  m.press(v,noop,!left);m.tick(v,1,noop);assert.equal(c.progress,0);
  m.press(v,noop,left);m.tick(v,1,noop);m.release(v);
  const dist=c.progress;assert.ok(dist>0);
  m.tick(v,1,noop);assert.equal(c.progress,dist);
  m.tick(v,28,noop);assert.equal(v.phase,"breach");
});
test("Fleeing every landing cannot complete the return to Kuroda",()=>{
  const m=Night.chapter(1),v=m.begin(naoSeed(31)),noop=()=>{};
  m.skip(v,noop);
  for(let n=0;n<4000&&!v.abandoned;n++){
    if(v.phase==="visit"&&v.open===1||v.phase==="struggle"&&!v.rest)m.press(v,noop);
    m.tick(v,.033,noop);
  }
  assert.equal(v.saved,0);assert.ok(v.abandoned);assert.equal(v.phase,"lost");
});
test("A face at the window cannot be trusted without checking the CCTV",()=>{
  const noop=()=>{};
  for(const real of [false,true]){
    const v=Watch.begin(naoSeed(11)),tick=t=>Watch.tick(v,t,noop);
    Watch.skip(v,noop);tick(2);v.call.real=real;
    tick(1.7);tick(2);tick(2.6);
    assert.equal(v.phase,"judge");
    if(real)tick(3);else Watch.press(v,noop);
    assert.equal(v.phase,"resist");assert.equal(v.chances,2);
  }
});

test("Nao III and VIII never disclose the fourth knock via earlier switches or a shorter window",()=>{
  for(const i of [2,7]){
    const e=Night.chapter(i),noop=()=>{};
    for(const knocks of [3,4]){
      for(const choose of ["open","close","timeout"]){
        const v=e.begin(naoSeed(8));
        v.index=v.line.findIndex(c=>c.knocks===knocks);
        e.skip(v,noop);
        e.tick(v,2,noop);assert.equal(v.beats,3);
        e.press(v,noop,true);e.press(v,noop);
        assert.equal(v.phase,"landing");
        e.tick(v,.5,noop);assert.equal(v.beats,knocks);
        assert.equal(v.listen,2.48);assert.equal(v.open,0);
        if(choose==="timeout"){e.tick(v,4,noop);assert.equal(v.phase,"breach");continue}
        e.press(v,noop,choose==="open");
        if(choose==="close"){assert.equal(v.phase,"closing");assert.equal(v.saved,0)}
        else{
          e.tick(v,2,noop);
          assert.equal(v.phase,knocks===4?"breach":"visit");
        }
      }
    }
  }
});
test("Nao VI opens manually, II and IV only close, and only the child uses the rabbit",()=>{
  const noop=()=>{};
  for(const i of [1,3,5]){
    const e=Night.chapter(i),v=e.begin(naoSeed(991));
    e.skip(v,noop);e.tick(v,1,noop);
    if(i===5){
      e.press(v,noop);assert.equal(v.phase,"landing");assert.equal(v.open,0);
      e.press(v,noop,true);e.tick(v,1,noop);
    }
    assert.equal(v.open,1);
    e.press(v,noop,true);assert.ok(!v.holding);
    e.press(v,noop);assert.equal(v.phase,"closing");
  }
});
test("Legacy Nao seals survive rescoring and never inflate a rescue total",()=>{
  const data=new Map([13,5,0,10,10,10,30,13,24].map((n,i)=>["pleaseopen.nao."+(i+1),String(n)]));
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const list=[NaoLift,...[1,2,3,4,5,6,7].map(Night.chapter),Watch];
  const books=Night.journals(storage,list,NaoLift);
  assert.ok(Night.unlocked(books,8,false));
  assert.equal(books[0].best,13);assert.equal(books[8].best,24);
  assert.equal(books[6].best,null);assert.equal(books[6].cleared,true);
  books[6].finish({phase:"done",saved:1});
  assert.equal(data.get("pleaseopen.nao.7"),"30");
  assert.equal(data.get("pleaseopen.nao.night.7"),"1");
  data.set("pleaseopen.nao.2","999");
  assert.ok(!Night.unlocked(Night.journals(storage,list,NaoLift),8,false));
  assert.ok(Night.unlocked(Night.journals(undefined,list,NaoLift),8,true));
});

const NaoOdd=require("./naoOdd.js");
const naoEpisodes=[NaoLift,...[1,2,3,4,5,6,7].map(Night.chapter),Watch].map(NaoOdd.wrap);
test("All Nao incursions use four distinct localized waves with Keeper timing and accessible contacts",()=>{
  const packs=Object.values(require("./naoText.js"));
  for(const [i,e] of naoEpisodes.entries()){
    const orders=new Set();
    for(let seed=0;seed<100;seed++){
      const soft=seed%2===1,v=e.begin(naoSeed(seed),soft);
      for(const {pattern:p} of v.incursions){
        assert.equal(p.stages.length,16);
        const scenes=p.stages.filter((s,j)=>j%4===0).map(s=>s.scene);
        orders.add(scenes.join("/"));
        assert.deepEqual(new Set(scenes),new Set(NaoOdd.scenes[i]));
        assert.ok(p.budget>(soft?32:25));
        for(const s of p.stages){
          if(i===1||i===3)assert.ok(!s.open);
          for(const pack of packs)assert.ok(pack[s.scene+"Scene"]?.length);
        }
        assert.equal(p.stages.filter(s=>s.type==="beat").length,8);
      }
    }
    assert.ok(orders.size>=12);
  }
});
test("Nao pauses the encounter, rejects early presses, releases cancelled holds and punishes inaction",()=>{
  const noop=()=>{};
  for(const [i,e] of naoEpisodes.entries()){
    const v=e.begin(naoSeed(52)),event=v.incursions.shift();
    e.skip(v,noop);
    v.call=v.line[event.stop];
    v.odd=event.pattern;
    const p=v.odd;
    const x=v.time;
    e.press(v,noop);e.release(v,noop);
    assert.equal(p.mistakes,1);
    p.index=p.stages.findIndex(s=>s.type==="hold");
    p.time=p.start;
    e.press(v,noop,p.stages[p.index].open);e.tick(v,.2,noop);
    e.release(v,noop,true);
    assert.equal(p.held,null);
    assert.equal(p.mistakes,1);
    assert.equal(v.time,x);
    e.skip(v,noop);
    while(v.odd)e.tick(v,.05,noop);
    assert.equal(v.phase,"breach");
    e.tick(v,2,noop);assert.equal(v.phase,"lost",String(i));
  }
});
test("New Nao quotas reject a low score without changing existing records or seals",()=>{
  const store=new Map(naoEpisodes.map((e,i)=>["pleaseopen.nao.night."+(i+1),"0"]));
  const books=Night.journals({getItem:k=>store.get(k),setItem:()=>assert.fail()},naoEpisodes,NaoLift);
  for(const [i,e] of naoEpisodes.entries()){
    const v=e.begin(naoSeed(1));
    assert.equal(books[i].cleared,true);
    assert.ok(e.minimum/e.goal>=.75&&e.minimum<=e.goal);
    v.saved=e.minimum-1;
    v.phase="ending";
    e.tick(v,.033,()=>{});
    assert.equal(v.phase,"lost");
    books[i].finish(v);
    assert.equal(books[i].best,0);
  }
  assert.ok(Night.unlocked(books,8,false));
});
test("All nine playable Nao routes finish with both interruptions, including the single continuous rescue in VII",()=>{
  const noop=()=>{};
  for(const [i,e] of naoEpisodes.entries())for(let seed=0;seed<24;seed++){
    const soft=seed%2===1,v=e.begin(naoSeed(seed),soft),dt=seed%3===0?.05:.033;
    const press=left=>e.press(v,noop,left),up=()=>e.release(v,noop);
    const tap=left=>{press(left);up()};
    let previous=null,events=0,last=-1,held=false;
    e.skip(v,noop);
    while(v.age<550&&!["ending","lost"].includes(v.phase)){
      const c=v.call,p=v.odd;
      if(p){
        if(p!==previous){events++;previous=p;if(held){up();held=false}}
        const s=p.stages[p.index],t=p.time-p.start;
        if(s.type==="hold"){
          if(p.held==null&&t>=.3)press(s.open);
          if(p.held!=null&&p.time-p.held>=s.duration+.15)up();
        }else if(s.type==="beat"?p.time>=p.beat+.06:t>=.3&&v.age-last>=.18){
          tap(s.open);last=v.age;
        }
      }else if(i===8){
        if(v.phase==="judge"&&c.real&&v.time>=c.reveal+.68)tap(false);
        if(v.phase==="defend"){
          const s=v.step;
          if(s.kind==="hold"){
            if(v.held===null&&v.time>=.42)press(false);
            if(v.held!==null&&v.time-v.held>=s.mark+.18)up();
          }else if(s.kind==="beat"&&v.time>=s.mark+.18||s.kind==="tap"&&v.time>=.4+.2*v.hit)tap(false);
        }
        if(v.phase==="arrived")tap(true);
      }else if(v.phase==="landing"&&v.time>=v.listen+.45)tap(c.knocks!==4);
      else if(v.phase==="visit"){
        if(i&&Night.pulling(v)){
          const r=c.cord,sign=r.turns[r.index];
          if(held&&(!v.hand||sign!==v.hand)){up();held=false;last=v.age}
          if(!held&&!r.stuck&&v.age-last>.31){press(sign<0);held=true}
        }else if(!i&&c.type==="father"&&!v.freed){
          if(!held){press(true);held=true}
        }else if(v.time>=1.6&&v.crossed===c.people){
          if(held){up();held=false}
          tap(false);
        }
      }else if(!i&&v.phase==="travel"&&v.fear>.1&&!held){press(true);held=true}
      else if(!i&&held&&v.phase==="travel"&&v.fear<=.1){up();held=false}
      else if(v.phase==="struggle"&&!v.rest&&v.age-last>.2){tap(false);last=v.age}
      else if(v.phase==="resist"){
        const f=v.fight,s=f.rounds[f.index];
        if(!f.rest&&v.age-last>.21){
          if(!s.hold)tap(s.keys[f.hit]);
          else if(!f.down)press(true);
          else if(f.held>=s.hold+.08)up();
          last=v.age;
        }
      }
      e.tick(v,dt,noop);
    }
    assert.equal(v.phase,"ending",[i,seed,v.index,v.saved,events,v.age].join("/"));
    assert.equal(events,i===6?1:2);
    assert.ok(v.saved>=e.minimum);
    if(i===8){assert.equal(v.clock,480);assert.equal(v.saved,28)}
    e.skip(v,noop);assert.equal(v.phase,"done");
  }
});
test("Even ideal Nao inputs outlast a classic odd stop without waiting out the deadline",()=>{
  const rng=naoSeed(205),{oddEvent}=require("./odd.js");
  for(const soft of [false,true]){
    let longest=0;
    for(const location of [1,2,6])for(let n=0;n<500;n++)
      longest=Math.max(longest,oddEvent(location,soft,rng).deadline);
    for(const e of naoEpisodes)for(let n=0;n<40;n++){
      for(const {pattern:p} of e.begin(rng,soft).incursions){
        // Assume zero reaction time, simultaneous taps and the first legal
        // instant for each release and beat, ignoring all input overhead.
        const earliest=p.stages.reduce((t,s)=>t+s.pause+
          (s.type==="hold"?s.duration:s.type==="beat"?s.lead+s.tempo*s.n-p.tolerance:0),0);
        assert.ok(earliest>longest);
      }
    }
  }
});

const Home=require("./naoHome.js"),homeEpisode=NaoOdd.wrap(Home,9);
test("Nao X keeps legacy and current IX seals, ignores an unrelated old tenth key and writes only its own best",()=>{
  for(const prefix of ["pleaseopen.nao.","pleaseopen.nao.night."]){
    const data=new Map(Array.from({length:8},(_,i)=>[prefix+(i+1),"0"]));
    data.set("pleaseopen.nao.10","25");
    const storage={getItem:k=>data.get(k),setItem:(k,n)=>data.set(k,n)};
    const list=[...naoEpisodes,homeEpisode],load=()=>Night.journals(storage,list,NaoLift);
    assert.equal(Night.unlocked(load(),9,false),false);
    assert.equal(Night.unlocked(load(),9,true),true);
    data.set(prefix+9,"24");
    const before=new Map(data),books=load();
    assert.equal(Night.unlocked(books,9,false),true);
    assert.equal(books[9].cleared,false);
    books[9].finish({phase:"lost",saved:22});assert.deepEqual(data,before);
    books[9].finish({phase:"done",saved:25});before.set("pleaseopen.nao.night.10","25");
    assert.deepEqual(data,before);assert.equal(load()[9].best,25);
  }
});
test("Nao X takes 25 stops to the 50th floor with five distinct incidents in both long sequences",()=>{
  const copy=require("./homeText.js"),noop=()=>{};
  const variants=new Set();
  for(const pack of Object.values(copy)){
    for(const key of Object.keys(copy.id))assert.ok(pack[key]?.trim(),key);
    for(const scene of NaoOdd.scenes[9])assert.ok(pack[scene+"Scene"]);
  }
  assert.equal(Object.keys(copy).length,6);
  for(let seed=0;seed<64;seed++){
    const e=homeEpisode,v=e.begin(naoSeed(seed),seed%2===1);
    const dt=[.016,.033,.05][seed%3];
    const tap=left=>{e.press(v,noop,left);e.release(v,noop)};
    assert.equal(v.line.length,25);
    assert.equal(v.line.filter(c=>c.real).length,15);
    assert.equal(v.line.filter(c=>c.type==="trail").length,10);
    assert.equal(v.line.at(-1).floor,50);
    for(const {pattern:p} of v.incursions){
      assert.equal(p.stages.length,20);
      assert.deepEqual(new Set(p.stages.map(s=>s.scene)),new Set(NaoOdd.scenes[9]));
      assert.ok(p.budget>36);
      variants.add(p.stages.map(s=>s.scene).join());
    }
    e.skip(v,noop);
    let last=-1,stages=0,boards=0;
    while(v.age<500&&!["lost","ending"].includes(v.phase)){
      const p=v.odd;
      if(p){
        const s=p.stages[p.index],t=p.time-p.start,prior=p.index;
        if(s.type==="hold"){
          if(p.held==null&&t>.3)e.press(v,noop,s.open);
          if(p.held!=null&&p.time-p.held>=s.duration+.15)e.release(v,noop);
        }else if(s.type==="beat"?p.time>=p.beat+.06:t>=.3&&v.age-last>=.18){
          tap(s.open);last=v.age;
        }
        stages+=p.index-prior;
      }else if(v.phase==="look"&&v.time>=v.call.wait+.52)tap(v.call.real);
      else if(v.phase==="visit"&&v.time>=v.call.at+.42)tap(false);
      e.tick(v,dt,key=>{if(key==="board")boards++});
    }
    assert.equal(v.phase,"ending",String(seed));
    assert.equal(v.saved,25);assert.equal(v.floor,50);assert.equal(stages,40);
    assert.equal(boards,15);
    e.tick(v,22.1,noop);assert.equal(v.phase,"done");
  }
  assert.ok(variants.size>50);
});
test("Nao X blocks preloading, leaving a tenant, admitting a mimic, late closes and waiting out the ambush",()=>{
  const e=homeEpisode,noop=()=>{};
  for(const error of ["early","reject","mask","double","stall","late","odd"]){
    const v=e.begin(naoSeed(8));
    if(error==="mask"||error==="double")v.index=v.line.findIndex(c=>c.type===error);
    e.skip(v,noop);e.press(v,noop,true);
    assert.equal(v.phase,"look");
    e.tick(v,v.call.wait+.1,noop);
    if(error==="stall")e.tick(v,v.call.window,noop);
    else if(error==="odd"){
      v.odd=v.incursions.shift().pattern;
      while(v.odd)e.tick(v,.03,noop);
    }else{
      e.press(v,noop,error!=="reject");
      if(error==="early"){e.tick(v,.61,noop);e.press(v,noop)}
      if(error==="late")e.tick(v,v.call.catchAt+.1,noop);
    }
    assert.equal(v.phase,"breach",error);assert.equal(v.saved,0);
    const events=[];e.tick(v,2.7,k=>events.push(k));
    assert.equal(v.phase,"lost");assert.ok(events.includes("insideStrike"));
  }
});

const NaoSound=require("./naoSound.js");
test("Nao scores follow all twenty cuts and leave the last knocks clear",()=>{
  const lengths=[[43,18],...require("./naoReel.js").books.slice(1).map(b=>[b.intro.length,b.ending.length]),[17.4,18.5],[21.4,22]];
  for(const [i,limits] of lengths.entries()){
    for(const [j,phase] of ["intro","ending"].entries()){
      const plan=NaoSound.score(i,phase);
      assert.equal(plan.url,"assets/masih-di-sini.mp3");
      assert.ok(plan.duration<=limits[j]&&plan.duration>0);
      for(const c of plan.clips){
        assert.ok(c.at>=0&&c.offset>=0&&c.offset+c.length<=56);
        assert.ok(c.gain>0&&c.overlap+c.release<c.length);
      }
    }
    for(const phase of ["travel","visit","landing","lost","breach","done"])
      assert.equal(NaoSound.score(i,phase),null);
  }
  assert.ok(NaoSound.score(8,"ending").duration<11.4);
  assert.ok(NaoSound.score(9,"ending").duration<18.15);
  assert.equal(NaoSound.score(9,"ending").clips.at(-1).offset,NaoSound.score(0,"intro").clips[0].offset);
});

test("Nao sound2 cuts stay separated and all odd scenes use known recordings",()=>{
  const fs=require("node:fs"),{clips}=require("./audio.js");
  let end=0;
  for(const [name,[offset,length]] of Object.entries(NaoSound.clips)){
    assert.ok(offset>=end);
    assert.deepEqual(clipWindow(name),{start:offset/1000,duration:length/1000});
    end=offset+length+120;
  }
  assert.ok(Math.abs(fs.statSync(require.resolve("./"+NaoSound.bank)).size-end*12)<2400);
  const valid=new Set([...Object.keys(clips),...Object.keys(yomiClips),...Object.keys(NaoSound.clips)]);
  assert.deepEqual(new Set(Object.keys(NaoSound.waves)),new Set(NaoOdd.scenes.flat()));
  for(const [key,gain,limit,delay=0,rate=1] of Object.values(NaoSound.waves)){
    assert.ok(valid.has(key),key);
    assert.ok(gain>0&&gain<=1&&clipWindow(key,rate,limit).duration>0);
    if(key!=="embers")assert.ok(limit+delay<1.62,key);
  }
  const ending={phase:"ending"};
  assert.equal(NaoSound.accent(8,ending,"weep")[0],"sobbing");
  assert.equal(NaoSound.accent(9,ending,"cry")[0],"whimper");
  assert.equal(NaoSound.accent(0,{phase:"intro",time:12},"fire")[0],"embers");
});

test("Nao location audio cannot identify a double before the player decides",()=>{
  for(const i of [2,7])for(const knocks of [3,4]){
    const v={phase:"landing",call:{knocks}};
    for(const name of ["bell","pane","knocks","echoTap"])assert.equal(NaoSound.accent(i,v,name),undefined);
  }
  const cue=(index,real)=>NaoSound.accent(9,{phase:"look",index,call:{fire:index/24,real}},"bell");
  for(let j=0;j<25;j++)assert.deepEqual(cue(j,true),cue(j,false));
  assert.ok(cue(24,true)[1]>cue(12,true)[1]);
});

test("A late Nao theme joins the right phrase, skips stay silent and retries reuse the decoded master",async t=>{
  let finish,requests=0;
  const played=[];
  t.mock.method(globalThis,"fetch",url=>new Promise(resolve=>{
    requests++;
    finish=()=>resolve({ok:true,arrayBuffer:async()=>url});
  }));
  const gain={setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}};
  const context={
    currentTime:15,decodeAudioData:async data=>data,
    createGain:()=>({gain,connect(){},disconnect(){}}),
    createBufferSource:()=>({
      connect:g=>g,start(at,offset){played.push({at,offset,node:this})},stop(){this.ended=true}
    })
  };
  const player=createScorePlayer(context,{}),flush=()=>new Promise(resolve=>setImmediate(resolve));
  player.startNao(NaoSound.score(0,"intro"));player.sync(.87);player.stop();
  finish();await flush();assert.equal(played.length,0);
  const cut=NaoSound.score(9,"ending");
  player.startNao(cut);player.sync(14.6);await flush();
  assert.equal(played.length,1);
  assert.equal(played[0].offset,14.6-cut.clips[1].at);
  player.sync(18.15);assert.ok(played[0].node.ended);
  player.startNao(NaoSound.score(1,"intro"));await flush();
  player.stop();
  assert.ok(played.at(-1).node.ended);
  assert.equal(requests,1);
});

const Reel=require("./naoReel.js");
test("Nao II–VIII: each localized shot and every travel line has a script in all six editions",()=>{
  const base=require("./naoText.js"),fs=require("node:fs");
  const cues=new Set(["wind","breath","tap","knocks","bell","exit","call","close","fall",
    "ring","echoTap","fire","behindDad","copyVoice","strain","tape","rattle"]);
  for(const [j,name] of ["ascent","below","mirror","thread","panes","tether","knocks"].entries()){
    const i=j+1,story=require("./"+name+"Text.js"),book=Reel.books[i];
    for(const [lang,words] of Object.entries(base)){
      const lines=Reel.dialogue(i,words,story[lang],null);
      assert.equal(lines.rule,i===7?words.rule3:words["rule"+(i+1)]);
      for(const phase of ["intro","ending"]){
        const film=book[phase];
        assert.ok(film.length>=15&&film.length<=(phase==="intro"?25:30));
        assert.ok(film.shots.length>=4);
        for(const shot of film.shots){
          assert.equal(Reel.frame(i,phase,shot.start),shot);
          assert.ok(lines[shot.line]?.trim(),name+" "+lang+" "+shot.line);
          assert.ok(fs.existsSync("assets/"+shot.image+".webp"));
          for(const [at,cue] of shot.sounds)assert.ok(cues.has(cue)&&at<shot.seconds);
        }
      }
      for(const [index,key] of Object.entries(book.travel||{})){
        assert.ok(lines[key]?.trim());
        const v={chapter:i,index:+index,phase:"travel"};
        assert.equal(Reel.travel(v),key);
        assert.ok(v.index>0&&v.index<Night.route(i,naoSeed(6)).length);
        assert.ok(!Reel.travel({...v,phase:"visit"}));
      }
      if(i===1)assert.equal(new Set([0,1,2,null].map(k=>Reel.dialogue(i,words,story[lang],k).memory)).size,4);
    }
  }
});
test("Nao film sounds trigger once per cut, never after a skip or during a decision",()=>{
  for(let i=1;i<8;i++)for(const phase of ["intro","ending"]){
    const engine=Night.chapter(i),film=Reel.books[i][phase];
    const expected=film.shots.flatMap(s=>s.sounds.map(([,name])=>name));
    for(const dt of [.016,.05,.16]){
      const v=engine.begin(naoSeed(5)),events=[];
      v.phase=phase;
      while(v.time+dt<film.length)engine.tick(v,dt,x=>events.push(x));
      assert.equal(v.phase,phase);
      assert.deepEqual(events,expected);
      engine.tick(v,dt,()=>{});
      assert.equal(v.phase,phase==="ending"?"done":Night.manual(i)?"landing":"visit");
    }
    const v=engine.begin(naoSeed(3)),events=[];
    v.phase=phase;engine.skip(v,x=>events.push(x));
    assert.deepEqual(events,phase==="ending"?["cut"]:["cut","bell"]);
  }
});
test("Nao II opens on the Keeper's last ending and rejoins the same night after five seconds",()=>{
  const base=require("./naoText.js"),story=require("./ascentText.js");
  for(const [lang,words] of Object.entries(base)){
    for(const [ending,line,image,cell] of [[0,"searching","returning",0],[1,"reunion","returning",7],
        [2,"grave","nao",1],[null,"remember","returning",1]]){
      const pack=Reel.dialogue(1,words,story[lang],ending);
      const first=Reel.frame(1,"intro",0,pack.branch);
      assert.equal(pack[first.line],words[line]);
      assert.deepEqual([first.image,first.cell],[image,cell]);
      assert.equal(Reel.frame(1,"intro",5,pack.branch).line,"setup");
    }
  }
});

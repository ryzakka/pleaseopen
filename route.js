// All timings in seconds from the instant the doors start opening.
const opening = 0.94;
const closing = 0.78;
const seal = 0.56; // The gap has become too narrow to enter.
function shuffled(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function route() {
  // H = human, G = apparition, M = disguised apparition.
  const encounters = [
    "H",
    "G",
    "HH",
    "HG",
    ...shuffled(["M", "HHG", "H", "HG", "HM", "GG", "HH", "MG", "HHG"]),
  ];
  // Only the first ghost can reach the open doors. Pick a fresh subset
  // each trip, leaving disguised ghosts on their regular reveal schedule.
  const candidates = encounters.flatMap((pattern, i) =>
    /^H*G/.test(pattern) ? [i] : [],
  );
  const rushStops = new Set(
    shuffled(candidates).slice(0, 2 + Math.floor(Math.random() * 3)),
  );
  const stops = shuffled(Array.from({ length: 48 }, (_, i) => i + 2))
    .slice(0, encounters.length - 1)
    .sort((a, b) => b - a);
  stops.unshift(50);
  const halls = [0, 2, 1];
  return encounters
    .map((pattern, i) => {
      if (i >= 3)
        halls.push((halls[i - 1] + 1 + Math.floor(Math.random() * 2)) % 3);
      const difficulty = i / (encounters.length - 1);
      const skins = shuffled([0, 1, 2, 3]);
      const side = Math.random() < 0.5 ? -1 : 1;
      let at = 4.5 + Math.random() - 1.15 * difficulty;
      const actors = [...pattern].map((kind, k) => {
        const previous = at;
        if (k)
          at +=
            kind === "H"
              ? 0.85
              : seal + 1.62 - difficulty * 0.92 + Math.random() * 0.26;
        let rushAt;
        if (rushStops.has(i) && k === pattern.indexOf("G")) {
          const duration = 1.28 + Math.random() * 0.37;
          // Never start before the final human boards. Leave at least
          // 0.70 s to react in addition to the time needed to seal the gap.
          rushAt = Math.max(
            k ? previous : opening + 0.95,
            at - duration - 0.38 - Math.random() * 0.62,
          );
          at = Math.min(at, rushAt + duration);
        }
        const lane =
          pattern.length === 1 ? 0 : k === 2 ? 0 : k === 0 ? side : -side;
        return {
          kind,
          at,
          lane,
          rushAt,
          skin: skins[k],
          crawl: kind === "G" && Math.random() < 0.5,
          reveal: kind === "M" ? at - seal - 1.38 + difficulty * 0.48 : 0,
        };
      });
      return { floor: stops[i], hall: halls[i], actors };
    })
    .concat({ floor: 1, hall: 3, actors: [] });
}
if (typeof module !== "undefined") module.exports = { route, seal };

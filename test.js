// Run with: node test.js
const assert = require("assert");
const { newBoard, legal, drop, winnerAt, search } = require("./mcts.js");
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let passed = 0; const test = (n, f) => { f(); passed++; console.log("  ✓ " + n); };

test("detects horizontal, vertical and diagonal wins", () => {
  let b = newBoard(); [0, 1, 2].forEach(c => drop(b, c, 1)); const r = drop(b, 3, 1); assert.strictEqual(winnerAt(b, r, 3), 1);
  b = newBoard(); for (let i = 0; i < 3; i++) drop(b, 4, 2); assert.strictEqual(winnerAt(b, drop(b, 4, 2), 4), 2);
  b = newBoard(); drop(b, 0, 1); drop(b, 1, 2); drop(b, 1, 1); drop(b, 2, 2); drop(b, 2, 2); drop(b, 2, 1);
  drop(b, 3, 2); drop(b, 3, 2); drop(b, 3, 2); assert.strictEqual(winnerAt(b, drop(b, 3, 1), 3), 1);
});

test("takes an immediate win", () => {
  const b = newBoard(); [0, 1, 2].forEach(c => drop(b, c, 2)); [0, 1, 2].forEach(c => drop(b, c, 1));
  assert.strictEqual(search(b, 2, { iterations: 2000, rand: rng(1) }).move, 3);
});

test("blocks the opponent's immediate win", () => {
  const b = newBoard(); [1, 2, 3].forEach(c => drop(b, c, 1)); drop(b, 6, 2); drop(b, 6, 2);
  const m = search(b, 2, { iterations: 3000, rand: rng(2) }).move;
  assert.ok(m === 0 || m === 4, `played ${m}`);
});

function play(sims1, sims2, seed) {          // sims = 0 means a random player
  const b = newBoard(), r = rng(seed); let p = 1;
  for (;;) {
    const moves = legal(b); if (!moves.length) return 0;
    const sims = p === 1 ? sims1 : sims2;
    const c = sims ? search(b, p, { iterations: sims, rand: r }).move : moves[Math.floor(r() * moves.length)];
    const row = drop(b, c, p);
    if (winnerAt(b, row, c)) return p;
    p = 3 - p;
  }
}
test("beats a random player almost every time (40 games, alternating who starts)", () => {
  let wins = 0;
  for (let g = 0; g < 40; g++) wins += g % 2 ? play(0, 1000, g) === 2 : play(1000, 0, g) === 1;
  console.log(`    MCTS (1,000 sims) vs random: won ${wins}/40`);
  assert.ok(wins >= 38);
});

test("thinking more helps: 2,000 simulations vs 200 (30 games, alternating)", () => {
  const score = { strong: 0, weak: 0, draw: 0 };
  for (let g = 0; g < 30; g++) {
    const w = g % 2 ? play(200, 2000, 100 + g) : play(2000, 200, 100 + g);
    if (!w) score.draw++; else if ((w === 1) === (g % 2 === 0)) score.strong++; else score.weak++;
  }
  console.log(`    2,000 sims ${score.strong} wins · 200 sims ${score.weak} wins · ${score.draw} draws`);
  assert.ok(score.strong > score.weak * 2);
});
console.log(`\nAll ${passed} tests passed ✓`);

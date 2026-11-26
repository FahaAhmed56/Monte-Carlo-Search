const $ = id => document.getElementById(id);
const LEVELS = [100, 500, 1500, 3000, 8000, 20000];
let board, human, ai, over, busy, score = { you: 0, draw: 0, ai: 0 }, lastWin = [];

$("arrows").innerHTML = [...Array(COLS).keys()].map(c => `<button class="arrow" data-c="${c}">▼</button>`).join("");

function newGame(humanFirst) {
  board = newBoard(); human = humanFirst ? 1 : 2; ai = 3 - human; over = false; busy = false; lastWin = [];
  $("think").innerHTML = ""; render(); setStatus(humanFirst ? "Your turn: click a column" : "");
  if (!humanFirst) aiMove();
}

function render(lastCell) {
  $("board").innerHTML = board.map((row, r) => row.map((v, c) =>
    `<div class="slot" data-c="${c}"><div class="disc p${v} ${lastCell && lastCell[0] === r && lastCell[1] === c ? "drop" : ""} ${lastWin.some(([y, x]) => y === r && x === c) ? "win" : ""}"></div></div>`).join("")).join("");
  document.querySelectorAll(".arrow").forEach(a => (a.disabled = over || busy || board[0][+a.dataset.c] !== 0));
}
const setStatus = t => ($("status").textContent = t);

function winningLine(r, c) {
  const p = board[r][c];
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const line = [[r, c]];
    for (const s of [1, -1]) for (let k = 1; k < 4; k++) {
      const y = r + dr * k * s, x = c + dc * k * s;
      if (y < 0 || y >= ROWS || x < 0 || x >= COLS || board[y][x] !== p) break;
      line.push([y, x]);
    }
    if (line.length >= 4) return line;
  }
  return [];
}

function place(c, p) {
  const r = drop(board, c, p);
  if (winnerAt(board, r, c)) {
    over = true; lastWin = winningLine(r, c);
    score[p === human ? "you" : "ai"]++;
    setStatus(p === human ? "You won! 🎉 Try a higher thinking power." : "AI wins 🤖");
  } else if (!legal(board).length) { over = true; score.draw++; setStatus("Draw 🤝"); }
  $("sYou").textContent = score.you; $("sDraw").textContent = score.draw; $("sAi").textContent = score.ai;
  render([r, c]);
}

function aiMove() {
  busy = true; render(); setStatus(`AI is simulating ${(+LEVELS[$("sims").value]).toLocaleString()} games…`);
  setTimeout(() => {                                    // let the page repaint before the heavy search
    const t0 = performance.now();
    const { move, stats } = search(board, ai, { iterations: LEVELS[$("sims").value] });
    const ms = Math.round(performance.now() - t0);
    showThinking(move, stats);
    busy = false; place(move, ai);
    if (!over) setStatus(`AI played column ${move + 1} (thought for ${ms} ms). Your turn`);
  }, 40);
}

function showThinking(move, stats) {
  const byCol = Object.fromEntries(stats.map(s => [s.col, s]));
  $("think").innerHTML = [...Array(COLS).keys()].map(c => {
    const s = byCol[c];
    if (!s) return `<div class="col full"><span>col ${c + 1}</span><em>full</em></div>`;
    return `<div class="col ${c === move ? "chosen" : ""}"><span>col ${c + 1}</span>
      <div class="track"><div class="fill" style="width:${s.winRate * 100}%"></div></div>
      <em>${Math.round(s.winRate * 100)}% · ${s.visits.toLocaleString()}</em></div>`;
  }).join("");
}

function humanMove(c) {
  if (over || busy || board[0][c] !== 0) return;
  place(c, human);
  if (!over) aiMove();
}
$("arrows").addEventListener("click", e => { const b = e.target.closest(".arrow"); if (b) humanMove(+b.dataset.c); });
$("board").addEventListener("click", e => { const s = e.target.closest(".slot"); if (s) humanMove(+s.dataset.c); });
$("sims").addEventListener("input", () => ($("simsOut").textContent = LEVELS[$("sims").value].toLocaleString()));
$("newYou").addEventListener("click", () => newGame(true));
$("newAi").addEventListener("click", () => newGame(false));
newGame(true);

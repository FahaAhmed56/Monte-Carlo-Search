// Connect Four + Monte Carlo Tree Search. No DOM, so it can be tested in Node.
// Board: 6 rows x 7 columns, row 0 at the top. Cells 0 = empty, 1 = player 1, 2 = player 2.
const ROWS = 6, COLS = 7;
const newBoard = () => Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
const clone = b => b.map(r => r.slice());
const legal = b => [...Array(COLS).keys()].filter(c => b[0][c] === 0);

function drop(b, col, p) {                    // returns the row it landed in
  for (let r = ROWS - 1; r >= 0; r--) if (!b[r][col]) { b[r][col] = p; return r; }
  return -1;
}

function winnerAt(b, r, c) {                   // did the piece at (r, c) just make four in a row?
  const p = b[r][c];
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    let n = 1;
    for (const s of [1, -1]) for (let k = 1; k < 4; k++) {
      const y = r + dr * k * s, x = c + dc * k * s;
      if (y < 0 || y >= ROWS || x < 0 || x >= COLS || b[y][x] !== p) break;
      n++;
    }
    if (n >= 4) return p;
  }
  return 0;
}

// Play random moves to the end. Returns the winner (0 = draw).
function rollout(b, toMove, rand) {
  for (;;) {
    const moves = legal(b);
    if (!moves.length) return 0;
    const c = moves[Math.floor(rand() * moves.length)], r = drop(b, c, toMove);
    if (winnerAt(b, r, c)) return toMove;
    toMove = 3 - toMove;
  }
}

class Node {
  constructor(parent, move, justMoved) {
    Object.assign(this, { parent, move, justMoved, children: [], wins: 0, visits: 0, untried: null, terminal: 0 });
  }
}

/*
  One MCTS iteration has 4 phases:
   1. SELECT    – walk down the tree, picking children by UCB1 (good win rate + bonus for rarely visited)
   2. EXPAND    – add one new child move
   3. SIMULATE  – play a random game from there
   4. BACKPROP  – credit the result to every node on the path
*/
function search(board, toMove, { iterations = 3000, rand = Math.random, c = 1.4 } = {}) {
  const root = new Node(null, null, 3 - toMove);
  root.untried = legal(board);
  for (let it = 0; it < iterations; it++) {
    const b = clone(board);
    let node = root;
    while (!node.terminal && !node.untried.length && node.children.length) {                // 1. select
      const logN = Math.log(node.visits);
      node = node.children.reduce((best, ch) => {
        const u = ch.wins / ch.visits + c * Math.sqrt(logN / ch.visits);
        return u > best.u ? { n: ch, u } : best;
      }, { n: null, u: -Infinity }).n;
      drop(b, node.move, node.justMoved);
    }
    let result;
    if (node.terminal) result = node.terminal === 3 ? 0 : node.terminal;
    else if (node.untried.length) {                                                          // 2. expand
      const i = Math.floor(rand() * node.untried.length), move = node.untried.splice(i, 1)[0];
      const mover = 3 - node.justMoved, r = drop(b, move, mover);
      const child = new Node(node, move, mover);
      child.untried = legal(b);
      const w = winnerAt(b, r, move);
      if (w) child.terminal = w; else if (!child.untried.length) child.terminal = 3;          // 3 = draw
      node.children.push(child); node = child;
      result = child.terminal ? (child.terminal === 3 ? 0 : child.terminal) : rollout(b, 3 - mover, rand);   // 3. simulate
    } else result = 0;
    for (let n = node; n; n = n.parent) {                                                    // 4. backpropagate
      n.visits++;
      n.wins += result === 0 ? 0.5 : result === n.justMoved ? 1 : 0;
    }
  }
  // Final choice: the most-visited move (more robust than the highest win rate)
  const stats = root.children.map(ch => ({ col: ch.move, visits: ch.visits, winRate: ch.wins / ch.visits }));
  const best = stats.reduce((a, s) => (s.visits > a.visits ? s : a), stats[0]);
  return { move: best.col, stats };
}

if (typeof module !== "undefined") module.exports = { ROWS, COLS, newBoard, clone, legal, drop, winnerAt, search };

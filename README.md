# 🔴 Connect Four vs Monte Carlo Tree Search 🟡

A Connect Four AI using **Monte Carlo Tree Search (MCTS)**, the search algorithm behind **AlphaGo**.
Instead of examining every possible future (impossible here: Connect Four has about 4.5 trillion positions), it **plays thousands of random games from the current position** and learns which moves tend to win.
Plain HTML and JavaScript, no libraries.

| Mid-game: the AI's estimate for each column | The AI finds the win |
|---|---|
| ![thinking](screenshots/thinking.png) | ![game over](screenshots/game_over.png) |

## Run it
Open `index.html` in your browser. Run the tests with `node test.js`.

Use the **thinking power** slider (100 → 20,000 simulated games per move) to make it weaker or stronger.

## Results (from the tests)
| Match | Result |
|---|---|
| MCTS (1,000 simulations) vs random moves, 40 games | **won 40 / 40** |
| MCTS 2,000 simulations vs MCTS 200, 30 games | **27 wins** vs 3 wins: more thinking = stronger |
| Takes an immediate win / blocks yours | ✅ / ✅ |

## How MCTS works
Each simulation has 4 steps, repeated thousands of times per move:

1. **Select:** walk down the tree of moves explored so far, choosing by **UCB1**: `win rate + 1.4 × √(ln(parent visits) / visits)`. This balances moves that look good with moves that haven't been tried much (the same explore/exploit idea as the bandit project).
2. **Expand:** add one new move to the tree.
3. **Simulate:** play random moves until the game ends.
4. **Backpropagate:** record the result (win 1, draw ½, loss 0) in every move on the path.

Over time, promising moves get explored more and their win estimates get more accurate. The AI plays the **most-visited** move, which is more reliable than the one with the highest win rate on few samples.

**vs minimax (the Tic-Tac-Toe project):** minimax must examine every line, which is fine for Tic-Tac-Toe's ~550,000 positions but not for Connect Four or Go. MCTS needs no hand-written scoring rules and can stop at any time with its best guess so far.

## Files
```
index.html, style.css   # board, slider, thinking panel
mcts.js                 # Connect Four rules + MCTS (no DOM)
app.js                  # game flow, animation, thinking display
test.js                 # 5 tests incl. 70 full games
screenshots/
```

## License
MIT

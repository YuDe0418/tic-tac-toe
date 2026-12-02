// 使用位元遮罩獨立判定三連線，交叉檢查正式遊戲的判定函式。
const assert = require("node:assert/strict");
const {outcome,bestMoves} = require("../script.js");
const masks = [7,56,448,73,146,292,273,84];
const board = Array(9).fill("");
function reference() {
  for (const player of ["X","O"]) {
    const bits = board.reduce((acc,p,i) => p === player ? acc | (1 << i) : acc,0);
    if (masks.some(mask => (bits & mask) === mask)) return player;
  }
  return board.includes("") ? null : "draw";
}
function verify(perfect) {
  const totals = {X:0,O:0,draw:0};
  function walk(turn) {
    const result = reference();
    assert.equal(outcome(board)?.winner ?? null,result);
    if (result) {
      totals[result]++;
      return;
    }
    const empty = board.map((p,i) => p ? -1 : i).filter(i => i >= 0);
    const moves = perfect && turn === "O" ? bestMoves(board) : empty;
    assert.ok(moves.length && moves.every(i => empty.includes(i)));
    for (const i of moves) {
      board[i] = turn;
      walk(turn === "X" ? "O" : "X");
      board[i] = "";
    }
  }
  walk("X");
  return totals;
}
assert.deepEqual(verify(false),{X:131184,O:77904,draw:46080});
const totals = verify(true);
assert.equal(totals.X,0);
console.log("已驗證全部合法終局。玩家任意落子、電腦採最佳落子時",totals);

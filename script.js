"use strict";
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function outcome(board) {
  const line = lines.find(([a,b,c]) => board[a] && board[a] === board[b] && board[b] === board[c]);
  if (line) return {winner: board[line[0]], line};
  return board.includes("") ? null : {winner: "draw"};
}

// 以 O 的角度評分。剩餘空格讓電腦優先把握較快的勝局。
function minimax(board, turn) {
  const result = outcome(board);
  if (result) {
    const weight = 1 + board.filter(cell => !cell).length;
    return result.winner === "O" ? weight : result.winner === "X" ? -weight : 0;
  }
  let best = turn === "O" ? -Infinity : Infinity;
  for (let i = 0; i < board.length; i++) {
    if (board[i]) continue;
    board[i] = turn;
    const score = minimax(board, turn === "O" ? "X" : "O");
    board[i] = "";
    best = turn === "O" ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function bestMoves(board) {
  let best = -Infinity;
  const choices = [];
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = "O";
    const score = minimax(board, "X");
    board[i] = "";
    if (score > best) {
      choices.length = 0;
      best = score;
    }
    if (score === best) choices.push(i);
  }
  return choices;
}

function startGame() {
  const $ = id => document.getElementById(id);
  const grid = $("grid"), status = $("status"), trace = $("trace");
  const board = Array(9).fill("");
  let phase = "X", timer;
  const key = "1142942-HW06.scores";
  let scores = {X: 0, O: 0, draw: 0};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const name of Object.keys(scores)) {
      if (Number.isSafeInteger(saved?.[name]) && saved[name] >= 0) scores[name] = saved[name];
    }
  } catch { /* 儲存空間不可用時，仍可在本次遊戲累計。 */ }

  function showScores(save = false) {
    for (const [name,id] of [["X","xScore"],["O","oScore"],["draw","dScore"]]) {
      $(id).textContent = String(scores[name]).padStart(2,"0");
    }
    if (save) {
      try { localStorage.setItem(key, JSON.stringify(scores)); } catch { /* 保留本次戰績 */ }
    }
  }

  // 以瀏覽器即時合成音色，離線遊玩也有完整音樂及音效。
  let context, musicTimer, musicOn = false, soundOn = true;
  function unlock() {
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") context.resume().catch(() => {});
    } catch { /* 沒有音訊裝置時照常進行對局 */ }
  }
  function tone(hz, length, volume, delay = 0, shape = "sine") {
    if (!context) return;
    const osc = context.createOscillator(), amp = context.createGain();
    const t = context.currentTime + delay;
    osc.type = shape;
    osc.frequency.value = hz;
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime(volume,t+.015);
    amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(amp).connect(context.destination);
    osc.start(t);
    osc.stop(t+length);
    osc.onended = () => { osc.disconnect(); amp.disconnect(); };
  }
  $("music").onclick = () => {
    unlock();
    musicOn = !musicOn;
    $("music").setAttribute("aria-pressed", String(musicOn));
    clearInterval(musicTimer);
    if (musicOn) {
      const notes = [130.81,196,261.63,233.08,103.83,155.56,207.65,196];
      let beat = 0;
      const play = () => tone(notes[beat++ % notes.length], .36, .04);
      play();
      musicTimer = setInterval(play, 395);
    }
  };
  $("sound").onclick = () => {
    unlock();
    soundOn = !soundOn;
    $("sound").setAttribute("aria-pressed", String(soundOn));
    if (soundOn) tone(660,.12,.06);
  };
  const cells = board.map((_,i) => {
    const button = document.createElement("button");
    button.className = "cell";
    button.onclick = () => {
      if (phase !== "X" || board[i]) return;
      unlock();
      place(i,"X");
    };
    grid.append(button);
    return button;
  });

  function sync() {
    cells.forEach((cell,i) => {
      cell.disabled = phase !== "X" || Boolean(board[i]);
      cell.setAttribute("aria-label", `第 ${Math.floor(i/3)+1} 列，第 ${i%3+1} 欄，${board[i] || "空格"}`);
    });
    status.classList.toggle("think",phase === "O");
  }
  function burst(i, player, count) {
    for (let j = 0; j < count; j++) {
      const p = document.createElement("i");
      p.className = "spark";
      const angle = 2*Math.PI*j/count, distance = 18+Math.random()*27;
      p.style.setProperty("--dx", Math.cos(angle)*distance+"px");
      p.style.setProperty("--dy", Math.sin(angle)*distance+"px");
      p.style.setProperty("--spark", player === "X" ? "var(--cyan)" : "var(--pink)");
      p.onanimationend = () => p.remove();
      cells[i].append(p);
    }
  }
  function finish(result) {
    phase = "end";
    const {winner,line} = result;
    scores[winner]++;
    showScores(true);
    if (line) {
      status.textContent = winner === "O" ? "電腦獲勝" : "你獲勝了！";
      const stroke = document.createElementNS("http://www.w3.org/2000/svg","line");
      [line[0],line[2]].forEach((index,k) => {
        stroke.setAttribute("x"+(k+1),50+100*(index%3));
        stroke.setAttribute("y"+(k+1),50+100*Math.floor(index/3));
      });
      stroke.setAttribute("pathLength","1");
      stroke.setAttribute("stroke",winner === "X" ? "var(--cyan)" : "var(--pink)");
      trace.append(stroke);
      line.forEach(i => burst(i,winner,16));
    } else {
      status.textContent = "平手！";
      grid.classList.add("draw");
    }
    if (soundOn) {
      const melody = line ? [392,494,587,784] : [392,349,392];
      melody.forEach((hz,i) => tone(hz,.24,.06,.12+i*.1,"triangle"));
    }
  }
  function place(i,player) {
    board[i] = player;
    const mark = document.createElement("span");
    mark.className = "mark "+player;
    cells[i].append(mark);
    burst(i,player,8);
    if (soundOn) tone(player === "X" ? 620 : 370,.13,.07,0,"triangle");
    const result = outcome(board);
    if (result) finish(result);
    else if (player === "X") {
      phase = "O";
      status.textContent = "電腦思考中…";
      timer = setTimeout(() => {
        const choices = bestMoves(board);
        place(choices[Math.floor(Math.random()*choices.length)],"O");
      },630);
    } else {
      phase = "X";
      status.textContent = "輪到你落子";
    }
    sync();
  }
  $("reset").onclick = () => {
    // 取消舊局等待中的電腦回合，避免新棋盤出現上一局的 O。
    clearTimeout(timer);
    phase = "X";
    board.fill("");
    cells.forEach(cell => cell.replaceChildren());
    trace.replaceChildren();
    grid.classList.remove("resetting","draw");
    void grid.offsetWidth;
    grid.classList.add("resetting");
    status.textContent = "輪到你落子";
    sync();
  };
  $("clear").onclick = () => {
    scores = {X:0,O:0,draw:0};
    showScores(true);
  };
  sync();
  showScores();
}
if (typeof document !== "undefined") startGame();
if (typeof module !== "undefined" && module.exports) module.exports = {outcome,bestMoves};

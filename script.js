/* =========================================================
   script.js
   All JavaScript logic for 3D Hanoi Tower Game

   Features:
   1. Use arrays as the main data structure for three pegs.
   2. Use an object to save the game state.
   3. Use push() / pop() to transfer disks.
   4. Use slice() to clone state for reset, history snapshots and undo.
   5. Use forEach() to render disks, clear DOM, bind events.
   6. Use map() / filter() to get top disk, legal moves, hints.
   7. Validate Hanoi tower rules.
   8. Count moves.
   9. Detect victory.
   10. Generate auto-solution steps using recursion algorithm.
   11. Use async / await + setTimeout for delayed auto-solving.
   12. Ignore player clicks during auto-solving.

   New:
   1. Sound effects:
      - Default mute.
      - Click "Sound: Off / On" to toggle.
      - Use Web Audio API to generate tones.
      - Different sounds for valid move, invalid move, victory, undo.

   2. Undo function:
      - Add "Undo" button.
      - Save history before each valid move.
      - Restore to previous state after undo.
      - Move count also restored after undo.
      - Cannot undo during auto-solving.
      - Clicks are ignored during auto-solving.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =======================================================
     1. Get DOM elements
  ======================================================= */

  const boardEl = document.querySelector("#board");
  const towerEls = Array.from(document.querySelectorAll(".tower"));
  const stackEls = Array.from(document.querySelectorAll(".stack"));

  const diskCountInput = document.querySelector("#diskCount");
  const diskCountNumber = document.querySelector("#diskCountNumber");

  const resetBtn = document.querySelector("#resetBtn");
  const autoBtn = document.querySelector("#autoBtn");
  const undoBtn = document.querySelector("#undoBtn");
  const soundBtn = document.querySelector("#soundBtn");

  const moveCountEl = document.querySelector("#moveCount");
  const minMoveEl = document.querySelector("#minMove");
  const selectedDiskEl = document.querySelector("#selectedDisk");
  const messageEl = document.querySelector("#message");

  /* =======================================================
     2. Game state object
  ======================================================= */

  const game = {
    diskCount: 5,

    pegs: {
      A: [],
      B: [],
      C: []
    },

    initialPegs: {
      A: [],
      B: [],
      C: []
    },

    selected: null,

    moves: 0,
    isSolving: false,
    isWin: false,

    delay: 650,

    labels: {
      A: "A",
      B: "B",
      C: "C"
    },

    history: [],

    soundEnabled: false,
    audioContext: null
  };

  /* =======================================================
     3. Web Audio API sound effects
  ======================================================= */

  function getAudioContext() {
    if (!game.audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) {
        return null;
      }

      game.audioContext = new AudioContextClass();
    }

    return game.audioContext;
  }

  async function ensureAudioReady() {
    const audioContext = getAudioContext();

    if (!audioContext) {
      return null;
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    return audioContext;
  }

  function playTone(frequency, startTime, duration, type = "sine", volume = 0.12) {
    if (!game.soundEnabled) return;

    const audioContext = getAudioContext();

    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  }

  function playSound(name) {
    if (!game.soundEnabled) return;

    const audioContext = getAudioContext();

    if (!audioContext) return;

    const now = audioContext.currentTime;

    if (name === "valid") {
      playTone(520, now, 0.08, "sine", 0.1);
      playTone(760, now + 0.08, 0.1, "sine", 0.1);
    }

    if (name === "invalid") {
      playTone(180, now, 0.12, "sawtooth", 0.1);
      playTone(140, now + 0.1, 0.14, "sawtooth", 0.09);
    }

    if (name === "win") {
      playTone(523.25, now, 0.12, "triangle", 0.12);
      playTone(659.25, now + 0.12, 0.12, "triangle", 0.12);
      playTone(783.99, now + 0.24, 0.12, "triangle", 0.12);
      playTone(1046.5, now + 0.36, 0.22, "triangle", 0.13);
    }

    if (name === "undo") {
      playTone(660, now, 0.09, "square", 0.08);
      playTone(440, now + 0.09, 0.12, "square", 0.08);
    }
  }

  async function toggleSound() {
    game.soundEnabled = !game.soundEnabled;

    if (game.soundEnabled) {
      await ensureAudioReady();
      soundBtn.textContent = "Sound: On";
      setMessage("Sound enabled.", "normal");
      playSound("valid");
    } else {
      soundBtn.textContent = "Sound: Off";
      setMessage("Sound disabled.", "normal");
    }
  }

  /* =======================================================
     4. Utility functions
  ======================================================= */

  function sleep(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  function getMinMoves(n) {
    return Math.pow(2, n) - 1;
  }

  function getPegArray(pegName) {
    return game.pegs[pegName];
  }

  function getTopDisk(pegName) {
    const peg = getPegArray(pegName);

    if (peg.length === 0) {
      return null;
    }

    return peg[peg.length - 1];
  }

  function isTopDisk(pegName, disk) {
    return getTopDisk(pegName) === disk;
  }

  function clearSelection() {
    game.selected = null;
  }

  function setMessage(text, type = "normal") {
    messageEl.textContent = text;
    messageEl.className = "message";

    if (type === "normal") {
      messageEl.classList.add("normal");
    }

    if (type === "warning") {
      messageEl.classList.add("warning");
    }

    if (type === "success") {
      messageEl.classList.add("success", "win");
    }
  }

  function setControlsDisabled(disabled) {
    diskCountInput.disabled = disabled;
    diskCountNumber.disabled = disabled;
    resetBtn.disabled = disabled;
    autoBtn.disabled = disabled;

    /*
      Cannot undo during auto-solving.
    */
    undoBtn.disabled = disabled;

    /*
      Sound button is not disabled, allowing toggling sound during auto-solving.
    */
  }

  function markInvalidPeg(pegName) {
    const tower = document.querySelector(`.tower[data-peg="${pegName}"]`);

    if (!tower) return;

    tower.classList.remove("invalid");

    void tower.offsetWidth;

    tower.classList.add("invalid");

    setTimeout(() => {
      tower.classList.remove("invalid");
    }, 500);
  }

  function updateStats() {
    moveCountEl.textContent = String(game.moves);
    minMoveEl.textContent = String(getMinMoves(game.diskCount));

    if (game.selected) {
      selectedDiskEl.textContent = `Disk ${game.selected.disk} / ${game.selected.peg}`;
    } else {
      selectedDiskEl.textContent = "None";
    }

    undoBtn.disabled = game.isSolving || game.history.length === 0;
  }

  /* =======================================================
     5. Array method section
  ======================================================= */

  function cloneCurrentPegs() {
    return {
      A: game.pegs.A.slice(),
      B: game.pegs.B.slice(),
      C: game.pegs.C.slice()
    };
  }

  function restoreFromInitialPegs() {
    game.pegs = {
      A: game.initialPegs.A.slice(),
      B: game.initialPegs.B.slice(),
      C: game.initialPegs.C.slice()
    };
  }

  function getAllPegNames() {
    return Object.keys(game.pegs);
  }

  function getTopDiskInfoList() {
    return getAllPegNames().map((pegName) => {
      return {
        peg: pegName,
        disk: getTopDisk(pegName)
      };
    });
  }

  function getMovableTopDisks() {
    return getTopDiskInfoList().filter((item) => {
      return item.disk !== null;
    });
  }

  function getValidTargetsForSelected() {
    if (!game.selected) return [];

    const fromPeg = game.selected.peg;

    return getAllPegNames().filter((toPeg) => {
      return canMoveDisk(fromPeg, toPeg);
    });
  }

  function buildHintText() {
    const movable = getMovableTopDisks();

    const movableText = movable
      .map((item) => {
        return `${item.peg} top disk ${item.disk}`;
      })
      .join(", ");

    if (!game.selected) {
      return `Currently selectable: ${movableText || "none"}`;
    }

    const targets = getValidTargetsForSelected();

    const targetText = targets
      .map((pegName) => {
        return pegName;
      })
      .join(", ");

    return `Selected disk ${game.selected.disk}, can move to: ${targetText || "no valid target"}`;
  }

  /* =======================================================
     6. Undo history functions
  ======================================================= */

  function saveHistorySnapshot() {
    game.history.push({
      pegs: cloneCurrentPegs(),
      moves: game.moves,
      selected: game.selected ? { ...game.selected } : null,
      isWin: game.isWin
    });
  }

  function clearHistory() {
    game.history = [];
  }

  function undoMove() {
    if (game.isSolving) return;

    if (game.history.length === 0) {
      setMessage("No steps to undo.", "warning");
      playSound("invalid");
      return;
    }

    const snapshot = game.history.pop();

    game.pegs = {
      A: snapshot.pegs.A.slice(),
      B: snapshot.pegs.B.slice(),
      C: snapshot.pegs.C.slice()
    };

    game.moves = snapshot.moves;
    game.selected = null;
    game.isWin = snapshot.isWin;

    if (!game.isWin) {
      boardEl.classList.remove("win", "victory", "is-win");
    }

    setMessage(`Undone one step, move count restored to ${game.moves}.`, "normal");

    playSound("undo");

    render();
  }

  /* =======================================================
     7. Initialization and reset
  ======================================================= */

  function createInitialPegs(count) {
    const pegs = {
      A: [],
      B: [],
      C: []
    };

    for (let disk = count; disk >= 1; disk -= 1) {
      pegs.A.push(disk);
    }

    return pegs;
  }

  function normalizeDiskCount(value) {
    let count = Number(value);

    if (Number.isNaN(count)) {
      count = 5;
    }

    count = Math.round(count);
    count = Math.max(1, Math.min(10, count));

    return count;
  }

  function resetGame(count = 5) {
    game.diskCount = normalizeDiskCount(count);
    game.pegs = createInitialPegs(game.diskCount);

    game.initialPegs = {
      A: game.pegs.A.slice(),
      B: game.pegs.B.slice(),
      C: game.pegs.C.slice()
    };

    game.selected = null;
    game.moves = 0;
    game.isSolving = false;
    game.isWin = false;

    clearHistory();

    boardEl.classList.remove("win", "victory", "is-win");

    diskCountInput.value = String(game.diskCount);
    diskCountNumber.value = String(game.diskCount);

    setControlsDisabled(false);

    setMessage(
      `Board reset: ${game.diskCount} disks on A, moves = 0.`,
      "normal"
    );

    render();
  }

  function resetToInitialSnapshot() {
    restoreFromInitialPegs();

    game.selected = null;
    game.moves = 0;
    game.isSolving = false;
    game.isWin = false;

    clearHistory();

    boardEl.classList.remove("win", "victory", "is-win");

    setControlsDisabled(false);

    setMessage(
      `Restored initial board: ${game.diskCount} disks on A, moves = 0.`,
      "normal"
    );

    render();
  }

  /* =======================================================
     8. DOM rendering
  ======================================================= */

  function render() {
    stackEls.forEach((stackEl) => {
      stackEl.innerHTML = "";
    });

    getAllPegNames().forEach((pegName) => {
      const peg = game.pegs[pegName];
      const stackEl = document.querySelector(`.stack[data-peg="${pegName}"]`);

      if (!stackEl) return;

      peg.forEach((disk, index) => {
        const diskEl = document.createElement("button");

        diskEl.type = "button";
        diskEl.className = `disk disk-${disk}`;
        diskEl.dataset.disk = String(disk);
        diskEl.dataset.peg = pegName;
        diskEl.textContent = String(disk);

        const widthPercent = 34 + disk * 6.5;
        diskEl.style.setProperty("--disk-width", `${Math.min(widthPercent, 100)}%`);
        diskEl.style.setProperty("--level", String(index + 1));

        if (isTopDisk(pegName, disk)) {
          diskEl.classList.add("top", "is-top");
        } else {
          diskEl.classList.add("locked", "is-locked");
        }

        if (
          game.selected &&
          game.selected.peg === pegName &&
          game.selected.disk === disk
        ) {
          diskEl.classList.add("selected", "is-selected");
        }

        if (game.isSolving && isTopDisk(pegName, disk)) {
          diskEl.classList.add("auto-moving", "solving");
        }

        diskEl.addEventListener("click", (event) => {
          event.stopPropagation();
          handleDiskClick(pegName, disk);
        });

        stackEl.appendChild(diskEl);
      });
    });

    updateStats();
  }

  /* =======================================================
     9. Hanoi rules validation and move logic
  ======================================================= */

  function canMoveDisk(fromPeg, toPeg) {
    if (fromPeg === toPeg) return false;

    const from = getPegArray(fromPeg);
    const to = getPegArray(toPeg);

    if (from.length === 0) return false;

    const movingDisk = from[from.length - 1];
    const targetTopDisk = to.length > 0 ? to[to.length - 1] : null;

    if (targetTopDisk !== null && movingDisk > targetTopDisk) {
      return false;
    }

    return true;
  }

  function explainInvalidMove(fromPeg, toPeg) {
    if (fromPeg === toPeg) {
      return "Invalid move: cannot move to the same peg.";
    }

    const from = getPegArray(fromPeg);
    const to = getPegArray(toPeg);

    if (from.length === 0) {
      return `Invalid move: no disk on ${fromPeg}.`;
    }

    const movingDisk = from[from.length - 1];
    const targetDisk = to.length > 0 ? to[to.length - 1] : null;

    if (targetDisk !== null && movingDisk > targetDisk) {
      return `Invalid move: larger disk ${movingDisk} cannot be placed on smaller disk ${targetDisk}.`;
    }

    return "Invalid move.";
  }

  function moveDisk(fromPeg, toPeg, options = {}) {
    const {
      silent = false,
      saveHistory = true,
      playMoveSound = true
    } = options;

    if (!canMoveDisk(fromPeg, toPeg)) {
      if (!silent) {
        setMessage(explainInvalidMove(fromPeg, toPeg), "warning");
        markInvalidPeg(toPeg);
        playSound("invalid");
      }

      return false;
    }

    /*
      Save history before each valid move.
      Pass saveHistory:false during auto-solving, so auto-solving does not generate undoable history.
    */
    if (saveHistory) {
      saveHistorySnapshot();
    }

    const from = getPegArray(fromPeg);
    const to = getPegArray(toPeg);

    const movingDisk = from.pop();
    to.push(movingDisk);

    game.moves += 1;
    clearSelection();

    if (!silent) {
      setMessage(
        `Valid move: disk ${movingDisk} from ${fromPeg} to ${toPeg}, moves +1. ${buildHintText()}`,
        "normal"
      );
    }

    if (playMoveSound) {
      playSound("valid");
    }

    render();
    checkWin();

    return true;
  }

  function checkWin() {
    if (game.pegs.C.length === game.diskCount) {
      const alreadyWin = game.isWin;

      game.isWin = true;
      game.selected = null;

      boardEl.classList.add("win", "victory", "is-win");

      setMessage(
        `Victory! All ${game.diskCount} disks moved to C. Total moves: ${game.moves}.`,
        "success"
      );

      if (!alreadyWin) {
        playSound("win");
      }

      render();

      return true;
    }

    return false;
  }

  /* =======================================================
     10. Player event handling
  ======================================================= */

  function handleDiskClick(pegName, disk) {
    /*
      During auto-solving, disk clicks are ignored.
    */
    if (game.isSolving) return;
    if (game.isWin) return;

    if (!isTopDisk(pegName, disk)) {
      setMessage("Only the top disk of each peg can be selected.", "warning");
      markInvalidPeg(pegName);
      playSound("invalid");
      return;
    }

    game.selected = {
      peg: pegName,
      disk
    };

    setMessage(buildHintText(), "normal");

    render();
  }

  function handleTowerClick(pegName) {
    /*
      During auto-solving, peg clicks are ignored.
    */
    if (game.isSolving) return;
    if (game.isWin) return;

    if (!game.selected) {
      setMessage(`Please select a top disk first. ${buildHintText()}`, "warning");
      markInvalidPeg(pegName);
      playSound("invalid");
      return;
    }

    const fromPeg = game.selected.peg;
    const toPeg = pegName;

    moveDisk(fromPeg, toPeg);
  }

  towerEls.forEach((towerEl) => {
    towerEl.addEventListener("click", () => {
      const pegName = towerEl.dataset.peg;
      handleTowerClick(pegName);
    });
  });

  resetBtn.addEventListener("click", () => {
    if (game.isSolving) return;
    resetToInitialSnapshot();
  });

  undoBtn.addEventListener("click", () => {
    if (game.isSolving) return;
    undoMove();
  });

  soundBtn.addEventListener("click", () => {
    toggleSound();
  });

  diskCountInput.addEventListener("change", () => {
    if (game.isSolving) return;

    const count = normalizeDiskCount(diskCountInput.value);
    resetGame(count);
  });

  diskCountInput.addEventListener("input", () => {
    diskCountNumber.value = diskCountInput.value;
  });

  diskCountNumber.addEventListener("change", () => {
    if (game.isSolving) return;

    const count = normalizeDiskCount(diskCountNumber.value);
    resetGame(count);
  });

  diskCountNumber.addEventListener("input", () => {
    diskCountInput.value = diskCountNumber.value;
  });

  autoBtn.addEventListener("click", async () => {
    if (game.isSolving) return;

    await startAutoSolve();
  });

  /* =======================================================
     11. Auto solving
  ======================================================= */

  function generateHanoiMoves(n, fromPeg, auxPeg, toPeg, result = []) {
    if (n <= 0) {
      return result;
    }

    generateHanoiMoves(n - 1, fromPeg, toPeg, auxPeg, result);

    result.push({
      from: fromPeg,
      to: toPeg
    });

    generateHanoiMoves(n - 1, auxPeg, fromPeg, toPeg, result);

    return result;
  }

  async function startAutoSolve() {
    resetGame(game.diskCount);

    game.isSolving = true;
    clearSelection();
    clearHistory();
    setControlsDisabled(true);

    setMessage(
      `Auto-solving started: clicks ignored, undo unavailable. Moving ${game.diskCount} disks from A to C.`,
      "normal"
    );

    render();

    await sleep(500);

    const autoMoves = generateHanoiMoves(game.diskCount, "A", "B", "C");

    for (const step of autoMoves) {
      if (!game.isSolving) break;

      if (!canMoveDisk(step.from, step.to)) {
        setMessage(
          `Auto-solving error: ${step.from} → ${step.to} violates rules, stopping.`,
          "warning"
        );

        playSound("invalid");

        game.isSolving = false;
        setControlsDisabled(false);
        render();

        return;
      }

      moveDisk(step.from, step.to, {
        silent: true,
        saveHistory: false,
        playMoveSound: true
      });

      setMessage(
        `Auto-solving: ${step.from} → ${step.to}, current moves ${game.moves}.`,
        "normal"
      );

      await sleep(game.delay);
    }

    game.isSolving = false;
    setControlsDisabled(false);

    if (checkWin()) {
      setMessage(
        `Auto-solving complete! Total moves: ${game.moves}, theoretical minimum: ${getMinMoves(game.diskCount)}.`,
        "success"
      );
    } else {
      setMessage("Auto-solving stopped.", "warning");
    }

    clearHistory();
    render();
  }

  /* =======================================================
     12. Start game
  ======================================================= */

  resetGame(game.diskCount);
});
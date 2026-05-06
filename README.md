# sunanqi20070727d.github.io
# Tower of Hanoi 3D Game Documentation

## 1. Project Overview

This project is a browser-based **3D Tower of Hanoi game** developed with **HTML, CSS, and JavaScript**.

The game uses three pegs named **A**, **B**, and **C**. By default, the game starts with **5 disks** placed on peg A, and the move counter starts from **0**. The player’s goal is to move all disks from peg **A** to peg **C** by following the classic Tower of Hanoi rules.

The project includes the following features:

- Manual disk movement.
- Rule validation.
- Move counter.
- Minimum move counter.
- Win detection.
- Reset function.
- Disk count adjustment.
- Automatic solver with delay.
- Click blocking during automatic solving.
- Console-based self-test function.

Recommended project file structure:

```text
hanoi-3d-game/
├── index.html
├── style.css
└── script.js
```

The game can be started by opening `index.html` directly in a modern web browser.

---

## 2. How to Play

### 2.1 Game Goal

The goal of the game is to move all disks from peg **A** to peg **C**.

At the beginning of the default game, the state is:

```text
A: [5, 4, 3, 2, 1]
B: []
C: []
Moves: 0
```

In this project:

- A larger number represents a larger disk.
- A smaller number represents a smaller disk.
- The end of each array represents the top of the peg.

For example:

```javascript
[5, 4, 3, 2, 1]
```

This means disk `5` is at the bottom and disk `1` is at the top.

---

### 2.2 Basic Rules

The game follows the standard Tower of Hanoi rules:

1. Only one disk can be moved at a time.
2. Only the top disk of a peg can be selected and moved.
3. A larger disk cannot be placed on top of a smaller disk.
4. The player wins when all disks are moved to peg C.

Example of a valid move:

```text
Move disk 1 from A to B
```

Example of an invalid move:

```text
Move disk 3 onto disk 1
```

This move is rejected because a larger disk cannot be placed on a smaller disk.

---

### 2.3 Manual Gameplay

To move a disk manually:

1. Click the top disk of a peg.
2. Click the target peg.
3. If the move is valid, the disk will be moved.
4. The move counter increases by `1`.
5. If the move is invalid, the game displays a warning message.

If the player clicks a disk that is not on the top of a peg, the game rejects the selection and displays a warning message.

---

### 2.4 Reset Function

The **Reset** button restores the board to the initial state according to the current disk count.

For example, if the current disk count is `5`, pressing reset will restore the game to:

```text
A: [5, 4, 3, 2, 1]
B: []
C: []
Moves: 0
```

---

### 2.5 Changing Disk Count

The player can change the number of disks by using the range input or number input.

Supported disk count:

```text
1 to 10
```

When the disk count changes, the game automatically resets the board.

For example, changing the disk count to `3` resets the board to:

```text
A: [3, 2, 1]
B: []
C: []
Moves: 0
```

---

### 2.6 Automatic Solver

The **Auto Solve** button starts the automatic Tower of Hanoi solution.

When auto-solving starts:

1. The board is reset to the standard starting position.
2. The game generates the complete solution using recursion.
3. Each move is executed with a delay.
4. Player clicks are ignored during auto-solving.
5. Controls are disabled during auto-solving.
6. Every automatic move is still checked by the same rule validation logic.

The automatic solver moves all disks from:

```text
A → C
```

using peg **B** as the auxiliary peg.

---

### 2.7 Winning Condition

The player wins when all disks are moved to peg **C**.

The winning condition is checked by the following logic:

```javascript
game.pegs.C.length === game.diskCount
```

When the player wins:

- The game displays a success message.
- The board receives victory-related styles.
- The final move count is shown.

---

## 3. JavaScript Array Methods Used

This project uses arrays as the core data structure for the three pegs.

The main peg state is stored like this:

```javascript
pegs: {
  A: [],
  B: [],
  C: []
}
```

Each peg is represented by an array. The end of the array represents the top of the peg.

The main JavaScript array methods used in this project are:

```text
push()
pop()
forEach()
slice()
map()
filter()
```

---

### 3.1 `push()`

The `push()` method is used to add an item to the end of an array.

In this project, `push()` is mainly used in three situations.

#### 1. Initializing disks

When the board is created, disks are pushed into peg A from large to small:

```javascript
for (let disk = count; disk >= 1; disk -= 1) {
  pegs.A.push(disk);
}
```

For 5 disks, peg A becomes:

```javascript
[5, 4, 3, 2, 1]
```

#### 2. Moving a disk to another peg

When a disk is moved, it is pushed onto the target peg:

```javascript
to.push(movingDisk);
```

Since the end of the array represents the top of the peg, this correctly represents placing a disk on top of another peg.

#### 3. Generating automatic solving steps

The recursive solver stores each move in an array:

```javascript
result.push({
  from: fromPeg,
  to: toPeg
});
```

Each step describes one move, for example:

```javascript
{ from: "A", to: "C" }
```

---

### 3.2 `pop()`

The `pop()` method removes and returns the last item of an array.

In this project, `pop()` is used to take the top disk from a peg:

```javascript
const movingDisk = from.pop();
```

Because the top disk is stored at the end of the array, `pop()` matches the Tower of Hanoi action of picking up the top disk.

Example:

```javascript
A = [5, 4, 3, 2, 1]
```

After executing:

```javascript
A.pop()
```

The result is:

```javascript
movingDisk = 1
A = [5, 4, 3, 2]
```

---

### 3.3 `forEach()`

The `forEach()` method is used to loop through arrays without returning a new array.

In this project, `forEach()` is mainly used for DOM rendering and event binding.

#### 1. Clearing old disk elements

```javascript
stackEls.forEach((stackEl) => {
  stackEl.innerHTML = "";
});
```

Before each render, old disk elements are removed from the DOM.

#### 2. Rendering pegs

```javascript
getAllPegNames().forEach((pegName) => {
  const peg = game.pegs[pegName];
});
```

The game loops through peg A, peg B, and peg C.

#### 3. Rendering disks

```javascript
peg.forEach((disk, index) => {
  const diskEl = document.createElement("button");
});
```

Each disk in a peg array is rendered as a button element.

#### 4. Binding tower click events

```javascript
towerEls.forEach((towerEl) => {
  towerEl.addEventListener("click", () => {
    const pegName = towerEl.dataset.peg;
    handleTowerClick(pegName);
  });
});
```

Each tower receives a click event listener.

---

### 3.4 `slice()`

The `slice()` method is used to clone arrays.

This is important because arrays are reference values in JavaScript. If the game stored the original array directly, later `push()` or `pop()` operations could accidentally change the saved state.

#### 1. Cloning the current peg state

```javascript
A: game.pegs.A.slice(),
B: game.pegs.B.slice(),
C: game.pegs.C.slice()
```

This creates a safe snapshot of the current board.

#### 2. Saving the initial state

After reset, the initial peg state is saved using `slice()`:

```javascript
game.initialPegs = {
  A: game.pegs.A.slice(),
  B: game.pegs.B.slice(),
  C: game.pegs.C.slice()
};
```

#### 3. Restoring from the initial state

When the reset button is pressed, the game restores cloned arrays:

```javascript
game.pegs = {
  A: game.initialPegs.A.slice(),
  B: game.initialPegs.B.slice(),
  C: game.initialPegs.C.slice()
};
```

This prevents the reset state from being accidentally modified.

---

### 3.5 `map()`

The `map()` method creates a new array by transforming each item of an existing array.

In this project, `map()` is used to create useful information for hints and analysis.

#### 1. Getting top disk information

```javascript
return getAllPegNames().map((pegName) => {
  return {
    peg: pegName,
    disk: getTopDisk(pegName)
  };
});
```

This transforms:

```javascript
["A", "B", "C"]
```

into:

```javascript
[
  { peg: "A", disk: 1 },
  { peg: "B", disk: null },
  { peg: "C", disk: null }
]
```

#### 2. Creating hint text

```javascript
const movableText = movable
  .map((item) => {
    return `${item.peg} 顶部圆盘 ${item.disk}`;
  })
  .join("，");
```

This converts movable disk information into readable text.

---

### 3.6 `filter()`

The `filter()` method creates a new array containing only items that match a condition.

In this project, `filter()` is used to find movable disks and valid target pegs.

#### 1. Getting movable top disks

```javascript
return getTopDiskInfoList().filter((item) => {
  return item.disk !== null;
});
```

This removes empty pegs from the top disk list. Only non-empty pegs have movable top disks.

#### 2. Getting valid target pegs

```javascript
return getAllPegNames().filter((toPeg) => {
  return canMoveDisk(fromPeg, toPeg);
});
```

This checks all pegs and keeps only the pegs where the selected disk can legally move.

---

## 4. Main Features and Implementation

### 4.1 Array-Based Peg System

The game uses arrays to represent the three pegs:

```javascript
A: [5, 4, 3, 2, 1]
B: []
C: []
```

This makes the game logic simple and close to the physical structure of the Tower of Hanoi.

The bottom disk is stored at the beginning of the array, and the top disk is stored at the end of the array.

---

### 4.2 Game State Object

The full game state is stored in one object:

```javascript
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
  delay: 650
};
```

This structure makes the program easier to manage, maintain, and debug.

---

### 4.3 Rule Validation

Before every move, the game checks whether the move is legal:

```javascript
canMoveDisk(fromPeg, toPeg)
```

The rule validation prevents:

- Moving from an empty peg.
- Moving to the same peg.
- Placing a larger disk on top of a smaller disk.

Only valid moves are executed.

---

### 4.4 Move Counter

Every successful move increases the move counter:

```javascript
game.moves += 1;
```

Invalid moves do not increase the move counter.

---

### 4.5 Minimum Move Calculation

The minimum number of moves is calculated using the Tower of Hanoi formula:

```javascript
Math.pow(2, n) - 1
```

For example, for 5 disks:

```text
2^5 - 1 = 31
```

So the minimum number of moves for 5 disks is `31`.

---

### 4.6 Recursive Automatic Solver

The automatic solver uses the classic recursive Tower of Hanoi algorithm:

```javascript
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
```

The algorithm works as follows:

1. Move `n - 1` disks from the source peg to the auxiliary peg.
2. Move the largest disk from the source peg to the target peg.
3. Move `n - 1` disks from the auxiliary peg to the target peg.

This process generates the minimum solution for the puzzle.

---

### 4.7 Delayed Auto-Solving

The automatic solver uses:

```javascript
async / await
```

and:

```javascript
setTimeout()
```

to perform moves with a delay.

The sleep helper function is:

```javascript
function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
```

Each automatic move waits for:

```javascript
game.delay
```

The default delay is:

```text
650 ms
```

This makes the automatic solving process easier to observe visually.

---

### 4.8 Console Self-Test

The project exposes a test object:

```javascript
window.HanoiTest
```

In the browser console, the user can run:

```javascript
HanoiTest.run()
```

The self-test checks:

- Default reset with 5 disks.
- A valid move from A to B.
- Rejection of placing a larger disk on a smaller disk.
- Victory after completing a 3-disk puzzle.
- Reset after changing disk count to 5.
- Automatic solving for 4 disks.

---

## 5. Known Issues

### 5.1 Auto Solve Always Restarts from the Initial State

When the player clicks **Auto Solve**, the game first resets the board:

```javascript
resetGame(game.diskCount);
```

This means the automatic solver does not continue from the player’s current board state. Instead, it always demonstrates the full solution from peg A to peg C.

This behavior is intentional in the current version, but it may not match users who expect auto-solve to continue from the current position.

---

### 5.2 No Pause or Stop Button for Auto Solve

During automatic solving, controls are disabled and player clicks are ignored.

However, there is currently no dedicated pause, resume, or stop button.

Possible future improvements:

- Add a Stop button.
- Add a Pause/Resume button.
- Allow speed adjustment during auto-solving.

---

### 5.3 Disk Count Is Limited to 10

The game limits the disk count to:

```text
1 to 10
```

This keeps the interface readable and prevents very long auto-solving sequences.

For example, 10 disks require:

```text
2^10 - 1 = 1023 moves
```

With a delay of 650 ms per move, this takes a long time to complete.

---

### 5.4 Rendering Rebuilds the Disk DOM Every Time

The `render()` function clears and rebuilds disk elements after every move.

This approach is simple and reliable, but it is not the most performance-optimized solution.

For a small game like this, the performance is acceptable.

---

### 5.5 The Game Is Mainly Designed for Modern Browsers

The project uses modern JavaScript features such as:

- `const`
- `let`
- arrow functions
- `async / await`
- `Array.from()`
- template literals

Older browsers may not support all features without transpilation.

---

### 5.6 The CSS Uses a Simplified 3D Visual Style

The provided `style.css` creates a 3D-like visual appearance using gradients, shadows, and layout styling.

However, it is not a true WebGL or canvas-based 3D implementation.

---

### 5.7 Victory Target Is Fixed to Peg C

The win condition is fixed as:

```javascript
game.pegs.C.length === game.diskCount
```

This means the game only considers the puzzle solved when all disks are on peg C.

Future versions could allow custom target pegs.

---

## 6. Testing Guide

### 6.1 Manual Testing

Recommended manual tests:

1. Open `index.html`.
2. Confirm that the board starts with 5 disks on peg A.
3. Confirm that the move counter is `0`.
4. Try selecting a non-top disk.
5. Confirm that the game rejects it.
6. Move a small disk to an empty peg.
7. Confirm that the move counter increases.
8. Try placing a larger disk on a smaller disk.
9. Confirm that the game rejects it.
10. Complete a small puzzle, such as 3 disks.
11. Confirm that the victory message appears.
12. Click **Auto Solve**.
13. Confirm that clicks are ignored during auto-solving.

---

### 6.2 Console Testing

Open the browser developer console and run:

```javascript
HanoiTest.run()
```

Expected result:

- All console assertions should pass.
- The final message should indicate that all self-checks are completed.

The user can also inspect the current state:

```javascript
HanoiTest.getState()
```

Reset to a specific disk count:

```javascript
HanoiTest.reset(3)
```

Move a disk manually from the console:

```javascript
HanoiTest.move("A", "C")
```

Run auto-solve for a specific disk count:

```javascript
HanoiTest.auto(4)
```

---

## 7. Summary

This Tower of Hanoi project demonstrates how to build an interactive browser game using core JavaScript concepts.

The most important implementation idea is that each peg is represented by an array, and the top of the peg is represented by the end of the array.

The main JavaScript array methods used in this project are:

```text
push()
pop()
forEach()
slice()
map()
filter()
```

The game includes complete manual gameplay, rule validation, move counting, win detection, reset behavior, adjustable disk count, and a recursive automatic solver.

Overall, this project is a good example of using JavaScript arrays, DOM operations, event handling, recursion, and asynchronous control flow to build a complete interactive web game.

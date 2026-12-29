# G0462 AI Debugger

G0462 is an offline robotics-debugging game built with HTML, CSS, and vanilla
JavaScript. Inspect and patch DEBUG BOT's five-line program in the BAY-01
console, then run the corrected route through four increasingly difficult
workcells.

## Objective

Find the faulty instruction in each level, replace it with the correct
command, and guide DEBUG BOT safely to the exit dock. Complete all four levels
before the 12-minute timer expires. Level 4 unlocks after Level 3 is patched
and completed.

## Controls

| Action | Control |
| --- | --- |
| Select an instruction | Click its numbered line |
| Patch a fault | Choose a replacement command, then select **Apply patch** |
| Run the robot program | Select **Run program** or press `R` |
| Check source diagnostics and preview the route | Select **Run diagnostics**, press `Ctrl+Enter`, or press `Cmd+Enter` on macOS |
| Scan for a suspected bug | Select **Scan bug** or press `H`; one scan is available per level |
| Request a debugging hint | Select **Request patch hint** |
| Reset the current level | Select the reset icon next to the patch controls |
| Change movement animation speed | Select `1x` or `2x` in the header; speed controls lock while DEBUG BOT moves |
| Toggle sound effects | Select **SOUND ON/OFF** in the header |
| Start a fresh session | Select **Restart game** on a result screen, or choose **Menu** then **Start new game** |

Keyboard shortcuts are ignored while typing in the code editor or another
text-entry control. `Run diagnostics` checks source patterns and previews the
route; it does not execute submitted code. The program runner executes the
five grid commands in order. `BOOST EAST` travels three cells at its built-in
2x command speed; the header speed setting changes animation timing only.

## Levels

- **L1 - Beginner corridor:** Patch the faulty turn and navigate around the
  barrier.
- **L2 - Magnetic floor:** Disable M-01 before running. The switch has five
  uses, and the level allows two program-run attempts. A blocked run does not
  consume an attempt.
- **L3 - Barrier slalom:** Patch the faulty boost and use the three-cell boost
  command to reach the exit through the barrier course.
- **L4 - Final diagnostics:** Disable both M-04 and the G-04 laser gate, patch
  the faulty turn, and run the final route. Both interlocks must be off before
  the program can run.

Resetting a level returns DEBUG BOT to its start. Accepted patches and earned
points are kept. Scans remain used; resetting L2 restores its switch charges
but preserves remaining run attempts. Resetting L4 turns both hazards back on.

## Timer, scoring, and results

The 12-minute timer starts with the first gameplay action (selecting a line,
scanning, requesting a hint, patching, or running the program). Source
diagnostics do not start it. A correct patch awards 100 points once per level;
completing a level awards 200 points once. Clearing all four levels awards
one point per second remaining. Debug cycles count program-run attempts.

The result screen appears after the final Level 4 route or a terminal failure:
timer expiry or failure on Level 2's final attempt. Other failed runs can be
reset and retried. Results show the final score, completed levels, and reason.
Restart begins a clean L1 session immediately. Menu opens the main menu, where
**Start new game** begins a clean session. Session progress and resources
reset; the timer returns to 12 minutes and movement speed to 1x. The locally
saved best score and sound preference are preserved.

## Project structure

```text
G0462 AI DEBUGGER GAME/
|-- index.html
|-- style.css
|-- game.js
|-- README.md
`-- assets/
    `-- icons/
        `-- brand-mark.svg
```

- `index.html` contains the console, game HUD, controls, and result dialogs.
- `style.css` provides the responsive dark robotics-console theme.
- `game.js` contains the levels, canvas simulation, patching, scoring, hazards,
  audio, and game-state logic.
- `assets/icons/brand-mark.svg` is the local console icon.

## Run the game

**Open the HTML file directly**

1. Open the project folder in File Explorer or VS Code.
2. Open `index.html` in a modern browser (or double-click it in File Explorer).

**Use VS Code Live Server**

1. Open the project folder in VS Code.
2. If needed, install the free **Live Server** extension.
3. Right-click `index.html` and select **Open with Live Server**.

The game needs no package installation, build step, game engine, paid API, or
network connection. The console and simulation run locally in the browser.
Best score and sound preference are stored in browser local storage.

## Implementation notes

The BAY-01 workcell is drawn on a responsive high-DPI canvas. Collision checks
stop DEBUG BOT at barriers, active hazards, or the bay boundary and record the
reason in the system log. Program diagnostics use local source-pattern checks;
they do not evaluate arbitrary editor contents. Web Audio tones are optional
and sound automatically switches off if audio is unavailable.

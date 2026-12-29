# G0462 Robotics Debug Console

A browser-based robotics console and debugging game built with HTML, CSS, and
vanilla JavaScript. It includes a responsive BAY-01 workcell viewpoint, L1-L4
program tabs, editable robot routines, patch controls, interlock checks, and a
live system log. The test bay is drawn on a responsive high-DPI canvas with a
grid, glowing DEBUG BOT start marker, barriers, cell-by-cell route, and exit
dock. The system log records instruction selections, scans, patch attempts,
execution steps, and collisions with severity labels; new entries fade in
briefly without changing the layout. The bot idles with a cyan pulse and
traverses the route after diagnostics pass. The instruction runner animates
commands in order; press R or use Run program to preview a sequence before or
after patching. Swept collision checks stop DEBUG BOT at barriers, active
hazards, or the bay boundary during both program movement and diagnostic route
previews, and record the reason in the system log. Reset program returns the
bot to the start so the sequence can be retried. Each L1-L4 instruction
program has five commands and one faulty line.
Choose the exact replacement from the command list; unrelated and incorrect
patches are rejected. A correct patch awards points once per level, then the
program can be executed with east, north, south, boost-east, and west commands.
Use Scan bug or press H for one animated, level-specific suspect-line scan per
level. The scan offers a non-spoiler hint and remains marked as used after
resetting or revisiting that level.
No game engine, build step, or paid API is required.

Level 1 is a beginner corridor: inspect the five-command route, patch its
single faulty turn, and run the corrected program to reach the exit around
one barrier.

Level 2 adds the M-01 magnetic floor and a new five-step route. The floor
switch has five uses; each toggle consumes one. Program runs stay locked while
the magnetic field is active. Once it is disabled, the player has two debug
attempts; a run blocked by the active field does not consume an attempt.
Switch state persists when changing levels. Resetting Level 2 restores M-01 to
active and its five switch uses; remaining debug attempts are preserved.
The final run remains playable; if it fails, the session ends with a game-over
screen.

Level 3 is a longer barrier slalom with four obstacles. Its faulty second
instruction boosts past the launch lane, so the following boost collides with
B-04. Patch line 2 from BOOST EAST to MOVE EAST, then run the complete route
through the narrow gap to dock D-03. BOOST EAST moves three cells at twice the
normal per-cell speed, checking each cell for collisions. Level 4 stays locked
until the patched Level 3 route safely reaches its exit.

Level 4 is the final diagnostic course: a five-command slalom through five
barriers, magnetic floor M-04, and laser gate G-04. Each hazard has its own
reversible switch. The program cannot run until both hazards are off and line 3
is patched from MOVE NORTH to MOVE SOUTH. Switch states remain set while
changing levels; resetting Level 4 restores both hazards to active. Unsafe
diagnostic previews and program runs are blocked while any route hazard is on.

## Timer and scoring

The 12-minute timer starts with the first gameplay action (selecting an
instruction, scanning, requesting a hint, attempting a patch, or running the
program); source diagnostics do not start it. A correct patch awards 100
points once per level, and completing a patched level awards 200 points once.
Clearing all four levels awards one additional point for each second remaining.
Debug cycles count non-empty program-run attempts, including attempts stopped
by a collision. When time expires, gameplay controls are disabled. Best score
is saved in the browser's local storage and remains available after reloading.
The Game Over result appears when time expires or Level 2's final debug attempt
fails; other failed runs remain retryable. Clearing Level 4 shows Mission
Complete with the final score, completed levels, and result reason.

Restart begins a fresh L1 session immediately. Menu opens the main menu, where
Start new game begins a clean session. Session progress, attempts, switches,
scans, and timer reset; the locally saved best score and sound preference are
preserved.

## Sound and movement speed

Sound effects are optional and OFF by default. The ON/OFF preference is saved
locally, and short tones are generated with the browser's Web Audio API. If
audio is unavailable, sound switches back OFF and the system log explains why.
The 1x/2x control scales only robot movement and route-preview animation;
timers, scans, and scoring are unchanged. Speed controls are locked while the
robot is moving.

## Run it

Open `index.html` in a modern browser, or open the project folder in VS Code and
use any local static server extension.

## Project layout

```text
index.html
style.css
game.js
assets/
  icons/
    brand-mark.svg
```

Edit the code in each case and use Run diagnostics to inspect the source. The
console checks source patterns without executing submitted code. Patch hints,
instruction validation, scoring, and log events run locally in the browser.

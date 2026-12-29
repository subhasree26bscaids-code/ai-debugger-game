# G0462 Robotics Debug Console

A browser-based robotics console and debugging game built with HTML, CSS, and
vanilla JavaScript. It includes a responsive BAY-01 workcell viewpoint, L1-L4
program tabs, editable robot routines, patch controls, interlock checks, and a
live system log. The test bay is drawn on a responsive high-DPI canvas with a
grid, glowing DEBUG BOT start marker, barriers, cell-by-cell route, and exit
dock. The bot idles with a cyan pulse and traverses the route after diagnostics
pass. The instruction runner animates commands in order; press R or use Run
program to preview a sequence before or after patching. Barrier, hazard, and
out-of-bounds collisions stop the bot and record the failure reason in the
system log. Reset program returns the bot to the start so the sequence can be
retried. Each L1-L4 instruction program has five commands and one faulty line.
Choose the exact replacement from the command list; unrelated and incorrect
patches are rejected. A correct patch awards points once per level, then the
program can be executed with east, north, south, boost-east, and west commands.
Use Scan bug or press H for one animated, level-specific suspect-line scan per
level. The scan offers a non-spoiler hint and remains marked as used after
resetting or revisiting that level.
No game engine, build step, or paid API is required.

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

Edit the code in each case and run the built-in static checks to inspect its
source. The console checks source patterns without executing submitted code.
Patch hints, instruction validation, and log events run locally in the browser.

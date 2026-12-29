# G0462 Robotics Debug Console

A browser-based robotics console and debugging game built with HTML, CSS, and
vanilla JavaScript. It includes a responsive BAY-01 workcell viewpoint, L1-L4
program tabs, editable robot routines, patch controls, interlock checks, and a
live system log. The test bay is drawn on a responsive high-DPI canvas with a
grid, glowing DEBUG BOT start marker, barriers, cell-by-cell route, and exit
dock. The bot idles with a cyan pulse and traverses the route after a patch
passes. Its five instruction lines can be selected, patched, and executed with
east, north, south, boost-east, and west grid commands. No game engine, build
step, or paid API is required.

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

Edit the code in each case and run the built-in static checks to find the
expected fix. The console checks source patterns without executing submitted
code. Patch hints and log events run locally in the browser.

# Jumper

[Play on GitHub Pages](https://dupuqub.github.io/jumper/)

A standalone Canvas 2D platformer with a 100 Hz simulation. Open index.html directly or serve this directory with any static web server. No build step or Construct runtime required.

Use A/D or arrows to move, W/S to aim, Space to jump, Shift to dash, K to attack and L to guard. Hold Down + Jump to pass through successive one-way platforms. Release either to land on the next one. On solid ground, Down + Jump slides while moving. Tap guard to reflect shots. Dash costs a health cell. Stand still to meditate. R returns to the checkpoint. Esc opens the controls. F3 toggles diagnostics. Press H to spawn at the steep slopes in Features, then H again to swap sides. Walk onto the slope and release movement to slide.

Features opens by default. Hold away from a wall to detach. A short tap keeps your grip. F3 shows the WallGlue timer.

1 starts the timed Ember Pass course. 2 and 3 load experimental conversions of Features and Design. Those maps import geometry and selected interactions, with differences in machinery, collision and camera behavior.

The bundled data.js contains sprites, frame timings and layout data from Jumper_0067_.c3p. Regenerate it with Python 3 using `python3 import.py path/to/Jumper_0067_.c3p`. The original archive is not required to play.

Press P to cycle through three secret passage entrances. At the first, press S + Space to drop through the platform. At the second, walk right. At the third, walk left. R resets to the selected entrance.

Run `node test.cjs` for the movement, combat, geometry, passage and timed course tests.

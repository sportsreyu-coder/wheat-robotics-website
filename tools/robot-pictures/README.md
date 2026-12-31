# Robot pictures

These files draw the pictures in `assets/images/scene/`. The website doesn't
use them, and `.vercelignore` keeps them off it.

| File | What it holds |
| --- | --- |
| `robot.html` | The robot, the competition field, the shop, and the light |
| `scenes.mjs` | Every picture: camera, which parts show, loose balls, colors |
| `render.mjs` | Draws a scene and saves the `.webp` files |
| `balls.mjs` | Works out how the game pieces fall into the hopper |
| `balls.json` | The result: where every ball is, 60 times a second |

The robot is a simplified model based on photos of the team's 2026 robot.
Sizes were judged by eye, not taken from CAD. One unit is about 4 inches.

## Set up

```bash
npm install && npx playwright-core install chromium
```

## Draw a picture

From this folder, a quick small draft goes to `out/`:

```bash
node render.mjs hero .25 .15
```

The finished size and quality, as used on the site (a few minutes each):

```bash
node render.mjs hero 1 .5
```

Scenes: `hero`, `near`, `tall`, `january`, `february`, `march`, `match`,
`night`, `about`, `programs`, `involved`, `contact`. Copy the new files from
`out/` to `assets/images/scene/`. If the robot changes, redraw every scene
except `near`, which is only a flying ball.

## The falling balls on Match day

`balls.mjs` drops the balls into the hopper with real gravity and bounces.
`node render.mjs match` then draws each one by itself, lit as it lies in the
hopper, and saves four things the page puts together from back to front:

1. `match.webp`, the field
2. `match-old.webp`, the robot with an empty hopper
3. `match-balls.webp` and `match-balls.json`, the balls and their paths
4. `match-front.webp`, only the robot parts that hide the balls

For a different drop, run `node balls.mjs <seed> <how many>` (up to 20), check
that the highest ball centre is below 4.2 so none poke through the net, and
draw `match` again. `fallingBalls` in `js/app.js` plays it.

## Common changes

- **Bumper color:** `bump` in `base` in `scenes.mjs`.
- **Robot size or angle:** `d` (distance), `x` and `yaw` in `scenes.mjs`.
- **Robot shapes:** `L0` to `L5` in `robot.html`, one per group of parts.
- **Wheat sticker:** `ear` and the `card` line in `L3` in `robot.html`.

An earlier version stood the robot in a wheat field. That source is in git
history, in commit `eb56dea`.

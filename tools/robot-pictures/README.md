# Robot pictures

These files draw the pictures in `assets/images/scene/`. The website doesn't
use them, and `.vercelignore` keeps them off it.

| File | What it holds |
| --- | --- |
| `robot.html` | The robot, the competition field, the shop, and the light |
| `scenes.mjs` | Every picture: camera, which parts show, loose balls, colors |
| `render.mjs` | Draws a scene and saves the `.webp` files |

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

## Common changes

- **Bumper color:** `bump` in `base` in `scenes.mjs`.
- **Robot size or angle:** `d` (distance), `x` and `yaw` in `scenes.mjs`.
- **Robot shapes:** `L0` to `L5` in `robot.html`, one per group of parts.
- **Wheat sticker:** `ear` and the `card` line in `L3` in `robot.html`.

An earlier version stood the robot in a wheat field. That source is in git
history, in commit `eb56dea`.

# Robot and wheat field pictures

These files draw the pictures in `assets/images/scene/`. The website doesn't
use them, and `.vercelignore` keeps them off it.

| File | What it holds |
| --- | --- |
| `robot.html` | The robot model: shapes, materials and light |
| `wheat.html` | The wheat field, sky and hills |
| `scenes.mjs` | Every picture: camera, robot position, which parts show, colors |
| `presets.mjs` | Starting weather and crop settings for each part of the year |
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
node render.mjs march .3 .3
```

The finished size, as used on the site:

```bash
node render.mjs march
```

Scenes: `hero`, `near`, `tall`, `january`, `february`, `march`, `harvest`,
`dusk`, `about`, `programs`, `involved`, `contact`. Copy the new files from
`out/` to `assets/images/scene/`. If the robot changes, redraw every scene
except `near`, which has only wheat in it.

## Common changes

- **Bumper color:** `bump` in `goldLook` in `scenes.mjs`; the other seasons copy it.
- **Robot position or angle:** `x`, `z`, `scale` and `yaw` in `scenes.mjs`.
- **Robot shapes:** `L0` to `L5` in `robot.html`, one per group of parts.

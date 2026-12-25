# Design directions

The home page is the paper sheet. The other directions came first; the user found them too much and asked
for something far simpler (D-019). They stay here and at `/lab`, to borrow from later.

## 0. Paper (current)

One screen without scrolling on a computer. The left side has the name, one short row per project and the
contact links, and it never moves. The right side shows the experience, or the picture and text of the
project that is pointed at. A click or the Enter key keeps a project open. On a phone, a tap opens a project
below its name.

Each project is a `<details>` element, so all of this works without scripts. Browsers that do not know
`::details-content` need a click instead of pointing.

- One serif typeface, two weights, and plain sentences. No slogans, no third person (D-023).
- Almost no color of its own, so that the pictures of the projects carry it.
- Light and dark follow the system, and a button switches them.
- Each picture is real output of its project.

| Light                 | Dark                 |
| --------------------- | -------------------- |
| ![](paper-light.webp) | ![](paper-dark.webp) |

## Heroes of the earlier versions

| Hero          | What it shows                                                                         | Drawn with                 |
| ------------- | ------------------------------------------------------------------------------------- | -------------------------- |
| Adaptive grid | Do less work: detail only where something happens, as in a video encoder              | Canvas 2D                  |
| Live race     | Use a better algorithm: two ways to find touching dots, timed on the visitor's device | Canvas 2D and a worker     |
| Trace flight  | Find where the time goes: an invented program recording as a landscape                | WebGL 2, without a library |

The screenshots show the first version, with a headline that has since been removed.

## 1. Precision lab (built, set aside)

A measuring instrument: cool paper, ruled lines, wide letters and one signal color, orange-red. It
follows the visitor's light or dark setting.

| Adaptive grid                     | Live race                     | Trace flight                     |
| --------------------------------- | ----------------------------- | -------------------------------- |
| ![](precision-adaptive-grid.webp) | ![](precision-live-race.webp) | ![](precision-trace-flight.webp) |

## 2. Cinematic dark (built, set aside)

The scene fills the screen and the words sit on it: tall, narrow letters, near-black, and one warm
light. Projects alternate sides and get much more room. Always dark.

| Adaptive grid                     | Live race                     | Trace flight                     |
| --------------------------------- | ----------------------------- | -------------------------------- |
| ![](cinematic-adaptive-grid.webp) | ![](cinematic-live-race.webp) | ![](cinematic-trace-flight.webp) |

## 3. Bold editorial (idea)

Very large type and strong flat colors, with a different layout for each project, as in a magazine.
The most personality. Not built: it depends on the project visuals, which come first.

## 4. Playful game world (idea)

Scenes and interactions borrowed from strategy games. It suits twoptimizer and is memorable, but it is the
least formal for hiring teams (D-017).

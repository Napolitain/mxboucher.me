# Design directions

Two looks are built and two are ideas. All built combinations are at `/lab`. The user decides after
comparing them (D-019).

## Shared idea

The site says "makes software fast", so it has to be fast itself, and each hero shows one way in
which software gets fast:

| Hero          | What it shows                                                                         | Drawn with                 |
| ------------- | ------------------------------------------------------------------------------------- | -------------------------- |
| Adaptive grid | Do less work: detail only where something happens, as in a video encoder              | Canvas 2D                  |
| Live race     | Use a better algorithm: two ways to find touching dots, timed on the visitor's device | Canvas 2D and a worker     |
| Trace flight  | Find where the time goes: a program recording as a landscape                          | WebGL 2, without a library |

The numbers are real. The grid counts its own blocks, and the race measures both algorithms on the same
dots and checks that they agree. The trace is invented, and is not presented as a real program.

## 1. Precision lab (built, default)

A measuring instrument: cool paper, ruled lines, wide letters and one signal color, orange-red. It
follows the visitor's light or dark setting.

| Adaptive grid                     | Live race                     | Trace flight                     |
| --------------------------------- | ----------------------------- | -------------------------------- |
| ![](precision-adaptive-grid.webp) | ![](precision-live-race.webp) | ![](precision-trace-flight.webp) |

## 2. Cinematic dark (built, alternative)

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

## Adding a look

Add it to `src/looks.ts`, and write `src/styles/NAME.css` with its colors and layout. Every hero then
works in it, because exhibits read their colors from the look.

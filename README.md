# Éclat

Play: [ueudje.github.io/quiet-storm-pepper-daisy](https://ueudje.github.io/quiet-storm-pepper-daisy/)

You are Lumen, a fox with a lantern. Your sister Mira broke hers over the lake, and the pieces — gleams — are still scattered through three hanging gardens. Touch them with your own light and carry them to the pennant. The lake and the briars send you back to the last lantern she left burning.

The number beside the gleam count is your score. A gleam in a chain is 10 points times the chain. The chain lasts 1.25 seconds and stops at 12. Finishing a garden with every gleam and no fall is a full moon. Progress stays on this device. There is no account and no server save.

## The gardens

| Garden | What it is |
| --- | --- |
| The Glade | The path where she taught you to run. A spring, a ring of wind, one lost moth, two thorns, and one lantern. |
| The Bridges | Four stones still move, looking for her feet. One spring, one moth, one ring of wind, and four thorns. Wait, then jump. |
| The Briars | Where the lantern shattered. Two thin ledges, two moving stones, six thorns, and two of her lanterns. |

Later gardens stay dark until you reach the pennant of the one before.

Gleams are not required to finish. Leaving them is a choice. She notices. The Glade holds 20, the Bridges 14, the Briars 16.

## Controls

- Run left and right with the arrow keys, A or Q, and D. Z and W do not run.
- Jump with Space, Z, W, or Up. Jump again in the air.
- Down (or S) with jump drops through a thin ledge.
- Shift, K, or a double-tap in the same direction is the rush. On a touch screen, use Rush.
- A gleam is taken when the lantern meets it. It flies into the light. You do not have to jump on it.
- Land on a moth to free it. Touching one from the side sends you back.
- Escape pauses. While the garden is playing, R restarts it from the beginning, not from the lantern.
- The speaker button mutes the sound. There is no mute key.

## Layout

```
src/game/sim.ts            Lumen, gravity, gleams, moths, rings
src/game/levels.ts         the three gardens
src/game/render.ts         canvas drawing
src/game/audio.ts          the night's sounds
src/components/EclatGame.tsx
                           story, menu, score, touch controls
public/game/               source art: fox, gleam, stone, briar, and sky
game/                      the same art, which the public page loads
index.html                 the page the public site opens
```

The public site serves this repository root, so the link opens the game and not this file. The source of that page is `src/document.html`. `npm run dev` and `npm run build` copy that source over the root `index.html` before Vite starts.

## Run

```bash
npm install
npm run dev
```

`npm run build` writes a fresh page into `dist/`. The public link still serves the `index.html` committed at the repository root.

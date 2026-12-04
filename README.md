# Éclat

Play: [ueudje.github.io/quiet-storm-pepper-daisy](https://ueudje.github.io/quiet-storm-pepper-daisy/)

A side-scrolling platformer set in a hanging garden at night. You play a small fox with a lantern. Each garden ends at a pennant. The lake below, and the brambles, send you back to the last lantern you passed.

The piece count at the top of the screen is the score. Finishing a garden keeps the best haul for that garden on this device, and marks the garden as cleared. There is no account and no server save.

## The gardens

| Garden | What it asks |
| --- | --- |
| Clairière | Run, jump, and a second jump in the air. Two brambles, and one lantern. |
| Passerelles | Four stone slabs: two slide sideways, two rise and fall. Four brambles sit in the gaps, and one lantern marks the way. |
| Ronces | Two thin ledges, two moving slabs, two lanterns, and six brambles. Down + jump drops through a thin ledge. |

Coins are not required to finish. They only raise the remembered score. Clairière has 10, Passerelles 9, Ronces 12.

## Controls

- Move left and right with A or Q, D, or the left and right arrows.
- Jump with Space, Z, W, or Up. A second press in the air is the double jump.
- Down (or S) held with jump drops through a thin ledge.
- On a touch screen the buttons sit along the bottom: left, right, down, and jump.
- Escape pauses. While the garden is playing, R restarts it from the beginning, not from the lantern.
- The speaker button mutes the sound. There is no mute key.

## Layout

```
src/game/sim.ts            fox, gravity, slabs, coins, hazards
src/game/levels.ts         the three gardens, as plain data
src/game/render.ts         canvas drawing
src/game/audio.ts          jump, double-jump, coin, checkpoint, and finish tones; a noise for a fall or a bramble
src/components/EclatGame.tsx
                           menu, heads-up display, pause, touch controls
public/game/               source art: fox, coin, slab, bramble, and sky
game/                      the same art, which the public page loads
index.html                 the page the public site opens
```

The simulation is a small box solver. It does not use a physics engine.

The public site serves this repository root. `index.html` at the root is the built page, so the link opens the game instead of this readme. Source for that page is `src/document.html`. `npm run dev` and `npm run build` copy that source over the root `index.html` before Vite starts.

## Run

```bash
npm install
npm run dev
```

`npm run build` writes a fresh page into `dist/`. The public link still serves the `index.html` committed at the repository root.

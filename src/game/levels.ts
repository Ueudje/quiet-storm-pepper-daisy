export type Axis = "x" | "y";

export type Solid = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "solid" | "oneway";
};

export type MoverDef = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  axis: Axis;
  amp: number;
  period: number;
  phase: number;
};

export type CoinDef = { id: string; x: number; y: number };
export type SpikeDef = { x: number; y: number; w: number; h: number };
export type MarkDef = { id: string; x: number; y: number };
export type SpringDef = { id: string; x: number; y: number };
export type RingDef = { id: string; x: number; y: number };
export type MothDef = { id: string; x: number; y: number; left: number; right: number };

export type LevelDef = {
  id: string;
  name: string;
  blurb: string;
  hint: string;
  open: string;
  wake: string;
  fall: string;
  clear: string;
  perfect: string;
  width: number;
  height: number;
  killY: number;
  spawn: { x: number; y: number };
  solids: Solid[];
  movers: MoverDef[];
  coins: CoinDef[];
  spikes: SpikeDef[];
  checkpoints: MarkDef[];
  flag: { x: number; y: number };
  springs?: SpringDef[];
  rings?: RingDef[];
  moths?: MothDef[];
};

const H = 800;
const KILL = 760;

export const LEVELS: LevelDef[] = [
  {
    id: "clairiere",
    name: "The Glade",
    blurb: "Where she taught you to run",
    hint: "Run through the gleams. The lantern takes one when it touches it. Shift or K to rush.",
    open: "Mira? The path is still warm.",
    wake: "Her lantern. Get up.",
    fall: "The lake took you. It does not get to keep you.",
    clear: "The pennant knows her name. The night still holds pieces.",
    perfect: "Every gleam. She would be unbearable about it. Keep running.",
    width: 3920,
    height: H,
    killY: KILL,
    spawn: { x: 72, y: 434 },
    solids: [
      { id: "s0", x: 0, y: 480, w: 640, h: 120, kind: "solid" },
      { id: "s1", x: 800, y: 480, w: 320, h: 100, kind: "solid" },
      { id: "s2", x: 1200, y: 390, w: 260, h: 72, kind: "solid" },
      { id: "s3", x: 1540, y: 290, w: 230, h: 64, kind: "solid" },
      { id: "s4", x: 1880, y: 410, w: 250, h: 72, kind: "solid" },
      { id: "s5", x: 2220, y: 480, w: 340, h: 110, kind: "solid" },
      { id: "s6", x: 2660, y: 430, w: 240, h: 80, kind: "solid" },
      { id: "s7", x: 3080, y: 480, w: 640, h: 140, kind: "solid" },
    ],
    movers: [],
    coins: [
      { id: "n1", x: 170, y: 446 },
      { id: "n2", x: 230, y: 446 },
      { id: "n3", x: 290, y: 446 },
      { id: "n4", x: 350, y: 446 },
      { id: "n5", x: 420, y: 446 },
      { id: "n6", x: 490, y: 446 },
      { id: "a", x: 560, y: 400 },
      { id: "arc1", x: 700, y: 330 },
      { id: "arc2", x: 780, y: 280 },
      { id: "b", x: 900, y: 446 },
      { id: "c", x: 980, y: 446 },
      { id: "d", x: 1060, y: 446 },
      { id: "e", x: 1300, y: 356 },
      { id: "f", x: 1640, y: 140 },
      { id: "g", x: 1980, y: 376 },
      { id: "h", x: 2380, y: 446 },
      { id: "h2", x: 2480, y: 400 },
      { id: "i", x: 2760, y: 396 },
      { id: "j", x: 3280, y: 446 },
      { id: "j2", x: 3400, y: 400 },
    ],
    spikes: [
      { x: 920, y: 452, w: 54, h: 28 },
      { x: 2570, y: 560, w: 80, h: 36 },
    ],
    checkpoints: [{ id: "cp1", x: 2360, y: 480 }],
    flag: { x: 3520, y: 480 },
    springs: [{ id: "sp0", x: 548, y: 480 }],
    rings: [{ id: "r0", x: 730, y: 360 }],
    moths: [{ id: "mo0", x: 2320, y: 452, left: 2260, right: 2500 }],
  },
  {
    id: "passerelles",
    name: "The Bridges",
    blurb: "Stones that still look for her",
    hint: "Ride the moving stone, then jump when it comes close. Shift or K to rush.",
    open: "These stones moved when she laughed. Make them move.",
    wake: "Breathe on the lantern. The gap can wait one heartbeat.",
    fall: "You missed the stone. She missed you first. Again.",
    clear: "Across. She always crossed without looking down.",
    perfect: "Not one light left behind. She is closer.",
    width: 3200,
    height: H,
    killY: KILL,
    spawn: { x: 80, y: 454 },
    solids: [
      { id: "s0", x: 0, y: 500, w: 480, h: 140, kind: "solid" },
      { id: "s1", x: 1700, y: 490, w: 300, h: 120, kind: "solid" },
      { id: "s2", x: 2420, y: 500, w: 700, h: 150, kind: "solid" },
    ],
    movers: [
      { id: "m0", x: 560, y: 500, w: 200, h: 46, axis: "x", amp: 70, period: 3.4, phase: 0 },
      { id: "m1", x: 980, y: 470, w: 190, h: 46, axis: "y", amp: 60, period: 2.8, phase: 0.6 },
      { id: "m2", x: 1280, y: 400, w: 200, h: 46, axis: "x", amp: 90, period: 3.6, phase: 1.2 },
      { id: "m3", x: 2120, y: 440, w: 180, h: 46, axis: "y", amp: 90, period: 3.1, phase: 0.4 },
    ],
    coins: [
      { id: "a", x: 180, y: 466 },
      { id: "a2", x: 250, y: 466 },
      { id: "a3", x: 320, y: 466 },
      { id: "b", x: 660, y: 430 },
      { id: "b2", x: 760, y: 390 },
      { id: "c", x: 1070, y: 360 },
      { id: "d", x: 1360, y: 320 },
      { id: "e", x: 1500, y: 270 },
      { id: "f", x: 1840, y: 456 },
      { id: "f2", x: 1940, y: 420 },
      { id: "g", x: 2200, y: 340 },
      { id: "h", x: 2620, y: 466 },
      { id: "h2", x: 2740, y: 466 },
      { id: "i", x: 2920, y: 420 },
    ],
    spikes: [
      { x: 700, y: 660, w: 80, h: 34 },
      { x: 1100, y: 670, w: 90, h: 34 },
      { x: 1500, y: 660, w: 80, h: 34 },
      { x: 2300, y: 670, w: 90, h: 34 },
    ],
    checkpoints: [{ id: "cp1", x: 1820, y: 490 }],
    flag: { x: 2960, y: 500 },
    springs: [{ id: "sp0", x: 380, y: 500 }],
    rings: [{ id: "r0", x: 860, y: 400 }],
    moths: [{ id: "mo0", x: 2580, y: 472, left: 2500, right: 2780 }],
  },
  {
    id: "ronces",
    name: "The Briars",
    blurb: "Where the lantern broke",
    hint: "Down and jump drops through a thin ledge. Land on a moth to free it.",
    open: "This is where it shattered. Look at her, not the thorns.",
    wake: "Still lit. She planned for the fall.",
    fall: "The briars remember her, not you. Move.",
    clear: "The garden is not whole. But she can hear the pennant.",
    perfect: "Full moon. Mira, the garden is yours again.",
    width: 4300,
    height: H,
    killY: KILL,
    spawn: { x: 70, y: 454 },
    solids: [
      { id: "s0", x: 0, y: 500, w: 420, h: 130, kind: "solid" },
      { id: "s1", x: 560, y: 500, w: 280, h: 100, kind: "solid" },
      { id: "o0", x: 920, y: 420, w: 170, h: 22, kind: "oneway" },
      { id: "o1", x: 1160, y: 330, w: 170, h: 22, kind: "oneway" },
      { id: "s2", x: 1420, y: 250, w: 210, h: 56, kind: "solid" },
      { id: "s3", x: 2140, y: 480, w: 280, h: 110, kind: "solid" },
      { id: "s4", x: 2560, y: 500, w: 820, h: 120, kind: "solid" },
      { id: "s6", x: 980, y: 560, w: 130, h: 48, kind: "solid" },
      { id: "s5", x: 3780, y: 470, w: 420, h: 140, kind: "solid" },
    ],
    movers: [
      { id: "m0", x: 1760, y: 400, w: 190, h: 46, axis: "x", amp: 80, period: 3.2, phase: 0.2 },
      { id: "m1", x: 3480, y: 430, w: 180, h: 46, axis: "y", amp: 80, period: 2.9, phase: 1 },
    ],
    coins: [
      { id: "a", x: 160, y: 466 },
      { id: "a2", x: 240, y: 466 },
      { id: "a3", x: 320, y: 430 },
      { id: "b", x: 680, y: 466 },
      { id: "c", x: 1000, y: 386 },
      { id: "d", x: 1240, y: 296 },
      { id: "e", x: 1500, y: 160 },
      { id: "f", x: 1040, y: 520 },
      { id: "g", x: 1860, y: 340 },
      { id: "g2", x: 1960, y: 300 },
      { id: "h", x: 2260, y: 446 },
      { id: "i", x: 2860, y: 430 },
      { id: "j", x: 3140, y: 400 },
      { id: "k", x: 3600, y: 300 },
      { id: "l", x: 3920, y: 436 },
      { id: "l2", x: 4040, y: 400 },
    ],
    spikes: [
      { x: 660, y: 472, w: 52, h: 28 },
      { x: 1680, y: 640, w: 360, h: 36 },
      { x: 2680, y: 472, w: 64, h: 28 },
      { x: 2920, y: 472, w: 64, h: 28 },
      { x: 3160, y: 472, w: 64, h: 28 },
      { x: 3460, y: 650, w: 200, h: 34 },
    ],
    checkpoints: [
      { id: "cp1", x: 2260, y: 480 },
      { id: "cp2", x: 3280, y: 500 },
    ],
    flag: { x: 4020, y: 470 },
    springs: [{ id: "sp0", x: 1488, y: 250 }],
    rings: [{ id: "r0", x: 1960, y: 340 }],
    moths: [{ id: "mo0", x: 3860, y: 442, left: 3820, right: 3980 }],
  },
];
